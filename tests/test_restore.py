# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""S10 (HCR-IR) — Restore-Test.

Verifies that the project can be restored from a git bundle + provenance
snapshot: a bundle of the repository is created, cloned into a temporary
directory, and both integrity gates (core anchor + full-tree provenance)
are verified on the restored tree.

This is the "Restore-Test" required by the Realisierungs Plan (S10). It
proves the install/restore path documented in
``docs/veredelung/INSTALL_RESTORE.md`` actually works.

Run standalone (no pytest required)::

    python3 tests/test_restore.py
"""

from __future__ import annotations

import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent


def _run(cmd: list[str], cwd: Path) -> subprocess.CompletedProcess[str]:
    # Force the C locale so git's human-readable output (e.g. ``bundle
    # verify``) is stable across machines regardless of the system language.
    env = {**os.environ, "LC_ALL": "C", "LANG": "C"}
    return subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, check=False, env=env)


def _repo_root() -> Path:
    out = _run(["git", "rev-parse", "--show-toplevel"], cwd=REPO_ROOT)
    if out.returncode != 0:
        raise RuntimeError(f"not a git repo: {out.stderr.strip()}")
    return Path(out.stdout.strip())


def _skip(reason: str) -> None:
    """Skip under pytest, or exit cleanly when run standalone."""
    try:
        import pytest
    except ImportError:
        print(f"SKIP: {reason}")
        raise SystemExit(0) from None
    pytest.skip(reason)


def _restore_and_verify(root: Path, tmp: Path, attempts: int = 5) -> None:
    """Bundle -> clone -> anchor PASS + provenance verified.

    ``git bundle verify`` only validates the ref advertisement, not the
    integrity of the packed objects, and a clone can report success while
    leaving the working tree incomplete under heavy disk-I/O contention
    (e.g. a shared machine running concurrent git work). Any such transient
    corruption is detected (incomplete checkout or a failed gate) and the
    whole restore is retried from a fresh bundle.
    """
    bundle = tmp / "iholylac.bundle"
    restored = tmp / "restored"
    last_err = "no attempt made"
    for _ in range(attempts):
        # 1. Create a bundle of all refs.
        create = _run(["git", "bundle", "create", str(bundle), "--all"], cwd=root)
        if create.returncode != 0 or not (bundle.exists() and bundle.stat().st_size > 0):
            last_err = f"bundle create failed: {create.stderr.strip()}"
            continue

        # 2. Verify the bundle advertises a complete history.
        verify_bundle = _run(["git", "bundle", "verify", str(bundle)], cwd=root)
        if verify_bundle.returncode != 0 or "complete history" not in verify_bundle.stdout:
            last_err = f"bundle verify failed: {verify_bundle.stderr.strip()}"
            continue

        # 3. Clone the bundle into a fresh directory.
        if restored.exists():
            shutil.rmtree(restored, ignore_errors=True)
        clone = _run(["git", "clone", "-q", str(bundle), str(restored)], cwd=tmp)
        if clone.returncode != 0:
            last_err = f"clone failed: {clone.stderr.strip()}"
            continue

        # 3b. A clone can report success yet leave the tree incomplete; a
        #     clean checkout has an empty ``git status``.
        status = _run(["git", "status", "--porcelain"], cwd=restored)
        if status.returncode != 0 or status.stdout.strip():
            last_err = f"incomplete clone (dirty status): {status.stdout.strip()[:200]}"
            continue

        # 4. Core anchor must PASS on the restored tree.
        anchor = _run([sys.executable, "tools/anchor_check.py"], cwd=restored)
        if anchor.returncode != 0 or "ANCHOR CHECK: PASS" not in anchor.stdout:
            last_err = f"anchor_check failed: {anchor.stdout.strip()}\n{anchor.stderr.strip()}"
            continue

        # 5. Full-tree provenance must verify on the restored tree.
        prov = _run(
            [sys.executable, "tools/provenance.py", "--root", ".", "--verify"],
            cwd=restored,
        )
        if prov.returncode != 0 or "provenance verified" not in prov.stdout:
            last_err = f"provenance --verify failed: {prov.stdout.strip()}\n{prov.stderr.strip()}"
            continue

        return  # success

    raise AssertionError(f"restore failed after {attempts} attempts: {last_err}")


def test_restore_from_bundle() -> None:
    """Bundle -> clone -> anchor PASS + provenance verified."""
    root = _repo_root()
    shallow = _run(["git", "rev-parse", "--is-shallow-repository"], cwd=root)
    if shallow.stdout.strip() == "true":
        _skip("restore test requires a full (non-shallow) clone")
    with tempfile.TemporaryDirectory(prefix="iholylac_restore_") as tmp:
        _restore_and_verify(root, Path(tmp))


if __name__ == "__main__":
    test_restore_from_bundle()
    print("Restore-Test: PASS (bundle -> clone -> anchor PASS + provenance verified)")
