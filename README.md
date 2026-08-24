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
