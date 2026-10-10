# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`intent_to_production.project_model` — Intent-to-Production-Architektur.

„Idee → KI schreibt Code → fertig.“ — ein versionierter semantischer Graph,
der jede Idee über die Schichten bis in die Produktion nachvollziehbar
verfolgt (Traceability, Impact Analysis, Digital Thread):

* Layer 0 — Intent & Idee (NL, Ziele, Visionen, kreative Variablen)
* Layer 1 — Semantisches Projektmodell (Begriffe, Beziehungen, Regeln,
  Abhängigkeiten, Einschränkungen, offene Fragen)
* Layer 2A — Dokumentation (Technical Paper, MVP-Spezifikation, ADRs,
  API-Verträge)
* Layer 2B — Assurance (Audit, Compliance, Risiken, Nachweise, Freigaben)
* Layer 2C — Engineering (Quellcode, Tests, Datenmodelle, APIs, Infrastruktur)
* Layer 2D — Creative Design (UI, Visualisierung, Varianten)
* Layer 3 — Orchestrierung & Integration (MCP-Tools, Agenten, Build-Pipelines)
* Layer 4 — Production & Operations (Validierung, Deployment, Monitoring,
  Audit-Trail, Rückkopplung)
"""

from __future__ import annotations

import hashlib
import json
from dataclasses import dataclass, field
from datetime import datetime, timezone
from enum import Enum
from typing import Any


class Layer(str, Enum):
    """Die Schichten der Intent-to-Production-Architektur."""

    L0_INTENT = "L0_intent"
    L1_SEMANTIC_MODEL = "L1_semantic_model"
    L2A_DOCUMENTATION = "L2A_documentation"
    L2B_ASSURANCE = "L2B_assurance"
    L2C_ENGINEERING = "L2C_engineering"
    L2D_CREATIVE_DESIGN = "L2D_creative_design"
    L3_ORCHESTRATION = "L3_orchestration"
    L4_PRODUCTION = "L4_production"


class NodeKind(str, Enum):
    """Arten der Knoten im semantischen Projektmodell."""

    CONCEPT = "concept"  # Begriff
    RULE = "rule"  # Regel
    CONSTRAINT = "constraint"  # Einschränkung
    DEPENDENCY = "dependency"  # Abhängigkeit
    OPEN_QUESTION = "open_question"  # offene Frage
    ARTIFACT = "artifact"  # Artefakt (Doku, Code, UI, ...)
    DECISION = "decision"  # ADR / Freigabe


@dataclass
class ProjectNode:
    """Ein Knoten im versionierten semantischen Projekt-Graphen."""

    node_id: str
    kind: NodeKind
    layer: Layer
    title: str
    content: str = ""
    version: int = 1
    created_at: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    attributes: dict[str, Any] = field(default_factory=dict)

    def fingerprint(self) -> str:
        """Stabiler Hash über Inhalt und Version (Digital Thread)."""
        canonical = json.dumps(
            {
                "id": self.node_id,
                "kind": self.kind.value,
                "layer": self.layer.value,
                "title": self.title,
                "content": self.content,
                "v": self.version,
            },
            sort_keys=True,
            ensure_ascii=False,
        )
        return hashlib.sha256(canonical.encode("utf-8")).hexdigest()[:16]


class ProjectModel:
    """Versionierter semantischer Graph über alle Schichten.

    Unterstützt Traceability (Idee → Artefakt), Impact Analysis
    (welche Artefakte berührt eine Änderung?) und den Digital Thread
    (lückenlose Kette über alle Schichten).
    """

    def __init__(self, project_name: str) -> None:
        self.project_name = project_name
        self._nodes: dict[str, ProjectNode] = {}
        self._edges: list[tuple[str, str, str]] = []  # (source, target, relation)

    def add_node(self, node: ProjectNode) -> None:
        """Knoten in den Graphen aufnehmen."""
        self._nodes[node.node_id] = node

    def link(self, source_id: str, target_id: str, relation: str = "refines") -> None:
        """Kante zwischen zwei Knoten (z. B. "refines", "implements", "validates")."""
        for nid in (source_id, target_id):
            if nid not in self._nodes:
                raise KeyError(f"Unbekannter Knoten: {nid}")
        self._edges.append((source_id, target_id, relation))

    def trace(self, node_id: str) -> list[ProjectNode]:
        """Traceability: alle Knoten, die (transitiv) auf node_id zurückgehen.

        Folgt den Kanten rückwärts (target → source), um den Weg von der
        ursprünglichen Idee (Layer 0) bis zum Artefakt zu rekonstruieren.
        """
        if node_id not in self._nodes:
            return []
        visited: set[str] = set()
        result: list[ProjectNode] = []
        stack = [node_id]
        while stack:
            current = stack.pop()
            if current in visited:
                continue
            visited.add(current)
            result.append(self._nodes[current])
            for source, target, _ in self._edges:
                if target == current and source not in visited:
                    stack.append(source)
        return result

    def impact(self, node_id: str) -> list[ProjectNode]:
        """Impact Analysis: alle Knoten, die (transitiv) von node_id abhängen.

        Folgt den Kanten vorwärts (source → target), um zu bestimmen, welche
        Artefakte eine Änderung an node_id berühren würde.
        """
        if node_id not in self._nodes:
            return []
        visited: set[str] = set()
        result: list[ProjectNode] = []
        stack = [node_id]
        while stack:
            current = stack.pop()
            if current in visited:
                continue
            visited.add(current)
            result.append(self._nodes[current])
            for source, target, _ in self._edges:
                if source == current and target not in visited:
                    stack.append(target)
        return result

    def open_questions(self) -> list[ProjectNode]:
        """Alle offenen Fragen im Modell."""
        return [n for n in self._nodes.values() if n.kind == NodeKind.OPEN_QUESTION]

    def layer_summary(self) -> dict[str, int]:
        """Knotenanzahl pro Schicht."""
        counts: dict[str, int] = {}
        for n in self._nodes.values():
            counts[n.layer.value] = counts.get(n.layer.value, 0) + 1
        return counts

    def digital_thread(self, node_id: str) -> list[str]:
        """Digital Thread: Fingerprints der Trace-Kette (lückenlos, geordnet)."""
        return [n.fingerprint() for n in self.trace(node_id)]

    def stats(self) -> dict[str, Any]:
        """Statistik des Projektmodells."""
        return {
            "project": self.project_name,
            "nodes": len(self._nodes),
            "edges": len(self._edges),
            "layers": self.layer_summary(),
            "open_questions": len(self.open_questions()),
        }


def main() -> None:
    """CLI: Mini-Beispiel „Idee → Code“ durch den Graphen schieben."""
    import json as _json

    pm = ProjectModel("EU-UNION-AI-PACT")
    idea = ProjectNode(
        "n-idea", NodeKind.CONCEPT, Layer.L0_INTENT, "Governance-first Finance-Stack für die EU"
    )
    rule = ProjectNode(
        "n-rule",
        NodeKind.RULE,
        Layer.L1_SEMANTIC_MODEL,
        "Alle Finanzdaten unterliegen DORA/GDPR-Gates",
    )
    spec = ProjectNode(
        "n-spec",
        NodeKind.ARTIFACT,
        Layer.L2A_DOCUMENTATION,
        "MVP-Spezifikation: Compliance-Pipeline",
    )
    code = ProjectNode(
        "n-code", NodeKind.ARTIFACT, Layer.L2C_ENGINEERING, "src/compliance/open_compliance"
    )
    deploy = ProjectNode(
        "n-deploy", NodeKind.ARTIFACT, Layer.L4_PRODUCTION, "Deployment + Monitoring"
    )
    for n in (idea, rule, spec, code, deploy):
        pm.add_node(n)
    pm.link("n-idea", "n-rule", "refines")
    pm.link("n-rule", "n-spec", "refines")
    pm.link("n-spec", "n-code", "implements")
    pm.link("n-code", "n-deploy", "deploys")

    print(
        _json.dumps(
            {
                "stats": pm.stats(),
                "trace_deploy": [n.title for n in pm.trace("n-deploy")],
                "impact_idea": [n.title for n in pm.impact("n-idea")],
                "digital_thread_deploy": pm.digital_thread("n-deploy"),
            },
            indent=2,
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()
