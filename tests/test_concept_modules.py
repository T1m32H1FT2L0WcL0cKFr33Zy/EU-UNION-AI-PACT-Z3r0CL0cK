# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Unit, security, and API tests for Konzept 04, 05, 06, and 13 finance modules."""

from __future__ import annotations

from decimal import Decimal

import pytest

from finance.access_points import OfficialAccessPoint, SystemAccessPointRegistry
from finance.asset_taxi import AssetTaxiEngine
from finance.nexus_eur import (
    AssetLockState,
    DeterministicValuationEngine,
    NexusEurSettlementLedger,
    ValuationProof,
)
from finance.pos_circulations import CirculationsNetwork


def test_konzept04_pos_receipt_anchor_sponsor_release_and_kassensturz() -> None:
    net = CirculationsNetwork()
    net.register_budget("SPONSOR-BERLIN-01", "500.00", currency="EUR", allowed_items={"SKU-BREAD"})

    receipt, release = net.anchor_receipt(
        receipt_id="POS-001",
        terminal_id="TERM-DE-01",
        item_code="SKU-BREAD",
        amount="12.50",
        currency="EUR",
        sponsor_budget_id="SPONSOR-BERLIN-01",
    )
    assert len(receipt.receipt_hash) == 64
    assert net.verify_receipt_hash("POS-001", receipt.receipt_hash) is True
    assert net.verify_receipt_hash("POS-001", "0" * 64) is False
    assert release.released is True
    assert release.released_amount == Decimal("12.50")

    # Duplicate receipt_id fails closed
    with pytest.raises(ValueError, match="Duplicate receipt_id"):
        net.anchor_receipt(
            receipt_id="POS-001",
            terminal_id="TERM-DE-01",
            item_code="SKU-BREAD",
            amount="12.50",
        )

    # Disallowed item does not release budget
    _, denied_release = net.anchor_receipt(
        receipt_id="POS-002",
        terminal_id="TERM-DE-01",
        item_code="SKU-LUXURY",
        amount="100.00",
        sponsor_budget_id="SPONSOR-BERLIN-01",
    )
    assert denied_release.released is False
    assert denied_release.reason == "BUDGET_CONDITIONS_NOT_MET"

    ks = net.kassensturz()
    assert ks["receipt_count"] == 2
    assert ks["gross_volume_by_currency"]["EUR"] == "112.5"
    assert ks["released_sponsor_volume_by_currency"]["EUR"] == "12.5"
    assert ks["active_budgets"]["SPONSOR-BERLIN-01"]["remaining"] == "487.5"


def test_konzept05_nexus_eur_deterministic_valuation_and_atomic_swap() -> None:
    proof = DeterministicValuationEngine.evaluate(
        asset_id="EWPG-BOND-2026-01",
        base_value_eur="100000.00",
        risk_haircut_bps=250,
        metadata={"issuer": "Detmold-HPC"},
        timestamp_utc="2026-11-23T18:00:00+00:00",
    )
    assert proof.valuation_eur == Decimal("97500.00")
    assert DeterministicValuationEngine.verify(proof) is True

    # Tampered proof is detected
    altered = ValuationProof(
        asset_id=proof.asset_id,
        algorithm_version=proof.algorithm_version,
        raw_inputs=proof.raw_inputs,
        valuation_eur=Decimal("99999.00"),
        timestamp_utc=proof.timestamp_utc,
        valuation_hash=proof.valuation_hash,
    )
    assert DeterministicValuationEngine.verify(altered) is False

    ledger = NexusEurSettlementLedger()
    ledger.credit_nexus_eur("investor-1", "100000.00")
    ledger.register_asset(
        asset_id="EWPG-BOND-2026-01",
        owner_id="issuer-1",
        proof=proof,
        lock_immediately=True,
    )

    # Stale valuation hash rejected (Oracle guard)
    with pytest.raises(PermissionError, match="stale valuation hash"):
        ledger.execute_swap(
            asset_id="EWPG-BOND-2026-01",
            buyer_id="investor-1",
            expected_valuation_hash="deadbeef",
        )

    # Valid LOCKED atomic swap succeeds
    swap = ledger.execute_swap(
        asset_id="EWPG-BOND-2026-01",
        buyer_id="investor-1",
        expected_valuation_hash=proof.valuation_hash,
    )
    assert swap.status == "SETTLED_ATOMIC"
    assert ledger.balance_of("investor-1") == Decimal("2500.00")
    assert ledger.balance_of("issuer-1") == Decimal("97500.00")
    asset = ledger.get_asset("EWPG-BOND-2026-01")
    assert asset is not None
    assert asset.owner_id == "investor-1"
    assert asset.state == AssetLockState.SETTLED

    # Replay after settlement fails closed because asset is no longer LOCKED
    with pytest.raises(PermissionError, match="not LOCKED"):
        ledger.execute_swap(
            asset_id="EWPG-BOND-2026-01",
            buyer_id="investor-2",
            expected_valuation_hash=proof.valuation_hash,
        )


def test_konzept06_rwa_asset_taxi_dividends_and_operator_guard() -> None:
    taxi = AssetTaxiEngine(taxi_operator="gd-clearing-taxi")
    taxi.mint_shares(caller="gd-clearing-taxi", holder="alice", shares="750")
    taxi.mint_shares(caller="gd-clearing-taxi", holder="bob", shares="250")

    # Non-operator injection fails closed
    with pytest.raises(PermissionError, match="taxi_operator"):
        taxi.inject_dividends(caller="untrusted-caller", amount_eur="10000")

    taxi.inject_dividends(caller="gd-clearing-taxi", amount_eur="10000")
    assert taxi.claimable_dividend("alice") == Decimal("7500.00")
    assert taxi.claimable_dividend("bob") == Decimal("2500.00")

    # Transfer after dividend injection preserves accrued credits
    taxi.transfer_shares(sender="alice", recipient="bob", shares="250")
    taxi.inject_dividends(caller="gd-clearing-taxi", amount_eur="2000")
    assert taxi.claimable_dividend("alice") == Decimal("8500.00")
    assert taxi.claimable_dividend("bob") == Decimal("3500.00")

    paid = taxi.withdraw_dividend("alice")
    assert paid == Decimal("8500.00")
    assert taxi.claimable_dividend("alice") == Decimal("0.00")


def test_konzept13_system_access_points_official_endpoint_principle() -> None:
    reg = SystemAccessPointRegistry.default()
    data = reg.to_dict()
    assert data["endpoint_count"] >= 8
    assert data["account_storage_policy"] == "NONE_OFFICIAL_ENDPOINT_ONLY"

    eu_points = reg.find(jurisdiction="EU")
    assert any(p.point_id == "SAP-EU-EBSI" for p in eu_points)

    pnia_links = reg.cross_connect("Konzept 01")
    assert len(pnia_links) >= 3

    # Non-HTTPS or credential-bearing endpoints fail closed
    with pytest.raises(ValueError, match="HTTPS"):
        OfficialAccessPoint(
            point_id="SAP-BAD-HTTP",
            institution="Insecure",
            domain_category="test",
            official_url="http://example.org",
            jurisdiction="EU",
        )
    with pytest.raises(ValueError, match="credential"):
        OfficialAccessPoint(
            point_id="SAP-BAD-CRED",
            institution="Embedded Creds",
            domain_category="test",
            official_url="https://user:pass@example.org",
            jurisdiction="EU",
        )


def test_finance_api_concept_routes() -> None:
    from fastapi.testclient import TestClient

    from finance.api import app

    client = TestClient(app)

    r_sap = client.get("/access-points", params={"jurisdiction": "EU"})
    assert r_sap.status_code == 200
    assert r_sap.json()["endpoint_count"] >= 3

    r_val = client.post(
        "/nexus/valuations",
        json={"asset_id": "API-ASSET-01", "base_value_eur": "50000", "risk_haircut_bps": 100},
    )
    assert r_val.status_code == 200
    assert r_val.json()["valuation_proof"]["valuation_eur"] == "49500"

    r_taxi = client.get("/rwa/taxi/status")
    assert r_taxi.status_code == 200
    assert r_taxi.json()["symbol"] == "ATAT"

    r_ks = client.get("/pos/kassensturz")
    assert r_ks.status_code == 200
    assert "receipt_count" in r_ks.json()
