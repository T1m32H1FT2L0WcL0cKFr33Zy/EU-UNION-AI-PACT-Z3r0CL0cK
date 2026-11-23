# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Container build and run executor for deployed workspaces.

Prefers ``docker`` and falls back to ``podman``.  A workspace is built when
it contains a ``Dockerfile``; the resulting image is tagged
``paas/<slug>:latest`` and run detached on the port allocated by the
router.  Repositories without a Dockerfile are treated as static sites:
the workspace directory is served directly by the router.
"""

from __future__ import annotations

import shutil
from collections.abc import Sequence
from dataclasses import dataclass
from pathlib import Path

from .manifest import RepositoryEntry
from .workspace import Runner, _default_runner

RUNTIMES = ("docker", "podman")


def detect_runtime() -> str | None:
    """Return the first available container runtime binary, if any."""
    for candidate in RUNTIMES:
        if shutil.which(candidate):
            return candidate
    return None


@dataclass
class BuildResult:
    """Outcome of building/deploying one workspace."""

    name: str
    workspace: str
    mode: str  # "container" | "static" | "skipped" | "failed"
    image: str = ""
    container: str = ""
    detail: str = ""


@dataclass
class BuildExecutor:
    """Builds and runs workspaces through the local container runtime."""

    runner: Runner = _default_runner
    runtime: str | None = None

    def resolved_runtime(self) -> str | None:
        """Configured runtime, or autodetected docker/podman."""
        if self.runtime is not None:
            return self.runtime
        return detect_runtime()

    def image_tag(self, entry: RepositoryEntry) -> str:
        return f"paas/{entry.slug}:latest"

    def container_name(self, entry: RepositoryEntry) -> str:
        return f"paas-{entry.slug}"

    def has_dockerfile(self, workspace: Path) -> bool:
        return (workspace / "Dockerfile").is_file()

    def deploy(self, entry: RepositoryEntry, workspace: Path, port: int) -> BuildResult:
        """Build and start a deployment for one repository workspace."""
        runtime = self.resolved_runtime()
        if not self.has_dockerfile(workspace):
            return BuildResult(
                name=entry.name,
                workspace=str(workspace),
                mode="static",
                detail="no Dockerfile; served as static content",
            )
        if runtime is None:
            return BuildResult(
                name=entry.name,
                workspace=str(workspace),
                mode="skipped",
                detail="no container runtime (docker/podman) available",
            )
        image = self.image_tag(entry)
        build = self.runner([runtime, "build", "-t", image, str(workspace)])
        if build.returncode != 0:
            return BuildResult(
                name=entry.name,
                workspace=str(workspace),
                mode="failed",
                image=image,
                detail=build.stderr.strip()[-500:],
            )
        container = self.container_name(entry)
        # Idempotent redeploy: remove a previous container of the same name.
        self.runner([runtime, "rm", "-f", container])
        argv: list[str] = [
            runtime,
            "run",
            "-d",
            "--name",
            container,
            "--restart",
            "unless-stopped",
        ]
        if port:
            argv += ["-p", f"127.0.0.1:{port}:8080"]
        argv.append(image)
        run: Sequence[str] = argv
        proc = self.runner(run)
        if proc.returncode != 0:
            return BuildResult(
                name=entry.name,
                workspace=str(workspace),
                mode="failed",
                image=image,
                container=container,
                detail=proc.stderr.strip()[-500:],
            )
        return BuildResult(
            name=entry.name,
            workspace=str(workspace),
            mode="container",
            image=image,
            container=container,
            detail=proc.stdout.strip()[:64],
        )

    def stop(self, entry: RepositoryEntry) -> bool:
        """Stop and remove the container belonging to an entry, if any."""
        runtime = self.resolved_runtime()
        if runtime is None:
            return False
        proc = self.runner([runtime, "rm", "-f", self.container_name(entry)])
        return proc.returncode == 0
