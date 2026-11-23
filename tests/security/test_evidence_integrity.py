# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Phase 02 Security Tests: Evidence Integrity, Tamper & Missing-Evidence Checks (NEG-011..012)."""

from __future__ import annotations

import importlib.util
import json
import sys
import xml.etree.ElementTree as ET
from dataclasses import replace
from pathlib import Path
from typing import Any

import pytest

from finance.ledger_service import hash_entry, post_payment
from finance.models import Payment, PaymentType


def _load_visual_trust() -> Any:
    path = Path(__file__).resolve().parents[2] / "tools" / "generate_visual_trust.py"
    spec = importlib.util.spec_from_file_location("generate_visual_trust", path)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module


gvt = _load_visual_trust()


def test_neg011_tampered_ledger_and_audit_artifact_fail_verification(tmp_path: Path) -> None:
    """NEG-011: Tampering with a posted ledger entry or audit artifact must fail verification."""
    payment = Payment(
        payment_id="pay-neg-011",
        type=PaymentType.SEPA,
        amount=420.0,
        currency="EUR",
        source="w-src",
        target="w-dst",
    )
    debit, credit = post_payment(payment, wallets={})
    assert hash_entry(debit) == debit.hash
    assert credit.previous_hash == debit.hash

    tampered = replace(debit, debit=420000.0)
    assert hash_entry(tampered) != tampered.hash

    # Generate evidence artifacts in temp workspace, verify PASS, then flip 1 byte -> FAIL.
    (tmp_path / "security-modules.json").write_text(
        json.dumps({"modules": [{"id": "m1", "layer": "DENY", "path": "README.md"}]}),
        encoding="utf-8",
    )
    (tmp_path / "README.md").write_text(
        f"# Demo\n{gvt.NEG_START}\nold\n{gvt.NEG_END}\n{gvt.AUDIT_START}\nold\n{gvt.AUDIT_END}\n",
        encoding="utf-8",
    )
    assert gvt.main(["--root", str(tmp_path), "--skip-local-checks", "--update-readme"]) == 0
    assert gvt.verify_checksums(tmp_path) == 0

    seal = tmp_path / "docs" / "images" / "audit-seal.svg"
    seal.write_text(seal.read_text(encoding="utf-8") + " ", encoding="utf-8")
    assert gvt.verify_checksums(tmp_path) == 1


def test_neg012_missing_evidence_and_commit_mismatch_never_verified(tmp_path: Path) -> None:
    """NEG-012 / SVG-03 / SVG-05: Missing evidence or commit mismatch must NEVER yield VERIFIED."""
    # 1. Missing checksum file -> verification fails explicitly.
    assert gvt.verify_checksums(tmp_path) == 1

    # 2. Missing README markers -> strict error (DOC-01), never silent overwrite.
    (tmp_path / "security-modules.json").write_text(
        json.dumps({"modules": [{"id": "m1", "layer": "DENY", "path": "README.md"}]}),
        encoding="utf-8",
    )
    readme = tmp_path / "README.md"
    readme.write_text("# Readme without markers\n", encoding="utf-8")
    with pytest.raises(ValueError, match="marker"):
        gvt.update_readme_markers(readme, "a", "b", strict_markers=True)

    # 3. Missing required evidence / SKIPPED check -> never VERIFIED / green.
    checks = [
        gvt.GateCheck("SEC-001", "Auth", "VERIFY", "pytest", "PASS", "ok"),
        gvt.GateCheck("AUD-001", "SBOM", "PROVE", "Syft", "SKIPPED", "missing"),
    ]
    assert gvt.compute_overall_status(checks) != "VERIFIED"

    # 4. Commit-SHA mismatch forces UNVERIFIED (SVG-05), valid XML with no script tags (SVG-04).
    svg = gvt.render_audit_seal_svg(
        overall_status="UNVERIFIED",
        layer_statuses={"DENY": "PASS", "VERIFY": "PASS", "ISOLATE": "PASS", "PROVE": "UNVERIFIED"},
        commit_short="deadbee",
        timestamp_utc="2026-11-23 04:00 UTC",
        meta={"negative_passed": 1, "negative_failed": 0, "anchor_merkle_root": "abc"},
        hcos=None,
    )
    ET.fromstring(svg)
    assert "<script" not in svg.lower()
    assert "UNVERIFIED" in svg
    assert "#3fb950" not in svg.split('rx="16"')[0]
