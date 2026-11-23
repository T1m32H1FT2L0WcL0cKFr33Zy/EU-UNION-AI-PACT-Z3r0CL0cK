# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Konzept 04 (Kassen-Konzept POS / Circulations Network) & Konzept 18 (Kassensturz).

Implements real-economy Point-of-Sale (POS) receipt SHA-256 anchoring,
multi-asset ERC-1155-style circulation accounting, automated sponsoring/credit-line
trigger verification, and aggregated Kassensturz reporting.
"""

from __future__ import annotations

import hashlib
import json
from dataclasses import dataclass, field
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation
from typing import Any


def _to_decimal(value: Decimal | str | int) -> Decimal:
    try:
        dec = value if isinstance(value, Decimal) else Decimal(str(value))
    except (InvalidOperation, ValueError) as exc:
        raise ValueError(f"Invalid decimal amount: {value!r}") from exc
    if not dec.is_finite():
        raise ValueError("Amount must be finite")
    return dec


@dataclass(frozen=True)
class POSReceipt:
    """Immutable Point-of-Sale receipt anchored by a deterministic SHA-256 digest."""

    receipt_id: str
    terminal_id: str
    item_code: str
    amount: Decimal
    currency: str
    timestamp_utc: str
    sponsor_budget_id: str | None = None
    asset_token_id: str = "ERC1155:RETAIL-UNIT"
    receipt_hash: str = ""

    def __post_init__(self) -> None:
        if not self.receipt_id.strip():
            raise ValueError("receipt_id must be non-empty")
        if not self.terminal_id.strip():
            raise ValueError("terminal_id must be non-empty")
        if not self.item_code.strip():
            raise ValueError("item_code must be non-empty")
        if self.amount <= Decimal("0"):
            raise ValueError("amount must be strictly positive")
        if len(self.currency.strip()) != 3:
            raise ValueError("currency must be a 3-letter ISO code")
        computed = self.compute_hash()
        if self.receipt_hash and self.receipt_hash != computed:
            raise ValueError("Supplied receipt_hash does not match canonical payload")
        object.__setattr__(self, "receipt_hash", computed)

    def canonical_payload(self) -> dict[str, str]:
        return {
            "receipt_id": self.receipt_id.strip(),
            "terminal_id": self.terminal_id.strip(),
            "item_code": self.item_code.strip(),
            "amount": format(self.amount.normalize(), "f"),
            "currency": self.currency.strip().upper(),
            "timestamp_utc": self.timestamp_utc.strip(),
            "sponsor_budget_id": (self.sponsor_budget_id or "").strip(),
            "asset_token_id": self.asset_token_id.strip(),
        }

    def compute_hash(self) -> str:
        raw = json.dumps(self.canonical_payload(), sort_keys=True, separators=(",", ":")).encode(
            "utf-8"
        )
        return hashlib.sha256(raw).hexdigest()

    def to_dict(self) -> dict[str, Any]:
        return {
            **self.canonical_payload(),
            "receipt_hash": self.receipt_hash,
        }


@dataclass
class SponsorBudget:
    """Dedicated sponsoring or credit-line pool released on verified POS receipt."""

    budget_id: str
    currency: str
    remaining: Decimal
    allowed_items: set[str] = field(default_factory=set)
    active: bool = True

    def can_release(self, receipt: POSReceipt) -> bool:
        if not self.active:
            return False
        if self.currency.upper() != receipt.currency.upper():
            return False
        if self.allowed_items and receipt.item_code not in self.allowed_items:
            return False
        return self.remaining >= receipt.amount


@dataclass(frozen=True)
class SettlementRelease:
    """Result of matching a POS receipt against the Circulations Network."""

    receipt_hash: str
    released: bool
    reason: str
    budget_id: str | None = None
    released_amount: Decimal = Decimal("0")
    currency: str = "EUR"

    def to_dict(self) -> dict[str, Any]:
        return {
            "receipt_hash": self.receipt_hash,
            "released": self.released,
            "reason": self.reason,
            "budget_id": self.budget_id,
            "released_amount": format(self.released_amount.normalize(), "f"),
            "currency": self.currency,
        }


class CirculationsNetwork:
    """In-memory POS Receipt Registry + Sponsoring Settlement + Kassensturz Aggregator."""

    def __init__(self) -> None:
        self._receipts_by_id: dict[str, POSReceipt] = {}
        self._receipts_by_hash: dict[str, POSReceipt] = {}
        self._budgets: dict[str, SponsorBudget] = {}
        self._releases: list[SettlementRelease] = []

    def register_budget(
        self,
        budget_id: str,
        amount: Decimal | str | int,
        currency: str = "EUR",
        allowed_items: set[str] | None = None,
    ) -> SponsorBudget:
        dec_amount = _to_decimal(amount)
        if dec_amount < Decimal("0"):
            raise ValueError("Budget amount must be non-negative")
        budget = SponsorBudget(
            budget_id=budget_id.strip(),
            currency=currency.strip().upper(),
            remaining=dec_amount,
            allowed_items=set(allowed_items or ()),
        )
        self._budgets[budget.budget_id] = budget
        return budget

    def anchor_receipt(
        self,
        *,
        receipt_id: str,
        terminal_id: str,
        item_code: str,
        amount: Decimal | str | int,
        currency: str = "EUR",
        timestamp_utc: str | None = None,
        sponsor_budget_id: str | None = None,
        asset_token_id: str = "ERC1155:RETAIL-UNIT",
    ) -> tuple[POSReceipt, SettlementRelease]:
        """Anchor a POS receipt and evaluate any linked sponsoring/credit trigger."""
        ts = timestamp_utc or datetime.now(timezone.utc).isoformat()
        receipt = POSReceipt(
            receipt_id=receipt_id,
            terminal_id=terminal_id,
            item_code=item_code,
            amount=_to_decimal(amount),
            currency=currency.upper(),
            timestamp_utc=ts,
            sponsor_budget_id=sponsor_budget_id,
            asset_token_id=asset_token_id,
        )
        if receipt.receipt_id in self._receipts_by_id:
            raise ValueError(f"Duplicate receipt_id rejected: {receipt.receipt_id}")

        self._receipts_by_id[receipt.receipt_id] = receipt
        self._receipts_by_hash[receipt.receipt_hash] = receipt

        if not sponsor_budget_id:
            release = SettlementRelease(
                receipt_hash=receipt.receipt_hash,
                released=False,
                reason="NO_SPONSOR_TRIGGER_ATTACHED",
                currency=receipt.currency,
            )
            self._releases.append(release)
            return receipt, release

        budget = self._budgets.get(sponsor_budget_id.strip())
        if budget is None:
            release = SettlementRelease(
                receipt_hash=receipt.receipt_hash,
                released=False,
                reason="BUDGET_NOT_FOUND",
                budget_id=sponsor_budget_id,
                currency=receipt.currency,
            )
            self._releases.append(release)
            return receipt, release

        if not budget.can_release(receipt):
            release = SettlementRelease(
                receipt_hash=receipt.receipt_hash,
                released=False,
                reason="BUDGET_CONDITIONS_NOT_MET",
                budget_id=budget.budget_id,
                currency=receipt.currency,
            )
            self._releases.append(release)
            return receipt, release

        budget.remaining -= receipt.amount
        release = SettlementRelease(
            receipt_hash=receipt.receipt_hash,
            released=True,
            reason="SETTLEMENT_RELEASED",
            budget_id=budget.budget_id,
            released_amount=receipt.amount,
            currency=receipt.currency,
        )
        self._releases.append(release)
        return receipt, release

    def verify_receipt_hash(self, receipt_id: str, expected_hash: str) -> bool:
        receipt = self._receipts_by_id.get(receipt_id)
        if receipt is None:
            return False
        return receipt.compute_hash() == expected_hash

    def kassensturz(self) -> dict[str, Any]:
        """Aggregated financial indicator (Konzept 18 bridge: Kassensturz)."""
        totals_by_currency: dict[str, Decimal] = {}
        released_by_currency: dict[str, Decimal] = {}
        terminals: set[str] = set()

        for rec in self._receipts_by_id.values():
            terminals.add(rec.terminal_id)
            totals_by_currency[rec.currency] = (
                totals_by_currency.get(rec.currency, Decimal("0")) + rec.amount
            )

        for rel in self._releases:
            if rel.released:
                released_by_currency[rel.currency] = (
                    released_by_currency.get(rel.currency, Decimal("0")) + rel.released_amount
                )

        return {
            "concept_refs": ["Konzept 04 (Kassen-POS)", "Konzept 18 (Kassensturz)"],
            "receipt_count": len(self._receipts_by_id),
            "terminal_count": len(terminals),
            "gross_volume_by_currency": {
                k: format(v.normalize(), "f") for k, v in sorted(totals_by_currency.items())
            },
            "released_sponsor_volume_by_currency": {
                k: format(v.normalize(), "f") for k, v in sorted(released_by_currency.items())
            },
            "active_budgets": {
                bid: {
                    "currency": b.currency,
                    "remaining": format(b.remaining.normalize(), "f"),
                    "active": b.active,
                }
                for bid, b in sorted(self._budgets.items())
            },
        }
