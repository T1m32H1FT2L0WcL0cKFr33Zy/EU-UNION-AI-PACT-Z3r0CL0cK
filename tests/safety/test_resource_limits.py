# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Phase 02 Safety Tests: Financial & Threshold Limit Enforcement (NEG-010)."""

from __future__ import annotations

import pytest

from finance.compliance_risk import create_case, evaluate_rules, freeze
from finance.models import PaymentType, Wallet, WalletStatus
from finance.payment_engine import create_payment, route_payment


def test_neg010_balance_limit_prevents_overdraft_without_mutation() -> None:
    """NEG-010: Transfer exceeding wallet balance must abort before any state change."""
    wallets = {
        "src": Wallet(wallet_id="src", owner_id="u1", currency="EUR", balance=100.0),
        "dst": Wallet(wallet_id="dst", owner_id="u2", currency="EUR", balance=25.0),
    }
    oversized = create_payment(
        payment_id="pay-neg-010-overdraft",
        type=PaymentType.SEPA,
        amount=100.01,
        currency="EUR",
        source="src",
        target="dst",
    )
    with pytest.raises(ValueError, match="Insufficient balance"):
        route_payment(oversized, wallets)
    assert wallets["src"].balance == 100.0
    assert wallets["dst"].balance == 25.0


def test_neg010_aml_threshold_limit_triggers_alert_and_wallet_freeze() -> None:
    """NEG-010: Transactions above currency threshold must alert and allow immediate freeze."""
    eur_ok = evaluate_rules(amount=10000.0, currency="EUR", risk_class="LOW")
    eur_breach = evaluate_rules(amount=10000.01, currency="EUR", risk_class="LOW")
    usd_breach = evaluate_rules(amount=5000.01, currency="USD", risk_class="LOW")

    assert eur_ok["alert"] is False
    assert eur_breach["alert"] is True
    assert usd_breach["alert"] is True

    wallet = Wallet(wallet_id="wal-limit", owner_id="u-limit", currency="EUR", balance=50000.0)
    case = create_case("case-limit", "THRESHOLD", "pay-limit", "u-limit", "Threshold exceeded")
    frozen_case, frozen_wallet = freeze(case, wallet)
    assert frozen_case.status == "FROZEN"
    assert frozen_wallet.status == WalletStatus.FROZEN
