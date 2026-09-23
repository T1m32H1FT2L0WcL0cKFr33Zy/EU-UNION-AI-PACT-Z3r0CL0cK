# EU Union AI Pact — Unified AI Skill Fabric & Finance Systems Compliance

This repository unifies two complementary halves:

* **AI Skill Fabric** — a mesh of reusable skills, research orchestration,
  pipeline tooling, and network-facing deployment assets.
* **Finance Systems Compliance** — a partner-independent model of finance
  controls, EU Act checks, API capability summaries, settlement abstractions,
  research archives, and reproducible build reports.

## Layout

* `src/` — production Python packages (`finance`, `compliance`, and the
  AI-fabric modules).
* `tools/` — quality gates, reports, complete-build orchestration, and
  decoupling hygiene checks.
* `tests/` — tests for both project halves.
* `research/`, `archives/`, `deploy_complete/` — source research, sibling
  deliverables, and generated deployment pages.

## Agentic Execution Grid

`src/agentic_grid` catalogues the agent / browser / computer-use / workspace /
deployment / observability tools from the research file, generates one deploy
script per tool plus a bundled `deploy/agentic_grid/deploy_all.sh`, verifies
every tool with real commands via 6 × 111 agents (stub, test, fix, flow,
discovery, index) and exposes everything through an assistant chat.

```bash
PYTHONPATH=src python -m agentic_grid run       # full masterplan + evidence reports
PYTHONPATH=src python -m agentic_grid verify openhands
PYTHONPATH=src python -m agentic_grid chat      # or: serve --port 8090
```

Docs: `docs/agentic_grid/MASTERPLAN.md`, `ARCHITECTURE.md`, generated
`EVIDENCE.md` / `TOOLS.md` / `DISCOVERY.md` / `CODE_INDEX.md` / `AGENTS.md`.
Skills: `.agents/skills/agentic-grid-orchestration`, `.agents/skills/agentic-grid-deploy`.

## Universal Compliance Orchestrator

`src/arch_pipeline` turns the architecture catalog into an auditable data
pipeline: `catalog/architecture_catalog.yaml` is the single source of truth
declaring each data stream's classification, regulatory frame
(PSD2/MiCA/eIDAS2/AI Act/DORA/GDPR), and identity mapping; the orchestrator
then runs the six-layer chain — connection, zero-trust connectivity,
schema/policy validation, immutable production IDs, WORM archive + registry,
and audited MCP exposure — and writes a verifiable hash chain plus an
evidence report.

```bash
PYTHONPATH=src python -m arch_pipeline run     # catalog -> chain + archive + manifest
PYTHONPATH=src python -m arch_pipeline verify  # re-verify chain & WORM archive
```

A run is not idempotent: the write-once archive refuses to overwrite stored
production IDs, so a second `run` on the same `--out` dir reports streams as
RED. Use a fresh `--out` dir or `rm -rf work/arch_pipeline` before re-running.

Docs: `docs/arch_pipeline/ARCHITECTURE.md`. Seed data: `catalog/sample_data/`
(deterministic extract of the Data Center Watch dataset).

## Quality gate

```bash
python -m pytest -q
python -m ruff check src tests tools
python -m ruff format --check src tests tools
python -m mypy src
python src/compliance/eu_act_check.py .
python tools/health_check.py --json
python tools/decouple_check.py
python tools/build_complete.py
```

Run the gate in this order: redaction, complete build, index generation and
fixed-point check, provenance generation and verification, then the tests,
static checks, EU Act check, decoupling scan, and health check.

Runtime credentials are read from the environment and never serialized into
reports. The provider registry exposes active capabilities only; retired
partners are represented as historical metadata and cannot produce runtime
endpoints.
