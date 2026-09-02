"""Tests for the Agentic Execution Grid (offline parts + one real network probe)."""

from __future__ import annotations

import asyncio
import shutil
import subprocess
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from agentic_grid import GRID_SIZE
from agentic_grid.agents import ROLES, build_grid
from agentic_grid.assistant import Assistant, GridTools, RuleRouter
from agentic_grid.deploygen import CORE_STACK, generate
from agentic_grid.discovery import verify_repo
from agentic_grid.indexer import collect_files, index_file
from agentic_grid.registry import CHECK_KINDS, load_registry
from agentic_grid.server import create_app
from agentic_grid.stubs import StubAgent

ROOT = Path(__file__).resolve().parents[1]


@pytest.fixture(scope="module")
def registry():
    return load_registry()


def test_registry_is_consistent(registry):
    ids = [t.id for t in registry.tools]
    assert len(ids) == len(set(ids))
    assert len(registry.tools) >= 90
    for t in registry.tools:
        assert t.checks, f"{t.id} has no evidence checks"
        for c in t.checks:
            assert c.kind in CHECK_KINDS
            assert c.target(t), f"{t.id} {c.kind} has empty target"
        if not t.self_hostable:
            assert not any(c.kind == "compose" for c in t.checks)
    assert len(registry.discovery_candidates) >= 33


def test_grid_has_111_agents_per_role():
    grid = build_grid()
    assert set(grid) == set(ROLES)
    for pool in grid.values():
        assert len(pool.agents) == GRID_SIZE == 111
        assert len({a.id for a in pool.agents}) == 111


def test_pool_round_robin_and_accounting():
    pool = build_grid(concurrency=4)["test"]

    async def work(agent, item):
        agent.record(f"item {item}")
        await asyncio.sleep(0)
        return agent.index

    seen = asyncio.run(pool.map(range(250), work))
    assert seen[:3] == [1, 2, 3] and seen[111] == 1
    s = pool.summary()
    assert s["tasks_done"] == 250 and s["agents_active"] == 111


def test_stub_scripts_are_valid_bash(registry, tmp_path):
    if not shutil.which("bash"):
        pytest.skip("bash not available")
    for t in registry.tools:
        script = StubAgent(t).deploy_script()
        p = tmp_path / f"{t.slug}.sh"
        p.write_text(script)
        assert subprocess.run(["bash", "-n", str(p)], capture_output=True).returncode == 0, t.id
        if not t.self_hostable:
            assert "not self-hostable" in script


def test_generate_bundle(registry, tmp_path):
    out = generate(registry, tmp_path)
    scripts = list((tmp_path / "tools").glob("*.sh"))
    assert len(scripts) == len(registry.tools)
    bundle = tmp_path / "deploy_all.sh"
    assert bundle.exists() and bundle.stat().st_mode & 0o111
    if shutil.which("bash"):
        assert subprocess.run(["bash", "-n", str(bundle)], capture_output=True).returncode == 0
    compose = tmp_path / "docker-compose.grid.yml"
    text = compose.read_text()
    for image in CORE_STACK.values():
        assert image in text
    assert out["tool_scripts"] == len(scripts)


def test_indexer_reads_grid_sources():
    files = collect_files(ROOT, ["src/agentic_grid"])
    entries = [index_file(f, ROOT) for f in files]
    by_path = {e.path: e for e in entries}
    orch = by_path["src/agentic_grid/orchestrator.py"]
    assert any(d.startswith("class Orchestrator(") for d in orch.definitions)
    assert len(orch.sha256) == 64 and orch.lines > 100


def test_rule_router_resolves_tool_and_verbs(registry):
    tools = GridTools(registry)
    assert tools.resolve("please describe OpenHands for me") == "openhands"
    assert tools.resolve("what about browser-use?") == "browser-use"
    assert tools.resolve("nothing here") is None
    router = RuleRouter(tools)
    turn = asyncio.run(router.reply([], "was ist agent-zero"))
    assert "Agent Zero" in turn.content and turn.evidence
    turn = asyncio.run(router.reply([], "list browser tools"))
    assert "browser-use" in turn.content


def test_http_api_offline(monkeypatch, registry):
    monkeypatch.delenv("ANTHROPIC_API_KEY", raising=False)
    client = TestClient(create_app(Assistant(registry)))
    assert client.get("/health").json()["mode"] == "rules"
    assert client.get("/tools/openhands").json()["self_hostable"] is True
    assert client.get("/tools/does-not-exist").status_code == 404
    r = client.post("/chat", json={"message": "show deploy script for dokploy"})
    assert r.status_code == 200 and "docker" in r.json()["reply"]


@pytest.mark.network
def test_discovery_distinguishes_real_and_fake_repo():
    real = asyncio.run(verify_repo("https://github.com/OpenHands/OpenHands"))
    fake = asyncio.run(verify_repo("https://github.com/OpenHands/this-repo-does-not-exist-111"))
    assert real.exists and len(real.head_sha) == 40
    assert not fake.exists and fake.exit_code != 0
