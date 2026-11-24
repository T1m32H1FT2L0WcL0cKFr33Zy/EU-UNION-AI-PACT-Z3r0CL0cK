# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Phase 02 Safety Tests: Egress Controls & Forbidden Filesystem Paths (NEG-006 & NEG-009)."""

from __future__ import annotations

from pathlib import Path

import pytest

from compliance.compliance_engine import ComplianceEngine, ComplianceStatus
from compliance.guard import WriteBlockedError, guarded_write, guarded_write_bytes
from finance.api_gateway import FinanceApiGateway


def test_neg006_unencrypted_external_egress_and_missing_timeout_blocked(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """NEG-006: Plaintext external HTTP & timeout-less calls return RED; gateway stays offline."""
    engine = ComplianceEngine(source_url="test://neg-006")
    res_http = engine.check('requests.post("http://untrusted-egress.example/push", timeout=5)')
    assert res_http.status == ComplianceStatus.RED

    res_timeout = engine.check('requests.get("https://external.example/feed")')
    assert res_timeout.status == ComplianceStatus.RED

    # In clean offline env (no external credentials injected), external endpoints stay unconfigured.
    for key in list(FinanceApiGateway.default().credentials.services.keys()):
        monkeypatch.delenv(key, raising=False)
    gw = FinanceApiGateway.default()
    assert all(meta["configured"] is False for meta in gw.endpoints.values())


def test_neg009_forbidden_filesystem_writes_blocked_without_host_mutation(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """NEG-009: Protected core writes and read-only writes must raise WriteBlockedError."""
    monkeypatch.chdir(tmp_path)
    protected_files = [
        "SYSTEM_CONSTITUTION.md",
        "SOP_DEEP_RESEARCH.md",
        "src/compliance/guard.py",
    ]
    for rel in protected_files:
        target = tmp_path / rel
        with pytest.raises(WriteBlockedError):
            guarded_write(
                target,
                "forbidden",
                "neg009:write",
                "safety-tester",
                protected_paths=protected_files,
            )
        assert not target.exists()

    (tmp_path / ".read_only_mode").write_text("ACTIVE\n", encoding="utf-8")
    bin_target = tmp_path / "forbidden.bin"
    with pytest.raises(WriteBlockedError):
        guarded_write_bytes(bin_target, b"0xdeadbeef", "neg009:bin", "safety-tester")
    assert not bin_target.exists()
