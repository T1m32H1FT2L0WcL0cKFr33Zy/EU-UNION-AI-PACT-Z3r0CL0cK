# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Schicht 4: Vergabe unveraenderlicher Production IDs (PID).

Jeder Datensatz erhaelt eine global eindeutige, kryptografisch
verifizierbare Kennung:

    pid  = EUU-<prefix>-<YYYYMMDD>-<sha256(key_fields|record)[:12]>
    uuid = uuid5(PID_NAMESPACE, pid)

Die ID ist deterministisch: gleiche Schluesselfelder ergeben dieselbe PID,
jede inhaltliche Aenderung des Datensatzes eine andere — der Anker fuer die
Chain of Custody ueber System- und Sektorengrenzen hinweg.
"""

from __future__ import annotations

import hashlib
import uuid
from dataclasses import dataclass
from datetime import date
from typing import Any

from .catalog import DataStream
from .chain import canonical

__all__ = ["PID_NAMESPACE", "ProductionId", "issue_pid", "record_hash"]

PID_NAMESPACE = uuid.uuid5(uuid.NAMESPACE_URL, "https://eu-union-ai-pact.eu/production-id")


@dataclass(frozen=True)
class ProductionId:
    """Vergebene Production ID eines Datensatzes."""

    pid: str
    uuid: str
    key_digest: str


def record_hash(record: dict[str, Any]) -> str:
    """SHA-256 des kanonischen Datensatzes."""
    return hashlib.sha256(canonical(record)).hexdigest()


def issue_pid(
    stream: DataStream, record: dict[str, Any], issued_on: date | None = None
) -> ProductionId:
    """Erzeuge die Production ID eines Datensatzes.

    Schluesselbildung: die im Katalog deklarierten ``key_fields`` plus der
    vollstaendige Datensatz-Hash — die PID bleibt dadurch stabil gegenueber
    der Wahl der Schluesselfelder und kryptografisch an den Inhalt gebunden.
    """
    spec = stream.production_id
    key_material = {k: record.get(k) for k in spec.key_fields}
    digest = hashlib.sha256(
        canonical({"stream": stream.id, "keys": key_material, "record": record})
    ).hexdigest()
    stamp = (issued_on or date.today()).strftime("%Y%m%d")
    pid = f"EUU-{spec.prefix}-{stamp}-{digest[:12].upper()}"
    return ProductionId(pid=pid, uuid=str(uuid.uuid5(PID_NAMESPACE, pid)), key_digest=digest)
