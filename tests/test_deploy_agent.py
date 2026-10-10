# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests for the self-hosted PaaS deploy agent."""

from __future__ import annotations

import subprocess
from pathlib import Path

from deploy_agent import (
    BuildExecutor,
    CaddyRouter,
    DeployAgent,
    ManifestParser,
    RepositoryEntry,
    WorkspaceManager,
)
from deploy_agent.manifest import name_from_url, slugify
from deploy_agent.router import dashed_ip

MANIFEST = """# repositories

[billing-api](https://github.com/org/billing-api.git)
  branch: main
  port: 9100

[shop](https://github.com/org/shop.git)
https://gitlab.com/team/worker.git
"""


def test_slugify_and_name_from_url() -> None:
    assert slugify("Billing API v2!") == "billing-api-v2"
    assert name_from_url("https://github.com/org/my-repo.git") == "my-repo"
    assert name_from_url("https://gitlab.com/g/sub/mod.git/") == "mod"


def test_manifest_parse_links_and_bare_urls() -> None:
    entries = ManifestParser.parse(MANIFEST)
    assert len(entries) == 3
    assert entries[0].name == "billing-api"
    assert entries[0].branch == "main"
    assert entries[0].port == 9100
    assert entries[1].url == "https://github.com/org/shop.git"
    assert entries[2].name == "worker"
    assert entries[2].url == "https://gitlab.com/team/worker.git"


def test_manifest_deduplicates_urls() -> None:
    text = "[a](https://x.test/r.git)\nhttps://x.test/r.git\n"
    assert len(ManifestParser.parse(text)) == 1


def test_manifest_missing_file(tmp_path: Path) -> None:
    assert ManifestParser.parse_file(tmp_path / "repositories.md") == []


def test_manifest_render_roundtrip() -> None:
    entries = ManifestParser.parse(MANIFEST)
    reparsed = ManifestParser.parse(ManifestParser.render(entries))
    assert reparsed == entries


def test_workspace_clone_and_update(tmp_path: Path) -> None:
    entry = RepositoryEntry(name="app", url="https://x.test/app.git")
    calls: list[str] = []

    def runner(argv):
        calls.append(" ".join(str(a) for a in argv))
        if "rev-parse" in argv:
            (tmp_path / "workspaces" / "app" / ".git").mkdir(parents=True, exist_ok=True)
            return subprocess.CompletedProcess(argv, 0, "abc123\n", "")
        if argv[1:2] == ["clone"] or argv[0:2] == ["git", "clone"]:
            (tmp_path / "workspaces" / "app" / ".git").mkdir(parents=True, exist_ok=True)
            return subprocess.CompletedProcess(argv, 0, "", "")
        return subprocess.CompletedProcess(argv, 0, "", "")

    manager = WorkspaceManager(storage_root=tmp_path, runner=runner)
    results = manager.sync([entry])
    assert results[0].action == "cloned"
    assert any("git clone" in c for c in calls)

    calls.clear()
    results = manager.sync([entry])
    # fake rev-parse always returns the same sha -> 'unchanged'
    assert results[0].action == "unchanged"
    assert any("fetch" in c for c in calls)
    assert any("pull" in c for c in calls)


def test_workspace_sync_failure(tmp_path: Path) -> None:
    entry = RepositoryEntry(name="bad", url="https://x.test/bad.git")

    def runner(argv):
        return subprocess.CompletedProcess(argv, 128, "", "fatal: repo not found")

    manager = WorkspaceManager(storage_root=tmp_path, runner=runner)
    results = manager.sync([entry])
    assert results[0].action == "failed"
    assert "repo not found" in results[0].detail


def test_router_hostnames_and_ports() -> None:
    entries = [
        RepositoryEntry(name="API One", url="https://x.test/a.git", port=9100),
        RepositoryEntry(name="Shop", url="https://x.test/s.git"),
    ]
    router = CaddyRouter(public_ip="192.168.1.50")
    routes = router.plan(entries)
    assert routes["api-one"].hostname == "api-one.192-168-1-50.sslip.io"
    assert routes["api-one"].upstream == "localhost:9100"
    assert routes["shop"].hostname == "shop.192-168-1-50.sslip.io"
    assert routes["shop"].upstream.startswith("localhost:9")
    assert dashed_ip("10.0.0.1") == "10-0-0-1"


def test_router_caddyfile_and_admin_json() -> None:
    entries = [RepositoryEntry(name="app", url="https://x.test/app.git", port=9100)]
    router = CaddyRouter(public_ip="127.0.0.1")
    router.plan(entries)
    caddyfile = router.render_caddyfile()
    assert "app.127-0-0-1.sslip.io" in caddyfile
    assert "reverse_proxy localhost:9100" in caddyfile
    admin = router.render_admin_json()
    routes = admin["apps"]["http"]["servers"]["paas"]["routes"]
    assert routes[0]["match"][0]["host"] == ["app.127-0-0-1.sslip.io"]


def test_router_static_route(tmp_path: Path) -> None:
    entries = [RepositoryEntry(name="site", url="https://x.test/site.git")]
    router = CaddyRouter(public_ip="127.0.0.1")
    router.plan(entries, static_roots={"site": str(tmp_path / "site")})
    assert "file_server" in router.render_caddyfile()


def test_build_static_without_dockerfile(tmp_path: Path) -> None:
    entry = RepositoryEntry(name="site", url="https://x.test/site.git")
    workspace = tmp_path / "site"
    workspace.mkdir()
    executor = BuildExecutor(runner=lambda argv: subprocess.CompletedProcess(argv, 0, "", ""))
    result = executor.deploy(entry, workspace, 9100)
    assert result.mode == "static"


def test_build_container_path(tmp_path: Path) -> None:
    entry = RepositoryEntry(name="svc", url="https://x.test/svc.git")
    workspace = tmp_path / "svc"
    workspace.mkdir()
    (workspace / "Dockerfile").write_text("FROM scratch\n")
    calls: list[list[str]] = []

    def runner(argv):
        calls.append(list(argv))
        return subprocess.CompletedProcess(argv, 0, "deadbeef\n", "")

    executor = BuildExecutor(runner=runner, runtime="docker")
    result = executor.deploy(entry, workspace, 9100)
    assert result.mode == "container"
    assert result.image == "paas/svc:latest"
    assert result.container == "paas-svc"
    assert calls[0][:3] == ["docker", "build", "-t"]
    assert calls[-1][0:2] == ["docker", "run"]
    assert "-p" in calls[-1]


def test_agent_run_once(tmp_path: Path) -> None:
    (tmp_path / "repositories.md").write_text(MANIFEST)

    def runner(argv):
        key = " ".join(str(a) for a in argv)
        if "git clone" in key:
            # materialise a checkout so subsequent git calls succeed
            target = Path(key.split()[-1])
            (target / ".git").mkdir(parents=True, exist_ok=True)
            return subprocess.CompletedProcess(argv, 0, "", "")
        if "rev-parse" in key:
            return subprocess.CompletedProcess(argv, 0, "abc\n", "")
        return subprocess.CompletedProcess(argv, 0, "", "")

    agent = DeployAgent(
        storage_root=tmp_path,
        public_ip="10.0.0.5",
        workspace=WorkspaceManager(storage_root=tmp_path, runner=runner),
        builder=BuildExecutor(runner=runner, runtime=None),
    )
    result = agent.run_once()
    assert result.entries == 3
    assert all(s.action == "cloned" for s in result.syncs)
    assert {r.hostname for r in result.routes.values()} == {
        "billing-api.10-0-0-5.sslip.io",
        "shop.10-0-0-5.sslip.io",
        "worker.10-0-0-5.sslip.io",
    }
    # no Dockerfile in the fake workspaces -> all deployments are static
    assert "file_server" in result.caddyfile
    assert "billing-api.10-0-0-5.sslip.io" in result.caddyfile
    assert all(b.mode == "static" for b in result.builds)


def test_agent_daemon_bounded(tmp_path: Path) -> None:
    (tmp_path / "repositories.md").write_text("[x](https://x.test/x.git)\n")

    def runner(argv):
        key = " ".join(str(a) for a in argv)
        if "git clone" in key:
            Path(key.split()[-1], ".git").mkdir(parents=True, exist_ok=True)
        if "rev-parse" in key:
            return subprocess.CompletedProcess(argv, 0, "abc\n", "")
        return subprocess.CompletedProcess(argv, 0, "", "")

    agent = DeployAgent(
        storage_root=tmp_path,
        workspace=WorkspaceManager(storage_root=tmp_path, runner=runner),
        builder=BuildExecutor(runner=runner),
    )
    results = agent.run_daemon(stop_after=2)
    assert len(results) == 2
