# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Hash-verkettete Validierungskette (Chain of Custody).

Jeder Verarbeitungsschritt eines Datensatzes wird als Eintrag an die Kette
angehaengt. Der Eintrag verweist kryptografisch auf seinen Vorgaenger:

    entry_hash = sha256(CHAIN_NODE_PREFIX + prev_hash + canon(entry))

Die Domaenen-Trennung folgt dem Muster aus ``tools/provenance.py``; die
Verifikation laeuft rein lokal ueber ``verify_chain``.
"""

from __future__ import annotations

import hashlib
import json
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

__all__ = [
    "CHAIN_NODE_PREFIX",
    "GENESIS_HASH",
    "ChainEntry",
    "ValidationChain",
    "canonical",
    "verify_chain",
]

CHAIN_NODE_PREFIX = b"eu-union-ai-pact:chain-node:"


def canonical(payload: dict[str, Any]) -> bytes:
    """Deterministische Serialisierung (sortierte Schluessel, UTF-8)."""
    return json.dumps(payload, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode(
        "utf-8"
    )


def _digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _genesis() -> str:
    return _digest(CHAIN_NODE_PREFIX + b"genesis")


GENESIS_HASH = _genesis()


@dataclass
class ChainEntry:
    """Ein Glied der Validierungskette."""

    seq: int
    timestamp: str
    stream: str
    layer: str
    pid: str
    record_hash: str
    status: str
    detail: str = ""
    prev_hash: str = ""
    entry_hash: str = ""

    def payload(self) -> dict[str, Any]:
        return {k: v for k, v in asdict(self).items() if k != "entry_hash"}


class ValidationChain:
    """Append-only-Validierungskette auf Dateibasis (JSONL)."""

    def __init__(self, path: str | Path):
        self.path = Path(path)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self._seq = 0
        self._head = GENESIS_HASH
        if self.path.exists():
            for line in self.path.read_text(encoding="utf-8").splitlines():
                if line.strip():
                    entry = json.loads(line)
                    self._seq = int(entry["seq"]) + 1
                    self._head = str(entry["entry_hash"])

    @property
    def head(self) -> str:
        return self._head

    @property
    def length(self) -> int:
        return self._seq

    def append(
        self,
        stream: str,
        layer: str,
        pid: str,
        record_hash: str,
        status: str,
        detail: str = "",
    ) -> ChainEntry:
        entry = ChainEntry(
            seq=self._seq,
            timestamp=datetime.now(timezone.utc).isoformat(),
            stream=stream,
            layer=layer,
            pid=pid,
            record_hash=record_hash,
            status=status,
            detail=detail,
            prev_hash=self._head,
        )
        entry.entry_hash = _digest(
            CHAIN_NODE_PREFIX + bytes.fromhex(entry.prev_hash) + canonical(entry.payload())
        )
        with self.path.open("a", encoding="utf-8") as f:
            f.write(json.dumps(asdict(entry), ensure_ascii=False) + "\n")
        self._seq += 1
        self._head = entry.entry_hash
        return entry

    def read_all(self) -> list[dict[str, Any]]:
        if not self.path.exists():
            return []
        return [
            json.loads(line)
            for line in self.path.read_text(encoding="utf-8").splitlines()
            if line.strip()
        ]


def verify_chain(path: str | Path) -> dict[str, Any]:
    """Verifiziere eine Ketten-Datei vollstaendig (lokal, deterministisch)."""
    path = Path(path)
    entries = (
        [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]
        if path.exists()
        else []
    )
    prev = GENESIS_HASH
    checked = 0
    for entry in entries:
        if int(entry["seq"]) != checked:
            return {
                "valid": False,
                "checked": checked,
                "reason": f"Sequenzsprung bei seq={entry['seq']}",
            }
        if entry["prev_hash"] != prev:
            return {
                "valid": False,
                "checked": checked,
                "reason": f"prev_hash-Bruch bei seq={entry['seq']}",
            }
        payload = {k: v for k, v in entry.items() if k != "entry_hash"}
        expected = _digest(CHAIN_NODE_PREFIX + bytes.fromhex(prev) + canonical(payload))
        if entry["entry_hash"] != expected:
            return {
                "valid": False,
                "checked": checked,
                "reason": f"entry_hash-Integritaetsbruch bei seq={entry['seq']}",
            }
        prev = entry["entry_hash"]
        checked += 1
    return {"valid": True, "checked": checked, "head": prev}
