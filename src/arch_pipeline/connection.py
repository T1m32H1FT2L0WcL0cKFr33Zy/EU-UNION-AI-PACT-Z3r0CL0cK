# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Schicht 1: Connection — Quell- und Zielbindung.

Das Skript liest die im Katalog deklarierten Systemquellen aus und bindet
sie an isolierte Arbeitsbereiche je Datenstrom, damit sich Daten
unterschiedlicher Kritikalitaetsstufen nicht vermischen. Lokale Quellen
werden gelesen und gehasht; externe Endpunkte werden deklariert, aber
nicht aufgerufen.
"""

from __future__ import annotations

import hashlib
import json
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from .catalog import DataStream

__all__ = ["ConnectionBinding", "bind_stream", "sha256_file"]

MAX_SOURCE_BYTES = 512 * 1024 * 1024


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


@dataclass
class ConnectionBinding:
    """Ergebnis der Quell-/Zielbindung eines Datenstroms."""

    stream_id: str
    status: str  # bound | declared | error
    isolation_zone: str
    workspace: str
    source_sha256: str = ""
    records: list[dict[str, Any]] = field(default_factory=list)
    detail: str = ""


def _read_jsonl(path: Path) -> list[dict[str, Any]]:
    return [
        json.loads(line) for line in path.read_text(encoding="utf-8").splitlines() if line.strip()
    ]


def _read_xlsx(path: Path, sheet: str) -> list[dict[str, Any]]:
    try:
        import openpyxl  # optional: nicht Teil der Kern-Abhaengigkeiten
    except ImportError as exc:
        raise RuntimeError(
            "openpyxl nicht installiert; XLSX-Quelle kann nicht gelesen werden"
        ) from exc
    wb = openpyxl.load_workbook(path, read_only=True)
    ws = wb[sheet] if sheet else wb.worksheets[0]
    rows = list(ws.iter_rows(values_only=True))
    # Kopfzeile = erste Zeile mit mindestens zwei belegten Zellen
    header_idx = next(
        i for i, r in enumerate(rows) if sum(c is not None and str(c) != "" for c in r) >= 2
    )
    headers = [
        str(c).strip() if c is not None else f"col_{i}" for i, c in enumerate(rows[header_idx])
    ]
    records = []
    for row in rows[header_idx + 1 :]:
        if not any(c is not None and str(c) != "" for c in row):
            continue
        records.append(
            {
                headers[i]: ("" if c is None else str(c))
                for i, c in enumerate(row)
                if i < len(headers)
            }
        )
    return records


def bind_stream(stream: DataStream, workdir: Path, repo_root: Path) -> ConnectionBinding:
    """Binde die Quelle eines Datenstroms (Schicht 1).

    Erzeugt einen isolierten Arbeitsbereich ``workdir/streams/<id>``.
    Lokale Protokolle (``file``, ``xlsx``) werden gelesen und gehasht;
    externe Protokolle werden als ``declared`` markiert — das System ruft
    keine externen Endpunkte auf.
    """
    src = stream.connection.source
    workspace = workdir / "streams" / stream.id
    workspace.mkdir(parents=True, exist_ok=True)
    binding = ConnectionBinding(
        stream_id=stream.id,
        status="bound",
        isolation_zone=stream.connection.isolation_zone,
        workspace=str(workspace),
    )

    if src.protocol not in ("file", "xlsx"):
        # Externe Protokolle: deklarierte Bindung, kein Netzwerkzugriff.
        binding.status = "declared"
        binding.detail = (
            f"externe Quelle deklariert ({src.protocol}: {src.endpoint}); "
            "Abruf erfolgt nur mit expliziter Freigabe"
        )
        return binding

    resolved_root = repo_root.resolve()
    source_path = (resolved_root / src.location).resolve()
    if source_path != resolved_root and resolved_root not in source_path.parents:
        binding.status = "error"
        binding.detail = f"Pfad ausserhalb des Repository-Roots blockiert: {src.location}"
        return binding
    if not source_path.is_file():
        binding.status = "error"
        binding.detail = f"Quelldatei fehlt: {src.location}"
        return binding
    if source_path.stat().st_size > MAX_SOURCE_BYTES:
        binding.status = "error"
        binding.detail = "Quelldatei ueberschreitet das Groessenlimit"
        return binding
    binding.source_sha256 = sha256_file(source_path)
    try:
        if src.format == "jsonl" or source_path.suffix == ".jsonl":
            binding.records = _read_jsonl(source_path)
        elif src.format == "xlsx" or source_path.suffix == ".xlsx":
            binding.records = _read_xlsx(source_path, src.sheet)
        else:
            binding.status = "error"
            binding.detail = f"unbekanntes Quellformat '{src.format}'"
            return binding
    except Exception as exc:
        binding.status = "error"
        binding.detail = str(exc)
        return binding
    binding.detail = f"{len(binding.records)} Datensaetze gebunden"
    return binding
