# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`finance.ledger_service` — Ledger & Accounting functions.

Implements hash-chained ledger entries and double-entry bookkeeping helpers for
the Finance System.
"""

from __future__ import annotations

import hashlib
import json
from collections.abc import Mapping
from dataclasses import asdict, replace

from finance.models import LedgerEntry, Payment, PaymentType

ACCOUNT_MAP: dict[PaymentType, tuple[str, str]] = {
    PaymentType.SEPA: ("1000", "2100"),
    PaymentType.SEPA_INSTANT: ("1000", "2100"),
    PaymentType.INTERNAL: ("1000", "2000"),
    PaymentType.CRYPTO: ("1100", "2200"),
    PaymentType.POS: ("1200", "2300"),
}


def _canonical_dict(entry: LedgerEntry) -> dict[str, object]:
    """Return the entry as a dict excluding the hash field itself."""
    return {k: v for k, v in asdict(entry).items() if k != "hash"}


def hash_entry(entry: LedgerEntry) -> str:
    """Compute a SHA-256 hash of the ledger entry contents."""
    payload = json.dumps(_canonical_dict(entry), sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def post_entry(entry: LedgerEntry, previous_hash: str = "") -> LedgerEntry:
    """Finalize a ledger entry with previous hash and its own hash."""
    entry = replace(entry, previous_hash=previous_hash)
    return replace(entry, hash=hash_entry(entry))


def post_payment(
    payment: Payment,
    wallets: Mapping[str, object],
    previous_hash: str = "",
) -> list[LedgerEntry]:
    """Post a debit and a credit ledger entry for a payment."""
    debit_code, credit_code = ACCOUNT_MAP.get(payment.type, ("1000", "2000"))

    source_entry = post_entry(
        LedgerEntry(
            entry_id=f"{payment.payment_id}-s",
            payment_id=payment.payment_id,
            account_code=debit_code,
            debit=payment.amount,
            credit=0.0,
            currency=payment.currency,
        ),
        previous_hash,
    )
    target_entry = post_entry(
        LedgerEntry(
            entry_id=f"{payment.payment_id}-t",
            payment_id=payment.payment_id,
            account_code=credit_code,
            debit=0.0,
            credit=payment.amount,
            currency=payment.currency,
        ),
        source_entry.hash,
    )
    return [source_entry, target_entry]


def reverse_payment(
    payment: Payment,
    wallets: Mapping[str, object],
    previous_hash: str = "",
) -> list[LedgerEntry]:
    """Post reversing entries for a settled payment."""
    debit_code, credit_code = ACCOUNT_MAP.get(payment.type, ("1000", "2000"))

    source_reverse = post_entry(
        LedgerEntry(
            entry_id=f"{payment.payment_id}-rev-s",
            payment_id=payment.payment_id,
            account_code=debit_code,
            debit=0.0,
            credit=payment.amount,
            currency=payment.currency,
        ),
        previous_hash,
    )
    target_reverse = post_entry(
        LedgerEntry(
            entry_id=f"{payment.payment_id}-rev-t",
            payment_id=payment.payment_id,
            account_code=credit_code,
            debit=payment.amount,
            credit=0.0,
            currency=payment.currency,
        ),
        source_reverse.hash,
    )
    return [source_reverse, target_reverse]
