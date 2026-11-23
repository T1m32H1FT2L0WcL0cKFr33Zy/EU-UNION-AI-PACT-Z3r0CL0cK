# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Konzept 06 — RWA 'Asset Taxi' Architecture (AssetTaxiToken / ATAT).

Python clearing-layer implementation mirroring the AssetTaxiToken (ATAT)
dividend-injection and shareholder-withdrawal mechanics with exact Decimal
accounting and strict operator access control.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation
from typing import Any


def _to_decimal(value: Decimal | str | int) -> Decimal:
    try:
        dec = value if isinstance(value, Decimal) else Decimal(str(value))
    except (InvalidOperation, ValueError) as exc:
        raise ValueError(f"Invalid decimal value: {value!r}") from exc
    if not dec.is_finite():
        raise ValueError("Value must be finite")
    return dec


@dataclass(frozen=True)
class TaxiEvent:
    event_type: str
    actor: str
    amount: Decimal
    timestamp_utc: str
    details: str = ""

    def to_dict(self) -> dict[str, Any]:
        return {
            "event_type": self.event_type,
            "actor": self.actor,
            "amount": format(self.amount.normalize(), "f"),
            "timestamp_utc": self.timestamp_utc,
            "details": self.details,
        }


class AssetTaxiEngine:
    """RWA cashflow transport & pro-rata dividend distribution engine (ATAT)."""

    NAME = "Asset Taxi Architecture Token"
    SYMBOL = "ATAT"

    def __init__(self, taxi_operator: str) -> None:
        if not taxi_operator.strip():
            raise ValueError("taxi_operator must be non-empty")
        self.taxi_operator = taxi_operator.strip()
        self.total_supply: Decimal = Decimal("0")
        self.accumulated_dividends_per_share: Decimal = Decimal("0")
        self._balances: dict[str, Decimal] = {}
        self._dividend_credit: dict[str, Decimal] = {}
        self._last_dividends_per_share: dict[str, Decimal] = {}
        self._events: list[TaxiEvent] = []

    def _require_operator(self, caller: str) -> None:
        if caller.strip() != self.taxi_operator:
            raise PermissionError("Only the authorized taxi_operator may perform this action")

    def _update_account(self, holder: str) -> None:
        balance = self._balances.get(holder, Decimal("0"))
        last = self._last_dividends_per_share.get(holder, Decimal("0"))
        delta = self.accumulated_dividends_per_share - last
        if balance > Decimal("0") and delta > Decimal("0"):
            owed = balance * delta
            self._dividend_credit[holder] = self._dividend_credit.get(holder, Decimal("0")) + owed
        self._last_dividends_per_share[holder] = self.accumulated_dividends_per_share

    def mint_shares(self, *, caller: str, holder: str, shares: Decimal | str | int) -> Decimal:
        self._require_operator(caller)
        qty = _to_decimal(shares)
        if qty <= Decimal("0"):
            raise ValueError("shares must be strictly positive")
        key = holder.strip()
        if not key:
            raise ValueError("holder must be non-empty")
        self._update_account(key)
        self._balances[key] = self._balances.get(key, Decimal("0")) + qty
        self.total_supply += qty
        self._events.append(
            TaxiEvent(
                event_type="SHARES_MINTED",
                actor=key,
                amount=qty,
                timestamp_utc=datetime.now(timezone.utc).isoformat(),
            )
        )
        return self._balances[key]

    def transfer_shares(
        self, *, sender: str, recipient: str, shares: Decimal | str | int
    ) -> tuple[Decimal, Decimal]:
        qty = _to_decimal(shares)
        if qty <= Decimal("0"):
            raise ValueError("shares must be strictly positive")
        src = sender.strip()
        dst = recipient.strip()
        if not src or not dst or src == dst:
            raise ValueError("Invalid sender or recipient")
        self._update_account(src)
        self._update_account(dst)
        src_bal = self._balances.get(src, Decimal("0"))
        if src_bal < qty:
            raise ValueError("Insufficient ATAT share balance")
        self._balances[src] = src_bal - qty
        self._balances[dst] = self._balances.get(dst, Decimal("0")) + qty
        self._events.append(
            TaxiEvent(
                event_type="SHARES_TRANSFERRED",
                actor=src,
                amount=qty,
                timestamp_utc=datetime.now(timezone.utc).isoformat(),
                details=f"to={dst}",
            )
        )
        return self._balances[src], self._balances[dst]

    def inject_dividends(self, *, caller: str, amount_eur: Decimal | str | int) -> Decimal:
        """Inject real-world revenue/dividends pro-rata across all outstanding shares."""
        self._require_operator(caller)
        amount = _to_decimal(amount_eur)
        if amount <= Decimal("0"):
            raise ValueError("Dividend amount must be strictly positive")
        if self.total_supply <= Decimal("0"):
            raise ValueError("Cannot inject dividends with zero total_supply")
        self.accumulated_dividends_per_share += amount / self.total_supply
        self._events.append(
            TaxiEvent(
                event_type="DIVIDENDS_INJECTED",
                actor=caller.strip(),
                amount=amount,
                timestamp_utc=datetime.now(timezone.utc).isoformat(),
            )
        )
        return self.accumulated_dividends_per_share

    def claimable_dividend(self, holder: str) -> Decimal:
        key = holder.strip()
        balance = self._balances.get(key, Decimal("0"))
        last = self._last_dividends_per_share.get(key, Decimal("0"))
        pending = balance * (self.accumulated_dividends_per_share - last)
        total = self._dividend_credit.get(key, Decimal("0")) + pending
        return total.quantize(Decimal("0.01"))

    def withdraw_dividend(self, holder: str) -> Decimal:
        key = holder.strip()
        self._update_account(key)
        credit = self._dividend_credit.get(key, Decimal("0")).quantize(Decimal("0.01"))
        if credit <= Decimal("0"):
            raise ValueError("No claimable dividend available")
        self._dividend_credit[key] = Decimal("0")
        self._events.append(
            TaxiEvent(
                event_type="DIVIDEND_WITHDRAWN",
                actor=key,
                amount=credit,
                timestamp_utc=datetime.now(timezone.utc).isoformat(),
            )
        )
        return credit

    def status(self) -> dict[str, Any]:
        return {
            "concept_ref": "Konzept 06 (RWA Asset Taxi / ATAT)",
            "name": self.NAME,
            "symbol": self.SYMBOL,
            "taxi_operator": self.taxi_operator,
            "total_supply": format(self.total_supply.normalize(), "f"),
            "shareholder_count": sum(1 for v in self._balances.values() if v > Decimal("0")),
            "event_count": len(self._events),
        }
