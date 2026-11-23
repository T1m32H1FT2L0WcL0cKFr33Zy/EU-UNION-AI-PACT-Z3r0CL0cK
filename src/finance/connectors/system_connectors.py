# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`finance.connectors` — External system connectors.

Provides abstract connectors and production-style mock connectors for exchanges,
banks, identity providers, compliance services and audit sinks. A central
registry enables dynamic lookup and health checks.

This module is the integration backbone for the Finance System: it defines the
interfaces to external systems without hardcoding credentials or vendor details.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from enum import Enum
from typing import Any

from finance.models import User


class ConnectorStatus(str, Enum):
    OK = "OK"
    ERROR = "ERROR"
    DISCONNECTED = "DISCONNECTED"


@dataclass
class ConnectorResult:
    """Return value of a connector operation."""

    status: ConnectorStatus
    data: dict[str, Any] = field(default_factory=dict)
    error: str = ""


class BaseConnector(ABC):
    """Abstract base class for external system connectors."""

    def __init__(self, name: str) -> None:
        self.name = name

    def health(self) -> ConnectorResult:
        """Return the connector health status."""
        return ConnectorResult(status=ConnectorStatus.OK)

    @abstractmethod
    def connect(self) -> ConnectorResult:
        """Establish the connection to the external system."""

    @abstractmethod
    def send(self, payload: dict[str, Any]) -> ConnectorResult:
        """Send a payload to the external system."""

    @abstractmethod
    def receive(self, query: dict[str, Any]) -> ConnectorResult:
        """Receive data from the external system."""

    @abstractmethod
    def close(self) -> ConnectorResult:
        """Close the connection."""


class MockExchangeConnector(BaseConnector):
    """Mock connector for a crypto or securities exchange."""

    def __init__(self, name: str = "mock_exchange") -> None:
        super().__init__(name)
        self._orders: dict[str, Any] = {}

    def connect(self) -> ConnectorResult:
        return ConnectorResult(status=ConnectorStatus.OK, data={"version": "1.0.0"})

    def send(self, payload: dict[str, Any]) -> ConnectorResult:
        order_id = str(payload.get("order_id", "")).strip()
        if not order_id:
            return ConnectorResult(
                status=ConnectorStatus.ERROR,
                error="Missing or empty order_id",
            )
        self._orders[order_id] = {**payload, "order_id": order_id, "status": "PLACED"}
        return ConnectorResult(
            status=ConnectorStatus.OK,
            data={"order_id": order_id, "status": "PLACED"},
        )

    def receive(self, query: dict[str, Any]) -> ConnectorResult:
        symbol = query.get("symbol", "")
        return ConnectorResult(
            status=ConnectorStatus.OK,
            data={"symbol": symbol, "bid": 99.5, "ask": 100.5},
        )

    def close(self) -> ConnectorResult:
        return ConnectorResult(status=ConnectorStatus.OK)

    def get_quote(self, symbol: str) -> ConnectorResult:
        return self.receive({"symbol": symbol})

    def place_order(self, order: dict[str, Any]) -> ConnectorResult:
        return self.send(order)

    def settle_order(self, order_id: str) -> ConnectorResult:
        order = self._orders.get(order_id)
        if not order:
            return ConnectorResult(
                status=ConnectorStatus.ERROR,
                error=f"Order {order_id} not found",
            )
        order["status"] = "SETTLED"
        return ConnectorResult(
            status=ConnectorStatus.OK,
            data={"order_id": order_id, "status": "SETTLED"},
        )


class MockBankConnector(BaseConnector):
    """Mock connector for a SEPA and Eurosystem settlement bank."""

    def __init__(self, name: str = "mock_bank") -> None:
        super().__init__(name)
        self._accounts: dict[str, float] = {}

    def connect(self) -> ConnectorResult:
        return ConnectorResult(status=ConnectorStatus.OK, data={"iban_format": "DE"})

    def send(self, payload: dict[str, Any]) -> ConnectorResult:
        ref = payload.get("reference", "")
        return ConnectorResult(
            status=ConnectorStatus.OK,
            data={"reference": ref, "status": "ACCEPTED"},
        )

    def receive(self, query: dict[str, Any]) -> ConnectorResult:
        iban = query.get("iban", "")
        return ConnectorResult(
            status=ConnectorStatus.OK,
            data={"iban": iban, "balance": self._accounts.get(iban, 0.0)},
        )

    def close(self) -> ConnectorResult:
        return ConnectorResult(status=ConnectorStatus.OK)

    def get_balance(self, iban: str) -> ConnectorResult:
        return self.receive({"iban": iban})

    def transfer(self, source: str, target: str, amount: float) -> ConnectorResult:
        import math

        if not math.isfinite(amount) or amount <= 0:
            return ConnectorResult(
                status=ConnectorStatus.ERROR,
                error="Transfer amount must be finite and positive",
            )
        if self._accounts.get(source, 0.0) < amount:
            return ConnectorResult(
                status=ConnectorStatus.ERROR,
                error="Insufficient balance",
            )
        self._accounts[source] = self._accounts.get(source, 0.0) - amount
        self._accounts[target] = self._accounts.get(target, 0.0) + amount
        return ConnectorResult(
            status=ConnectorStatus.OK,
            data={"source": source, "target": target, "amount": amount},
        )

    def open_account(self, iban: str, initial_balance: float = 0.0) -> None:
        self._accounts[iban] = initial_balance


class MockIdentityConnector(BaseConnector):
    """Mock connector for an identity/KYC provider."""

    def connect(self) -> ConnectorResult:
        return ConnectorResult(status=ConnectorStatus.OK, data={"provider": "idp"})

    def send(self, payload: dict[str, Any]) -> ConnectorResult:
        return ConnectorResult(
            status=ConnectorStatus.OK,
            data={"user_id": payload.get("user_id", "")},
        )

    def receive(self, query: dict[str, Any]) -> ConnectorResult:
        return ConnectorResult(
            status=ConnectorStatus.OK,
            data={"user_id": query.get("user_id", ""), "verified": True},
        )

    def close(self) -> ConnectorResult:
        return ConnectorResult(status=ConnectorStatus.OK)

    def verify(self, user: User) -> ConnectorResult:
        verified = user.status == "ACTIVE"
        return ConnectorResult(
            status=ConnectorStatus.OK,
            data={"user_id": user.user_id, "verified": verified},
        )

    def authenticate(self, user: User, password_hash: str) -> ConnectorResult:
        from finance.identity_service import authenticate

        return ConnectorResult(
            status=ConnectorStatus.OK,
            data={
                "user_id": user.user_id,
                "authenticated": authenticate(user, password_hash),
            },
        )


class MockComplianceConnector(BaseConnector):
    """Mock connector for a compliance/screening service."""

    def connect(self) -> ConnectorResult:
        return ConnectorResult(
            status=ConnectorStatus.OK,
            data={"provider": "compliance_service"},
        )

    def send(self, payload: dict[str, Any]) -> ConnectorResult:
        return ConnectorResult(
            status=ConnectorStatus.OK,
            data={"case_id": payload.get("case_id", "")},
        )

    def receive(self, query: dict[str, Any]) -> ConnectorResult:
        return ConnectorResult(
            status=ConnectorStatus.OK,
            data={"entity_id": query.get("entity_id", ""), "risk_score": 0.0},
        )

    def close(self) -> ConnectorResult:
        return ConnectorResult(status=ConnectorStatus.OK)

    def screen(self, entity_id: str, payment_id: str = "") -> ConnectorResult:
        from finance.compliance_risk import screen_entity

        return ConnectorResult(
            status=ConnectorStatus.OK,
            data=dict(screen_entity(entity_id, payment_id)),
        )


class MockAuditConnector(BaseConnector):
    """Mock connector for an audit/log sink."""

    def __init__(self, name: str = "mock_audit") -> None:
        super().__init__(name)
        self._events: list[dict[str, Any]] = []

    def connect(self) -> ConnectorResult:
        return ConnectorResult(status=ConnectorStatus.OK)

    def send(self, payload: dict[str, Any]) -> ConnectorResult:
        self._events.append(payload)
        return ConnectorResult(status=ConnectorStatus.OK, data={"events": len(self._events)})

    def receive(self, query: dict[str, Any]) -> ConnectorResult:
        return ConnectorResult(
            status=ConnectorStatus.OK,
            data={"events": len(self._events)},
        )

    def close(self) -> ConnectorResult:
        return ConnectorResult(status=ConnectorStatus.OK)

    def log_event(self, event: dict[str, Any]) -> ConnectorResult:
        return self.send(event)

    def export(self) -> ConnectorResult:
        return ConnectorResult(
            status=ConnectorStatus.OK,
            data={"events": list(self._events)},
        )


class ConnectorRegistry:
    """Registry for connector instances."""

    def __init__(self) -> None:
        self._connectors: dict[str, BaseConnector] = {}

    def register(self, connector: BaseConnector) -> None:
        self._connectors[connector.name] = connector

    def get(self, name: str) -> BaseConnector:
        if name not in self._connectors:
            raise KeyError(f"Connector '{name}' not registered")
        return self._connectors[name]

    def list(self) -> list[str]:
        return sorted(self._connectors.keys())

    def health_all(self) -> dict[str, ConnectorResult]:
        return {name: conn.health() for name, conn in self._connectors.items()}

    def connect_all(self) -> dict[str, ConnectorResult]:
        return {name: conn.connect() for name, conn in self._connectors.items()}


def get_default_registry() -> ConnectorRegistry:
    """Return a registry pre-populated with mock connectors."""
    registry = ConnectorRegistry()
    registry.register(MockExchangeConnector())
    registry.register(MockBankConnector())
    registry.register(MockIdentityConnector("mock_identity"))
    registry.register(MockComplianceConnector("mock_compliance"))
    registry.register(MockAuditConnector())
    return registry
