# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests for the Finance System modules derived from the source documents."""

from __future__ import annotations

import json
from collections.abc import Mapping

import pytest

from finance import (
    atomuhr,
    compliance_risk,
    crypto_fiat,
    identity_service,
    infrastructure,
    kdb,
    ledger_service,
    metrics,
    models,
    partner_service,
    payment_engine,
    portal,
    quantum,
    reporting_service,
    settlement,
    twin_taxi,
    valuation,
    wallet_service,
)

# ---------------------------------------------------------------------------
# Identity & Access
# ---------------------------------------------------------------------------


def test_register_user_and_kyc() -> None:
    user = identity_service.register_user("u-1", "alice@example.com", "+491234", "hash-1")
    assert user.user_id == "u-1"
    assert user.kyc_level == models.KycLevel.LEVEL_1

    verified = identity_service.verify_kyc(user, models.KycLevel.LEVEL_3)
    assert verified.kyc_level == models.KycLevel.LEVEL_3


def test_authenticate_and_authorize() -> None:
    user = identity_service.register_user("u-1", "alice@example.com", "+491234", "hash-1")
    assert identity_service.authenticate(user, "hash-1") is True
    assert identity_service.authenticate(user, "wrong") is False

    assert identity_service.authorize(user, models.KycLevel.LEVEL_1) is True
    assert identity_service.authorize(user, models.KycLevel.LEVEL_3) is False


def test_reset_password() -> None:
    user = identity_service.register_user("u-1", "alice@example.com", "+491234", "hash-1")
    updated = identity_service.reset_password(user, "hash-2")
    assert updated.password_hash == "hash-2"


# ---------------------------------------------------------------------------
# Payment Engine
# ---------------------------------------------------------------------------


def _wallets() -> Mapping[str, models.Wallet]:
    return {
        "w1": models.Wallet(wallet_id="w1", owner_id="u-1", currency="EUR", balance=100.0),
        "w2": models.Wallet(wallet_id="w2", owner_id="u-2", currency="EUR", balance=50.0),
    }


def test_payment_create_route_clear_settle_reverse() -> None:
    wallets = dict(_wallets())
    payment = payment_engine.create_payment(
        payment_id="p-1",
        type=models.PaymentType.INTERNAL,
        amount=30.0,
        currency="EUR",
        source="w1",
        target="w2",
    )
    assert payment.status == models.PaymentStatus.CREATED

    routed = payment_engine.route_payment(payment, wallets)
    assert routed.status == models.PaymentStatus.VALIDATED

    cleared = payment_engine.clear_payment(routed)
    assert cleared.status == models.PaymentStatus.CLEARED

    settled = payment_engine.settle_payment(cleared, wallets)
    assert settled.status == models.PaymentStatus.SETTLED
    assert wallets["w1"].balance == pytest.approx(70.0)
    assert wallets["w2"].balance == pytest.approx(80.0)

    reversed_payment = payment_engine.reverse_payment(settled, wallets)
    assert reversed_payment.status == models.PaymentStatus.REVERSED
    assert wallets["w1"].balance == pytest.approx(100.0)
    assert wallets["w2"].balance == pytest.approx(50.0)


def test_payment_compliance_block() -> None:
    wallets = dict(_wallets())
    payment = payment_engine.create_payment(
        payment_id="p-risk",
        type=models.PaymentType.INTERNAL,
        amount=10.0,
        currency="EUR",
        source="w1",
        target="w2",
    )
    payment = payment_engine.route_payment(payment, wallets)
    with pytest.raises(ValueError, match="compliance risk"):
        payment_engine.settle_payment(payment, wallets)


# ---------------------------------------------------------------------------
# Wallet & POS
# ---------------------------------------------------------------------------


def test_wallet_internal_transfer_and_pos() -> None:
    wallets = dict(_wallets())
    source, target, payment = wallet_service.internal_transfer(
        "w1", "w2", 20.0, "EUR", wallets, "p-2"
    )
    assert payment.status == models.PaymentStatus.SETTLED
    assert source.balance == pytest.approx(80.0)
    assert target.balance == pytest.approx(70.0)

    qr = wallet_service.generate_pos_qr("w2", 15.0, "EUR")
    pos_payment = wallet_service.confirm_pos_payment("w1", qr, wallets, "p-3")
    assert pos_payment.status == models.PaymentStatus.SETTLED
    assert wallets["w1"].balance == pytest.approx(65.0)
    assert wallets["w2"].balance == pytest.approx(85.0)


def test_wallet_withdraw() -> None:
    wallets = dict(_wallets())
    wallet, payment = wallet_service.withdraw("w1", "w2", 10.0, "EUR", wallets, "p-4")
    assert payment.status == models.PaymentStatus.SETTLED
    assert wallet.balance == pytest.approx(90.0)


# ---------------------------------------------------------------------------
# Partner & Contract
# ---------------------------------------------------------------------------


def test_partner_lifecycle() -> None:
    partner = partner_service.submit_partner("p-1", "Bank A", "DE123", models.PartnerType.BANK)
    assert partner.status == "PENDING"

    approved = partner_service.approve_partner(partner)
    assert approved.status == "ACTIVE"

    contract = partner_service.create_contract("c-1", "p-1", "SERVICE", "2026-01-01", "2027-01-01")
    assert contract.contract_id == "c-1"

    rotated = partner_service.rotate_api_key(approved, "secret-key")
    assert rotated.api_key_hash != ""

    report = partner_service.generate_partner_report(rotated)
    assert report["partner_id"] == "p-1"


# ---------------------------------------------------------------------------
# Ledger
# ---------------------------------------------------------------------------


def test_ledger_post_payment() -> None:
    payment = payment_engine.create_payment(
        payment_id="p-ledger",
        type=models.PaymentType.INTERNAL,
        amount=10.0,
        currency="EUR",
        source="w1",
        target="w2",
    )
    entries = ledger_service.post_payment(payment, {})
    assert len(entries) == 2
    assert entries[0].hash != ""
    assert entries[1].previous_hash == entries[0].hash


def test_ledger_reverse_payment() -> None:
    payment = payment_engine.create_payment(
        payment_id="p-ledger",
        type=models.PaymentType.INTERNAL,
        amount=10.0,
        currency="EUR",
        source="w1",
        target="w2",
    )
    entries = ledger_service.reverse_payment(payment, {})
    assert len(entries) == 2
    assert entries[0].hash != ""


# ---------------------------------------------------------------------------
# Compliance & Risk
# ---------------------------------------------------------------------------


def test_screen_entity() -> None:
    result = compliance_risk.screen_entity("u-1", "p-1")
    assert result["risk_score"] == 0.0
    assert result["flags"] == []

    risky = compliance_risk.screen_entity("u-1", "p-risk")
    assert risky["risk_score"] > 0.8


def test_compliance_case_and_freeze() -> None:
    case = compliance_risk.create_case("case-1", "AML", "p-1", "u-1", "large tx")
    assert case.status == "OPEN"

    reviewed = compliance_risk.review_case(case, "rev-1")
    assert reviewed.status == "REVIEWED"

    wallet = models.Wallet(wallet_id="w1", owner_id="u-1", currency="EUR", balance=10.0)
    frozen_case, frozen_wallet = compliance_risk.freeze(reviewed, wallet)
    assert frozen_case.status == "FROZEN"
    assert frozen_wallet.status == models.WalletStatus.FROZEN


def test_regulatory_report() -> None:
    case = compliance_risk.create_case("case-1", "AML", "p-1", "u-1", "large tx")
    report = compliance_risk.regulatory_report([case], "2026-01-01", "2026-12-31")
    assert report["total_cases"] == 1
    assert report["open_cases"] == 1


# ---------------------------------------------------------------------------
# Reporting & Analytics
# ---------------------------------------------------------------------------


def test_liquidity_report() -> None:
    wallets = [
        models.Wallet(wallet_id="w1", owner_id="u-1", currency="EUR", balance=100.0),
        models.Wallet(wallet_id="w2", owner_id="u-2", currency="EUR", balance=50.0),
        models.Wallet(wallet_id="w3", owner_id="u-3", currency="USD", balance=80.0),
    ]
    report = reporting_service.liquidity_report(wallets)
    assert report["EUR"] == 150.0
    assert report["USD"] == 80.0


def test_transaction_report() -> None:
    payments = [
        payment_engine.create_payment("p1", models.PaymentType.INTERNAL, 10.0, "EUR", "w1", "w2"),
        payment_engine.create_payment("p2", models.PaymentType.INTERNAL, 20.0, "EUR", "w1", "w2"),
    ]
    payments[1] = payment_engine.clear_payment(payments[1])
    counts = reporting_service.transaction_report(payments)
    assert counts["CREATED"] == 1
    assert counts["CLEARED"] == 1


def test_audit_export() -> None:
    payment = payment_engine.create_payment(
        "p1", models.PaymentType.INTERNAL, 10.0, "EUR", "w1", "w2"
    )
    entries = ledger_service.post_payment(payment, {})
    exported = reporting_service.audit_export(entries)
    data = json.loads(exported)
    assert len(data) == 2


def test_kpi_dashboard() -> None:
    users = [models.User(user_id="u1", email="a@b", phone="1", password_hash="h")]
    partners = [object()]
    payments = [
        payment_engine.create_payment("p1", models.PaymentType.INTERNAL, 10.0, "EUR", "w1", "w2")
    ]
    wallets = [models.Wallet(wallet_id="w1", owner_id="u1", currency="EUR")]
    kpi = reporting_service.kpi_dashboard(users, partners, payments, wallets)
    assert kpi["users"] == 1
    assert kpi["payments"] == 1
    assert kpi["total_volume"] == 10.0


# ---------------------------------------------------------------------------
# Metrics & Valuation
# ---------------------------------------------------------------------------


def test_asset_return_since() -> None:
    series = [
        ("2024-01-01", 100.0),
        ("2024-01-02", 110.0),
        ("2024-01-03", 105.0),
    ]
    result = metrics.asset_return_since(series, "2024-01-01", kind="price")
    assert result.cumulative_return == pytest.approx(0.05)


def test_cumulative_return_from_returns() -> None:
    assert metrics.cumulative_return([0.10, -0.05, 0.10]) == pytest.approx(0.1495)


def test_valuation_methods() -> None:
    mc = valuation.market_cap(10.0, 1000.0)
    assert mc == 10000.0

    lmv = valuation.live_market_value(10.0, 1000.0, premium=0.1)
    assert lmv == pytest.approx(11000.0)

    fs = valuation.fractal_synergy(mc, lmv)
    assert fs == pytest.approx((mc * lmv) ** 0.5)


# ---------------------------------------------------------------------------
# Crypto-Fiat & Settlement
# ---------------------------------------------------------------------------


def test_crypto_fiat_transform() -> None:
    result = crypto_fiat.transform_crypto_to_fiat(
        asset_id="BTC",
        asset_amount=1.0,
        oracle_price=30000.0,
        ltv_ratio=0.5,
        kyc_ok=True,
        aml_ok=True,
    )
    assert result.status == "COMPLETED"
    assert result.fiat_amount == pytest.approx(15000.0)
    assert len(result.steps) == 9


def test_crypto_fiat_rejected() -> None:
    result = crypto_fiat.transform_crypto_to_fiat(
        asset_id="BTC",
        asset_amount=1.0,
        oracle_price=30000.0,
        ltv_ratio=0.5,
        kyc_ok=False,
        aml_ok=True,
    )
    assert result.status == "REJECTED"
    assert result.fiat_amount == 0.0


def test_settlement_pipeline() -> None:
    request = settlement.SettlementRequest(
        asset_id="asset-1",
        amount=1000.0,
        currency="EUR",
        country_code="DE",
        owner_id="u-1",
    )
    result = settlement.run_settlement(request)
    assert result.status == "COMPLETED"
    assert len(result.steps) == 9
    assert result.iso20022_message["TxId"] == "asset-1"


# ---------------------------------------------------------------------------
# TWIN TAXI
# ---------------------------------------------------------------------------


def test_twin_taxi_valuation() -> None:
    asset = twin_taxi.Asset(asset_id="a-1", price=10.0, shares=1000.0, premium=0.1)
    metrics = twin_taxi.evaluate_asset(asset)
    assert metrics["market_cap"] == 10000.0
    assert metrics["live_market_value"] == pytest.approx(11000.0)
    assert metrics["fractal_synergy"] == pytest.approx((10000.0 * 11000.0) ** 0.5)


def test_twin_taxi_trigger_and_freeze() -> None:
    asset = twin_taxi.Asset(asset_id="a-1", price=10.0, shares=1000.0)
    trigger = twin_taxi.check_trigger(asset, 5.0)
    assert trigger["triggered"] is True

    frozen = twin_taxi.freeze_asset(asset)
    assert frozen.frozen is True


def test_twin_taxi_cross_connect() -> None:
    a = twin_taxi.Asset(asset_id="a-1", price=10.0, shares=100.0)
    b = twin_taxi.Asset(asset_id="a-2", price=20.0, shares=200.0, premium=0.1)
    assert twin_taxi.cross_connect(a, b) > 0.0


def test_twin_taxi_audit() -> None:
    asset = twin_taxi.Asset(asset_id="a-1", price=10.0, shares=100.0)
    audit = twin_taxi.audit_asset(asset)
    assert audit["asset_id"] == "a-1"
    assert audit["frozen"] is False


# ---------------------------------------------------------------------------
# KDB+ / Quantum
# ---------------------------------------------------------------------------


def test_kdb_audit_table() -> None:
    table = kdb.AuditTable()
    row = table.append({"event": "tick", "price": 100.0})
    assert row["hash"] != ""
    guard = table.audit_guard()
    assert guard["row_count"] == 1


def test_quantum_amplitude_encode() -> None:
    state = quantum.amplitude_encode([1.0, 1.0], n_qubits=1)
    assert len(state) == 2
    assert state[0] == pytest.approx(1 / (2**0.5))
    assert state[1] == pytest.approx(1 / (2**0.5))

    with pytest.raises(ValueError):
        quantum.amplitude_encode([0.0, 0.0], n_qubits=1)


def test_native_quantum_project() -> None:
    state = quantum.amplitude_encode([1.0, 0.0], n_qubits=1)
    axis = quantum.amplitude_encode([1.0, 0.0], n_qubits=1)
    assert quantum.native_quantum_project(state, axis) == pytest.approx(1.0)


# ---------------------------------------------------------------------------
# Infrastructure & Portal
# ---------------------------------------------------------------------------


def test_pnia_registry() -> None:
    registry = infrastructure.PniaRegistry()
    db = registry.register("PNIA-001", "postgres", 5432, "db1")
    assert db.pnia_id == "PNIA-001"
    assert registry.get_route("PNIA-001") == "http://PNIA-001.internal-network:8080"
    creds = registry.generate_credentials("PNIA-001")
    assert creds["pnia_id"] == "PNIA-001"
    assert len(creds["api_key"]) == 64


def test_hnoss_portal_flow() -> None:
    p = portal.HnossPortal()
    req = p.create_access_request("acc-1", "user@example.com")
    assert req.status == "PENDING"

    token = p.generate_token("acc-1")
    assert p.confirm_email("acc-1", token) is True

    p.add_question_response("acc-1", "KYC", "verified")
    p.admin_review("acc-1", "admin-1")
    assert p.requests["acc-1"].status == "APPROVED"

    exported = p.export("acc-1")
    assert exported["email"] == "user@example.com"

    assert p.delete("acc-1") is True
    assert p.requests.get("acc-1") is None


# ---------------------------------------------------------------------------
# Atomuhr / ABC
# ---------------------------------------------------------------------------


def test_abc_constellation() -> None:
    assert atomuhr.ABC_CONSTELLATION[3]["letter"] == "C"
    assert atomuhr.ABC_CONSTELLATION[3]["principle"] == "Compliance"


def test_harmonization_clock() -> None:
    steps = list(atomuhr.harmonization_clock(start=0, cycles=1))
    assert steps == [0, 3, 6, 9, 7, 5, 6]


def test_compliance_moment() -> None:
    assert atomuhr.compliance_moment() == 27
