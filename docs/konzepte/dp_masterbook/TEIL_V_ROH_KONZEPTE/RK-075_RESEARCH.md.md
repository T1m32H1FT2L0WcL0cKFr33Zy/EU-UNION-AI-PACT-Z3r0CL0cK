# RK-075 — RESEARCH.md

**Typ:** .md · **Umfang:** 649 Wörter (~1.9 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# neimo. Research Request #1 — Brazil: Parental Consent Threshold for Social Features

**Date:** 2026-10-09
**Researcher:** EU-UNION-AI-PACT agent (Copilot App session `cc47e893`)
**Source system:** neimo. MCP server (k-ID), endpoint `https://mcp.neimo.ai/api/mcp`
**Verification status of all cited rows:** `kid-reviewed` (reviewed by k-ID attorneys)

---

## 1. Research Question

> "What's the parental consent threshold for a social feature in Brazil, and what
> changed this year?"

(Example question from the neimo. trial invitation email; selected as the pilot
research request because it exercises the full citation chain: threshold →
consent rule → methods → special social-media regime → recent change.)

## 2. Method

| Step | Tool | Arguments | Result |
|---|---|---|---|
| 1 | `lookup_regulation` | `market=BR, domain=parental-consent` | 5 rows |
| 2 | `lookup_regulation` | `market=BR, domain=age-threshold` | 4 rows |
| 3 | `lookup_regulation` | `market=BR, domain=upcoming-changes` | 1 row (N/A) |

Raw responses: `research/neimo/research/BR_parental_consent.json`,
`BR_age_threshold.json`, `BR_upcoming_changes.json`.

## 3. Findings

### 3.1 Age thresholds

| Threshold | Value | Legal basis |
|---|---|---|
| Digital consent age | **12** | Law No. 8,069 (Statute of Children and Adolescents 1990), Art. 2; ANPD guidance |
| Contract / civil age | **18** | Law No. 10,406 (Civil Code 2002), Arts. 3–5 |
| **Social media threshold age** | **16** | Law No. 15,211 (Digital Child and Adolescent Statute 2025), Art. 24 |

### 3.2 Parental consent (general)

- **Required** where consent is relied upon to process a child's personal data,
  for downloads/installation of applications by children and adolescents, and
  before enabling user-generated content.
  *Law No. 13,709 (LGPD 2018), as amended by Law No. 13,853/2019, Art. 14(1), Art. 5.*
- Consent must be **free, informed and unequivocal**, reasonable in light of
  available technology. *LGPD Art. 14.*
- **Recommended methods:** credit card verification, document validation
  (government ID), 2-step verification (SMS).
- **High-risk methods to avoid:** self-declaration (check-box / opt-in),
  e-mail confirmation.
  *Law No. 15,211 (Digital Child and Adolescent Statute 2025), Art. 9(1).*
- Parents must be notified of: age rating, availability of parental controls.
  *Law No. 8,069 (ECA 1990), Arts. 74–75; Constitution.*

### 3.3 Social-media-specific regime (the "what changed" answer)

> **Threshold Age: 16. Age assurance required. Parents must link their accounts
> to their children aged 16 or younger and be able to manage the experience
> (e.g., time and spend controls).**
>
> *Law No. 15,211, Digital Child and Adolescent Statute 2025, Art. 24 —
> mandatory legal requirement, in force, kid-reviewed.*
>
> Source: https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15211.htm

### 3.4 Upcoming changes

`upcoming-changes` section for BR: **N/A** (no pending changes recorded in the
KB at retrieval time).

## 4. Answer (synthesis)

For a social feature in Brazil the operative parental-consent threshold is
**16 years** under the new **Digital Child and Adolescent Statute (Law
15,211/2025, Art. 24)**: age assurance is mandatory, and parents of children
≤ 16 must be able to link their account and manage time/spend. The general
digital-consent age remains **12** (ECA 1990 + LGPD Art. 14), with
self-declaration and e-mail confirmation now classified as high-risk consent
methods to avoid (Art. 9(1)). No further changes are pending in the KB.

## 5. Request Accounting

| Category | Calls |
|---|---|
| Substantive research calls (this request) | 3 |
| Index-building calls (metadata, sweeps, profiles) | 23 |
| **Total API calls consumed** | **26** |
| Trial budget | 100 research requests |
| Remaining (conservative, counting every call) | 74 |

Full audit trail: `research/neimo/calls.jsonl` (timestamp, tool, args, status
per call). Rate limits observed: 3 calls/s, 15 calls/min, 1000 calls/day.

## 6. Limitations

- Findings are grounded strictly in the neimo. knowledge base (k-ID
  practitioner-reviewed). They are research output, not legal advice; final
  sign-off remains with counsel.
- The KB row for the social-media rule carries no `lastUpdated` timestamp in
  the trial response; the 2025 statute is cited as in force.
- `upcoming-changes = N/A` means "no pending change recorded", not "no change
  will ever occur".


---
*RK-075 · Teil V · Beginn S. 1362*
