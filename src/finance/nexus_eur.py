# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Konzept 05 — Blockchain Compliance by Design (NEXUS-EUR).

Implements:
1. Deterministic Valuation Engine: freezes raw inputs, algorithm version, and
   timestamp into a verifiable SHA-256 valuation digest for independent auditors.
2. Sovereign Stand-Alone Atomic Swap: verifies LOCKED asset status at the exact
   execution instant (Oracle-problem mitigation) and settles NEXUS-EUR + asset
   ownership atomically or fails closed with full rollback.
"""

from __future__ import annotations

import hashlib
import json
from dataclasses import dataclass
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation
from enum import Enum
from typing import Any


def _to_decimal(value: Decimal | str | int) -> Decimal:
    try:
        dec = value if isinstance(value, Decimal) else Decimal(str(value))
    except (InvalidOperation, ValueError) as exc:
        raise ValueError(f"Invalid decimal value: {value!r}") from exc
    if not dec.is_finite():
        raise ValueError("Decimal value must be finite")
    return dec


class AssetLockState(str, Enum):
    DRAFT = "DRAFT"
    LOCKED = "LOCKED"
    SETTLED = "SETTLED"
    REVOKED = "REVOKED"


@dataclass(frozen=True)
class ValuationProof:
    """Frozen deterministic valuation snapshot for audit replay."""

    asset_id: str
    algorithm_version: str
    raw_inputs: dict[str, Any]
    valuation_eur: Decimal
    timestamp_utc: str
    valuation_hash: str

    def to_dict(self) -> dict[str, Any]:
        return {
            "asset_id": self.asset_id,
            "algorithm_version": self.algorithm_version,
            "raw_inputs": self.raw_inputs,
            "valuation_eur": format(self.valuation_eur.normalize(), "f"),
            "timestamp_utc": self.timestamp_utc,
            "valuation_hash": self.valuation_hash,
        }


class DeterministicValuationEngine:
    """Computes and cryptographically freezes reproducible asset valuations."""

    ALGORITHM_VERSION = "NEXUS-DVE-1.0"

    @classmethod
    def compute_hash(
        cls,
        *,
        asset_id: str,
        algorithm_version: str,
        raw_inputs: dict[str, Any],
        valuation_eur: Decimal,
        timestamp_utc: str,
    ) -> str:
        payload = {
            "asset_id": asset_id.strip(),
            "algorithm_version": algorithm_version.strip(),
            "raw_inputs": raw_inputs,
            "valuation_eur": format(valuation_eur.normalize(), "f"),
            "timestamp_utc": timestamp_utc.strip(),
        }
        encoded = json.dumps(payload, sort_keys=True, separators=(",", ":")).encode("utf-8")
        return hashlib.sha256(encoded).hexdigest()

    @classmethod
    def evaluate(
        cls,
        *,
        asset_id: str,
        base_value_eur: Decimal | str | int,
        risk_haircut_bps: int = 0,
        metadata: dict[str, Any] | None = None,
        timestamp_utc: str | None = None,
    ) -> ValuationProof:
        if not asset_id.strip():
            raise ValueError("asset_id must be non-empty")
        base = _to_decimal(base_value_eur)
        if base <= Decimal("0"):
            raise ValueError("base_value_eur must be strictly positive")
        if not (0 <= risk_haircut_bps <= 10_000):
            raise ValueError("risk_haircut_bps must be between 0 and 10000")

        factor = (Decimal(10_000 - risk_haircut_bps)) / Decimal(10_000)
        valuation = (base * factor).quantize(Decimal("0.01"))
        ts = timestamp_utc or datetime.now(timezone.utc).isoformat()
        raw_inputs: dict[str, Any] = {
            "base_value_eur": format(base.normalize(), "f"),
            "risk_haircut_bps": risk_haircut_bps,
            "metadata": dict(metadata or {}),
        }
        digest = cls.compute_hash(
            asset_id=asset_id,
            algorithm_version=cls.ALGORITHM_VERSION,
            raw_inputs=raw_inputs,
            valuation_eur=valuation,
            timestamp_utc=ts,
        )
        return ValuationProof(
            asset_id=asset_id.strip(),
            algorithm_version=cls.ALGORITHM_VERSION,
            raw_inputs=raw_inputs,
            valuation_eur=valuation,
            timestamp_utc=ts,
            valuation_hash=digest,
        )

    @classmethod
    def verify(cls, proof: ValuationProof) -> bool:
        expected = cls.compute_hash(
            asset_id=proof.asset_id,
            algorithm_version=proof.algorithm_version,
            raw_inputs=proof.raw_inputs,
            valuation_eur=proof.valuation_eur,
            timestamp_utc=proof.timestamp_utc,
        )
        return expected == proof.valuation_hash


@dataclass
class NexusAsset:
    """Regulated eWpG/MiCAR asset registered for Sovereign Stand-Alone Settlement."""

    asset_id: str
    owner_id: str
    state: AssetLockState
    valuation_proof: ValuationProof


@dataclass(frozen=True)
class AtomicSwapReceipt:
    """Proof of an executed or rejected atomic NEXUS-EUR swap."""

    swap_id: str
    asset_id: str
    seller_id: str
    buyer_id: str
    amount_nexus_eur: Decimal
    valuation_hash: str
    status: str
    timestamp_utc: str

    def to_dict(self) -> dict[str, Any]:
        return {
            "swap_id": self.swap_id,
            "asset_id": self.asset_id,
            "seller_id": self.seller_id,
            "buyer_id": self.buyer_id,
            "amount_nexus_eur": format(self.amount_nexus_eur.normalize(), "f"),
            "valuation_hash": self.valuation_hash,
            "status": self.status,
            "timestamp_utc": self.timestamp_utc,
        }


class NexusEurSettlementLedger:
    """Compliance-by-Design ledger enforcing LOCKED-state atomic swaps."""

    def __init__(self) -> None:
        self._balances: dict[str, Decimal] = {}
        self._assets: dict[str, NexusAsset] = {}
        self._swaps: list[AtomicSwapReceipt] = []

    def credit_nexus_eur(self, account_id: str, amount: Decimal | str | int) -> Decimal:
        dec = _to_decimal(amount)
        if dec <= Decimal("0"):
            raise ValueError("Credit amount must be strictly positive")
        key = account_id.strip()
        if not key:
            raise ValueError("account_id must be non-empty")
        self._balances[key] = self._balances.get(key, Decimal("0")) + dec
        return self._balances[key]

    def balance_of(self, account_id: str) -> Decimal:
        return self._balances.get(account_id.strip(), Decimal("0"))

    def register_asset(
        self,
        *,
        asset_id: str,
        owner_id: str,
        proof: ValuationProof,
        lock_immediately: bool = True,
    ) -> NexusAsset:
        if not DeterministicValuationEngine.verify(proof):
            raise ValueError("ValuationProof integrity check failed")
        if proof.asset_id != asset_id.strip():
            raise ValueError("ValuationProof asset_id mismatch")
        asset = NexusAsset(
            asset_id=asset_id.strip(),
            owner_id=owner_id.strip(),
            state=AssetLockState.LOCKED if lock_immediately else AssetLockState.DRAFT,
            valuation_proof=proof,
        )
        self._assets[asset.asset_id] = asset
        return asset

    def get_asset(self, asset_id: str) -> NexusAsset | None:
        return self._assets.get(asset_id.strip())

    def execute_swap(
        self,
        *,
        asset_id: str,
        buyer_id: str,
        expected_valuation_hash: str,
    ) -> AtomicSwapReceipt:
        """Execute atomic delivery-versus-payment; fail closed if not LOCKED."""
        asset = self._assets.get(asset_id.strip())
        if asset is None:
            raise ValueError(f"Asset not found: {asset_id}")

        # Real-time LOCKED-state check at the exact instant of trade (Oracle-problem guard)
        if asset.state != AssetLockState.LOCKED:
            raise PermissionError(
                f"Atomic swap denied: asset {asset.asset_id} is {asset.state.value}, not LOCKED"
            )
        if not DeterministicValuationEngine.verify(asset.valuation_proof):
            raise PermissionError("Atomic swap denied: valuation proof hash mismatch")
        if asset.valuation_proof.valuation_hash != expected_valuation_hash.strip():
            raise PermissionError("Atomic swap denied: stale valuation hash supplied")

        buyer = buyer_id.strip()
        seller = asset.owner_id
        if not buyer or buyer == seller:
            raise ValueError("Invalid buyer_id for swap")

        price = asset.valuation_proof.valuation_eur
        buyer_balance = self._balances.get(buyer, Decimal("0"))
        if buyer_balance < price:
            raise ValueError("Insufficient NEXUS-EUR balance for atomic swap")

        # Atomic state transition (payment + ownership transfer together)
        self._balances[buyer] = buyer_balance - price
        self._balances[seller] = self._balances.get(seller, Decimal("0")) + price
        asset.owner_id = buyer
        asset.state = AssetLockState.SETTLED

        ts = datetime.now(timezone.utc).isoformat()
        swap_id = hashlib.sha256(
            f"{asset.asset_id}:{seller}:{buyer}:{price}:{ts}".encode("utf-8")
        ).hexdigest()[:16]
        receipt = AtomicSwapReceipt(
            swap_id=f"SWAP-{swap_id.upper()}",
            asset_id=asset.asset_id,
            seller_id=seller,
            buyer_id=buyer,
            amount_nexus_eur=price,
            valuation_hash=asset.valuation_proof.valuation_hash,
            status="SETTLED_ATOMIC",
            timestamp_utc=ts,
        )
        self._swaps.append(receipt)
        return receipt
