#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Cross-clone pipeline: settings / push / persistent.

Three clones of the same repository, cross-connected in a chain:

    origin (GitHub)
        |  ^
        v  |
    persistent/   no-checkout clone - persistent backbone (full object
                    store, no worktree), never a work surface
        |
        v
    push/         full clone        - the ONLY clone that pushes to origin/main
        |
        v
    settings/     full clone        - manages .github/, CODEOWNERS, LICENSE, PATENT

Pipeline phases (default run, in order):
    1. fetch   - fetch origin in all three clones
    2. mirror  - sync the persistent mirror with origin (all refs)
    3. sync    - fast-forward push/ and settings/ to origin/main
    4. gates   - run the 5 quality gates in the push clone
    5. push    - push push/main to origin if ahead (fast-forward only)

Safety rules:
    * fast-forward only - never force-push, never delete remote refs
    * a dirty working tree in push/ or settings/ blocks the sync phase
    * gates must be green before the push phase runs

Usage:
    python3 tools/cross_pipeline.py              # full pipeline
    python3 tools/cross_pipeline.py --status     # state of all three clones
    python3 tools/cross_pipeline.py --phase sync # single phase
    python3 tools/cross_pipeline.py --rebuild    # recreate missing clones
    python3 tools/cross_pipeline.py --base DIR   # override clone base dir
"""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

REPO_URL = "https://github.com/T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK.git"
DEFAULT_BASE = Path.home() / ".copilot" / "repos" / "EU-UNION-AI-PACT-Z3r0CL0cK" / "cross"
# Local full clone used as the fast rebuild source (falls back to REPO_URL).
LOCAL_SOURCE = Path.home() / ".copilot" / "repos" / "EU-UNION-AI-PACT-Z3r0CL0cK"

CLONES = ("persistent", "push", "settings")
WORK_CLONES = ("push", "settings")  # have worktrees; persistent is --no-checkout

GATES: tuple[tuple[str, list[str]], ...] = (
    ("index", ["python3", "tools/index_builder.py", "--check"]),
    ("provenance", ["python3", "tools/provenance.py", "--verify"]),
    ("eu_act", ["python3", "src/compliance/eu_act_check.py", "."]),
    ("decouple", ["python3", "tools/decouple_check.py", "."]),
    ("anchor", ["python3", "tools/anchor_check.py"]),
)


@dataclass
class Clone:
    name: str
    path: Path
    has_worktree: bool


def run(cmd: list[str], cwd: Path, check: bool = True) -> subprocess.CompletedProcess[str]:
    proc = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, timeout=3600)
    if check and proc.returncode != 0:
        raise RuntimeError(
            f"command failed ({proc.returncode}): {' '.join(cmd)}\n"
            f"stdout: {proc.stdout[-2000:]}\nstderr: {proc.stderr[-2000:]}"
        )
    return proc


def git(clone: Clone, *args: str, check: bool = True) -> subprocess.CompletedProcess[str]:
    return run(["git", *args], cwd=clone.path, check=check)


def rev(clone: Clone, ref: str) -> str | None:
    proc = git(clone, "rev-parse", "--verify", "--quiet", ref, check=False)
    return proc.stdout.strip() or None


def ahead_behind(clone: Clone, local: str, remote: str) -> tuple[int, int] | None:
    proc = git(clone, "rev-list", "--left-right", "--count", f"{local}...{remote}", check=False)
    if proc.returncode != 0:
        return None
    left, right = proc.stdout.split()
    return int(left), int(right)


def is_dirty(clone: Clone) -> bool:
    if not clone.has_worktree:
        return False
    proc = git(clone, "status", "--porcelain")
    return bool(proc.stdout.strip())


def ensure_clones(base: Path) -> list[Clone]:
    """Create the three clones if missing (persistent first, then local clones)."""
    base.mkdir(parents=True, exist_ok=True)
    persistent = Clone("persistent", base / "persistent", has_worktree=False)
    push = Clone("push", base / "push", has_worktree=True)
    settings = Clone("settings", base / "settings", has_worktree=True)

    if not persistent.path.exists():
        source = str(LOCAL_SOURCE) if LOCAL_SOURCE.exists() else REPO_URL
        print(f"[rebuild] cloning persistent (no-checkout) from {source} ...")
        run(["git", "clone", "--no-checkout", source, str(persistent.path)])
        git(persistent, "remote", "set-url", "origin", REPO_URL)
    if not push.path.exists():
        print("[rebuild] cloning push from persistent ...")
        run(["git", "clone", str(persistent.path), str(push.path)])
        git(push, "remote", "set-url", "origin", REPO_URL)
    if not settings.path.exists():
        print("[rebuild] cloning settings from push ...")
        run(["git", "clone", str(push.path), str(settings.path)])
        git(settings, "remote", "set-url", "origin", REPO_URL)

    # Detach HEAD in the persistent mirror: a --no-checkout clone still has
    # HEAD attached to main, and git refuses to fetch into a checked-out
    # branch. Detaching makes refs/heads/* fetchable (idempotent).
    if git(persistent, "symbolic-ref", "HEAD", check=False).returncode == 0:
        head_sha = git(persistent, "rev-parse", "HEAD").stdout.strip()
        git(persistent, "update-ref", "--no-deref", "HEAD", head_sha)

    # Cross-connection: wire the remotes so each clone can reach its neighbours.
    _ensure_remote(persistent, "origin", REPO_URL)
    _ensure_remote(push, "origin", REPO_URL)
    _ensure_remote(push, "persistent", str(persistent.path))
    _ensure_remote(settings, "origin", REPO_URL)
    _ensure_remote(settings, "push", str(push.path))
    return [persistent, push, settings]


def _ensure_remote(clone: Clone, name: str, url: str) -> None:
    proc = git(clone, "remote", check=False)
    if name not in proc.stdout.split():
        git(clone, "remote", "add", name, url)
    else:
        git(clone, "remote", "set-url", name, url)


def phase_fetch(clones: list[Clone]) -> None:
    for clone in clones:
        print(f"[fetch] {clone.name} <- origin")
        git(clone, "fetch", "origin", "--prune")


def phase_mirror(clones: list[Clone]) -> None:
    persistent = next(c for c in clones if c.name == "persistent")
    print("[mirror] persistent <- origin (all refs)")
    git(persistent, "fetch", "origin", "+refs/heads/*:refs/heads/*", "--prune")
    git(persistent, "fetch", "origin", "+refs/tags/*:refs/tags/*", "--prune")


def phase_sync(clones: list[Clone]) -> None:
    for clone in clones:
        if clone.name not in WORK_CLONES:
            continue
        if is_dirty(clone):
            raise RuntimeError(
                f"[sync] {clone.name} has a dirty working tree - commit or stash first"
            )
        git(clone, "fetch", "origin")
        local = rev(clone, "main")
        remote = rev(clone, "origin/main")
        if local == remote:
            print(f"[sync] {clone.name}: up to date ({remote[:7]})")
            continue
        if (
            local
            and git(
                clone, "merge-base", "--is-ancestor", "main", "origin/main", check=False
            ).returncode
            == 0
        ):
            git(clone, "merge", "--ff-only", "origin/main")
            print(f"[sync] {clone.name}: fast-forwarded to {remote[:7]}")
        else:
            # Diverged or no local main: the clone is a pipeline mirror, not a
            # work surface - local main is disposable, reset to origin/main.
            git(clone, "checkout", "-B", "main", "origin/main")
            print(f"[sync] {clone.name}: reset to origin/main {remote[:7]}")


def phase_gates(clones: list[Clone]) -> None:
    push = next(c for c in clones if c.name == "push")
    failures = []
    for name, cmd in GATES:
        print(f"[gates] {name} ...")
        proc = run(cmd, cwd=push.path, check=False)
        ok = proc.returncode == 0
        tail = (proc.stdout or proc.stderr).strip().splitlines()
        print(f"[gates] {name}: {'PASS' if ok else 'FAIL'} {tail[-1] if tail else ''}")
        if not ok:
            failures.append(name)
    if failures:
        raise RuntimeError(f"[gates] failed: {', '.join(failures)}")
    print("[gates] all 5 gates green")


def phase_push(clones: list[Clone]) -> None:
    push = next(c for c in clones if c.name == "push")
    counts = ahead_behind(push, "main", "origin/main")
    if counts is None:
        raise RuntimeError("[push] cannot compare main with origin/main")
    ahead, behind = counts
    if behind > 0:
        raise RuntimeError(f"[push] push/main is {behind} behind origin/main - run sync first")
    if ahead == 0:
        print("[push] nothing to push (push/main == origin/main)")
        return
    print(f"[push] pushing {ahead} commit(s) to origin/main (fast-forward only)")
    git(push, "push", "origin", "main:main", "--no-force")
    print("[push] done")


def cmd_status(base: Path) -> int:
    clones = ensure_clones(base)
    rc = 0
    for clone in clones:
        head = rev(clone, "HEAD") or "?"
        origin_main = rev(clone, "origin/main") or "?"
        dirty = " dirty" if is_dirty(clone) else ""
        kind = "work" if clone.has_worktree else "mirror"
        print(f"{clone.name:12s} [{kind:6s}] HEAD={head[:7]} origin/main={origin_main[:7]}{dirty}")
        if clone.has_worktree:
            counts = ahead_behind(clone, "main", "origin/main")
            if counts:
                ahead, behind = counts
                if ahead or behind:
                    print(f"{'':12s}         ahead={ahead} behind={behind}")
                    rc = 1
    return rc


def main() -> int:
    parser = argparse.ArgumentParser(description="Cross-clone pipeline (settings/push/persistent)")
    parser.add_argument("--base", type=Path, default=None, help="clone base directory")
    parser.add_argument("--status", action="store_true", help="show clone state and exit")
    parser.add_argument(
        "--phase",
        choices=["fetch", "mirror", "sync", "gates", "push"],
        help="run a single phase",
    )
    parser.add_argument("--rebuild", action="store_true", help="recreate missing clones")
    parser.add_argument("--skip-gates", action="store_true", help="skip the gate phase")
    args = parser.parse_args()

    base = args.base or Path(os.environ.get("CROSS_HOME", DEFAULT_BASE))
    clones = ensure_clones(base)

    if args.status:
        return cmd_status(base)

    if args.skip_gates:
        phases = [args.phase] if args.phase else ["fetch", "mirror", "sync", "push"]
    else:
        phases = [args.phase] if args.phase else ["fetch", "mirror", "sync", "gates", "push"]
    for phase in phases:
        if phase == "fetch":
            phase_fetch(clones)
        elif phase == "mirror":
            phase_mirror(clones)
        elif phase == "sync":
            phase_sync(clones)
        elif phase == "gates":
            phase_gates(clones)
        elif phase == "push":
            phase_push(clones)
    print("cross pipeline: OK")
    return 0


if __name__ == "__main__":
    sys.exit(main())
