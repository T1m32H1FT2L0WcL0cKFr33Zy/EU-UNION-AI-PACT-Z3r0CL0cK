#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""
jurisdiction_pipeline.py

Multi-Jurisdiction Compliance Pipeline — die Universal Compliance Trust
Engine. Validiert eine Transaktion über alle beteiligten Jurisdiktionen
(Quell- und Ziel-Jurisdiktion) und erzeugt einen fälschungssicheren
Proof-Hash sowie eine signierte Attestation.

Regeln (in dieser Reihenfolge):
    A. eIDAS 2.0 / Zero-Knowledge KYC Check
    B. MiCA / DORA Cross-Border Threshold Check (EU-Regulatorik)
    C. FINOS DRR / US Sanctions & Travel Rule Check

Referenz: Open Policy Agent (OPA) / Rego, Hyperledger AnonCreds, eIDAS 2.0.
"""

from __future__ import annotations

import hashlib
import json
from dataclasses import dataclass, field
from datetime import datetime, timezone
from decimal import Decimal
from enum import Enum
from typing import Any


class JurisdictionRule(str, Enum):
    """Die Regeln der Multi-Jurisdiction-Pipeline."""

    EIDAS_ZK_KYC = "eIDAS_2.0_ZK_KYC_VERIFICATION"
    EU_MICA_DORA = "EU_MiCA_DORA_CROSS_BORDER_LIMIT_CHECK"
    US_TRAVEL_RULE = "US_FINCEN_TRAVEL_RULE_CHECK"


class AssetType(str, Enum):
    """Asset-Typen für die Jurisdiktion-Prüfung."""

    CBDC = "CBDC"
    RWA_BOND = "RWA_BOND"
    COMMERCIAL_TOKEN = "COMMERCIAL_TOKEN"


# MiCA/DORA: Cross-Border-Limit für Commercial Tokens (in EUR)
MICA_CROSS_BORDER_LIMIT_EUR = Decimal("1000000")


@dataclass
class TransactionContext:
    """Kontext einer Transaktion für die Jurisdiktion-Pipeline."""

    transaction_id: str
    source_jurisdiction: str  # z. B. "EU_DE"
    target_jurisdiction: str  # z. B. "US_NY"
    asset_type: AssetType = AssetType.RWA_BOND
    amount_eur: Decimal = Decimal("0")
    sender_vc_hash: str = ""
    receiver_vc_hash: str = ""


@dataclass
class ComplianceValidationResult:
    """Ergebnis der Multi-Jurisdiction-Validierung."""

    is_allowed: bool
    applicable_jurisdictions: list[str]
    applied_rules: list[str] = field(default_factory=list)
    rejection_reason: str | None = None
    proof_hash: str | None = None
    attestation: dict[str, Any] | None = None

    def to_dict(self) -> dict[str, Any]:
        return {
            "is_allowed": self.is_allowed,
            "applicable_jurisdictions": self.applicable_jurisdictions,
            "applied_rules": self.applied_rules,
            "rejection_reason": self.rejection_reason,
            "proof_hash": self.proof_hash,
            "attestation": self.attestation,
        }


class UniversalComplianceTrustEngine:
    """
    Universal Compliance Trust Engine — Validierungs-Pipeline für
    Multi-Jurisdiktions-Compliance.
    """

    def validate_transaction(self, ctx: TransactionContext) -> ComplianceValidationResult:
        """
        Führt die Multi-Jurisdiction-Validierung durch und erzeugt einen
        Proof-Hash sowie eine signierte Attestation.
        """
        applied_rules: list[str] = []
        jurisdictions = [ctx.source_jurisdiction, ctx.target_jurisdiction]

        def _reject(reason: str) -> ComplianceValidationResult:
            return ComplianceValidationResult(
                is_allowed=False,
                applicable_jurisdictions=jurisdictions,
                applied_rules=applied_rules,
                rejection_reason=reason,
            )

        # Regel A: eIDAS 2.0 / Zero-Knowledge KYC Check
        applied_rules.append(JurisdictionRule.EIDAS_ZK_KYC.value)
        if not self._check_anon_creds_zk_proof(ctx.sender_vc_hash):
            return _reject("Sender failed Zero-Knowledge KYC verification.")

        # Regel B: MiCA / DORA Cross-Border Threshold Check (EU-Regulatorik)
        if ctx.source_jurisdiction.startswith("EU") or ctx.target_jurisdiction.startswith("EU"):
            applied_rules.append(JurisdictionRule.EU_MICA_DORA.value)
            if (
                ctx.amount_eur > MICA_CROSS_BORDER_LIMIT_EUR
                and ctx.asset_type == AssetType.COMMERCIAL_TOKEN
            ):
                return _reject(
                    "MiCA Regulation Violation: Commercial Token limit exceeded for "
                    "cross-border transaction. Route via Wholesale CBDC."
                )

        # Regel C: FINOS DRR / US Sanctions & Travel Rule Check (inbound & outbound US)
        if ctx.target_jurisdiction.startswith("US") or ctx.source_jurisdiction.startswith("US"):
            applied_rules.append(JurisdictionRule.US_TRAVEL_RULE.value)
            if not self._verify_travel_rule_payload(ctx.receiver_vc_hash):
                return _reject("FinCEN Travel Rule: Beneficiary information missing or invalid.")

        # Alle Compliance-Sperren bestanden -> Freigabe mit Proof-Hash & Attestation
        proof_hash = self._compute_proof_hash(ctx, applied_rules)
        attestation = self._sign_attestation(ctx, applied_rules, proof_hash)
        return ComplianceValidationResult(
            is_allowed=True,
            applicable_jurisdictions=jurisdictions,
            applied_rules=applied_rules,
            proof_hash=proof_hash,
            attestation=attestation,
        )

    # ------------------------------------------------------------------
    # Interne Prüfungen (simuliert)
    # ------------------------------------------------------------------

    @staticmethod
    def _check_anon_creds_zk_proof(credential_hash: str) -> bool:
        """Simulierter Check des AnonCreds ZK-Proof-Hashes."""
        return len(credential_hash) > 0

    @staticmethod
    def _verify_travel_rule_payload(receiver_hash: str) -> bool:
        """Simulierter Check des Travel-Rule-Protokolls."""
        return receiver_hash.startswith("0x")

    # ------------------------------------------------------------------
    # Proof-Hash & Attestation
    # ------------------------------------------------------------------

    @staticmethod
    def _compute_proof_hash(ctx: TransactionContext, applied_rules: list[str]) -> str:
        """
        Berechnet einen deterministischen SHA-256-Proof-Hash über den
        Transaktionskontext und die angewandten Regeln.
        """
        payload = {
            "transaction_id": ctx.transaction_id,
            "source_jurisdiction": ctx.source_jurisdiction,
            "target_jurisdiction": ctx.target_jurisdiction,
            "asset_type": ctx.asset_type.value,
            "amount_eur": str(ctx.amount_eur),
            "sender_vc_hash": ctx.sender_vc_hash,
            "receiver_vc_hash": ctx.receiver_vc_hash,
            "applied_rules": applied_rules,
        }
        canonical = json.dumps(payload, sort_keys=True, ensure_ascii=False)
        return hashlib.sha256(canonical.encode("utf-8")).hexdigest()

    @staticmethod
    def _sign_attestation(
        ctx: TransactionContext, applied_rules: list[str], proof_hash: str
    ) -> dict[str, Any]:
        """
        Erzeugt eine signierte Attestation (simuliert). In Produktion würde
        hier eine digitale Signatur (z. B. via HSM / eIDAS-qualified) erzeugt.
        """
        timestamp = datetime.now(timezone.utc).isoformat()
        # Simulierte Signatur: SHA-256 über Proof-Hash + Zeitstempel
        signature = hashlib.sha256(f"{proof_hash}:{timestamp}".encode("utf-8")).hexdigest()
        return {
            "attested_by": "UniversalComplianceTrustEngine",
            "timestamp": timestamp,
            "transaction_id": ctx.transaction_id,
            "proof_hash": proof_hash,
            "applied_rules": applied_rules,
            "signature": signature,
            "algorithm": "SHA-256 (simulated HSM signature)",
        }


def main() -> None:
    import json

    engine = UniversalComplianceTrustEngine()

    # Fall 1: Valide EU-intern Transaktion
    ok = engine.validate_transaction(
        TransactionContext(
            transaction_id="TX-2026-0001",
            source_jurisdiction="EU_DE",
            target_jurisdiction="EU_FR",
            asset_type=AssetType.RWA_BOND,
            amount_eur=Decimal("500000"),
            sender_vc_hash="zk-proof-hash-abc123",
            receiver_vc_hash="0xreceiver-vc-hash",
        )
    )
    print("Fall 1 (valide EU):", json.dumps(ok.to_dict(), indent=2, ensure_ascii=False))

    # Fall 2: MiCA-Verstoß (Commercial Token > 1 Mio EUR, grenzüberschreitend)
    mica = engine.validate_transaction(
        TransactionContext(
            transaction_id="TX-2026-0002",
            source_jurisdiction="EU_DE",
            target_jurisdiction="US_NY",
            asset_type=AssetType.COMMERCIAL_TOKEN,
            amount_eur=Decimal("2000000"),
            sender_vc_hash="zk-proof-hash-abc123",
            receiver_vc_hash="0xreceiver-vc-hash",
        )
    )
    print("Fall 2 (MiCA-Verstoß):", json.dumps(mica.to_dict(), indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
