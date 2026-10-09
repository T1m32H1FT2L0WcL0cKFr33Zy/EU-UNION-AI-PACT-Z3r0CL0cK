# NEIMO Integration — Masterplan

**Project:** EU-UNION-AI-PACT · Jurisdiction Integration Fabric
**Module:** neimo. (k-ID) as Regulatory Knowledge Binding
**Date:** 2026-10-09 · **Status:** Phase 0 complete
**Companion docs:** `research/neimo/INDEX.md` (content index) · `research/neimo/RESEARCH.md` (pilot research)

---

## 1. Concept

neimo. is not a chatbot to be asked random questions. It is a **versioned,
cited, practitioner-reviewed regulatory knowledge base** (202 markets, 16
sections, ~17,000 KB rows, 127 US state laws, 61 pre-computed metrics) exposed
through 17 MCP tools. In the HNOSS architecture it occupies exactly one slot:

```
1. Semantic Project Construction      → idea, requirements, project variables
2. Jurisdiction Integration Fabric    → countries, legal spaces, jurisdictions
3. Regulatory Knowledge Binding       → ★ neimo. (this module) ★
4. Cross-Jurisdiction Mosaic          → compare, version, cite, link evidence
5. Dev Home → Proof & Evidence → Prod → implement rules, test, controlled release
```

The binding is a **window, not a wall**: a standardised docking point
(`mcp/neimo_client.py`) that the rest of the architecture can plug into,
scale up (global sweeps) or down (single market, single field), and swap out
for other official sources without touching the layers above.

## 2. What is already in place (Phase 0 — done)

| Artifact | Path | Content |
|---|---|---|
| MCP client | `mcp/neimo_client.py` | Streamable-HTTP client, Bearer auth via `NEIMO_API_KEY`, call audit log |
| Index builder | `mcp/build_neimo_index.py` | Rebuilds the content index from raw responses |
| Content index | `research/neimo/INDEX.md` + `index.json` | 202 markets, 16 sections w/ field taxonomy, 127 US laws, 61 metrics, live change feed, horizons |
| Raw evidence | `research/neimo/index/*.json` | 23 raw tool responses (reproducible) |
| Pilot research | `research/neimo/RESEARCH.md` + `research/*.json` | Brazil parental-consent threshold, fully cited |
| Audit trail | `research/neimo/calls.jsonl` | Every call: timestamp, tool, args, status |
| Budget state | 26 / 100 calls consumed | 74 remaining (conservative count) |

## 3. Request-budget strategy (the 100)

The 100 free research requests are **not** 100 countries. They are 100
*question slots*. Strategy:

1. **Metadata calls are cheap** — `discover_sections`, `get_metric_glossary`,
   `lookup_state_laws`, `lookup_recent_updates`, `lookup_legal_horizons`
   enumerate structure without consuming a "research question".
2. **Global sweeps are force multipliers** — one `compare_regulations` with
   `markets:["*"]` covers all 202 markets for one section (200-row page).
   16 sweeps already indexed the entire section/field taxonomy.
3. **Spend the rest on prioritised questions**, each producing a reusable
   jurisdiction module (see §5 queue).
4. **Cache everything** — every response is stored under `research/neimo/`;
   a question is never asked twice.
5. **Monitor, don't re-query** — `lookup_recent_updates` + `lookup_legal_horizons`
   tell us *what changed* so we only re-pull affected (market, section) pairs.

## 4. Phases

### Phase 1 — Core market profiles (≈ 12 requests)
Full `market_profile` for the priority set, one call each (50-row pages,
paginate only where needed):

- **EU core:** DE (done), FR, ES, NL, AT, PT, IT, PL
- **Growth:** BR (done), MX, AR, TR, IN, ID, JP, KR, AE, ZA, NG, US

Output: `research/neimo/profiles/<CC>.json` + one-line-per-market summary
table in `INDEX.md`.

### Phase 2 — Cross-Jurisdiction Mosaic (≈ 10 requests)
Targeted `compare_regulations` on the fields that drive product decisions:

- `age-threshold` / `Digital Consent Age` with `filterType=gt, filterValue=13`
  → which markets sit above the common 13 baseline
- `parental-consent` / approved methods across EU + BR + JP + KR
- `age-assurance` / permissible methods by risk tier
- `settings` / loot-box tiers (gaming monetisation)
- `trust-and-safety` / AI + CSAM duties

Output: `research/neimo/mosaic/<topic>.md` — side-by-side tables with
per-market citations, versioned by retrieval date.

### Phase 3 — Codebase binding (0 requests, engineering)
- `src/compliance/neimo_binding.py`: thin adapter over `mcp/neimo_client.py`
  exposing `lookup(market, section, field)`, `compare(markets, section)`,
  `recent_changes(market=None)` with local JSON cache + TTL.
- Wire into `src/compliance/compliance_engine.py` as a knowledge source
  alongside `eu_act_check.py` (EU AI Act / DSA sovereignty checks stay
  local; neimo. supplies the per-market child-safety substance).
- Quality gate: `python -m pytest -q` + `ruff` + `mypy` (existing gate).

### Phase 4 — Monitoring loop (≈ 2 requests/week)
- Weekly: `lookup_recent_updates` → diff against cached KB → flag affected
  jurisdiction modules.
- Monthly: `lookup_legal_horizons` (per priority jurisdiction) → horizon scan.
- Unverified Discover feed (`lookup_recent_monitoring`) only when explicitly
  needed, always labelled *unverified* per neimo. grounding rules.

### Phase 5 — Evidence & hand-off (0 requests)
- `research/neimo/EVIDENCE.md`: per-claim → (tool, args, raw file, row,
  citation, verificationStatus) mapping.
- Hand-off rule: neimo. output is **research, not legal advice**; counsel
  sign-off stays the final gate (per k-ID's own positioning).

## 5. Prioritised question queue (next 10 requests)

| # | Question | Tool | Markets |
|---|---|---|---|
| 1 | Digital consent age > 13, where? | `compare_regulations` filter | `*` |
| 2 | FR full profile | `market_profile` | FR |
| 3 | ES full profile | `market_profile` | ES |
| 4 | NL full profile | `market_profile` | NL |
| 5 | JP full profile | `market_profile` | JP |
| 6 | KR full profile | `market_profile` | KR |
| 7 | US full profile | `market_profile` | US |
| 8 | Parental-consent methods, EU+BR+JP+KR | `compare_regulations` | 4 |
| 9 | Age-assurance methods by risk tier | `compare_regulations` | `*` |
| 10 | Loot-box tiers, gaming markets | `compare_regulations` | `*` |

## 6. Grounding & safety rules (from the neimo. server contract)

1. Every claim, threshold, citation must come from a tool result in this
   session — never from model prior knowledge.
2. Empty result → "neimo. does not have data for this market/topic yet" —
   never fabricate.
3. `[proposed]` / `[pending — effective …]` parts are **not** current
   requirements; present them separately.
4. Discover/monitoring tools are unverified; knowledge base wins conflicts.
5. Rate limits: 3/s, 15/min, 1000/day — the client logs every call.
6. The API key lives in `NEIMO_API_KEY` (env), never in the repo
   (`.env.example` documents the variable only).

## 7. Success criteria

- [x] MCP server installed and authenticated (Phase 0)
- [x] Complete content index of the knowledge base (Phase 0)
- [x] One free research request executed, fully cited (Phase 0)
- [ ] Priority market profiles cached (Phase 1)
- [ ] Mosaic tables for the 5 decision-driving topics (Phase 2)
- [ ] `neimo_binding.py` in the quality gate (Phase 3)
- [ ] Weekly monitoring loop running (Phase 4)
- [ ] Evidence map complete (Phase 5)
