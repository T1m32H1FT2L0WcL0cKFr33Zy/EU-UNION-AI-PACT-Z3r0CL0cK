---
name: agentic-grid-orchestration
description: Run the Agentic Execution Grid (6 x 111 agents) — verify every catalogued tool with real commands, heal failures, counter-test, discover new tools, index code, and read the evidence reports. Use when asked to verify/test/heal the tool catalogue, extend it, or answer "does tool X really work?".
---

# Agentic Grid — Orchestration

Package: `src/agentic_grid`. Registry (single source of truth): `src/agentic_grid/registry/tools.json`.
Run from repo root with `PYTHONPATH=src` (or after `pip install -e .`).

## Commands

| goal | command |
|---|---|
| full masterplan (stubs → tests → fix → flow → discovery → index) + reports | `python -m agentic_grid run` |
| subset of phases | `python -m agentic_grid run --phases tests,fix` |
| one tool, live checks | `python -m agentic_grid verify openhands dokploy` |
| list catalogue | `python -m agentic_grid tools` |
| regenerate deploy scripts only | `python -m agentic_grid generate` |
| offline unit tests | `python -m pytest -q tests/test_agentic_grid.py -m "not network"` |

`run` exits 1 if any tool still fails after the fix agents. Tune with `--concurrency`
(default 12; lower it under registry rate limits), `--fix-rounds`, `--flow-sample`.

## Reading evidence

* `docs/agentic_grid/EVIDENCE.md` — summary, per-tool final status, fix activity, flow disagreements.
* `docs/agentic_grid/evidence/run.json` — every command, exit code, stdout/stderr, agent id, timing, hashes.
* `docs/agentic_grid/evidence/checks.jsonl` — same, one JSON per line (grep-able).
* `docs/agentic_grid/TOOLS.md`, `DISCOVERY.md`, `CODE_INDEX.md`, `AGENTS.md`.

A tool is "verified" only when **all** its checks pass. A check proves exactly what its command
proves (repo exists / package downloadable / image manifest present / installer parses / URL < 400 /
compose valid) — never that a model performs inference or that a SaaS is self-hostable.

## Fixing a failing tool

1. Find the row in `EVIDENCE.md`; read `command`, `exit_code`, `stderr` in `checks.jsonl`.
2. If the target moved (renamed package, retagged image, new org), correct it in `tools.json`
   or add it under `fallbacks.<kind>` so fix agents try it automatically.
3. If the tool is not actually self-hostable, set `self_hostable: false` and remove `compose` checks.
4. Re-run `python -m agentic_grid verify <id>`; then `run --phases tests,fix,flow` for the grid.
5. Never mark something passed by hand — only the runner writes evidence.

## Adding tools (discovery)

Append candidate GitHub URLs to `discovery_candidates` in `tools.json`; `run` verifies them with
`git ls-remote --symref`. Promote a verified candidate to a full entry with at least a `repo` check
plus one install-surface check (`pip`/`npm`/`docker`/`script`).

## Quality gate before a PR

```
python -m pytest -q
python -m ruff check src tests tools && python -m ruff format --check src tests tools
python -m mypy src
python src/compliance/eu_act_check.py .
```
