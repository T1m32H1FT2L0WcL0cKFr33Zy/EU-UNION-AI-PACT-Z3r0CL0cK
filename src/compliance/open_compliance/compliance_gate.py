#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""
compliance_gate.py

Compliance Gate Pattern — die regulatorische Schranke vor jeder Abwicklung
(Settlement). Bevor eine Transaktion die Ziel-ID (Wallet) erreicht, validiert
das Gate die Berechtigung von Sender und Empfänger. Ist eine Prüfung nicht
erfolgreich, wird das Settlement atomar abgebrochen.

Prüfungen (in dieser Reihenfolge):
    1. KYC/AML-Verifizierung (Identity Registry via EUDI Wallet / vLEI)
    2. Sanktionslisten-Prüfung (OFAC / EU / UN)
    3. MiCA / DORA Cross-Border Threshold Check (EU-Regulatorik)
    4. Volatilitätskorridor-Prüfung (Marktpreis innerhalb zulässiger Bandbreite)

Referenz: ERC-3643 (T-REX Protocol), FINOS DRR, eIDAS 2.0.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from decimal import Decimal
from enum import Enum
from typing import Any


class GateCheck(str, Enum):
    """Die einzelnen Prüfungen des Compliance Gates."""

    KYC_AML = "KYC_AML"
    SANCTIONS = "SANCTIONS"
    MICA_DORA = "MICA_DORA"
    VOLATILITY = "VOLATILITY"


class GateDecision(str, Enum):
    """Entscheidung des Compliance Gates."""

    ALLOWED = "ALLOWED"
    REJECTED = "REJECTED"


# MiCA/DORA: Cross-Border-Limit für Commercial Tokens (in EUR)
MICA_CROSS_BORDER_LIMIT_EUR = Decimal("1000000")
# Volatilitätskorridor: max. Abweichung vom Referenzpreis (Prozent)
DEFAULT_VOLATILITY_CORRIDOR_PCT = Decimal("5")


@dataclass
class GateContext:
    """Kontext einer Transaktion für das Compliance Gate."""

    sender_id: str
    receiver_id: str
    amount: Decimal
    currency: str
    source_jurisdiction: str = "EU"
    target_jurisdiction: str = "EU"
    asset_type: str = "RWA"
    reference_price: Decimal | None = None
    current_price: Decimal | None = None
    # Optional: vLEI / EUDI-Wallet-Hash für ZK-KYC
    sender_vc_hash: str | None = None
    receiver_vc_hash: str | None = None


@dataclass
class GateResult:
    """Ergebnis der Compliance-Gate-Prüfung."""

    decision: GateDecision
    applied_checks: list[str] = field(default_factory=list)
    rejection_reason: str | None = None
    failed_check: GateCheck | None = None

    @property
    def is_allowed(self) -> bool:
        return self.decision == GateDecision.ALLOWED

    def to_dict(self) -> dict[str, Any]:
        return {
            "decision": self.decision.value,
            "applied_checks": self.applied_checks,
            "rejection_reason": self.rejection_reason,
            "failed_check": self.failed_check.value if self.failed_check else None,
        }


class IdentityRegistry:
    """
    Simulierte Identity Registry (KYC/AML + Sanktionslisten).

    In Produktion würde hier gegen EUDI Wallet / vLEI / ERC-3643 On-Chain
    Identity und OFAC/EU/UN-Sanktionslisten geprüft werden.
    """

    def __init__(self) -> None:
        # KYC-verifizierte IDs (Allowlist)
        self._kyc_verified: set[str] = set()
        # Sanktionierte IDs (Blocklist)
        self._sanctioned: set[str] = set()

    def verify_kyc(self, party_id: str) -> bool:
        """Prüft, ob eine Partei KYC/AML-verifiziert ist."""
        return party_id in self._kyc_verified

    def is_sanctioned(self, party_id: str) -> bool:
        """Prüft, ob eine Partei auf einer Sanktionsliste steht."""
        return party_id in self._sanctioned

    def add_kyc_verified(self, party_id: str) -> None:
        """Markiert eine Partei als KYC/AML-verifiziert."""
        self._kyc_verified.add(party_id)

    def add_sanctioned(self, party_id: str) -> None:
        """Fügt eine Partei zur Sanktionsliste hinzu."""
        self._sanctioned.add(party_id)


class ComplianceGate:
    """
    Das Compliance Gate — prüft eine Transaktion vor der Abwicklung.

    Bei einer abgelehnten Prüfung wird das Settlement atomar abgebrochen
    (keine Teilabwicklung, kein Zustand).
    """

    def __init__(
        self,
        identity_registry: IdentityRegistry | None = None,
        mica_cross_border_limit_eur: Decimal = MICA_CROSS_BORDER_LIMIT_EUR,
        volatility_corridor_pct: Decimal = DEFAULT_VOLATILITY_CORRIDOR_PCT,
    ) -> None:
        self.identity_registry = identity_registry or IdentityRegistry()
        self.mica_cross_border_limit_eur = mica_cross_border_limit_eur
        self.volatility_corridor_pct = volatility_corridor_pct

    def check(self, ctx: GateContext) -> GateResult:
        """
        Führt alle Compliance-Prüfungen durch.

        Gibt ein GateResult zurück. Bei Ablehnung ist `failed_check` gesetzt
        und `rejection_reason` beschreibt den Grund.
        """
        applied: list[str] = []

        # 1. KYC/AML-Verifizierung (Sender UND Empfänger)
        applied.append("KYC_AML_VERIFICATION")
        if not self.identity_registry.verify_kyc(ctx.sender_id):
            return GateResult(
                decision=GateDecision.REJECTED,
                applied_checks=applied,
                failed_check=GateCheck.KYC_AML,
                rejection_reason="Sender ist nicht KYC/AML-verifiziert.",
            )
        if not self.identity_registry.verify_kyc(ctx.receiver_id):
            return GateResult(
                decision=GateDecision.REJECTED,
                applied_checks=applied,
                failed_check=GateCheck.KYC_AML,
                rejection_reason="Empfänger ist nicht KYC/AML-verifiziert.",
            )

        # 2. Sanktionslisten-Prüfung
        applied.append("SANCTIONS_SCREENING")
        if self.identity_registry.is_sanctioned(ctx.sender_id):
            return GateResult(
                decision=GateDecision.REJECTED,
                applied_checks=applied,
                failed_check=GateCheck.SANCTIONS,
                rejection_reason="Sender steht auf einer Sanktionsliste.",
            )
        if self.identity_registry.is_sanctioned(ctx.receiver_id):
            return GateResult(
                decision=GateDecision.REJECTED,
                applied_checks=applied,
                failed_check=GateCheck.SANCTIONS,
                rejection_reason="Empfänger steht auf einer Sanktionsliste.",
            )

        # 3. MiCA / DORA Cross-Border Threshold Check
        import math

        applied.append("EU_MICA_DORA_CROSS_BORDER_LIMIT_CHECK")
        if not math.isfinite(ctx.amount) or ctx.amount <= 0:
            return GateResult(
                decision=GateDecision.REJECTED,
                applied_checks=applied,
                failed_check=GateCheck.MICA_DORA,
                rejection_reason="Transaktionsbetrag muss endlich und strikt positiv sein.",
            )
        is_cross_border = ctx.source_jurisdiction != ctx.target_jurisdiction
        if (
            is_cross_border
            and ctx.asset_type == "COMMERCIAL_TOKEN"
            and ctx.currency == "EUR"
            and ctx.amount > self.mica_cross_border_limit_eur
        ):
            return GateResult(
                decision=GateDecision.REJECTED,
                applied_checks=applied,
                failed_check=GateCheck.MICA_DORA,
                rejection_reason=(
                    "MiCA-Verstoß: Commercial-Token-Limit für grenzüberschreitende "
                    "Transaktion überschritten. Bitte über Wholesale CBDC abwickeln."
                ),
            )

        # 4. Volatilitätskorridor-Prüfung
        applied.append("VOLATILITY_CORRIDOR_CHECK")
        if (
            ctx.reference_price is not None
            and ctx.current_price is not None
            and ctx.reference_price > 0
        ):
            deviation_pct = abs(ctx.current_price - ctx.reference_price) / ctx.reference_price * 100
            if deviation_pct > self.volatility_corridor_pct:
                return GateResult(
                    decision=GateDecision.REJECTED,
                    applied_checks=applied,
                    failed_check=GateCheck.VOLATILITY,
                    rejection_reason=(
                        f"Volatilitätskorridor verletzt: Abweichung {deviation_pct:.2f}% "
                        f"übersteigt zulässige {self.volatility_corridor_pct}%."
                    ),
                )

        return GateResult(decision=GateDecision.ALLOWED, applied_checks=applied)


def main() -> None:
    import json

    registry = IdentityRegistry()
    registry.add_kyc_verified("INVESTOR-001")
    registry.add_kyc_verified("INVESTOR-002")
    registry.add_sanctioned("SANCTIONED-ENTITY")

    gate = ComplianceGate(identity_registry=registry)

    # Fall 1: Valide Transaktion
    ok = gate.check(
        GateContext(
            sender_id="INVESTOR-001",
            receiver_id="INVESTOR-002",
            amount=Decimal("500000"),
            currency="EUR",
        )
    )
    print("Fall 1 (valide):", json.dumps(ok.to_dict(), ensure_ascii=False))

    # Fall 2: Empfänger nicht KYC-verifiziert
    bad = gate.check(
        GateContext(
            sender_id="INVESTOR-001",
            receiver_id="UNKNOWN-999",
            amount=Decimal("1000"),
            currency="EUR",
        )
    )
    print("Fall 2 (KYC fehlt):", json.dumps(bad.to_dict(), ensure_ascii=False))

    # Fall 3: Sanktionierte Gegenpartei
    sanc = gate.check(
        GateContext(
            sender_id="INVESTOR-001",
            receiver_id="SANCTIONED-ENTITY",
            amount=Decimal("1000"),
            currency="EUR",
        )
    )
    print("Fall 3 (Sanktion):", json.dumps(sanc.to_dict(), ensure_ascii=False))


if __name__ == "__main__":
    main()
