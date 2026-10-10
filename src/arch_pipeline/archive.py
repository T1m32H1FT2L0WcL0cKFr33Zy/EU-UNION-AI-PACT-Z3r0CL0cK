# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Schicht 5: Archive & Registry — Write-Once-Speicherung und Directory-Anmeldung.

Bestandene Datensaetze werden schreibgeschuetzt (Write Once, Read Many) im
Archiv abgelegt. Jeder Archiveintrag traegt die Production ID, den
Datensatz-Hash und die Sequenznummer des Ketten-Eintrags — die
Archiv-Validierung bleibt damit auch nach Jahren mathematisch beweisbar
(Long-Term Validation). Das Registry-Verzeichnis bildet den oeffentlichen
Index aller vergebenen PIDs.
"""

from __future__ import annotations

import hashlib
import json
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from .catalog import DataStream
from .chain import canonical
from .production_id import ProductionId, record_hash

__all__ = ["ArchiveEntry", "Registry", "WriteOnceArchive"]


@dataclass
class ArchiveEntry:
    """Ein Write-Once-Archiveintrag."""

    pid: str
    uuid: str
    stream: str
    classification: str
    regulatory_framework: list[str]
    record: dict[str, Any]
    record_hash: str
    chain_seq: int
    retention_years: int
    archived_at: str


@dataclass
class RegistryRecord:
    """Oeffentlicher Verzeichniseintrag einer Production ID."""

    pid: str
    uuid: str
    stream: str
    classification: str
    record_hash: str
    chain_seq: int
    entry_hash: str
    status: str
    registered_at: str


class WriteOnceArchive:
    """Append-only-Archiv; einmal geschriebene Eintraege sind unveraenderlich."""

    def __init__(self, root: str | Path):
        self.root = Path(root)
        self.root.mkdir(parents=True, exist_ok=True)

    def _entry_path(self, stream_id: str, pid: str) -> Path:
        directory = self.root / stream_id
        directory.mkdir(parents=True, exist_ok=True)
        return directory / f"{pid}.json"

    def store(
        self,
        stream: DataStream,
        record: dict[str, Any],
        pid: ProductionId,
        chain_seq: int,
    ) -> ArchiveEntry:
        """Lege einen Datensatz im Write-Once-Archiv ab; Ueberschreiben ist verboten."""
        path = self._entry_path(stream.id, pid.pid)
        if path.exists():
            raise FileExistsError(
                f"Write-Once-Verletzung: Archiveintrag {path.name} existiert bereits."
            )
        entry = ArchiveEntry(
            pid=pid.pid,
            uuid=pid.uuid,
            stream=stream.id,
            classification=stream.data_classification,
            regulatory_framework=list(stream.regulatory_framework),
            record=record,
            record_hash=record_hash(record),
            chain_seq=chain_seq,
            retention_years=stream.archive.retention_years,
            archived_at=datetime.now(timezone.utc).isoformat(),
        )
        payload = json.dumps(asdict(entry), ensure_ascii=False, indent=2)
        path.write_text(payload + "\n", encoding="utf-8")
        return entry

    def verify_entry(self, stream_id: str, pid: str) -> dict[str, Any]:
        """Verifiziere einen Archiveintrag (Hash des eingebetteten Datensatzes)."""
        path = self._entry_path(stream_id, pid)
        if not path.exists():
            return {"valid": False, "reason": "Eintrag fehlt"}
        entry = json.loads(path.read_text(encoding="utf-8"))
        expected = record_hash(entry["record"])
        if entry["record_hash"] != expected:
            return {"valid": False, "reason": "Datensatz-Hash manipuliert"}
        return {"valid": True, "record_hash": expected, "chain_seq": entry["chain_seq"]}


class Registry:
    """Directory aller registrierten Production IDs (Index-Datei)."""

    def __init__(self, path: str | Path):
        self.path = Path(path)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self._records: dict[str, RegistryRecord] = {}
        if self.path.exists():
            for raw in json.loads(self.path.read_text(encoding="utf-8")):
                rec = RegistryRecord(**raw)
                self._records[rec.pid] = rec

    def register(
        self,
        pid: ProductionId,
        stream: DataStream,
        chain_seq: int,
        entry_hash: str,
        status: str,
    ) -> RegistryRecord:
        rec = RegistryRecord(
            pid=pid.pid,
            uuid=pid.uuid,
            stream=stream.id,
            classification=stream.data_classification,
            record_hash=hashlib.sha256(canonical({"pid": pid.pid, "seq": chain_seq})).hexdigest(),
            chain_seq=chain_seq,
            entry_hash=entry_hash,
            status=status,
            registered_at=datetime.now(timezone.utc).isoformat(),
        )
        self._records[rec.pid] = rec
        return rec

    def flush(self) -> None:
        records = [asdict(r) for r in sorted(self._records.values(), key=lambda r: r.chain_seq)]
        self.path.write_text(
            json.dumps(records, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )

    def lookup(self, pid: str) -> RegistryRecord | None:
        return self._records.get(pid)

    @property
    def count(self) -> int:
        return len(self._records)
