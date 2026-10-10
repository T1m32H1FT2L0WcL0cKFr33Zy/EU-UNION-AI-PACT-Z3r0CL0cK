# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Deploy agent orchestration: manifest → workspaces → builds → routes."""

from __future__ import annotations

import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from .build import BuildExecutor, BuildResult
from .manifest import ManifestParser, RepositoryEntry
from .router import CaddyRouter, Route
from .workspace import SyncResult, WorkspaceManager

DEFAULT_MANIFEST = "repositories.md"
DEFAULT_POLL_SECONDS = 30


@dataclass
class DeployRunResult:
    """Aggregated result of one agent pass."""

    entries: int
    syncs: list[SyncResult]
    builds: list[BuildResult]
    routes: dict[str, Route]
    caddyfile: str

    def to_dict(self) -> dict[str, Any]:
        return {
            "entries": self.entries,
            "syncs": [vars(s) for s in self.syncs],
            "builds": [vars(b) for b in self.builds],
            "routes": {k: vars(v) for k, v in self.routes.items()},
            "caddyfile": self.caddyfile,
        }


@dataclass
class DeployAgent:
    """Watches a manifest on a storage pool and reconciles deployments."""

    storage_root: Path | str
    manifest_path: Path | str | None = None
    public_ip: str = "127.0.0.1"
    dns_provider: str = "sslip.io"
    poll_seconds: int = DEFAULT_POLL_SECONDS
    workspace: WorkspaceManager | None = None
    builder: BuildExecutor | None = None
    router: CaddyRouter | None = None

    def __post_init__(self) -> None:
        root = Path(self.storage_root)
        if self.manifest_path is None:
            self.manifest_path = root / DEFAULT_MANIFEST
        if self.workspace is None:
            self.workspace = WorkspaceManager(storage_root=root)
        if self.builder is None:
            self.builder = BuildExecutor()
        if self.router is None:
            self.router = CaddyRouter(
                public_ip=self.public_ip,
                dns_provider=self.dns_provider,
            )

    @property
    def manifest(self) -> Path:
        return Path(self.manifest_path)  # type: ignore[arg-type]

    def entries(self) -> list[RepositoryEntry]:
        """Current manifest entries (empty when the manifest is absent)."""
        return ManifestParser.parse_file(self.manifest)

    def run_once(self) -> DeployRunResult:
        """Execute a single reconcile pass and return its result."""
        assert self.workspace is not None
        assert self.builder is not None
        assert self.router is not None
        entries = self.entries()
        syncs = self.workspace.sync(entries)
        builds: list[BuildResult] = []
        static_roots: dict[str, str] = {}
        for index, (entry, sync) in enumerate(zip(entries, syncs, strict=True)):
            if sync.action == "failed":
                builds.append(
                    BuildResult(
                        name=entry.name,
                        workspace=sync.workspace,
                        mode="skipped",
                        detail=f"sync failed: {sync.detail}",
                    )
                )
                continue
            port = self.router.port_for(entry, index)
            result = self.builder.deploy(entry, Path(sync.workspace), port)
            builds.append(result)
            if result.mode == "static":
                static_roots[entry.slug] = sync.workspace
        routes = self.router.plan(entries, static_roots)
        return DeployRunResult(
            entries=len(entries),
            syncs=syncs,
            builds=builds,
            routes=routes,
            caddyfile=self.router.render_caddyfile(),
        )

    def run_daemon(self, stop_after: int | None = None) -> list[DeployRunResult]:
        """Reconcile in a loop; ``stop_after`` bounds iterations for tests."""
        results: list[DeployRunResult] = []
        iteration = 0
        while True:
            results.append(self.run_once())
            iteration += 1
            if stop_after is not None and iteration >= stop_after:
                return results
            time.sleep(self.poll_seconds)

    @classmethod
    def default(cls) -> "DeployAgent":
        """Agent bound to the conventional storage pool location."""
        return cls(storage_root="/mnt/storage")

    def summary(self) -> str:
        entries = self.entries()
        return (
            f"DeployAgent: {len(entries)} manifest entries on {self.manifest} ({self.dns_provider})"
        )
