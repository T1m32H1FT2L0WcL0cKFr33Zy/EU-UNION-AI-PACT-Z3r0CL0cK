import asyncio
import json

import pytest
from fastapi.testclient import TestClient

from syncflow.agent.daemon import SyncFlowAgent
from syncflow.agent.gatekeeper import Gatekeeper, PinStore
from syncflow.api import create_app
from syncflow.models import SyncFlowEvent, User
from syncflow.realtime import EventBus, sse_stream
from syncflow.security import AuditLog
from syncflow.seed import seed_demo
from syncflow.store import Store, VersionConflict


@pytest.fixture()
def setup():
    store = Store(":memory:")
    seed_demo(store)
    bus = EventBus()
    audit = AuditLog(store.connection)
    return store, bus, audit, TestClient(create_app(store, bus, audit))


def test_health_auth_and_tenant_isolation(setup):
    store, _, audit, client = setup
    assert client.get("/v1/health").status_code == 200
    assert client.get("/v1/tasks").status_code == 401
    response = client.patch(
        "/v1/tasks/globex-task-1",
        headers={"Authorization": "Bearer tok-acme-member"},
        json={"patch": {"status": "done"}, "expected_version": 1},
    )
    assert response.status_code == 403
    assert any(item["event"] == "policy.denied" for item in audit.list_for("acme"))
    assert store.get_task("globex-task-1").status == "todo"


def test_role_matrix_and_optimistic_conflict(setup):
    store, _, _, client = setup
    guest = {"Authorization": "Bearer tok-acme-guest"}
    assert (
        client.patch(
            "/v1/tasks/acme-task-1",
            headers=guest,
            json={"patch": {"status": "done"}, "expected_version": 1},
        ).status_code
        == 403
    )
    member = {"Authorization": "Bearer tok-acme-member"}
    assert (
        client.patch(
            "/v1/tasks/acme-task-1",
            headers=member,
            json={"patch": {"status": "doing"}, "expected_version": 1},
        ).status_code
        == 200
    )
    conflict = client.patch(
        "/v1/tasks/acme-task-1",
        headers=member,
        json={"patch": {"status": "done"}, "expected_version": 1},
    )
    assert conflict.status_code == 409
    assert conflict.json()["current"]["version"] == 2
    with pytest.raises(VersionConflict):
        store.update_task(store.user_by_token("tok-acme-member"), "acme-task-1", {}, 1)


def test_favorite_idempotency_event_and_pip_audit(setup):
    _, _, audit, client = setup
    headers = {"Authorization": "Bearer tok-acme-member"}
    payload = {"taskId": "acme-task-1", "pinned": True, "target": "taskbar"}
    assert client.put("/v1/preferences/favorite-task", headers=headers, json=payload).json()[
        "changed"
    ]
    assert not client.put("/v1/preferences/favorite-task", headers=headers, json=payload).json()[
        "changed"
    ]
    pip = client.post("/v1/pip/acme-task-1/activate", headers=headers)
    assert set(pip.json()["projection"]) == {"task_id", "title", "status", "short_text"}
    events = [item["event"] for item in audit.list_for("acme")]
    assert "pin.created" in events and "pip.activated" in events


def test_sse_tenant_filtering():
    async def exercise():
        bus = EventBus()
        acme = User(id="a", tenant_id="acme", role="member")
        stream = sse_stream(bus, "acme", acme)
        iterator = stream.__aiter__()
        queue = await bus.subscribe()
        bus.unsubscribe(queue)
        event = SyncFlowEvent(
            id="1",
            tenantId="globex",
            actorId="g",
            resource="task",
            resourceId="globex-task-1",
            version=1,
            type="task.updated",
            payload={},
            occurredAt="now",
        )
        await bus.publish(event)
        task = asyncio.create_task(iterator.__anext__())
        await asyncio.sleep(0)
        assert not task.done()
        task.cancel()

    asyncio.run(exercise())


def test_agent_pin_lockout_and_signal(tmp_path):
    pin_store = PinStore(tmp_path / "pin.json")
    pin_store.set_pin("2468")
    assert oct((tmp_path / "pin.json").stat().st_mode & 0o777) == "0o600"
    gatekeeper = Gatekeeper(pin_store, max_attempts=5, lockout_seconds=60)
    for _ in range(5):
        assert not gatekeeper.authorize_stop("wrong")
    assert gatekeeper.locked
    gatekeeper.locked_until = 0
    assert gatekeeper.authorize_stop("2468")


def test_agent_socket_status_snooze_stop(tmp_path):
    async def exercise():
        pin_store = PinStore(tmp_path / "pin.json")
        pin_store.set_pin("2468")
        agent = SyncFlowAgent(tmp_path / "agent.sock", Gatekeeper(pin_store))
        task = asyncio.create_task(agent.run())
        for _ in range(50):
            if (tmp_path / "agent.sock").exists():
                break
            await asyncio.sleep(0.01)

        async def call(payload):
            reader, writer = await asyncio.open_unix_connection(tmp_path / "agent.sock")
            writer.write((json.dumps(payload) + "\n").encode())
            await writer.drain()
            result = json.loads((await reader.readline()).decode())
            writer.close()
            await writer.wait_closed()
            return result

        before = await call({"command": "status"})
        after = await call({"command": "snooze", "seconds": 10})
        assert after["telemetry_ticks"] > before["telemetry_ticks"]
        assert not (await call({"command": "stop", "pin": "wrong"}))["ok"]
        assert (await call({"command": "stop", "pin": "2468"}))["ok"]
        await asyncio.wait_for(task, timeout=2)

    asyncio.run(exercise())
