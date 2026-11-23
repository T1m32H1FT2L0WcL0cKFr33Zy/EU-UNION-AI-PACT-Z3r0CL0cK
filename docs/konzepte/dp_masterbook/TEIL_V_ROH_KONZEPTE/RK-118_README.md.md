# RK-118 — README.md

**Typ:** .md · **Umfang:** 206 Wörter (~0.6 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# research/neimo — neimo. (k-ID) research evidence

Raw, reproducible evidence from the neimo. MCP server (k-ID), retrieved
2026-10-09 via `mcp/neimo_client.py`.

## Layout

| Path | Content |
|---|---|
| `INDEX.md` / `index.json` | **Complete content index** of the knowledge base (202 markets, 16 sections + field taxonomy, 127 US state laws, 61 metrics, live change feed, legal horizons). Rebuild with `python mcp/build_neimo_index.py`. |
| `RESEARCH.md` | Pilot research request #1: Brazil parental-consent threshold for social features — question, method, findings, citations, budget accounting. |
| `calls.jsonl` | Audit trail: every API call (timestamp, tool, args, status). Basis for the 100-request trial accounting. |
| `tools.json` | Full tool list with input schemas (17 tools). |
| `index/*.json` | Raw responses behind the index (sweeps, glossary, state laws, updates, horizons, DE profile). |
| `research/*.json` | Raw responses of the pilot research request (BR parental consent, age threshold, upcoming changes). |

## Grounding rules

- Every claim in the docs above traces to a raw JSON file here
  (tool + args in `calls.jsonl`, row + citation in the JSON).
- `verificationStatus: kid-reviewed` = reviewed by k-ID attorneys.
- Discover/monitoring tools are **unverified** and are not used for
  regulatory statements.
- neimo. output is research, not legal advice.


---
*RK-118 · Teil V · Beginn S. 1418*
