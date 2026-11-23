# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests for the Visual Trust Audit Engine, SVG Seal & README Updater (SVG-01..05, DOC-01..02)."""

from __future__ import annotations

import importlib.util
import json
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Any

import pytest


def _load_visual_trust() -> Any:
    path = Path(__file__).resolve().parent.parent / "tools" / "generate_visual_trust.py"
    spec = importlib.util.spec_from_file_location("generate_visual_trust", path)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module


gvt = _load_visual_trust()


def test_svg01_to_svg03_status_colors_and_honesty() -> None:
    """SVG-01/02/03: Green only when all PASS; FAIL -> red; PENDING/SKIPPED -> never VERIFIED."""
    all_pass = [
        gvt.GateCheck("DEN-001", "EU Act", "DENY", "eu_act", "PASS", "ok"),
        gvt.GateCheck("SEC-001", "Auth", "VERIFY", "pytest", "PASS", "ok"),
        gvt.GateCheck("ISO-001", "Anchor", "ISOLATE", "anchor", "PASS", "ok"),
        gvt.GateCheck("PRV-001", "Sums", "PROVE", "sha256", "PASS", "ok"),
    ]
    assert gvt.compute_overall_status(all_pass) == "VERIFIED"

    partial_checks = [
        gvt.GateCheck("ISO-001", "Anchor", "ISOLATE", "anchor", "PASS", "ok"),
        gvt.GateCheck("AUD-001", "Gitleaks", "DENY", "gitleaks", "PENDING", "pending"),
    ]
    assert gvt.compute_overall_status(partial_checks) == "PARTIAL"
    layers = gvt.compute_layer_statuses(partial_checks)
    assert layers["ISOLATE"] == "PASS"
    assert layers["DENY"] == "PENDING"

    failing_checks = [
        gvt.GateCheck("ISO-001", "Anchor", "ISOLATE", "anchor", "PASS", "ok"),
        gvt.GateCheck("SEC-002", "Negative", "VERIFY", "pytest", "FAIL", "1 failed"),
    ]
    assert gvt.compute_overall_status(failing_checks) == "FAIL"
    assert gvt.compute_layer_statuses(failing_checks)["VERIFY"] == "FAIL"

    # SVG-05: Commit mismatch forces UNVERIFIED even if checks passed.
    assert gvt.compute_overall_status(all_pass, commit_mismatch=True) == "UNVERIFIED"


def test_svg04_sanitization_blocks_scripts_and_remote_urls() -> None:
    """SVG-04: Disallowed script tags or remote URLs must raise ValueError."""
    with pytest.raises(ValueError, match="script"):
        gvt.validate_svg_clean('<svg xmlns="http://www.w3.org/2000/svg"><script>x()</script></svg>')
    with pytest.raises(ValueError, match="remote URL"):
        gvt.validate_svg_clean(
            '<svg xmlns="http://www.w3.org/2000/svg"><image href="https://evil.example/a.png"/></svg>'
        )


def test_doc01_doc02_idempotency_manifest_and_tamper_detection(tmp_path: Path) -> None:
    """DOC-01 missing markers fail; DOC-02 repeated run is idempotent; tamper fails verify."""
    (tmp_path / "security-modules.json").write_text(
        json.dumps({"modules": [{"id": "m1", "layer": "DENY", "path": "README.md"}]}),
        encoding="utf-8",
    )
    readme = tmp_path / "README.md"
    readme.write_text("# No markers here\n", encoding="utf-8")
    with pytest.raises(ValueError, match="marker"):
        gvt.update_readme_markers(readme, "audit", "neg", strict_markers=True)

    # Restore valid markers and run twice with identical timestamp -> byte-identical output.
    readme.write_text(
        f"# Demo\n\nManual paragraph untouched.\n\n{gvt.NEG_START}\nold\n{gvt.NEG_END}\n\n"
        f"{gvt.AUDIT_START}\nold\n{gvt.AUDIT_END}\n",
        encoding="utf-8",
    )
    args = [
        "--root",
        str(tmp_path),
        "--skip-local-checks",
        "--timestamp-utc",
        "2026-11-23 04:00 UTC",
        "--update-readme",
    ]
    assert gvt.main(args) == 0
    first_readme = readme.read_text(encoding="utf-8")
    first_seal = (tmp_path / "docs" / "images" / "audit-seal.svg").read_text(encoding="utf-8")

    assert gvt.main(args) == 0
    assert readme.read_text(encoding="utf-8") == first_readme
    assert (tmp_path / "docs" / "images" / "audit-seal.svg").read_text(
        encoding="utf-8"
    ) == first_seal
    assert "Manual paragraph untouched." in first_readme

    # Validate XML SVGs and Phase 3 manifest / results schema.
    ET.fromstring(first_seal)
    ET.fromstring((tmp_path / "docs" / "images" / "architecture-layers.svg").read_text("utf-8"))

    results = json.loads(
        (tmp_path / "audit" / "evidence" / "audit-results.json").read_text("utf-8")
    )
    assert results["overall_status"] == "PARTIAL"
    assert all("check_id" in r and "evidence_verified" in r for r in results["results"])

    manifest = json.loads(
        (tmp_path / "audit" / "evidence" / "evidence-manifest.json").read_text("utf-8")
    )
    assert manifest["release_decision"] == "NOT APPROVED"
    assert manifest["missing_or_unverified_evidence"]

    # Checksum verification passes, then fails after 1-byte tamper.
    assert gvt.verify_checksums(tmp_path) == 0
    seal = tmp_path / "docs" / "images" / "audit-seal.svg"
    seal.write_text(first_seal + "<!-- tampered -->", encoding="utf-8")
    assert gvt.verify_checksums(tmp_path) == 1
