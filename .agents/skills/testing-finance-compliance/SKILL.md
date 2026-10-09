---
name: testing-finance-compliance
description: How to test the consolidated "Finance Systems Compliance" Python project — quality gate and deploy pages served by server.py.
---

# Testing Finance Systems Compliance

Project root: the repo checkout, e.g. `/home/ubuntu/repos/EU-UNION-AI-PACT-Z3r0CL0cK`
(older sessions used `/home/ubuntu/bundle/project` with a prebuilt venv at
`/home/ubuntu/bundle/venv` — verify which layout applies before running anything).

## Environment gotcha: oversized session env (E2BIG)
In sessions with many injected secrets, the environment block can exceed the
execve limit: every external command fails with `Argument list too long`
(pyenv shims, /usr/bin/env, even curl) and the exec tool may fail entirely.
Workaround — use the bash builtin `exec -c` (runs a command with an EMPTY
environment) inside a GUI terminal such as Konsole:
- `(exec -c /usr/bin/python3 server.py) > /tmp/server.log 2>&1 &`
- `(exec -c /usr/bin/env PYTHONPATH=<repo>/src /usr/bin/python3 -c "...")`
- `(exec -c /usr/bin/curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8081/)`
Running commands in a visible terminal also makes outputs readable in screen
recordings.

## Quality gate (all should be green)
Run from the project root:
- `python -m pytest -q` → all tests pass (count grows with each PR)
- `python -m ruff check src tests tools` → clean
- `python -m ruff format --check src tests tools` → all formatted
- `python -m mypy src` → no issues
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

## Broken shell / "Argument list too long" workaround
Session secrets are injected as exported env vars; when one or more are very large
(e.g. >1 MB each), every spawned subprocess fails with
`bash: /usr/bin/<cmd>: Argument list too long` — this can break the exec tool
entirely and every external command in GUI terminals (builtins like `cd` still work).
Diagnose with builtins only:
`for v in $(compgen -e); do l=${!v}; [ ${#l} -gt 1000 ] && echo "BIGVAR $v ${#l}"; done`
Then in a GUI terminal (Konsole, via app launcher → "terminal") run:
`PROMPT_COMMAND=""; trap - DEBUG; unset <big-var-names>` — clearing PROMPT_COMMAND
stops a preexec hook from re-injecting the vars on the next prompt. Unset only the
huge vars (the ~MB-sized ones); normal-sized secrets can stay. Afterwards
`python`/`git`/`curl` spawn normally. Unsetting in one terminal does not leak or
delete the secrets for other sessions — but if the exec tool is broken for this
reason, the lead's exec calls fail too, so flag it in the report.

## Devin Secrets Needed
None for deploy-page or quality-gate testing.
