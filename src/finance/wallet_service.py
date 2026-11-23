# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`finance.wallet_service` — Wallet & POS functions.

Functions 26.3 from the *Finance System Gesamtkonzept*: create wallet, internal
transfer, generate POS QR, confirm POS payment, withdraw.
"""

from __future__ import annotations

import math
from collections.abc import Mapping

from finance import payment_engine
from finance.models import Payment, PaymentType, Wallet


def create_wallet(
    wallet_id: str,
    owner_id: str,
    currency: str,
    *,
    wallet_type: str = "USER",
) -> Wallet:
    """Create a new wallet with zero balance."""
    return Wallet(
        wallet_id=wallet_id,
        owner_id=owner_id,
        currency=currency,
        type=wallet_type,
    )


def internal_transfer(
    source_wallet_id: str,
    target_wallet_id: str,
    amount: float,
    currency: str,
    wallets: Mapping[str, Wallet],
    payment_id: str,
) -> tuple[Wallet, Wallet, Payment]:
    """Create and settle an internal wallet-to-wallet transfer."""
    payment = payment_engine.create_payment(
        payment_id=payment_id,
        type=PaymentType.INTERNAL,
        amount=amount,
        currency=currency,
        source=source_wallet_id,
        target=target_wallet_id,
    )
    payment = payment_engine.route_payment(payment, wallets)
    payment = payment_engine.settle_payment(payment, wallets)
    return (
        wallets[source_wallet_id],
        wallets[target_wallet_id],
        payment,
    )


def generate_pos_qr(wallet_id: str, amount: float, currency: str) -> str:
    """Generate a POS QR payload for a merchant wallet."""
    return f"pos://{wallet_id}/{amount}/{currency}"


def confirm_pos_payment(
    customer_wallet_id: str,
    qr_payload: str,
    wallets: Mapping[str, Wallet],
    payment_id: str,
) -> Payment:
    """Parse a POS QR payload and settle the payment."""
    if not qr_payload.startswith("pos://"):
        raise ValueError("Invalid POS QR payload")
    payload = qr_payload.split("pos://", 1)[1]
    parts = payload.split("/")
    if len(parts) != 3:
        raise ValueError("Invalid POS QR payload")
    merchant_wallet_id, amount_str, currency = parts
    amount = float(amount_str)
    if not math.isfinite(amount) or amount <= 0:
        raise ValueError("QR amount must be positive")

    payment = payment_engine.create_payment(
        payment_id=payment_id,
        type=PaymentType.POS,
        amount=amount,
        currency=currency,
        source=customer_wallet_id,
        target=merchant_wallet_id,
    )
    payment = payment_engine.route_payment(payment, wallets)
    return payment_engine.settle_payment(payment, wallets)


def withdraw(
    source_wallet_id: str,
    target_wallet_id: str,
    amount: float,
    currency: str,
    wallets: Mapping[str, Wallet],
    payment_id: str,
) -> tuple[Wallet, Payment]:
    """Create and settle a SEPA-style withdrawal."""
    payment = payment_engine.create_payment(
        payment_id=payment_id,
        type=PaymentType.SEPA,
        amount=amount,
        currency=currency,
        source=source_wallet_id,
        target=target_wallet_id,
    )
    payment = payment_engine.route_payment(payment, wallets)
    payment = payment_engine.settle_payment(payment, wallets)
    return wallets[source_wallet_id], payment
