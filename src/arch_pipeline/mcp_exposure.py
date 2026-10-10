# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Schicht 6: MCP-Exposition — Agenten-Zugriff unter Audit-Traceability.

Fuer jeden freigegebenen Datenstrom wird ein gepruefter MCP-Tool-Vertrag
erzeugt: Name, Eingabe-Schema, erlaubte Agenten-Rollen (Least Privilege,
kompatibel zu ``src/mesh/identity.py``) und die Pflicht zur Auditierung.
Jeder Zugriff wird zusaetzlich als Ereignis in das Audit-Log geschrieben —
Agenten erhalten so lesenden Zugriff auf archivierte Daten, ohne die
Chain of Custody zu verlassen.
"""

from __future__ import annotations

import json
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from .catalog import DataStream

__all__ = ["McpAuditLog", "McpToolContract", "build_manifest", "grant_check"]


@dataclass
class McpToolContract:
    """Auditierter Tool-Vertrag eines exponierten Datenstroms."""

    name: str
    description: str
    stream: str
    classification: str
    allowed_roles: list[str]
    binding_state: str
    input_schema: dict[str, Any]
    audit_required: bool = True


class McpAuditLog:
    """Audit-Log fuer Agenten-Zugriffe auf exponierte Datenstroeme."""

    def __init__(self, path: str | Path):
        self.path = Path(path)
        self.path.parent.mkdir(parents=True, exist_ok=True)

    def record(self, event: str, stream: str, actor: str, detail: str) -> dict[str, Any]:
        entry = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "event": event,
            "stream": stream,
            "actor": actor,
            "detail": detail,
        }
        with self.path.open("a", encoding="utf-8") as f:
            f.write(json.dumps(entry, ensure_ascii=False) + "\n")
        return entry


def build_manifest(
    streams: list[DataStream], binding_states: dict[str, str]
) -> list[McpToolContract]:
    """Erzeuge die MCP-Tool-Vertraege aller exponierten Datenstroeme."""
    contracts = []
    for stream in streams:
        if not stream.mcp.expose:
            continue
        contracts.append(
            McpToolContract(
                name=stream.mcp.tool_name,
                description=(
                    f"Lesezugriff auf archivierte Datensaetze des Stroms "
                    f"'{stream.title}' (Klassifizierung: {stream.data_classification})."
                ),
                stream=stream.id,
                classification=stream.data_classification,
                allowed_roles=list(stream.mcp.allowed_roles),
                binding_state=binding_states.get(stream.id, "unknown"),
                input_schema={
                    "type": "object",
                    "properties": {
                        "pid": {
                            "type": "string",
                            "description": "Production ID eines archivierten Datensatzes.",
                        },
                        "limit": {"type": "integer", "default": 10, "maximum": 100},
                    },
                },
            )
        )
    return contracts


def grant_check(contract: McpToolContract, role: str) -> dict[str, Any]:
    """Least-Privilege-Pruefung: darf die Rolle das Tool aufrufen?"""
    allowed = role in contract.allowed_roles
    return {
        "tool": contract.name,
        "role": role,
        "allowed": allowed,
        "reason": (
            f"Rolle '{role}' ist in den erlaubten Rollen {contract.allowed_roles}."
            if allowed
            else f"Rolle '{role}' ist fuer '{contract.name}' nicht freigegeben "
            f"(erlaubt: {contract.allowed_roles})."
        ),
    }
