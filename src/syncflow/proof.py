import asyncio
import tempfile
from pathlib import Path
from typing import cast

from fastapi.testclient import TestClient

from .agent.daemon import SyncFlowAgent
from .agent.gatekeeper import Gatekeeper, PinStore
from .api import create_app
from .realtime import EventBus
from .security import AuditLog
from .seed import seed_demo
from .store import Store


def run_proof(out: str | Path = "docs/syncflow/PROOF.md") -> bool:
    checks: list[tuple[str, bool]] = []
    store = Store(":memory:")
    seed_demo(store)
    bus = EventBus()
    audit = AuditLog(store.connection)
    app = create_app(store, bus, audit)
    with TestClient(app) as client:
        checks.append(("health", client.get("/v1/health").status_code == 200))
        checks.append(("auth required", client.get("/v1/tasks").status_code == 401))
        member = {"Authorization": "Bearer tok-acme-member"}
        guest = {"Authorization": "Bearer tok-acme-guest"}
        foreign = client.get("/v1/tasks", headers={"Authorization": "Bearer tok-globex-member"})
        checks.append(
            (
                "tenant isolation",
                foreign.status_code == 200
                and all(task["tenant_id"] == "globex" for task in foreign.json()),
            )
        )
        cross = client.patch(
            "/v1/tasks/globex-task-1",
            headers=member,
            json={"patch": {"status": "done"}, "expected_version": 1},
        )
        checks.append(("cross-tenant denied", cross.status_code == 403))
        checks.append(
            (
                "guest cannot PATCH",
                client.patch(
                    "/v1/tasks/acme-task-1",
                    headers=guest,
                    json={"patch": {"status": "done"}, "expected_version": 1},
                ).status_code
                == 403,
            )
        )
        first = client.patch(
            "/v1/tasks/acme-task-1",
            headers=member,
            json={"patch": {"status": "doing"}, "expected_version": 1},
        )
        conflict = client.patch(
            "/v1/tasks/acme-task-1",
            headers=member,
            json={"patch": {"status": "done"}, "expected_version": 1},
        )
        checks.append(
            (
                "optimistic version conflict",
                first.status_code == 200 and conflict.status_code == 409,
            )
        )
        pin1 = client.put(
            "/v1/preferences/favorite-task",
            headers=member,
            json={"taskId": "acme-task-1", "pinned": True, "target": "taskbar"},
        )
        pin2 = client.put(
            "/v1/preferences/favorite-task",
            headers=member,
            json={"taskId": "acme-task-1", "pinned": True, "target": "taskbar"},
        )
        checks.append(
            ("favorite idempotent", pin1.status_code == 200 and pin2.json()["changed"] is False)
        )
        pip = client.post("/v1/pip/acme-task-1/activate", headers=member)
        checks.append(
            (
                "PIP minimal projection",
                set(pip.json()["projection"]) == {"task_id", "title", "status", "short_text"},
            )
        )
        checks.append(
            (
                "audit available",
                client.get(
                    "/v1/audit", headers={"Authorization": "Bearer tok-acme-owner"}
                ).status_code
                == 200,
            )
        )
    with tempfile.TemporaryDirectory() as tmp:

        async def exercise() -> bool:
            pin_store = PinStore(Path(tmp) / "pin.json")
            pin_store.set_pin("2468")
            gatekeeper = Gatekeeper(pin_store, max_attempts=5, lockout_seconds=60)
            socket_path = str(Path(tmp) / "agent.sock")
            agent = SyncFlowAgent(socket_path, gatekeeper)
            task = asyncio.create_task(agent.run())
            for _ in range(50):
                if Path(socket_path).exists():
                    break
                await asyncio.sleep(0.01)
            from .agent.client import request

            status = await request(socket_path, {"command": "status"})
            before = status["telemetry_ticks"]
            snooze = await request(socket_path, {"command": "snooze", "seconds": 10})
            wrong = await request(socket_path, {"command": "stop", "pin": "0000"})
            for _ in range(4):
                await request(socket_path, {"command": "stop", "pin": "0000"})
            locked = await request(socket_path, {"command": "stop", "pin": "2468"})
            checks.extend(
                [
                    ("agent status", status["ok"] is True),
                    (
                        "agent snooze telemetry",
                        cast(int, snooze["telemetry_ticks"]) > cast(int, before),
                    ),
                    ("agent wrong PIN denied", wrong["ok"] is False),
                    ("agent lockout", locked["ok"] is False),
                ]
            )
            gatekeeper.locked_until = 0
            stopped = await request(socket_path, {"command": "stop", "pin": "2468"})
            checks.append(("agent orderly stop", stopped["ok"] is True))
            await asyncio.wait_for(task, timeout=2)
            return True

        asyncio.run(exercise())
    report = (
        "# SyncFlow Proof-of-Function\n\n"
        + "\n".join(f"- **{'PASS' if ok else 'FAIL'}** — {name}" for name, ok in checks)
        + "\n"
    )
    output = Path(out)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(report, encoding="utf-8")
    return all(ok for _, ok in checks)
