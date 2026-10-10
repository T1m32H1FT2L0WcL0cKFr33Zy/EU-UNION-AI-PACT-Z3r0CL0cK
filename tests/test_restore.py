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

import subprocess
import sys
import tempfile
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent


def _run(cmd: list[str], cwd: Path) -> subprocess.CompletedProcess[str]:
    return subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, check=False)


def _repo_root() -> Path:
    out = _run(["git", "rev-parse", "--show-toplevel"], cwd=REPO_ROOT)
    if out.returncode != 0:
        raise RuntimeError(f"not a git repo: {out.stderr.strip()}")
    return Path(out.stdout.strip())


def test_restore_from_bundle() -> None:
    """Bundle -> clone -> anchor PASS + provenance verified."""
    root = _repo_root()
    with tempfile.TemporaryDirectory(prefix="iholylac_restore_") as tmp:
        tmp = Path(tmp)
        bundle = tmp / "iholylac.bundle"

        # 1. Create a bundle of all refs.
        create = _run(["git", "bundle", "create", str(bundle), "--all"], cwd=root)
        assert create.returncode == 0, f"bundle create failed: {create.stderr}"
        assert bundle.exists() and bundle.stat().st_size > 0

        # 2. Verify the bundle is complete.
        verify_bundle = _run(["git", "bundle", "verify", str(bundle)], cwd=root)
        assert verify_bundle.returncode == 0, f"bundle verify failed: {verify_bundle.stderr}"
        assert "complete history" in verify_bundle.stdout

        # 3. Clone the bundle into a fresh directory.
        restored = tmp / "restored"
        clone = _run(["git", "clone", "-q", str(bundle), str(restored)], cwd=tmp)
        assert clone.returncode == 0, f"clone failed: {clone.stderr}"
        assert (restored / "tools" / "anchor_check.py").exists()

        # 4. Core anchor must PASS on the restored tree.
        anchor = _run([sys.executable, "tools/anchor_check.py"], cwd=restored)
        assert anchor.returncode == 0, (
            f"anchor_check failed on restored repo:\n{anchor.stdout}\n{anchor.stderr}"
        )
        assert "ANCHOR CHECK: PASS" in anchor.stdout

        # 5. Full-tree provenance must verify on the restored tree.
        prov = _run(
            [sys.executable, "tools/provenance.py", "--root", ".", "--verify"],
            cwd=restored,
        )
        assert prov.returncode == 0, (
            f"provenance --verify failed on restored repo:\n{prov.stdout}\n{prov.stderr}"
        )
        assert "provenance verified" in prov.stdout


if __name__ == "__main__":
    test_restore_from_bundle()
    print("Restore-Test: PASS (bundle -> clone -> anchor PASS + provenance verified)")
