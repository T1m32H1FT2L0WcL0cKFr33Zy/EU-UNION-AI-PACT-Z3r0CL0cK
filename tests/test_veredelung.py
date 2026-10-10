# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests for the veredelung add-on-only rule (HCR-VE, S8).

Covers:
* the add-on-only rule (discovery, explicit additive interface), and
* the required negative test: a change to a protected path
  (``src/mesh/policy_engine.py``) makes the anchor check FAIL (CI red).
"""

from __future__ import annotations

import importlib.util
import json
import shutil
import sys
from pathlib import Path

from veredelung import discover_modules
from veredelung.base import Contribution, VeredelungModule

ROOT = Path(__file__).resolve().parents[1]


def _load_anchor_check():
    """Load tools/anchor_check.py as a module (tools/ is not a package)."""
    path = ROOT / "tools" / "anchor_check.py"
    spec = importlib.util.spec_from_file_location("anchor_check_under_test", path)
    module = importlib.util.module_from_spec(spec)
    sys.modules["anchor_check_under_test"] = module
    spec.loader.exec_module(module)
    return module


# ---------------------------------------------------------------------------
# Add-on-only rule: discovery + explicit additive interface
# ---------------------------------------------------------------------------
def test_discover_finds_example_module():
    """discover_modules() finds the example module in src/veredelung/."""
    modules = discover_modules()
    assert "anchor_status" in modules
    module = modules["anchor_status"]
    assert isinstance(module, VeredelungModule)
    assert module.validate() is True


def test_module_contributions_are_additive():
    """A module's contributions are well-formed and additive."""
    module = discover_modules()["anchor_status"]
    contributions = module.contributes()
    assert len(contributions) >= 1
    for contribution in contributions:
        assert isinstance(contribution, Contribution)
        assert contribution.kind and contribution.name and contribution.description


def test_interface_has_no_modify_surface():
    """The add-on-only rule is structural: the interface exposes
    contributes()/validate() but no modify()/override() surface."""
    assert hasattr(VeredelungModule, "contributes")
    assert hasattr(VeredelungModule, "validate")
    assert not hasattr(VeredelungModule, "modify")
    assert not hasattr(VeredelungModule, "override")


# ---------------------------------------------------------------------------
# Negative test: protected-path change -> anchor_check FAIL (CI red)
# ---------------------------------------------------------------------------
def _build_temp_repo(tmp_path: Path) -> Path:
    """Copy the anchor + all protected files into a temp dir (preserving
    structure) so verify_anchor can run against it in isolation."""
    anchor_file = ROOT / "docs" / "veredelung" / "core_anchor.json"
    anchor = json.loads(anchor_file.read_text(encoding="utf-8"))

    dest_anchor = tmp_path / "docs" / "veredelung" / "core_anchor.json"
    dest_anchor.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(anchor_file, dest_anchor)

    for rel in anchor["protected_paths"]:
        src = ROOT / rel
        dest = tmp_path / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dest)
    return tmp_path


def test_protected_path_change_fails_anchor_check(tmp_path):
    """Negativtest: a change to src/mesh/policy_engine.py makes the anchor
    check FAIL (CI red)."""
    anchor_check = _load_anchor_check()
    repo = _build_temp_repo(tmp_path)

    # Baseline: the untouched copy passes.
    assert anchor_check.verify_anchor(repo) == 0

    # Modify a protected path.
    target = repo / "src" / "mesh" / "policy_engine.py"
    original = target.read_bytes()
    target.write_bytes(original + b"\n# veredelung: unauthorized core change\n")

    # The anchor check must now FAIL.
    assert anchor_check.verify_anchor(repo) == 1

    # Restore (defensive; tmp_path is discarded by pytest anyway).
    target.write_bytes(original)
