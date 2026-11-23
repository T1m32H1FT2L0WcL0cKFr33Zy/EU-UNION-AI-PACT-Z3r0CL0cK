# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Regression tests proving every Wave-1 33-agent security & bug fix works."""

from __future__ import annotations

import asyncio
from dataclasses import replace
from decimal import Decimal
from pathlib import Path

import pytest

from agentic_grid.discovery import verify_repo
from ai_skill_fabric.storage import StorageController
from arch_pipeline.validation import _check_type
from compliance.guard import WriteBlockedError, guarded_write
from compliance.open_compliance.compliance_gate import ComplianceGate, GateContext, GateDecision
from compliance.open_compliance.product_id_mapping import _FIGI_RE
from datacenter.evidence_lanes import Assertion, Evidence, EvidenceLanes, SourceKind
from finance.api import _check_api_access, _scan
from finance.api_credentials import _KNOWN_SERVICES
from finance.connectors.system_connectors import (
    MockAuditConnector,
    MockBankConnector,
    MockExchangeConnector,
    MockIdentityConnector,
)
from finance.datapipe.registry import SourcePolicy
from finance.identity_service import authenticate, authorize, register_user
from finance.kdb import AuditTable
from finance.ma_tis import NautilusFixExecution, OrderSide, OrderType, RiskManagement
from finance.models import KycLevel, PaymentType, Wallet, WalletStatus
from finance.payment_engine import create_payment, route_payment
from finance.settlement import SettlementRequest, run_settlement
from finance.since import since
from finance.wallet_service import confirm_pos_payment
from htktc.asset_resilience import KillSwitch, RwaAsset, RwaKind
from htktc.portal_mesh import PortalMesh
from spatial_state_machine.machine import (
    AssetState,
    BlockContainer,
    CheckKind,
    CheckResult,
    PhysicalAsset,
)


def test_no_hardcoded_docker_pat_in_known_services() -> None:
    assert "DOCKER_HUB_TOKEN" in _KNOWN_SERVICES
    assert not any(s.startswith("dckr_pat_") for s in _KNOWN_SERVICES)


def test_guard_blocks_dotdot_traversal_and_directory_prefix(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.chdir(tmp_path)
    tricky = tmp_path / "src" / "compliance" / "sub" / ".." / "guard.py"
    with pytest.raises(WriteBlockedError):
        guarded_write(
            tricky,
            "x",
            "test",
            "actor",
            protected_paths=["src/compliance"],
        )


def test_storage_controller_blocks_traversal_and_unsafe_nfs(tmp_path: Path) -> None:
    ctrl = StorageController(str(tmp_path))
    with pytest.raises(ValueError, match="traversal"):
        ctrl.path("..", "etc", "passwd")
    with pytest.raises(ValueError, match="Invalid NFS"):
        ctrl.mount_nfs("srv;rm -rf /", "/export", "/mnt/test")


def test_kdb_audit_guard_detects_row_tampering() -> None:
    table = AuditTable()
    table.append({"event": "deposit", "amount": 100})
    table.append({"event": "settle", "amount": 100})
    assert table.audit_guard()["verified"] is True

    table.rows[0]["payload"] = {"event": "deposit", "amount": 999999}
    assert table.audit_guard()["verified"] is False


def test_payment_and_wallet_reject_nan_inf_currency_mismatch_and_frozen_target() -> None:
    with pytest.raises(ValueError):
        create_payment("p-nan", PaymentType.SEPA, float("nan"), "EUR", "a", "b")
    with pytest.raises(ValueError):
        create_payment("p-inf", PaymentType.SEPA, float("inf"), "EUR", "a", "b")

    wallets = {
        "a": Wallet(wallet_id="a", owner_id="u1", currency="EUR", balance=500.0),
        "b": Wallet(wallet_id="b", owner_id="u2", currency="USD", balance=0.0),
        "c": Wallet(
            wallet_id="c",
            owner_id="u3",
            currency="EUR",
            balance=0.0,
            status=WalletStatus.FROZEN,
        ),
    }
    p_fx = create_payment("p-fx", PaymentType.INTERNAL, 10.0, "EUR", "a", "b")
    with pytest.raises(ValueError, match="currency"):
        route_payment(p_fx, wallets)

    p_frozen_dst = create_payment("p-frz", PaymentType.INTERNAL, 10.0, "EUR", "a", "c")
    with pytest.raises(ValueError, match="Target wallet"):
        route_payment(p_frozen_dst, wallets)

    with pytest.raises(ValueError):
        confirm_pos_payment("a", "pos://a/nan/EUR", wallets, "p-qr-nan")


def test_suspended_user_cannot_authenticate_or_authorize() -> None:
    user = register_user("u1", "u@example.org", "+49", "sha256:abc")
    suspended = replace(user, status="SUSPENDED")
    assert authenticate(suspended, "sha256:abc") is False
    assert authorize(suspended, KycLevel.LEVEL_1) is False


def test_since_handles_total_loss_without_complex_error() -> None:
    res = since([("2026-01-01", 100.0), ("2026-07-01", 0.0)], reference_date="2026-01-01")
    assert res.cumulative_return == -1.0
    assert res.annualized_return == -1.0


def test_ma_tis_rejects_unpriced_market_order() -> None:
    risk = RiskManagement(max_position_notional=1000.0)
    unpriced = NautilusFixExecution(
        broker_id="b",
        fix_session_id="s",
        symbol="AAPL",
        side=OrderSide.BUY,
        order_type=OrderType.MARKET,
        quantity=10.0,
        price=None,
    )
    assert risk.validate_order(unpriced, 0.0) is False


def test_settlement_blocks_high_risk_and_anchors_ledger_hash() -> None:
    blocked = run_settlement(
        SettlementRequest(
            asset_id="asset-risk-001",
            amount=100.0,
            currency="EUR",
            country_code="DE",
            owner_id="owner-1",
        )
    )
    assert blocked.status == "REJECTED"

    ok = run_settlement(
        SettlementRequest(
            asset_id="asset-clean-001",
            amount=100.0,
            currency="EUR",
            country_code="DE",
            owner_id="owner-1",
        )
    )
    assert ok.status == "COMPLETED"
    assert ok.iso20022_message["CreDtTm"] != "2026-06-26T00:00:00Z"
    assert len(str(ok.iso20022_message["LedgerHash"])) == 64


def test_api_scan_inline_and_path_traversal_and_auth(monkeypatch: pytest.MonkeyPatch) -> None:
    inline = _scan({"source": "def trade_order():\n    return 1\n"})
    assert inline["source_path"] == "<inline>"
    assert inline["metadata"]["inline"] is True

    with pytest.raises(ValueError, match="repository root"):
        _scan({"path": "../../etc"})

    monkeypatch.setenv("FINANCE_API_TOKEN", "test-secret-token")
    ok_bad, code_bad, _ = _check_api_access("Bearer wrong", "test-client-1")
    assert ok_bad is False and code_bad == 401
    ok_good, code_good, _ = _check_api_access("Bearer test-secret-token", "test-client-1")
    assert ok_good is True and code_good == 200


def test_source_policy_blocks_userinfo_spoofing() -> None:
    policy = SourcePolicy.default()
    assert policy.classify("https://github.com@evil.example/repo") is None
    assert policy.classify("https://github.com/org/repo") is not None


def test_mock_connectors_enforce_invariants() -> None:
    ex = MockExchangeConnector()
    assert ex.send({}).status.value == "ERROR"
    bank = MockBankConnector()
    bank.open_account("DE1", 100.0)
    assert bank.transfer("DE1", "DE2", -50.0).status.value == "ERROR"
    assert bank.transfer("DE1", "DE2", float("nan")).status.value == "ERROR"

    suspended = replace(register_user("u", "u@e.org", "1", "h"), status="SUSPENDED")
    assert MockIdentityConnector("mock_identity").verify(suspended).data["verified"] is False

    audit_conn = MockAuditConnector()
    audit_conn.log_event({"x": 1})
    exported = audit_conn.export().data["events"]
    exported.append({"tampered": True})
    assert len(audit_conn.export().data["events"]) == 1


def test_compliance_gate_figi_validation_and_agentic_discovery() -> None:
    gate = ComplianceGate()
    res = gate.check(
        GateContext(
            sender_id="s1",
            receiver_id="r1",
            amount=Decimal("-100.0"),
            currency="EUR",
            source_jurisdiction="DE",
            target_jurisdiction="FR",
            asset_type="COMMERCIAL_TOKEN",
        )
    )
    assert res.decision == GateDecision.REJECTED
    assert _FIGI_RE.match("BBG000B9XRY4") is not None
    assert _check_type(True, "number") is False
    assert _check_type(True, "boolean") is True

    bad_repo = asyncio.run(verify_repo("--upload-pack=id"))
    assert bad_repo.exists is False and bad_repo.exit_code == 2


def test_htktc_spatial_and_evidence_lanes_invariants() -> None:
    ks = KillSwitch()
    for i in range(5):
        ks.multisig.approve("killswitch", f"trustee-{i}")
    asset = RwaAsset(token_id=1, kind=RwaKind.GPU, capacity_units=10.0, value_eur=1000.0)
    ks.trigger([asset], "drill")
    # Replay must be rejected because approval was consumed!
    with pytest.raises(PermissionError):
        ks.trigger([asset], "replay")

    mesh = PortalMesh.default()
    mesh.portals[0].ledger_events.append("rogue-event")
    assert mesh.deviation_of(mesh.portals[0]) == 1.0

    pa = PhysicalAsset(
        asset_id="pa1",
        name="demo",
        block=BlockContainer(block_id="b1", site="test-site", contents={"k": 1}),
    )
    for kind in CheckKind:
        pa.add_check(CheckResult(kind=kind, passed=True, detail="ok"))
    assert pa.validate() == AssetState.APPROVED
    assert pa.seal != ""
    pa.add_check(CheckResult(kind=CheckKind.SCHEMA, passed=False, detail="fail"))
    assert pa.validate() == AssetState.REJECTED
    assert pa.seal == ""

    lanes = EvidenceLanes(true_threshold=0.8)
    strong = Assertion(
        assertion_id="as-1",
        subject="dc-test",
        predicate="verified",
        value=True,
        evidence=[
            Evidence(
                evidence_id="e1",
                source_kind=SourceKind.INTERNAL,
                source_url="internal://test",
                observed_at="2026-11-23T00:00:00Z",
                weight=1.0,
            )
        ],
    )
    assert lanes.submit(strong) is True
    assert "as-1" in lanes.true_state()
    weak = Assertion(
        assertion_id="as-1",
        subject="dc-test",
        predicate="verified",
        value=False,
        evidence=[],
    )
    assert lanes.submit(weak) is False
    assert "as-1" not in lanes.true_state()
