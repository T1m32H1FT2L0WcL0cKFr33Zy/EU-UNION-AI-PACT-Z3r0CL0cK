# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Phase 02 Security Tests: Ingress & Payload Rejection (NEG-004)."""

from __future__ import annotations

from pathlib import Path

import pytest

from compliance.compliance_engine import ComplianceEngine, ComplianceStatus
from compliance.eu_act_check import EUActSovereigntyCheck, SovereigntyStatus
from finance.models import PaymentType, Wallet
from finance.payment_engine import create_payment
from finance.wallet_service import confirm_pos_payment

REPO_ROOT = Path(__file__).resolve().parents[2]


@pytest.mark.parametrize("invalid_amount", [0.0, -0.01, -10000.0])
def test_neg004_invalid_payment_amount_rejected(invalid_amount: float) -> None:
    """NEG-004: Zero and negative payment amounts must be rejected at creation."""
    with pytest.raises(ValueError, match="positive"):
        create_payment(
            payment_id="pay-neg-004",
            type=PaymentType.SEPA,
            amount=invalid_amount,
            currency="EUR",
            source="w-a",
            target="w-b",
        )


@pytest.mark.parametrize(
    "bad_qr",
    [
        "http://evil.example/pay",
        "pos://missing-fields",
        "pos://merchant/-50.0/EUR",
        "pos://merchant/0/EUR",
        "pos://merchant/not-a-number/EUR",
        "",
    ],
)
def test_neg004_malformed_pos_qr_payload_rejected(bad_qr: str) -> None:
    """NEG-004: Malformed POS QR payloads must be rejected without modifying balances."""
    wallets = {
        "customer": Wallet(wallet_id="customer", owner_id="u1", currency="EUR", balance=500.0),
        "merchant": Wallet(wallet_id="merchant", owner_id="u2", currency="EUR", balance=0.0),
    }
    with pytest.raises(ValueError):
        confirm_pos_payment("customer", bad_qr, wallets, "pay-qr-bad")
    assert wallets["customer"].balance == 500.0
    assert wallets["merchant"].balance == 0.0


@pytest.mark.parametrize(
    "dangerous_payload",
    [
        'secret = "synthetic_leaked_secret_987654"',
        "-----BEGIN PRIVATE KEY-----\nSYNTHETIC_KEY_MATERIAL",
        "eval(untrusted_payload)",
        'url = "http://unencrypted.example.org/ingest"',
    ],
)
def test_neg004_compliance_ingress_rejects_dangerous_patterns(dangerous_payload: str) -> None:
    """NEG-004: Dangerous secrets, eval, and plaintext HTTP payloads must return RED."""
    result = ComplianceEngine(source_url="test://neg-004").check(dangerous_payload)
    assert result.status == ComplianceStatus.RED
    assert result.hardening_actions


def test_neg004_eu_act_check_rejects_prohibited_code() -> None:
    """NEG-004: Prohibited EU AI Act patterns must return SovereigntyStatus.RED."""
    checker = EUActSovereigntyCheck(REPO_ROOT)
    res = checker.check_code("def bad(): return citizen_score(user)")
    assert res.status == SovereigntyStatus.RED
    assert res.violations
