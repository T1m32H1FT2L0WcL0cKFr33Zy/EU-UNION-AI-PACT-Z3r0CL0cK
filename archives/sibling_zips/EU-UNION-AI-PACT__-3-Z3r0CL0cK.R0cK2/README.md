# Finance Systems Compliance

Complete build and audit toolkit for the Finance Systems Compliance project.

## Quick start

```bash
python -m pip install -e .
python tools/build_complete.py
python -m pytest -q
python -m ruff check src tests tools
python -m mypy src
python tools/health_check.py --json
```

## Structure

- `src/finance/` — domain modules and `CompleteBuild`
- `src/compliance/` — EU Act and compliance checks
- `tools/` — report and health-check scripts
- `docs/` — generated HTML and JSON reports (incl. `masterplan_instandsetzung.md`, `analysis_report.json`, `zeptar_semantic_registry.json`)
- `logs/` — generated decision log
- `research/concepts/` — bundled downloaded concept & research data (see `research/concepts/INDEX.md`)
- `research/external/` — local Nextcloud mirror (git-ignored)
- `archives/sibling_zips/` — original per-session child project trees, kept for provenance

This repository is the consolidated bundle of the parent session and its 12 child
sessions; see `CONSOLIDATION.md` for the full source-session map.

## Consolidated child modules

- `src/finance/premium_glob.py` — Premium Glob visual identity
- `src/finance/eu_dashboard.py` — EU trading dashboard dataclasses
- `src/finance/ma_tis.py` — MA-TIS / Nautilus FIX / MiroFish Swarm AI dataclasses
- `src/finance/zeptar_semantic_scanner.py` — semantic AST scanner
- `src/finance/api.py` — FastAPI/Flap API server (requires `pip install .[server]`)
- `server.py` — static deploy server for consolidated site
