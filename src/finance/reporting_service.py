# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`finance.reporting_service` — Reporting & Analytics functions.

Functions 26.6 from the *Finance System Gesamtkonzept*: liquidity report,
transaction report, audit export, KPI dashboard.
"""

from __future__ import annotations

import json
from collections import Counter
from collections.abc import Iterable
from dataclasses import asdict

from finance.models import LedgerEntry, Payment, User, Wallet


def liquidity_report(wallets: Iterable[Wallet]) -> dict[str, float]:
    """Aggregate available balance per currency."""
    totals: dict[str, float] = {}
    for wallet in wallets:
        totals[wallet.currency] = totals.get(wallet.currency, 0.0) + wallet.balance
    return totals


def transaction_report(payments: Iterable[Payment]) -> dict[str, int]:
    """Count payments by status."""
    counts = Counter(payment.status.value for payment in payments)
    return dict(counts)


def audit_export(ledger_entries: Iterable[LedgerEntry]) -> str:
    """Export ledger entries as a JSON string."""
    return json.dumps([asdict(entry) for entry in ledger_entries], indent=2)


def kpi_dashboard(
    users: Iterable[User],
    partners: Iterable[object],
    payments: Iterable[Payment],
    wallets: Iterable[Wallet],
) -> dict[str, object]:
    """Generate a KPI dashboard."""
    payment_list = list(payments)
    wallet_list = list(wallets)
    total_volume = sum(payment.amount for payment in payment_list)
    return {
        "users": sum(1 for _ in users),
        "partners": sum(1 for _ in partners),
        "payments": len(payment_list),
        "total_volume": total_volume,
        "wallets": len(wallet_list),
        "currencies": len({wallet.currency for wallet in wallet_list}),
    }
