# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`finance.kdb` — KDB+ tick-engine and audit table reference.

Python-level reference for the q/kdb+ concepts from the *ReadyBLess* source:
`tick.q`, `.moped.quantum_tick`, `.z.ts 1`, `audit_table`, and `qsync.audit_guard`.
"""

from __future__ import annotations

import hashlib
import json
import time
from dataclasses import dataclass


@dataclass
class Tick:
    timestamp: float
    symbol: str
    price: float


def quantum_tick(symbol: str, price: float) -> Tick:
    """Create a 1 ms-style tick for a symbol."""
    return Tick(timestamp=time.time(), symbol=symbol, price=price)


class AuditTable:
    """Append-only hash-chained audit table inspired by kdb+ `audit_table`."""

    def __init__(self) -> None:
        self.rows: list[dict[str, object]] = []

    def _hash(self, payload: dict[str, object], previous_hash: str) -> str:
        data = json.dumps({"payload": payload, "previous_hash": previous_hash}, sort_keys=True)
        return hashlib.sha256(data.encode("utf-8")).hexdigest()

    def append(self, payload: dict[str, object]) -> dict[str, object]:
        """Append a payload to the audit table and return the row."""
        previous_hash = str(self.rows[-1]["hash"]) if self.rows else ""
        row = {
            "payload": payload,
            "previous_hash": previous_hash,
            "hash": self._hash(payload, previous_hash),
            "timestamp": time.time(),
        }
        self.rows.append(row)
        return row

    def audit_guard(self) -> dict[str, object]:
        """Verify every hash and previous_hash link in the audit chain."""
        expected_prev = ""
        verified = True
        for row in self.rows:
            payload = row.get("payload")
            prev = row.get("previous_hash")
            recorded_hash = row.get("hash")
            if not isinstance(payload, dict) or prev != expected_prev:
                verified = False
                break
            expected_hash = self._hash(payload, expected_prev)
            if recorded_hash != expected_hash:
                verified = False
                break
            expected_prev = expected_hash
        return {
            "row_count": len(self.rows),
            "last_hash": self.rows[-1]["hash"] if self.rows else "",
            "verified": verified,
        }
