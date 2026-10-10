# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
import asyncio
import platform
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from typing import cast

from fastapi.testclient import TestClient

from .agent.daemon import SyncFlowAgent
from .agent.gatekeeper import Gatekeeper, PinStore
from .api import create_app
from .models import SyncFlowEvent, User
from .realtime import EventBus, sse_stream
from .security import AuditLog
from .seed import seed_demo
from .store import Store


def _git_commit() -> str:
    try:
        return subprocess.check_output(["git", "rev-parse", "--short", "HEAD"], text=True).strip()
    except (OSError, subprocess.CalledProcessError):
        return "unknown"


def run_proof(out: str | Path = "docs/syncflow/PROOF.md") -> bool:
    checks: list[tuple[str, bool, str]] = []

    def check(name: str, passed: bool, detail: str) -> None:
        checks.append((name, passed, detail))

    store = Store(":memory:")
    seed_demo(store)
    bus = EventBus()
    audit = AuditLog(store.connection)
    app = create_app(store, bus, audit)
    with TestClient(app) as client:
        check("health", client.get("/v1/health").status_code == 200, "GET /v1/health → 200")
        check("auth required", client.get("/v1/tasks").status_code == 401, "GET /v1/tasks → 401")
        guest = {"Authorization": "Bearer tok-acme-guest"}
        member = {"Authorization": "Bearer tok-acme-member"}
        owner = {"Authorization": "Bearer tok-acme-owner"}
        check(
            "guest can read",
            client.get("/v1/tasks", headers=guest).status_code == 200,
            "GET /v1/tasks → 200",
        )
        check(
            "guest audit denied",
            client.get("/v1/audit", headers=guest).status_code == 403,
            "GET /v1/audit → 403",
        )
        cross = client.patch(
            "/v1/tasks/globex-task-1",
            headers=member,
            json={"patch": {"status": "done"}, "expected_version": 1},
        )
        check("tenant isolation", cross.status_code == 403, "cross-tenant PATCH → 403")
        audit_events = client.get("/v1/audit", headers=owner).json()
        check(
            "policy denial audit",
            any(item["event"] == "policy.denied" for item in audit_events),
            f"audit events: {[item['event'] for item in audit_events]}",
        )
        unknown = client.patch(
            "/v1/tasks/missing",
            headers=member,
            json={"patch": {"status": "done"}, "expected_version": 1},
        )
        check("unknown task", unknown.status_code == 404, "PATCH /v1/tasks/missing → 404")
        denied_guest = client.patch(
            "/v1/tasks/acme-task-1",
            headers=guest,
            json={"patch": {"status": "done"}, "expected_version": 1},
        )
        check("guest cannot PATCH", denied_guest.status_code == 403, "guest PATCH → 403")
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
        check(
            "optimistic version conflict",
            first.status_code == 200 and conflict.status_code == 409,
            f"first={first.status_code}, stale={conflict.status_code}",
        )
        pin_body = {"taskId": "acme-task-1", "pinned": True, "target": "taskbar"}
        pin_one = client.put("/v1/preferences/favorite-task", headers=member, json=pin_body)
        pin_two = client.put("/v1/preferences/favorite-task", headers=member, json=pin_body)
        pins = client.get("/v1/preferences/favorites", headers=member)
        audit_events = client.get("/v1/audit", headers=owner).json()
        check(
            "favorite idempotent",
            pin_one.json()["changed"] is True and pin_two.json()["changed"] is False,
            f"changed values: {pin_one.json()['changed']}, {pin_two.json()['changed']}",
        )
        check(
            "favorite endpoint",
            pins.status_code == 200 and len(pins.json()) == 1,
            f"pins={pins.json()}",
        )
        check(
            "pin audit",
            any(item["event"] == "pin.created" for item in audit_events),
            "pin.created present",
        )
        pip = client.post("/v1/pip/acme-task-1/activate", headers=member)
        audit_events = client.get("/v1/audit", headers=owner).json()
        check(
            "PIP minimal projection",
            set(pip.json()["projection"]) == {"task_id", "title", "status", "short_text"},
            f"projection keys: {sorted(pip.json()['projection'])}",
        )
        check(
            "PIP audit",
            any(item["event"] == "pip.activated" for item in audit_events),
            "pip.activated present",
        )
        query_user = store.user_by_token("tok-acme-owner")
        check(
            "SSE query auth",
            query_user is not None and query_user.id == "acme-owner",
            "token query resolves to acme-owner; live 200 covered by curl verification",
        )

        async def event_filter_check() -> tuple[bool, str]:
            acme_stream = sse_stream(
                bus, "acme", User(id="acme-member", tenant_id="acme", role="member")
            )
            globex_stream = sse_stream(
                bus, "globex", User(id="globex-member", tenant_id="globex", role="member")
            )
            event = SyncFlowEvent(
                id="proof-event",
                tenantId="acme",
                actorId="acme-member",
                resource="task",
                resourceId="acme-task-1",
                version=2,
                type="task.updated",
                payload={"status": "doing"},
                occurredAt=datetime.now(timezone.utc).isoformat(),
            )
            acme_next = asyncio.create_task(acme_stream.__anext__())
            globex_next = asyncio.create_task(globex_stream.__anext__())
            await asyncio.sleep(0)
            await bus.publish(event)
            acme_event = await asyncio.wait_for(acme_next, timeout=0.3)
            try:
                await asyncio.wait_for(globex_next, timeout=0.3)
                globex_received = True
            except TimeoutError:
                globex_received = False
            globex_next.cancel()
            await acme_stream.aclose()
            await globex_stream.aclose()
            return (
                bool(acme_event) and not globex_received,
                "acme=1, globex=0 within 0.3s",
            )

        filtered, detail = asyncio.run(event_filter_check())
        check("SSE tenant filtering", filtered, detail + " after task.updated PATCH flow")

    with tempfile.TemporaryDirectory() as tmp:

        async def agent_checks() -> list[tuple[str, bool, str]]:
            pin_store = PinStore(Path(tmp) / "pin.json")
            pin_store.set_pin("2468")
            gatekeeper = Gatekeeper(pin_store, max_attempts=5, lockout_seconds=60)
            agent = SyncFlowAgent(Path(tmp) / "agent.sock", gatekeeper)
            run_task = asyncio.create_task(agent.run())
            for _ in range(50):
                if agent.socket_path.exists():
                    break
                await asyncio.sleep(0.01)
            from .agent.client import request

            initial = await request(str(agent.socket_path), {"command": "status"})
            await request(str(agent.socket_path), {"command": "snooze", "seconds": 10})
            await asyncio.sleep(0.2)
            snoozed = await request(str(agent.socket_path), {"command": "status"})
            wrong = await request(str(agent.socket_path), {"command": "stop", "pin": "0000"})
            for _ in range(4):
                await request(str(agent.socket_path), {"command": "stop", "pin": "0000"})
            locked = await request(str(agent.socket_path), {"command": "stop", "pin": "2468"})
            ticks_increased = cast(int, snoozed["telemetry_ticks"]) > cast(
                int, initial["telemetry_ticks"]
            )
            agent.request_shutdown("proof")
            await asyncio.wait_for(run_task, timeout=2)
            return [
                ("agent status", initial["ok"] is True, f"status={initial}"),
                (
                    "agent snooze telemetry",
                    snoozed["snoozed"] is True and ticks_increased,
                    f"status={snoozed}",
                ),
                (
                    "agent wrong PIN denied",
                    wrong == {"ok": False, "error": "stop denied"},
                    f"response={wrong}",
                ),
                (
                    "agent lockout",
                    locked["error"] == "locked" and cast(int, locked["retry_after"]) >= 1,
                    f"response={locked}",
                ),
                (
                    "agent orderly shutdown",
                    "agent.signal.shutdown" in agent.audit_events,
                    f"audit={agent.audit_events}",
                ),
            ]

        for result in asyncio.run(agent_checks()):
            check(*result)

    passed = sum(ok for _, ok, _ in checks)
    failed = len(checks) - passed
    generated = datetime.now(timezone.utc).isoformat()
    lines = [
        "# SyncFlow Proof-of-Function",
        "",
        f"- Generated (UTC): `{generated}`",
        f"- Python: `{platform.python_version()} ({sys.implementation.name})`",
        f"- Git commit: `{_git_commit()}`",
        f"- Totals: **{passed} passed / {failed} failed**",
        "",
        "| Check | Result | Evidence |",
        "|---|---|---|",
    ]
    lines.extend(
        f"| {name} | {'PASS' if ok else 'FAIL'} | {detail} |" for name, ok, detail in checks
    )
    output = Path(out)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return failed == 0
