# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Explainability ledger for auditable agent actions."""

import json
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


@dataclass
class LedgerEntry:
    timestamp: str
    agent_id: str
    action: str
    tool: str
    input_summary: str
    output_summary: str
    policy_result: dict[str, Any]
    human_approval: bool
    source_url: str = ""
    source_timestamp: str = ""


class ExplainabilityLedger:
    """Unveränderliches Audit-Log für Agenten-Aktionen."""

    def __init__(self, path: str = "logs/explainability_ledger.jsonl"):
        self.path = Path(path)
        self.path.parent.mkdir(parents=True, exist_ok=True)

    def record(self, entry: LedgerEntry) -> None:
        with self.path.open("a", encoding="utf-8") as f:
            f.write(json.dumps(asdict(entry), ensure_ascii=False) + "\n")

    def read_all(self) -> list[dict[str, Any]]:
        if not self.path.exists():
            return []
        entries = []
        with self.path.open("r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line:
                    entries.append(json.loads(line))
        return entries

    def entry(
        self,
        agent_id: str,
        action: str,
        tool: str,
        input_summary: str,
        output_summary: str,
        policy_result: dict[str, Any],
        human_approval: bool,
        source_url: str = "",
        source_timestamp: str = "",
    ) -> LedgerEntry:
        return LedgerEntry(
            timestamp=datetime.now(timezone.utc).isoformat(),
            agent_id=agent_id,
            action=action,
            tool=tool,
            input_summary=input_summary,
            output_summary=output_summary,
            policy_result=policy_result,
            human_approval=human_approval,
            source_url=source_url,
            source_timestamp=source_timestamp,
        )
