---
name: testing-finance-compliance
description: How to test the consolidated "Finance Systems Compliance" Python project — quality gate and deploy pages served by server.py.
---

# Testing Finance Systems Compliance

Project root: `/home/ubuntu/bundle/project` (PR branch `devin/consolidate-finance-bundle`).
Prebuilt venv: `/home/ubuntu/bundle/venv` (project installed editable + pytest/ruff/mypy).

## Quality gate (all should be green)
Run from the project root with the venv python:
- `python -m pytest -q` → 12 passed
- `python -m ruff check src tests tools` → clean
- `python -m ruff format --check src tests tools` → all formatted
- `python -m mypy src` → no issues (26 source files)
- `python tools/build_complete.py` → writes `docs/build_complete_report.json`
- `python src/compliance/eu_act_check.py .` → PASS
- `python tools/health_check.py --json` → `"status": "GREEN"`, `"module_count": 26`

## Deploy pages (browser test)
Start the static server from the project root: `python server.py` (defaults host 127.0.0.1, port 8081).
It's a `SimpleHTTPRequestHandler` serving `deploy_complete/` with route aliases:
`/`→index.html, `/dashboard`→eu_dashboard.html, `/premium`→premium_glob.html,
`/zeptar`→zeptar.html, `/matis`→ma_tis_zeptar.html, `/financeconcept`→index.html.
No credentials/env needed — it is NOT password protected.

Verify each page renders (dashboard/premium content is JS-injected — confirm cards/ticker/glob actually appear, not just an empty shell). Check the browser console is clean.

### Known gotchas
- `server.py` is static-only: the Zeptar **Scan** button POSTs to `/scan`, which returns HTML → "not valid JSON" error. The `/scan` endpoint lives in the FastAPI/Flask app, not this deploy server.
- `deploy_complete/eu_trading_landing.html` CTA `href="dashboard.html"` 404s on the server (routed dashboard is `/dashboard`; no `dashboard.html` file exists).
- `index.html` has no `<a>` links to sub-pages — it is a static module summary only.
- Type URLs into Chrome's omnibox without the `http://` prefix (e.g. `127.0.0.1:8081/dashboard`) — pasting the full `http://...` sometimes gets misparsed as a search.

## Devin Secrets Needed
None for deploy-page or quality-gate testing.
