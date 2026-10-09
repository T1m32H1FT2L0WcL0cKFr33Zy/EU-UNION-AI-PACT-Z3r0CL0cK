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

## Tinkerbell Function-Proof Tool

`src/tinkerbell_proof` turns the Gemini Tinkerbell chat log into tested
code: it generates and validates the hardware definition, iPXE/rufio
workflow templates, the docker-compose stack and the Rufio Machine CR,
dry-runs the `tink` CLI and writes a `PROOF.md` / `proof.json` evidence
report (committed under `deploy/tinkerbell/evidence/`).

```bash
bash deploy/tinkerbell/proof.sh                              # full proof + evidence
PYTHONPATH=src python -m tinkerbell_proof proof --out DIR
PYTHONPATH=src python -m tinkerbell_proof diagnose 192.168.1.200
```

Docs: `docs/tinkerbell/README.md`. Notification sinks:
`TINKERBELL_NOTIFY_WEBHOOK`, `TINKERBELL_NOTIFY_FILE`.

## Quality gate

```bash
python tools/anchor_check.py
python -m pytest -q
python -m ruff check src tests tools
python -m ruff format --check src tests tools
python -m mypy src
python src/compliance/eu_act_check.py .
python tools/health_check.py --json
python tools/decouple_check.py
python tools/build_complete.py
```

Run the gate in this order: reference anchor check (L0, HCR-FA), redaction,
complete build, index generation and fixed-point check, provenance generation
and verification, then the tests, static checks, EU Act check, decoupling
scan, and health check.

The reference anchor check (`tools/anchor_check.py`) verifies that the
protected core paths listed in `docs/veredelung/REFERENCE_ANCHOR.md` are
unchanged. A change to a protected core path is only admissible when
`docs/veredelung/core_anchor.json` is updated in the same pull request
(`python tools/anchor_check.py --generate`) — see
`docs/veredelung/REFERENCE_ANCHOR.md` for the versioning rules.

Runtime credentials are read from the environment and never serialized into
reports. The provider registry exposes active capabilities only; retired
partners are represented as historical metadata and cannot produce runtime
endpoints.

## Open Banking Observability

The German-language Open Banking control plane adds a validated 777-record
provider/API catalog, continuous endpoint monitoring, alert thresholds, signed
RBAC tokens, OAuth 2.0 PKCE bank connections, AES-256-GCM field encryption,
risk and settlement views, and an installable mobile PWA.

```bash
PYTHONPATH=src uvicorn finance.api:app --host 0.0.0.0 --port 8000
# Dashboard: /open-banking-dashboard/
# API documentation: /docs
```

Integration and cloud deployment: `docs/open_banking_platform_de.md`.

## neimo. Regulatory Knowledge Binding (k-ID)

`mcp/neimo_client.py` is a streamable-HTTP MCP client for the neimo.
regulatory research server (children's online safety, 200+ markets,
practitioner-reviewed, cited). It is the **Regulatory Knowledge Binding**
layer of the Jurisdiction Integration Fabric: a swappable docking point the
rest of the architecture plugs into.

```bash
export NEIMO_API_KEY=nmcp_...          # from .env — never commit it
python mcp/neimo_client.py list-tools
python mcp/neimo_client.py call discover_sections market=BR
python mcp/neimo_client.py call lookup_regulation market=BR domain=parental-consent
python mcp/build_neimo_index.py        # rebuild research/neimo/INDEX.md
```

Every call is appended to `research/neimo/calls.jsonl` (audit trail for the
100-request trial budget). Docs: `docs/neimo/MASTERPLAN.md`,
`research/neimo/INDEX.md` (complete content index), `research/neimo/RESEARCH.md`
(pilot research request, fully cited).
