# EU-UNION-AI-PACT-Z3r0CL0cK — Finance Systems Compliance

EU-UNION-AI-PACT Z3r0CL0cK

Governance-first Enterprise Agent Mesh Fabric für Financial Services, ausgerichtet an EU AI Act, Digital Services Act (DSA) und HNOSS-Sicherheitskonstitution.

## Ausgangslage

Das Projekt wurde aus der Anweisung `docs/pasted-1783785433385.md` aufgebaut. Ziel ist ein Compliance-orientiertes Finanz-System mit:

- Deep-Research-Workflow für externe Wissensquellen (YouTube, PDF, Web).
- Governance-First-Architektur für Agenten-Meshes.
- `since`-Funktion für Finanz-Zeitreihen.
- Audit- und Explainability-Log.

## Architektur

Basierend auf dem Zenodo-Whitepaper *Enterprise Agent Mesh Fabric for Financial Services* (Ganesh Prasad Bhandari, 2026) und `anthropics/financial-services`.

Vier Schichten:

1. **Agent Reasoning & Orchestration** (`src/mesh/orchestrator.py`)
2. **Agent-to-Agent Communication** (strukturierte Messages im Control Plane)
3. **Governed Capability Access** (`src/mesh/tool_registry.py`)
4. **Mesh Control Plane** (`src/mesh/control_plane.py`)

## Komponenten

- `SOP_DEEP_RESEARCH.md` — Standard-Prozedur für Recherche und Compliance.
- `SYSTEM_CONSTITUTION.md` — Sicherheitskonstitution.
- `tools/transcript_fetcher.py` — YouTube-Transkript-Downloader.
- `src/compliance/` — Compliance-Engine und EU-Act-Souveränitäts-Check.
- `src/mesh/` — Enterprise Agent Mesh Fabric.
- `src/finance/since.py` — `since` / `since_inception` Funktion.
- `src/research/` — Research Orchestrator.
- `logs/decision_log.md` — Audit-Log.

## Hinweis zur "real since function"

Die in der Anfrage genannten Originalquellen (`Concept Structur.txt`, `Finance Systems.tar.gz`, PDF, HTML, MD) waren nicht im Dateisystem vorhanden und konnten nicht öffentlich recherchiert werden. Die `src/finance/since.py` ist daher eine sichere, erklärbare, generische Interpretation als "since inception / since date"-Kumulativrendite. Für eine quellengleiche Implementierung müssen die Originaldateien bereitgestellt werden.

## Installation

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -e .[dev]
```

## Tests

```bash
pytest
ruff check src tests tools
mypy src
```
