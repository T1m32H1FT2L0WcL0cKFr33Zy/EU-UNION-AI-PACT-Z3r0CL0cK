# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Local workspace management for deployed repositories.

Every manifest entry is materialised under ``<storage>/workspaces/<slug>``
as a normal git checkout.  A sync pass clones missing repositories and
fast-forwards existing ones; all git interaction goes through an injectable
runner so the manager is testable without a real git binary or network.
"""

from __future__ import annotations

import shutil
import subprocess
from collections.abc import Callable, Sequence
from dataclasses import dataclass
from pathlib import Path

from .manifest import RepositoryEntry

Runner = Callable[[Sequence[str]], "subprocess.CompletedProcess[str]"]


def _default_runner(argv: Sequence[str]) -> subprocess.CompletedProcess[str]:
    return subprocess.run(  # noqa: S603 - argv list, no shell
        list(argv),
        capture_output=True,
        text=True,
        timeout=600,
        check=False,
    )


@dataclass
class SyncResult:
    """Outcome of synchronising one repository entry."""

    name: str
    url: str
    workspace: str
    action: str  # "cloned" | "updated" | "unchanged" | "failed"
    detail: str = ""
    revision: str = ""


@dataclass
class WorkspaceManager:
    """Keeps local checkouts of every manifest repository up to date."""

    storage_root: Path | str
    runner: Runner = _default_runner

    @property
    def workspaces_dir(self) -> Path:
        return Path(self.storage_root) / "workspaces"

    def workspace_for(self, entry: RepositoryEntry) -> Path:
        return self.workspaces_dir / entry.slug

    def is_git_checkout(self, path: Path) -> bool:
        return (path / ".git").exists()

    def revision_of(self, path: Path) -> str:
        proc = self.runner(["git", "-C", str(path), "rev-parse", "HEAD"])
        return proc.stdout.strip() if proc.returncode == 0 else ""

    def sync(self, entries: Sequence[RepositoryEntry]) -> list[SyncResult]:
        """Clone missing repositories and update existing checkouts."""
        self.workspaces_dir.mkdir(parents=True, exist_ok=True)
        return [self._sync_entry(e) for e in entries]

    def _sync_entry(self, entry: RepositoryEntry) -> SyncResult:
        path = self.workspace_for(entry)
        if not path.exists():
            argv = ["git", "clone"]
            if entry.branch:
                argv += ["--branch", entry.branch]
            argv += [entry.url, str(path)]
            proc = self.runner(argv)
            action = "cloned" if proc.returncode == 0 else "failed"
            return SyncResult(
                name=entry.name,
                url=entry.url,
                workspace=str(path),
                action=action,
                detail=proc.stderr.strip()[-500:],
                revision=self.revision_of(path) if action == "cloned" else "",
            )
        if not self.is_git_checkout(path):
            return SyncResult(
                name=entry.name,
                url=entry.url,
                workspace=str(path),
                action="failed",
                detail="path exists but is not a git checkout",
            )
        before = self.revision_of(path)
        fetch = self.runner(["git", "-C", str(path), "fetch", "--all", "--prune"])
        if fetch.returncode != 0:
            return SyncResult(
                name=entry.name,
                url=entry.url,
                workspace=str(path),
                action="failed",
                detail=fetch.stderr.strip()[-500:],
                revision=before,
            )
        pull = self.runner(["git", "-C", str(path), "pull", "--ff-only"])
        after = self.revision_of(path)
        if pull.returncode != 0:
            return SyncResult(
                name=entry.name,
                url=entry.url,
                workspace=str(path),
                action="failed",
                detail=pull.stderr.strip()[-500:],
                revision=before,
            )
        return SyncResult(
            name=entry.name,
            url=entry.url,
            workspace=str(path),
            action="updated" if after != before else "unchanged",
            detail="",
            revision=after,
        )

    def remove_stale(self, keep: Sequence[RepositoryEntry]) -> list[Path]:
        """Delete workspaces whose slug is no longer in the manifest."""
        keep_slugs = {e.slug for e in keep}
        removed: list[Path] = []
        if not self.workspaces_dir.is_dir():
            return removed
        for child in self.workspaces_dir.iterdir():
            if child.is_dir() and child.name not in keep_slugs:
                shutil.rmtree(child, ignore_errors=True)
                removed.append(child)
        return removed
