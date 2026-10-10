# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests for the external system connector layer."""

from __future__ import annotations

from finance import connectors, models


def test_default_registry_lists_all_connectors() -> None:
    registry = connectors.get_default_registry()
    names = registry.list()
    assert names == [
        "mock_audit",
        "mock_bank",
        "mock_compliance",
        "mock_exchange",
        "mock_identity",
    ]


def test_connector_health() -> None:
    registry = connectors.get_default_registry()
    health = registry.health_all()
    for name, result in health.items():
        assert result.status == connectors.ConnectorStatus.OK, name


def test_exchange_quote_and_order() -> None:
    exchange = connectors.MockExchangeConnector()
    quote = exchange.get_quote("BTC-EUR")
    assert quote.status == connectors.ConnectorStatus.OK
    assert quote.data["symbol"] == "BTC-EUR"

    order = exchange.place_order({"order_id": "o-1", "symbol": "BTC-EUR", "amount": 1.0})
    assert order.status == connectors.ConnectorStatus.OK
    assert order.data["order_id"] == "o-1"

    settled = exchange.settle_order("o-1")
    assert settled.status == connectors.ConnectorStatus.OK
    assert settled.data["status"] == "SETTLED"


def test_bank_transfer() -> None:
    bank = connectors.MockBankConnector()
    bank.open_account("DE123", 100.0)
    bank.open_account("DE456", 0.0)
    result = bank.transfer("DE123", "DE456", 50.0)
    assert result.status == connectors.ConnectorStatus.OK
    assert bank.get_balance("DE123").data["balance"] == 50.0
    assert bank.get_balance("DE456").data["balance"] == 50.0


def test_identity_verify_and_authenticate() -> None:
    user = models.User(
        user_id="u-1",
        email="a@b.com",
        phone="123",
        password_hash="h1",
    )
    identity = connectors.MockIdentityConnector("mock_identity")
    verified = identity.verify(user)
    assert verified.status == connectors.ConnectorStatus.OK
    assert verified.data["verified"] is True

    auth = identity.authenticate(user, "h1")
    assert auth.status == connectors.ConnectorStatus.OK
    assert auth.data["authenticated"] is True


def test_compliance_screen() -> None:
    compliance = connectors.MockComplianceConnector("mock_compliance")
    result = compliance.screen("entity-1", "p-1")
    assert result.status == connectors.ConnectorStatus.OK
    assert "risk_score" in result.data


def test_audit_log_and_export() -> None:
    audit = connectors.MockAuditConnector()
    audit.log_event({"action": "TEST", "actor": "system"})
    exported = audit.export()
    assert exported.status == connectors.ConnectorStatus.OK
    assert len(exported.data["events"]) == 1


def test_registry_get_missing() -> None:
    registry = connectors.get_default_registry()
    try:
        registry.get("missing")
        raise AssertionError("Expected KeyError")
    except KeyError as exc:
        assert "missing" in str(exc)
