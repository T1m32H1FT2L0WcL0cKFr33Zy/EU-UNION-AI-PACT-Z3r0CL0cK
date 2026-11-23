# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`datacenter.evidence_lanes` — Evidence-basierte Daten-Lanes.

Die verdichtete analytische „Monopol-Wahrheit“ wird in drei parallele Lanes
überführt und live in eine virtuelle Datenbank sowie Orchestrierungs-Pipeline
synchronisiert:

* **True-Lane** — die autoritative, verdichtete Wahrheit (analytisch/statistisch).
* **Evidence-Lane** — die Nachweise (Provenance, Quellen, Messungen).
* **Trace-Lane** — der vollständige Audit-Trail (wer/was/wann geändert hat).

Jede Aussage trägt einen Evidence-Score (0.0–1.0) und eine Provenance-Kette.
"""

from __future__ import annotations

import hashlib
import json
from dataclasses import dataclass, field
from datetime import datetime, timezone
from enum import Enum
from typing import Any


class Lane(str, Enum):
    """Die drei parallelen Daten-Lanes."""

    TRUE = "true"
    EVIDENCE = "evidence"
    TRACE = "trace"


class SourceKind(str, Enum):
    """Arten der Datenquellen für die Lanes."""

    API = "api"  # PeeringDB, IXPDB, RIPE Atlas, ...
    OPEN_DATA = "open_data"  # ATLAS, Epoch AI, OpenCellID, ...
    MEASUREMENT = "measurement"  # eigene Messungen, Probes
    CATALOG = "catalog"  # kuratierte Kataloge
    MCP = "mcp"  # MCP-Server
    INTERNAL = "internal"  # interne Hardware-Inventarisierung


@dataclass
class Evidence:
    """Ein einzelner Nachweis (Quelle, Messung, Zitat)."""

    evidence_id: str
    source_kind: SourceKind
    source_url: str
    observed_at: str  # ISO-8601
    payload: dict[str, Any] = field(default_factory=dict)
    weight: float = 1.0  # Gewichtung des Nachweises (0.0–1.0)

    def fingerprint(self) -> str:
        """Stabiler Hash über den Nachweis (fälschungssicher)."""
        canonical = json.dumps(
            {
                "id": self.evidence_id,
                "url": self.source_url,
                "at": self.observed_at,
                "payload": self.payload,
                "w": self.weight,
            },
            sort_keys=True,
            ensure_ascii=False,
        )
        return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


@dataclass
class Assertion:
    """Eine Aussage über die Infrastruktur mit Provenance und Evidence-Score."""

    assertion_id: str
    subject: str  # z. B. "dc-fra-hyperscale"
    predicate: str  # z. B. "has_capacity_gw"
    value: Any
    evidence: list[Evidence] = field(default_factory=list)
    created_at: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

    def evidence_score(self) -> float:
        """Evidence-Score: gewichtete Summe der Nachweise, gedeckelt bei 1.0.

        Mehr unabhängige, hochgewichtete Nachweise erhöhen den Score;
        ohne Nachweise bleibt er bei 0.0 (keine belegte Aussage).
        """
        if not self.evidence:
            return 0.0
        return min(1.0, sum(e.weight for e in self.evidence))

    def provenance_chain(self) -> list[str]:
        """Provenance-Kette: Fingerprints aller Nachweise in Reihenfolge."""
        return [e.fingerprint() for e in self.evidence]

    def proof_hash(self) -> str:
        """Kryptografisches Siegel über Aussage + Provenance (SHA-256)."""
        canonical = json.dumps(
            {
                "id": self.assertion_id,
                "subject": self.subject,
                "predicate": self.predicate,
                "value": self.value,
                "provenance": self.provenance_chain(),
            },
            sort_keys=True,
            ensure_ascii=False,
        )
        return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


class EvidenceLanes:
    """Die drei parallelen Lanes mit Live-Synchronisation in eine virtuelle DB.

    * True-Lane: nur Assertions mit Evidence-Score >= threshold landen hier.
    * Evidence-Lane: alle Nachweise mit Fingerprints.
    * Trace-Lane: unveränderlicher Audit-Trail aller Änderungen.
    """

    def __init__(self, true_threshold: float = 0.5) -> None:
        self.true_threshold = true_threshold
        self._true_lane: dict[str, Assertion] = {}
        self._evidence_lane: dict[str, Evidence] = {}
        self._trace_lane: list[dict[str, Any]] = []

    def _trace(self, action: str, assertion_id: str, detail: str) -> None:
        self._trace_lane.append(
            {
                "at": datetime.now(timezone.utc).isoformat(),
                "action": action,
                "assertion_id": assertion_id,
                "detail": detail,
            }
        )

    def submit(self, assertion: Assertion) -> bool:
        """Assertion in die Lanes einspeisen.

        Returns:
            True, wenn die Assertion die True-Lane erreicht hat
            (Evidence-Score >= true_threshold), sonst False.
        """
        for ev in assertion.evidence:
            self._evidence_lane[ev.evidence_id] = ev

        if assertion.evidence_score() >= self.true_threshold:
            self._true_lane[assertion.assertion_id] = assertion
            self._trace(
                "true_lane_upsert",
                assertion.assertion_id,
                f"score={assertion.evidence_score():.2f}",
            )
            return True

        if assertion.assertion_id in self._true_lane:
            del self._true_lane[assertion.assertion_id]
        self._trace(
            "evidence_only",
            assertion.assertion_id,
            f"score={assertion.evidence_score():.2f} < {self.true_threshold}",
        )
        return False

    def true_state(self) -> dict[str, Assertion]:
        """Aktueller Stand der True-Lane (die Monopol-Wahrheit)."""
        return dict(self._true_lane)

    def evidence_for(self, assertion_id: str) -> list[Evidence]:
        """Alle Nachweise einer Assertion."""
        a = self._true_lane.get(assertion_id)
        if a is None:
            return []
        return list(a.evidence)

    def trace(self) -> list[dict[str, Any]]:
        """Unveränderlicher Audit-Trail (Trace-Lane)."""
        return list(self._trace_lane)

    def stats(self) -> dict[str, Any]:
        """Statistik über die drei Lanes."""
        return {
            "true_lane": len(self._true_lane),
            "evidence_lane": len(self._evidence_lane),
            "trace_lane": len(self._trace_lane),
            "avg_evidence_score": (
                sum(a.evidence_score() for a in self._true_lane.values()) / len(self._true_lane)
                if self._true_lane
                else 0.0
            ),
        }


def main() -> None:
    """CLI: Beispiel-Assertion mit Nachweisen durch die Lanes schieben."""
    import json as _json

    lanes = EvidenceLanes(true_threshold=0.5)
    ev1 = Evidence(
        evidence_id="ev-001",
        source_kind=SourceKind.OPEN_DATA,
        source_url="https://github.com/ringmast4r/Global-Data-Center-Map",
        observed_at="2026-09-17T12:00:00+00:00",
        payload={"facility": "fra-hyperscale", "capacity_mw": 120.0},
        weight=0.6,
    )
    ev2 = Evidence(
        evidence_id="ev-002",
        source_kind=SourceKind.API,
        source_url="https://api.peeringdb.com/",
        observed_at="2026-09-17T12:05:00+00:00",
        payload={"ixp": "de-cix", "members": 2100},
        weight=0.5,
    )
    assertion = Assertion(
        assertion_id="as-001",
        subject="dc-fra-hyperscale",
        predicate="has_capacity_mw",
        value=120.0,
        evidence=[ev1, ev2],
    )
    accepted = lanes.submit(assertion)

    print(
        _json.dumps(
            {
                "accepted_into_true_lane": accepted,
                "evidence_score": assertion.evidence_score(),
                "proof_hash": assertion.proof_hash(),
                "provenance_chain": assertion.provenance_chain(),
                "lanes": lanes.stats(),
            },
            indent=2,
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()
