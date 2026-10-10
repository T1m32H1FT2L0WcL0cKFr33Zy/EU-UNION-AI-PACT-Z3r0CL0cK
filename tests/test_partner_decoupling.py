# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
from __future__ import annotations

import base64
import io
import json
import subprocess
import sys
import zipfile
from pathlib import Path

from finance.api_credentials import _is_decoupled, decode_omway_bundle
from finance.api_gateway import FinanceApiGateway
from finance.partners import PARTNER_REGISTRY, ProviderStatus

ROOT = Path(__file__).resolve().parent.parent


def test_gateway_exposes_active_partners_only() -> None:
    gateway = FinanceApiGateway.default()
    decoupled = next(
        partner for partner in PARTNER_REGISTRY if partner.status is ProviderStatus.DECOUPLED
    )

    assert decoupled.id not in gateway.endpoints
    assert set(gateway.endpoints) == {
        partner.id for partner in PARTNER_REGISTRY if partner.status is ProviderStatus.ACTIVE
    }
    assert decoupled.decoupled_reason is not None
    assert decoupled.decoupled_at is not None
    assert decoupled.id not in gateway.summary()


def test_gateway_configuration_uses_real_provider_env_vars(monkeypatch) -> None:
    for partner in PARTNER_REGISTRY:
        for env_var in partner.env_vars:
            monkeypatch.delenv(env_var, raising=False)

    gateway = FinanceApiGateway.default()
    assert not any(meta["configured"] for meta in gateway.endpoints.values())

    monkeypatch.setenv("nextcloud_dav", "configured")
    gateway = FinanceApiGateway.default()
    assert gateway.endpoints["nextcloud"]["configured"] is False

    monkeypatch.setenv("HolySacredSeeNextcloud", "configured")
    gateway = FinanceApiGateway.default()
    assert gateway.endpoints["nextcloud"]["configured"] is True


def test_credentials_skip_decoupled_bundle_member(tmp_path: Path, monkeypatch) -> None:
    archive_data = io.BytesIO()
    with zipfile.ZipFile(archive_data, "w") as archive:
        archive.writestr("DEUTSCHE_BOERSE_TOKEN", "retired-secret")
        archive.writestr("NORMAL_SERVICE_TOKEN", "normal-secret")
    bundle = base64.b64encode(archive_data.getvalue()).decode("ascii")

    monkeypatch.setenv("API_FINANCE_OMWAY", bundle)
    result = decode_omway_bundle(None, tmp_path)

    assert result["skipped_count"] == 1
    assert (tmp_path / "NORMAL_SERVICE_TOKEN").read_text() == "normal-secret"
    assert not (tmp_path / "DEUTSCHE_BOERSE_TOKEN").exists()
    assert "DEUTSCHE" not in json.dumps(result)


def test_credentials_short_codes_require_name_boundaries() -> None:
    assert _is_decoupled("D" + "7") is True
    assert _is_decoupled("T" + "7") is True
    assert _is_decoupled("T2" + "S") is True
    assert _is_decoupled("candidate_d7_export") is False
    assert _is_decoupled("candidate_t7_export") is False
    assert _is_decoupled("candidate_t2s_export") is False


def test_redactor_leaves_allowlisted_document_unchanged(tmp_path: Path) -> None:
    document = tmp_path / "docs" / "PARTNER_DECOUPLING.md"
    document.parent.mkdir()
    original = "Deutsche " + "Börse remains documented as decoupled.\n"
    document.write_text(original, encoding="utf-8")
    redactor = ROOT / "tools" / "redact_decoupled_partner.py"
    result = subprocess.run(
        [sys.executable, str(redactor), str(tmp_path)],
        capture_output=True,
        text=True,
        check=False,
    )
    assert result.returncode == 0
    assert "Redacted 0 files" in result.stdout
    assert document.read_text(encoding="utf-8") == original


def test_decouple_check_finds_forbidden_term_but_allows_policy_path(tmp_path: Path) -> None:
    scanner = ROOT / "tools" / "decouple_check.py"
    forbidden = "Eu" + "rex"
    (tmp_path / "bad.md").write_text(forbidden, encoding="utf-8")
    failed = subprocess.run(
        [sys.executable, str(scanner), str(tmp_path), "--json"],
        capture_output=True,
        text=True,
        check=False,
    )
    assert failed.returncode != 0
    assert "bad.md" in failed.stdout

    policy = tmp_path / "docs"
    policy.mkdir()
    (policy / "PARTNER_DECOUPLING.md").write_text(forbidden, encoding="utf-8")
    passed = subprocess.run(
        [sys.executable, str(scanner), str(tmp_path), "--json"],
        capture_output=True,
        text=True,
        check=False,
    )
    assert passed.returncode != 0
    assert "bad.md" in passed.stdout
    (tmp_path / "bad.md").unlink()
    passed = subprocess.run(
        [sys.executable, str(scanner), str(tmp_path), "--json"],
        capture_output=True,
        text=True,
        check=False,
    )
    assert passed.returncode == 0
    assert json.loads(passed.stdout)["findings"] == []


def test_index_builder_check_is_fixed_point(tmp_path: Path) -> None:
    (tmp_path / "docs").mkdir()
    (tmp_path / "sample.txt").write_text("one", encoding="utf-8")
    script = ROOT / "tools" / "index_builder.py"
    subprocess.run(
        [sys.executable, str(script), "--root", str(tmp_path)],
        check=True,
    )
    checked = subprocess.run(
        [sys.executable, str(script), "--root", str(tmp_path), "--check"],
        capture_output=True,
        text=True,
        check=False,
    )
    assert checked.returncode == 0
    (tmp_path / "sample.txt").write_text("two", encoding="utf-8")
    stale = subprocess.run(
        [sys.executable, str(script), "--root", str(tmp_path), "--check"],
        capture_output=True,
        text=True,
        check=False,
    )
    assert stale.returncode != 0
    assert "index out of date" in stale.stdout


def test_provenance_verify_reports_changed_path(tmp_path: Path) -> None:
    script = ROOT / "tools" / "provenance.py"
    (tmp_path / "sample.txt").write_text("one", encoding="utf-8")
    subprocess.run(
        [sys.executable, str(script), "--root", str(tmp_path), "--date", "2026-08-24"],
        check=True,
    )
    verified = subprocess.run(
        [sys.executable, str(script), "--root", str(tmp_path), "--verify"],
        capture_output=True,
        text=True,
        check=False,
    )
    assert verified.returncode == 0
    (tmp_path / "sample.txt").write_text("two", encoding="utf-8")
    changed = subprocess.run(
        [sys.executable, str(script), "--root", str(tmp_path), "--verify"],
        capture_output=True,
        text=True,
        check=False,
    )
    assert changed.returncode != 0
    assert "sample.txt" in changed.stdout
