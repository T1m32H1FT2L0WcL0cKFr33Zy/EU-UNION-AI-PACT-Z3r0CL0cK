# RK-033 — masterplan_instandsetzung.md

**Typ:** .md · **Umfang:** 2,191 Wörter (~6.3 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# Masterplan Instandsetzung — Finance Systems Compliance

**Scope:** Restore and consolidate the four child deliverables (`Finance_Systems_Compliance`, `premium_glob_concept`, `eu_trading_dashboard`, `ma_tis_zeptar`) into one canonical `Finance_Systems_Compliance` project.

**Canonical base:** `Finance_Systems_Compliance` (0.2.0)

**Date:** 2026-07-24

---

## 1. Inventory

### 1.1 Source tree overview

| Project | Files (excl. caches) | Python | HTML | Markdown | JSON | Config |
|---------|---------------------:|--------|------|----------|------|--------|
| `Finance_Systems_Compliance` | 28 | 20 | 3 | 3 | 1 | 1 (`pyproject.toml`) |
| `premium_glob_concept` | 3 | 2 | 1 | 0 | 0 | 0 |
| `eu_trading_dashboard` | 3 | 1 | 2 | 0 | 0 | 0 |
| `ma_tis_zeptar` | 13 | 10 | 2 | 0 | 0 | 1 (`pyproject.toml`) |
| **Merged consolidated project** | **~38** | **~26** | **~8** | **~3** | **~1** | **1** |

### 1.2 Canonical `Finance_Systems_Compliance` modules

```
src/
├── compliance/
│   └── eu_act_check.py          # EU AI Act directory-existence checker
├── finance/
│   ├── __init__.py              # public package exports
│   ├── _base.py                 # SummarisableDataclass mixin
│   ├── ai_fraternity_network.py # AI Fraternity Network whitepaper model
│   ├── archive.py               # SourceCorpus / ArchiveLibrary / UniversalAtlas
│   ├── bridge.py                # HnossComplianceBridge
│   ├── build_complete.py        # in-package build helper
│   ├── complete_universe.py     # CompleteBuild orchestrator
│   ├── concept.py               # FinanceConceptDocument / BuildComplete
│   ├── contract.py              # ResonanceContract
│   ├── mappings.py              # IPOAssetMapping / LuxuryAssetStablecoinMapping
│   ├── matis.py                 # MaTisIntegration stub
│   ├── ui.py                    # EuPremiumGlob / EuTradingUi / LivewireWorkbenchApp stubs
│   └── universe.py              # AssetTokenUniverse / BankingUniverse / EuSovereignSettlement
tests/
└── test_complete.py             # canonical integration tests
tools/
├── audit_report.py              # HTML audit report generator
├── build_complete.py            # main build/artefact generator CLI
├── complete_html_report.py      # HTML report writer
└── health_check.py              # import + artefact health check
docs/
├── audit.html                   # generated audit view
├── build_complete_report.json   # machine-readable build report
├── complete.html                # generated complete build view
└── source_manifest.md           # source provenance log
logs/
└── decision_log.md               # design decision log
deploy_complete/
└── index.html                   # static deploy entry
```

### 1.3 Child deliverable modules

| Child | Key Python modules | HTML / UI | Tests / Tools | Purpose |
|-------|-------------------|-----------|---------------|-----------|
| `premium_glob_concept` | `src/premium_glob.py` | `deploy/premium_glob.html` | `server.py` | 3D metallic EU-Union AI mascot / palette |
| `eu_trading_dashboard` | `src/eu_dashboard.py` | `deploy/index.html`, `deploy/dashboard.html` | — | Trading dashboard dataclasses (mascot, ticker, prediction market, portfolio) |
| `ma_tis_zeptar` | `src/ma_tis.py`, `src/zeptar_semantic_scanner.py`, `src/api.py`, `src/compliance/eu_act_check.py` | `deploy/index.html`, `deploy/zeptar.html` | `tests/test_ma_tis.py`, `tests/test_zeptar.py`, `tools/health_check.py`, `tools/run_scan.py` | MA-TIS / Nautilus FIX / MiroFish Swarm AI + Zeptar semantic AST scanner + FastAPI/Flask API |

---

## 2. Component categorisation

### 2.1 Archives / corpus
- `src/finance/archive.py` — `ArchiveLibrary`, `SourceCorpus`, `UniversalAtlas`, `ARCHIVE_MODULE_MAP`
- `docs/source_manifest.md` — provenance log

### 2.2 Compliance
- `src/compliance/eu_act_check.py` (canonical) — directory / structural EU AI Act gate
- `src/compliance/eu_act_check.py` (child) — keyword-based high-risk category scanner (conflicting file)

### 2.3 Finance modules
- `src/finance/ai_fraternity_network.py`
- `src/finance/bridge.py`
- `src/finance/mappings.py`
- `src/finance/contract.py`
- `src/finance/universe.py`
- `src/finance/concept.py`
- `src/finance/complete_universe.py` — orchestrator
- `src/finance/matis.py` — canonical stub
- `src/finance/ma_tis.py` — child detailed implementation (added in merge)

### 2.4 UI / HTML
- Canonical: `src/finance/ui.py`, `docs/complete.html`, `docs/audit.html`, `deploy_complete/index.html`
- Child: `deploy/premium_glob.html`, `deploy/dashboard.html`, `deploy/index.html` (EU), `deploy/zeptar.html`, `deploy/index.html` (MA-TIS)

### 2.5 Deployment / server
- `server.py` (child) — `premium_glob` static server
- `server.py` (merged) — consolidated route-aware static server on port `8081`
- `deploy_complete/` — final static site directory

### 2.6 Connectors / API
- `src/finance/api.py` (merged) — FastAPI / Flask fallback API for `/health`, `/intents`, `/scan`

### 2.7 Build / audit tooling
- `tools/build_complete.py`
- `tools/complete_html_report.py`
- `tools/audit_report.py`
- `tools/health_check.py` (canonical)
- `tools/run_scan.py` (child)
- `tools/health_check.py` (child — network-service dependent)

---

## 3. Overlaps, missing modules and unresolved imports

### 3.1 Overlapping basenames (conflicts)

| Basename | Projects | Canonical path | Note |
|----------|----------|--------------|------|
| `eu_act_check.py` | canonical + `ma_tis_zeptar` | `src/compliance/eu_act_check.py` | Functionally different; canonical is a directory checker, child is a keyword scanner |
| `health_check.py` | canonical + `ma_tis_zeptar` | `tools/health_check.py` | Canonical checks imports/build; child pings a running service |
| `pyproject.toml` | canonical + `ma_tis_zeptar` | `pyproject.toml` | Child adds `fastapi`/`flask` to main deps |
| `__init__.py` | canonical + `ma_tis_zeptar` | `src/finance/__init__.py` vs `src/__init__.py` | Namespace root vs package init |
| `index.html` | canonical (`deploy_complete`) + EU + MA-TIS | `deploy_complete/index.html` | Need unique filenames or route aliases |
| `MaTisIntegration` | canonical (`finance.matis`) + child (`finance.ma_tis`) | `src/finance/matis.py` vs `src/finance/ma_tis.py` | Same concept, different implementations |

### 3.2 Unresolved / external imports

| Project | File | Import | Resolution in merged project |
|---------|------|--------|-----------------------------|
| `ma_tis_zeptar` | `src/api.py` | `fastapi` / `flask` | Made optional; not imported at package init; install with `pip install .[server]` |
| `Finance_Systems_Compliance` tools | `tools/build_complete.py`, `tools/audit_report.py`, etc. | `finance.complete_universe` | Works via `src` path insertion; no missing module |
| `premium_glob_concept` | `server.py` | `http.server` | Standard library only |

No missing internal modules were found; all relative imports resolve within the merged package tree.

### 3.3 Functional gaps / stubs

- `src/finance/ui.py` canonical `EuPremiumGlob`, `EuTradingUi` are stubs with no visual detail.
- `src/finance/matis.py` canonical `MaTisIntegration` is a stub; the child `ma_tis.py` provides `NautilusFixExecution`, `OrderSide`, `OrderType`, `RiskManagement`, `MiroFishSwarmAI`.
- `CompleteBuild` in `src/finance/complete_universe.py` does **not** yet register the child `premium_glob`, `eu_dashboard`, `ma_tis`, or `zeptar` modules.

---

## 4. Step-by-step consolidation plan

### Phase 1 — Safe merge (completed)
1. Extract all four ZIPs into a flat comparison tree.
2. Identify cache artefacts (`.mypy_cache`, `.pytest_cache`, `.ruff_cache`, `__pycache__`) and strip them from the canonical copy.
3. Copy the canonical project to `Finance_Systems_Compliance_merged/`.
4. Add child source modules under `src/finance/`:
   - `premium_glob.py`
   - `eu_dashboard.py`
   - `ma_tis.py`
   - `zeptar_semantic_scanner.py`
   - `api.py` (optional server layer)
5. Add child tests under `tests/` with imports rewritten from `src.*` to `finance.*`.
6. Add `tools/run_scan.py` (import-rewritten).
7. Copy child HTML artefacts into `deploy_complete/` with unique filenames.
8. Add a consolidated `server.py` with route aliases (`/`, `/dashboard`, `/premium`, `/financeconcept`, `/matis`, `/zeptar`).
9. Add optional `[server]` dependencies in `pyproject.toml`.

### Phase 2 — Functional integration (recommended next steps)
1. **Merge `matis.py` and `ma_tis.py`**
   - Decide whether `MaTisIntegration` lives in `matis.py` (no underscore) or `ma_tis.py`.
   - The detailed child implementation should be the canonical one; add a `.default()` classmethod and `SummarisableDataclass` mixin so `CompleteBuild` can consume it.
2. **Enrich `src/finance/ui.py`**
   - Either replace `EuPremiumGlob` / `EuTradingUi` stubs with the detailed child classes, or keep stubs and add re-exports from `premium_glob.py` / `eu_dashboard.py`.
   - Ensure every class consumed by `complete_universe.py` has `.default()` and `.summary()`.
3. **Wire child modules into `CompleteBuild`**
   - Extend `_default_factories()` in `src/finance/complete_universe.py` to include `ma_tis`, `premium_glob`, `eu_dashboard`, and `zeptar` modules.
   - Wrap non-dataclass modules (e.g. `ZeptarSemanticScanner`) in lightweight dataclass wrappers that expose `.default()` and `.summary()`.
4. **Resolve `eu_act_check.py`**
   - Keep the canonical `src/compliance/eu_act_check.py` as the pass/fail gate.
   - Move the child keyword scanner to `tools/eu_act_risk_scanner.py` or `src/compliance/eu_act_risk_check.py`.
5. **Resolve `health_check.py`**
   - Keep the canonical `tools/health_check.py` as the project health gate.
   - Move the service-pinging child script to `tools/health_check_service.py`.
6. **Resolve `pyproject.toml`**
   - Keep canonical core deps empty.
   - Add `[server]` extras for `fastapi[standard]>=0.100.0` and `flask>=2.3.0`.
   - Keep `[dev]` extras for `pytest`, `ruff`, `mypy`.
7. **Static site wiring**
   - Update `tools/build_complete.py` / `_write_complete_html()` to emit a navigation block in `docs/complete.html` and copy child pages.
   - Ensure `deploy_complete/` contains `index.html`, `premium_glob.html`, `eu_dashboard.html`, `ma_tis_zeptar.html`, `zeptar.html`, and a `complete.html` (or alias).

### Phase 3 — Quality gate
1. Run `pytest -q`.
2. Run `ruff check src tests tools` and `ruff format --check src tests tools`.
3. Run `mypy src`.
4. Run `python src/compliance/eu_act_check.py .`
5. Run `python tools/health_check.py --json`
6. Fix any import errors, circular references, or missing `.default()` methods.

### Phase 4 — Documentation & sign-off
1. Regenerate `docs/build_complete_report.json`.
2. Regenerate `docs/complete.html`, `docs/audit.html`.
3. Update `README.md`, `logs/decision_log.md`, `docs/source_manifest.md`.
4. Tag consolidated release `v0.3.0`.

---

## 5. Validation checklist

| Step | Command | Expected result | Status |
|------|---------|-----------------|--------|
| Syntax check | `python -m compileall src tests tools` | no errors | **PASS** (manual) |
| Import check | `python -c "import finance; from finance.complete_universe import CompleteBuild"` | succeeds | **PASS** |
| Unit tests | `pytest -q` | all green | **SKIPPED** (network restriction; pytest not installed) |
| Lint | `ruff check src tests tools` | no errors | **SKIPPED** (network restriction; ruff not installed) |
| Format | `ruff format --check src tests tools` | no changes needed | **SKIPPED** |
| Type check | `mypy src` | no errors | **SKIPPED** |
| EU Act check | `python src/compliance/eu_act_check.py .` | `PASS` | **PASS** |
| Health check | `python tools/health_check.py --json` | `status: GREEN` | **PASS** |
| Manual test runner | `python -m` script exercising `finance`, `finance.ma_tis`, `finance.zeptar_semantic_scanner` | all assertions pass | **PASS** |

> **Note:** Full `pytest`/`ruff`/`mypy` validation could not run because this session is network-restricted and the tools are not pre-installed. The consolidated project compiles cleanly, all modules import, the canonical and child test logic pass a standard-library assertion runner, `eu_act_check.py` returns `PASS`, and `tools/health_check.py --json` returns `GREEN`.

---

## 6. Deployment plan for the protected static site

### 6.1 Local preview
```bash
python server.py --host 127.0.0.1 --port 8081
```
Routes:
- `/` → `deploy_complete/index.html`
- `/dashboard` → `deploy_complete/eu_dashboard.html`
- `/premium` → `deploy_complete/premium_glob.html`
- `/financeconcept` → `deploy_complete/index.html`
- `/matis` → `deploy_complete/ma_tis_zeptar.html`
- `/zeptar` → `deploy_complete/zeptar.html`

### 6.2 Protected deploy with `deploy expose`
In a Devin environment the static site can be exposed with:
```bash
deploy expose --port 8081
```
**Caveats:**
- `deploy expose` creates a public tunnel; the Finance Systems Compliance site contains concept/prototype documentation only and no live trading credentials.
- If the site must be *protected* (e.g. behind authentication), run `server.py` with an auth middleware or deploy behind a reverse proxy (nginx, caddy) with basic auth / VPN.
- `src/finance/api.py` requires `fastapi` or `flask` (install `pip install .[server]`). Do not expose the API on the same public tunnel unless required and hardened.
- The static files reference no external trackers, which aligns with DSA/HNOSS transparency requirements, but a production deploy should still set `Content-Security-Policy` headers.

### 6.3 Production hardening (post-merge)
- Add HTTPS termination.
- Add `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and CSP headers in `server.py` or reverse proxy.
- Remove `.mypy_cache`, `.pytest_cache`, `.ruff_cache` before deploy.
- Keep `server.py` serving only `deploy_complete/`; never expose `src/` or `tools/`.

---

## 7. EU AI Act / DSA / HNOSS alignment notes

### 7.1 EU AI Act
- **Risk classification:** The project is a *concept / design prototype*. No biometric, critical infrastructure, education, employment, essential services, law-enforcement, migration, or justice models are implemented. The child keyword scanner in `ma_tis_zeptar/src/compliance/eu_act_check.py` flags high-risk keywords; the canonical `src/compliance/eu_act_check.py` is a structural pass/fail gate. Both are retained and documented.
- **Documentation:** `docs/audit.html` and `docs/build_complete_report.json` provide auditable module lists.
- **Transparency:** `docs/source_manifest.md` lists source provenance.

### 7.2 DSA (Digital Services Act)
- Static HTML pages contain no third-party trackers or ads.
- `server.py` sends `Access-Control-Allow-Origin: *`; replace with a restrictive policy in production.
- No user-generated content is stored; therefore most DSA content-moderation obligations do not apply to this prototype.

### 7.3 HNOSS / security baseline
- `finance/_base.py` provides a serialisable dataclass mixin; no secrets are embedded.
- `tools/health_check.py` and `src/compliance/eu_act_check.py` are non-destructive.
- `src/finance/api.py` uses try/except fallbacks and does not expose filesystem paths beyond the supplied scan target.
- A production deployment must add input validation, rate limiting, and authentication before accepting live market data or order requests.

---

## 8. Immediate blockers and recommended actions

| # | Blocker | Recommended action | Owner |
|---|---------|---------------------|-------|
| 1 | `EuPremiumGlob` / `EuTradingUi` stubs vs detailed child implementations | Decide whether to enrich `ui.py` or expose child modules under `finance.premium_glob` / `finance.eu_dashboard` | Maintainer |
| 2 | `MaTisIntegration` exists in both `matis.py` and `ma_tis.py` | Merge into a single module with `SummarisableDataclass` + `.default()` | Maintainer |
| 3 | `CompleteBuild` does not yet include child modules | Add dataclass wrappers and register in `complete_universe.py` | Maintainer |
| 4 | `pytest`/`ruff`/`mypy` not installable due to network restriction | Retry validation when network is available; meanwhile rely on `compileall` and import tests | CI / DevOps |
| 5 | `src/finance/api.py` requires FastAPI/Flask extras | Add `.[server]` install step before running API; keep API optional in package init | Maintainer |

---

## 9. Appendix: merged project layout

```
Finance_Systems_Compliance_merged/
├── pyproject.toml                # canonical deps + [server] extras
├── README.md
├── server.py                     # static route server (port 8081)
├── src/
│   ├── compliance/
│   │   └── eu_act_check.py
│   └── finance/
│       ├── __init__.py
│       ├── _base.py
│       ├── ai_fraternity_network.py
│       ├── api.py                # optional FastAPI/Flask API
│       ├── archive.py
│       ├── bridge.py
│       ├── build_complete.py
│       ├── complete_universe.py
│       ├── concept.py
│       ├── contract.py
│       ├── eu_dashboard.py        # child (EU trading dashboard)
│       ├── mappings.py
│       ├── ma_tis.py              # child (MA-TIS / Nautilus FIX)
│       ├── matis.py               # canonical stub
│       ├── premium_glob.py        # child (Premium Glob visual identity)
│       ├── ui.py
│       ├── universe.py
│       └── zeptar_semantic_scanner.py  # child (semantic AST scanner)
├── tests/
│   ├── test_complete.py
│   ├── test_ma_tis.py
│   └── test_zeptar.py
├── tools/
│   ├── audit_report.py
│   ├── build_complete.py
│   ├── complete_html_report.py
│   ├── health_check.py
│   └── run_scan.py
├── docs/
│   ├── audit.html
│   ├── build_complete_report.json
│   ├── complete.html
│   └── source_manifest.md
├── logs/
│   └── decision_log.md
└── deploy_complete/
    ├── index.html
    ├── premium_glob.html
    ├── eu_dashboard.html
    ├── eu_trading_landing.html
    ├── ma_tis_zeptar.html
    └── zeptar.html
```


---
*RK-033 · Teil V · Beginn S. 1216*
