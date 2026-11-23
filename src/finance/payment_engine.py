# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`finance.payment_engine` — Payment Engine functions.

Functions 26.2 from the *Finance System Gesamtkonzept*: create, route, clear,
settle and reverse payments.
"""

from __future__ import annotations

import math
from dataclasses import replace
from datetime import datetime
from typing import TYPE_CHECKING

from finance import compliance_risk, ledger_service
from finance.models import Payment, PaymentStatus, PaymentType, Wallet, WalletStatus

if TYPE_CHECKING:
    from collections.abc import Mapping


def create_payment(
    payment_id: str,
    type: PaymentType,
    amount: float,
    currency: str,
    source: str,
    target: str,
    reference: str = "",
) -> Payment:
    """Create a new payment in CREATED status."""
    if not math.isfinite(amount) or amount <= 0:
        raise ValueError("amount must be positive")
    return Payment(
        payment_id=payment_id,
        type=type,
        amount=amount,
        currency=currency,
        source=source,
        target=target,
        reference=reference,
    )


def route_payment(payment: Payment, wallets: Mapping[str, Wallet]) -> Payment:
    """Validate source/target wallets and mark the payment as VALIDATED."""
    source_wallet = wallets.get(payment.source)
    target_wallet = wallets.get(payment.target)
    if source_wallet is None or target_wallet is None:
        raise ValueError("Source or target wallet not found")
    if not math.isfinite(payment.amount) or payment.amount <= 0:
        raise ValueError("amount must be positive")
    if source_wallet.status != WalletStatus.ACTIVE:
        raise ValueError("Source wallet is not active")
    if target_wallet.status != WalletStatus.ACTIVE:
        raise ValueError("Target wallet is not active")
    if source_wallet.currency != payment.currency or target_wallet.currency != payment.currency:
        raise ValueError("Wallet currency mismatch")
    if source_wallet.balance < payment.amount:
        raise ValueError("Insufficient balance in source wallet")
    return replace(payment, status=PaymentStatus.VALIDATED)


def clear_payment(payment: Payment) -> Payment:
    """Mark a payment as cleared (funds reserved)."""
    return replace(payment, status=PaymentStatus.CLEARED)


def settle_payment(payment: Payment, wallets: Mapping[str, Wallet]) -> Payment:
    """Settle a payment, move balances, post ledger and audit."""
    if payment.status not in (PaymentStatus.VALIDATED, PaymentStatus.CLEARED):
        raise ValueError("Only validated or cleared payments can be settled")
    source_wallet = wallets.get(payment.source)
    target_wallet = wallets.get(payment.target)
    if source_wallet is None or target_wallet is None:
        raise ValueError("Source or target wallet not found")
    if not math.isfinite(payment.amount) or payment.amount <= 0:
        raise ValueError("amount must be positive")
    if source_wallet.status != WalletStatus.ACTIVE or target_wallet.status != WalletStatus.ACTIVE:
        raise ValueError("Source or target wallet is not active")
    if source_wallet.currency != payment.currency or target_wallet.currency != payment.currency:
        raise ValueError("Wallet currency mismatch")
    if source_wallet.balance < payment.amount:
        raise ValueError("Insufficient balance in source wallet")

    screen = compliance_risk.screen_entity(source_wallet.owner_id, payment.payment_id)
    if screen.get("risk_score", 0.0) > 0.8:
        raise ValueError("Payment blocked by compliance risk")

    source_wallet.balance -= payment.amount
    target_wallet.balance += payment.amount

    ledger_service.post_payment(payment, wallets)

    return replace(
        payment,
        status=PaymentStatus.SETTLED,
        settled_at=datetime.now().isoformat(),
    )


def reverse_payment(payment: Payment, wallets: Mapping[str, Wallet]) -> Payment:
    """Reverse a settled payment and restore balances."""
    if payment.status != PaymentStatus.SETTLED:
        raise ValueError("Only settled payments can be reversed")
    source_wallet = wallets.get(payment.source)
    target_wallet = wallets.get(payment.target)
    if source_wallet is None or target_wallet is None:
        raise ValueError("Source or target wallet not found")

    source_wallet.balance += payment.amount
    target_wallet.balance -= payment.amount

    ledger_service.reverse_payment(payment, wallets)

    return replace(payment, status=PaymentStatus.REVERSED)
