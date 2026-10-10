# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Universeller Orchestrierer — Sechs-Schichten-Kette je Datenstrom.

Der Orchestrator liest ausschliesslich den Architektur-Katalog und arbeitet
die Identitaets- und Validierungskette schrittweise ab, um eine lueckenlose
Chain of Custody fuer jeden Datensatz zu etablieren:

    1. Connection          Systembindung & Datenstrom-Isolierung
    2. Connectivity        Zero-Trust, mTLS, eIDAS, DORA-Resilienz
    3. Validation          Schema- & Policy-Check
    4. Production ID       Vergabe unveraenderlicher PIDs
    5. Archive & Registry  Write-Once-Speicherung & Directory-Anmeldung
    6. MCP-Exposition      Agenten-Zugriff unter Audit-Traceability

Sicherer Fehlerzustand: Fehler in einer Schicht fuehren weder zu
Veroeffentlichung noch zu Berechtigungsaenderungen — der Strom wird
quarantaenisiert und der Vorfall als Artefakt protokolliert.
"""

from __future__ import annotations

import json
from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from .archive import Registry, WriteOnceArchive
from .catalog import ArchitectureCatalog, DataStream
from .chain import ValidationChain, verify_chain
from .connection import ConnectionBinding, bind_stream
from .connectivity import TransportProfile, establish_transport
from .mcp_exposure import McpAuditLog, build_manifest
from .production_id import issue_pid, record_hash
from .validation import ValidationReport, validate_records

__all__ = ["PipelineOrchestrator", "RunReport", "StreamReport"]

LAYERS = (
    "connection",
    "connectivity",
    "validation",
    "production_id",
    "archive",
    "mcp_exposure",
)


@dataclass
class StreamReport:
    """Ergebnis der Sechs-Schichten-Kette eines Datenstroms."""

    stream_id: str
    status: str = "GREEN"  # GREEN | AMBER | RED
    isolation_zone: str = ""
    binding_status: str = ""
    transport_compliant: bool = True
    records_total: int = 0
    records_passed: int = 0
    records_quarantined: int = 0
    pids_issued: int = 0
    archived: int = 0
    mcp_tool: str = ""
    details: list[str] = field(default_factory=list)


@dataclass
class RunReport:
    """Gesamtergebnis eines Orchestrierungslaufs."""

    catalog_id: str
    catalog_version: str
    started_at: str
    finished_at: str = ""
    status: str = "GREEN"
    chain_entries: int = 0
    chain_head: str = ""
    chain_valid: bool = True
    registry_entries: int = 0
    mcp_tools: int = 0
    streams: list[StreamReport] = field(default_factory=list)


class PipelineOrchestrator:
    """Fuehrt die Sechs-Schichten-Kette fuer alle Datenstroeme aus."""

    def __init__(self, catalog: ArchitectureCatalog, out_dir: str | Path, repo_root: Path):
        self.catalog = catalog
        self.out_dir = Path(out_dir)
        self.repo_root = Path(repo_root)
        self.out_dir.mkdir(parents=True, exist_ok=True)
        self.chain = ValidationChain(self.out_dir / "chain.jsonl")
        self.archive = WriteOnceArchive(self.out_dir / "archive")
        self.registry = Registry(self.out_dir / "registry.json")
        self.mcp_audit = McpAuditLog(self.out_dir / "mcp_audit.jsonl")
        self.quarantine_dir = self.out_dir / "quarantine"
        self.quarantine_dir.mkdir(exist_ok=True)

    def _run_stream(self, stream: DataStream) -> StreamReport:
        report = StreamReport(stream_id=stream.id, isolation_zone=stream.connection.isolation_zone)

        # Schicht 1 — Connection
        binding = bind_stream(stream, self.out_dir, self.repo_root)
        report.binding_status = binding.status
        self.chain.append(
            stream.id,
            "connection",
            "-",
            binding.source_sha256,
            "ok" if binding.status in ("bound", "declared") else "error",
            binding.detail,
        )
        if binding.status == "error":
            report.status = "RED"
            report.details.append(binding.detail)
            return report

        # Schicht 2 — Connectivity
        profile: TransportProfile = establish_transport(stream)
        report.transport_compliant = profile.compliant
        self.chain.append(
            stream.id,
            "connectivity",
            "-",
            "",
            "ok" if profile.compliant else "violation",
            "; ".join(profile.violations + profile.warnings) or "Zero-Trust-Profil etabliert",
        )
        (Path(binding.workspace) / "transport_profile.json").write_text(
            json.dumps(asdict(profile), ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        if not profile.compliant:
            report.status = "RED"
            report.details.extend(profile.violations)
            return report
        if profile.warnings:
            report.details.extend(profile.warnings)

        # Schicht 3 — Validation
        validation: ValidationReport = validate_records(stream, binding.records, profile)
        report.records_total = len(validation.verdicts)
        report.records_quarantined = len(validation.quarantined)
        self.chain.append(
            stream.id,
            "validation",
            "-",
            binding.source_sha256,
            "ok" if not validation.quarantined else "partial",
            f"{report.records_total} Datensaetze, {report.records_quarantined} quarantaenisiert",
        )
        if validation.quarantined:
            report.status = "AMBER"
            self._write_quarantine(stream, binding, validation)

        # Schicht 4 + 5 — Production ID, Archive & Registry
        passed = set(validation.passed)
        for index in sorted(passed):
            record = binding.records[index]
            rh = record_hash(record)
            pid = issue_pid(stream, record)
            pid_entry = self.chain.append(
                stream.id, "production_id", pid.pid, rh, "ok", f"PID {pid.pid}"
            )
            entry = self.archive.store(stream, record, pid, pid_entry.seq)
            self.chain.append(
                stream.id,
                "archive",
                pid.pid,
                rh,
                "ok",
                f"Write-Once-Ablage seq={pid_entry.seq}",
            )
            self.registry.register(pid, stream, pid_entry.seq, pid_entry.entry_hash, "archived")
            report.pids_issued += 1
            report.archived += 1
            _ = entry
        report.records_passed = len(passed)

        # Schicht 6 — MCP-Exposition
        if stream.mcp.expose:
            report.mcp_tool = stream.mcp.tool_name
            self.mcp_audit.record(
                "tool_exposed",
                stream.id,
                "orchestrator",
                f"Tool '{stream.mcp.tool_name}' exponiert fuer Rollen "
                f"{list(stream.mcp.allowed_roles)}",
            )
            self.chain.append(
                stream.id,
                "mcp_exposure",
                "-",
                "",
                "ok",
                f"Tool '{stream.mcp.tool_name}' unter Audit-Traceability",
            )
        return report

    def _write_quarantine(
        self,
        stream: DataStream,
        binding: ConnectionBinding,
        validation: ValidationReport,
    ) -> None:
        path = self.quarantine_dir / f"{stream.id}.json"
        payload = [
            {
                "index": v.index,
                "reasons": v.reasons,
                "record": binding.records[v.index],
            }
            for v in validation.verdicts
            if v.status == "quarantined"
        ]
        path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    def run(self) -> RunReport:
        """Fuehre alle Datenstroeme durch die Sechs-Schichten-Kette."""
        report = RunReport(
            catalog_id=self.catalog.catalog_id,
            catalog_version=self.catalog.catalog_version,
            started_at=datetime.now(timezone.utc).isoformat(),
        )
        for stream in self.catalog.streams:
            try:
                stream_report = self._run_stream(stream)
            except Exception as exc:
                # Sicherer Fehlerzustand: keine Veroeffentlichung, kein Abbruch.
                stream_report = StreamReport(
                    stream_id=stream.id, status="RED", details=[f"Orchestrierungsfehler: {exc}"]
                )
                self.chain.append(stream.id, "orchestrator", "-", "", "error", str(exc))
            report.streams.append(stream_report)

        self.registry.flush()
        binding_states = {s.stream_id: s.binding_status for s in report.streams}
        contracts = build_manifest(list(self.catalog.streams), binding_states)
        manifest_path = self.out_dir / "mcp_manifest.json"
        manifest_path.write_text(
            json.dumps([asdict(c) for c in contracts], ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )

        verification = verify_chain(self.chain.path)
        report.finished_at = datetime.now(timezone.utc).isoformat()
        report.chain_entries = self.chain.length
        report.chain_head = self.chain.head
        report.chain_valid = bool(verification["valid"])
        report.registry_entries = self.registry.count
        report.mcp_tools = len(contracts)
        statuses = {s.status for s in report.streams}
        report.status = (
            "RED"
            if "RED" in statuses or not report.chain_valid
            else "AMBER"
            if "AMBER" in statuses
            else "GREEN"
        )

        (self.out_dir / "report.json").write_text(
            json.dumps(asdict(report), ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        (self.out_dir / "EVIDENCE.md").write_text(
            self._evidence(report, contracts, verification), encoding="utf-8"
        )
        return report

    def _evidence(
        self, report: RunReport, contracts: list[Any], verification: dict[str, Any]
    ) -> str:
        lines = [
            "# Evidence Report — Universelle Compliance-Orchestrierung",
            "",
            f"Katalog: `{report.catalog_id}` v{report.catalog_version}",
            f"Lauf: {report.started_at} → {report.finished_at}",
            f"Gesamtstatus: **{report.status}**",
            "",
            "## Kette (Chain of Custody)",
            "",
            f"- Eintraege: {report.chain_entries}",
            f"- Kopf-Hash: `{report.chain_head}`",
            f"- Verifikation: {'gueltig' if verification['valid'] else 'UNGÜLTIG'}"
            f" ({verification.get('checked', 0)} Eintraege geprueft)",
            "",
            "## Registry & MCP",
            "",
            f"- Registry-Eintraege: {report.registry_entries}",
            f"- MCP-Tool-Vertraege: {report.mcp_tools}",
            "",
            "| Datenstrom | Status | Bindung | Datensaetze | PIDs | MCP-Tool |",
            "|---|---|---|---|---|---|",
        ]
        for s in report.streams:
            lines.append(
                f"| {s.stream_id} | {s.status} | {s.binding_status} | "
                f"{s.records_passed}/{s.records_total} ok, {s.records_quarantined} quarantaene | "
                f"{s.pids_issued} | {s.mcp_tool or '—'} |"
            )
        lines += ["", "## MCP-Tool-Vertraege", ""]
        for c in contracts:
            lines.append(
                f"- `{c.name}` → Strom `{c.stream}` ({c.classification}, "
                f"Bindung: {c.binding_state}, Rollen: {', '.join(c.allowed_roles)})"
            )
        lines += [
            "",
            "## Hinweise",
            "",
            "- Externe Endpunkte wurden deklariert, aber nicht aufgerufen (lokaler Sicherheitsmodus).",
            "- Secrets wurden nur als Referenzen verarbeitet; keine Werte wurden serialisiert.",
            "- Quarantaenisierte Datensaetze liegen unter `quarantine/` zum Review.",
            "",
        ]
        return "\n".join(lines)
