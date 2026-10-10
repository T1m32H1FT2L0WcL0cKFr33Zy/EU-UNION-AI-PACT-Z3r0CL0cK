# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Build the complete neimo. knowledge-base content index.

Reads the raw tool results under research/neimo/index/ and produces:
- research/neimo/index.json  (machine-readable index)
- research/neimo/INDEX.md    (human-readable index)

Run: python mcp/build_neimo_index.py
"""

from __future__ import annotations

import json
import os
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IDX = os.path.join(ROOT, "research", "neimo", "index")
OUT = os.path.join(ROOT, "research", "neimo")


def load(name: str) -> dict:
    path = os.path.join(IDX, name)
    if not os.path.exists(path):
        return {}
    raw = json.load(open(path))
    content = raw.get("content", [])
    if not content:
        return {}
    text = content[0]["text"]
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        return {"raw": text}


def main() -> None:
    index: dict = {
        "source": "neimo. MCP (k-ID)",
        "endpoint": "https://mcp.neimo.ai/api/mcp",
        "retrievedAt": "2026-10-09",
    }

    # --- markets ---
    sweep = load("global_sweep_age_threshold.json")
    markets = sorted(sweep.get("metadata", {}).get("returnedMarkets", []))
    index["markets"] = {"count": len(markets), "list": markets}

    # --- sections (from discover_sections DE) ---
    de_sections = load("discover_sections_DE.json")
    sections = [
        {"key": s["sectionKey"], "name": s["sectionName"], "rowCountDE": s["rowCount"]}
        for s in de_sections.get("sections", [])
    ]

    # --- field taxonomy per section (from global sweeps) ---
    sweep_files = {
        "age-threshold": "global_sweep_age_threshold.json",
        "parental-consent": "global_sweep_parental-consent.json",
        "age-assurance": "global_sweep_age-assurance.json",
        "monetization-model-s": "global_sweep_monetization-model-s.json",
        "trust-and-safety": "global_sweep_trust-and-safety.json",
        "data-subject-rights": "global_sweep_data-subject-rights.json",
        "penalties-and-enforcement": "global_sweep_penalties-and-enforcement.json",
        "special-privacy-policy-for-kids-teens": "global_sweep_special-privacy-policy-for-kids-teens.json",
        "changes-to-eula-and-privacy-policy": "global_sweep_changes-to-eula-and-privacy-policy.json",
        "game-notice-s": "global_sweep_game-notice-s.json",
        "record-keeping-and-audit": "global_sweep_record-keeping-and-audit.json",
        "settings": "global_sweep_settings.json",
        "gaming-restrictions": "global_sweep_gaming-restrictions.json",
        "processing-requirements-for-kids-teens-personal-data": "global_sweep_processing-requirements-for-kids-teens-personal-data.json",
        "most-common-compliance-errors": "global_sweep_most-common-compliance-errors.json",
        "upcoming-changes": "global_sweep_upcoming-changes.json",
    }
    for key, fname in sweep_files.items():
        data = load(fname)
        rows = data.get("rows", [])
        fields = Counter(r["field"] for r in rows)
        md = data.get("metadata", {})
        covered = len(md.get("returnedMarkets", [])) or len({r["market"] for r in rows})
        for s in sections:
            if s["key"] == key:
                s["marketsCovered"] = covered
                s["totalRows"] = md.get("totalResults", len(rows))
                s["truncated"] = bool(md.get("truncated"))
                s["fields"] = [{"field": f, "markets": c} for f, c in fields.most_common()]
                break

    index["sections"] = sections

    # --- US state laws ---
    state_laws = load("state_laws.json")
    laws = state_laws.get("laws", [])
    by_state: dict[str, list] = {}
    for law in laws:
        by_state.setdefault(law["state"], []).append(law)
    status_counts = Counter(law["status"] for law in laws)
    index["usStateLaws"] = {
        "total": state_laws.get("totalLaws", len(laws)),
        "states": len(by_state),
        "statusCounts": dict(status_counts),
        "byState": by_state,
    }

    # --- metric glossary ---
    glossary = load("metric_glossary.json")
    glossary_text = glossary.get("raw", "")
    metrics = [line[2:].strip() for line in glossary_text.splitlines() if line.startswith("• ")]
    index["metricGlossary"] = {"count": len(metrics), "metrics": metrics}

    # --- recent updates (live KB change feed) ---
    updates = load("recent_updates.json")
    rows = updates.get("rows", [])
    index["recentUpdates"] = {
        "count": len(rows),
        "latest": rows[:10],
        "marketsTouched": sorted({r["market"] for r in rows}),
    }

    # --- legal horizons (newsletter archive) ---
    horizons = load("legal_horizons_age_verification.json")
    items = horizons.get("items", [])
    index["legalHorizons"] = {
        "count": len(items),
        "sample": [
            {
                "jurisdiction": i.get("jurisdiction"),
                "title": i.get("title"),
                "newsletter": i.get("newsletterTitle"),
            }
            for i in items[:10]
        ],
    }

    # --- DE market profile sample ---
    profile = load("market_profile_DE.json")
    index["marketProfileSample"] = {
        "market": "DE",
        "totalRows": profile.get("metadata", {}).get("totalResults"),
        "rowShape": list(profile.get("rows", [{}])[0].keys()) if profile.get("rows") else [],
    }

    # --- tools ---
    tools = json.load(open(os.path.join(OUT, "tools.json")))
    index["tools"] = [
        {
            "name": t["name"],
            "title": t.get("title"),
            "required": t.get("inputSchema", {}).get("required", []),
        }
        for t in tools
    ]

    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, "index.json"), "w") as fh:
        json.dump(index, fh, indent=1, ensure_ascii=False)

    # --- markdown ---
    md = []
    md.append("# neimo. Knowledge Base — Complete Content Index\n")
    md.append(
        "Source: neimo. MCP server (k-ID) · endpoint `https://mcp.neimo.ai/api/mcp` · retrieved 2026-10-09\n"
    )
    md.append(
        f"Coverage: **{index['markets']['count']} markets** · {len(sections)} sections · "
        f"{index['usStateLaws']['total']} US state/federal laws · {index['metricGlossary']['count']} pre-computed metrics\n"
    )

    md.append("\n## 1. Tools (17)\n")
    md.append("| Tool | Purpose | Required args |")
    md.append("|---|---|---|")
    for t in index["tools"]:
        md.append(f"| `{t['name']}` | {t['title']} | {', '.join(t['required']) or '—'} |")

    md.append("\n## 2. Markets (202)\n")
    md.append(", ".join(index["markets"]["list"]))

    md.append("\n## 3. Section Taxonomy (16 sections per market)\n")
    md.append("| Section | Key | Markets covered | Total rows | Fields (markets in sample) |")
    md.append("|---|---|---|---|---|")
    for s in sections:
        fields = ", ".join(f"{f['field']} ({f['markets']})" for f in s.get("fields", [])) or "—"
        covered = s.get("marketsCovered", "—")
        total = s.get("totalRows", "—")
        md.append(f"| {s['name']} | `{s['key']}` | {covered} | {total} | {fields} |")
    md.append(
        "\n> Field counts come from global sweeps capped at 200 rows per call; "
        "for truncated sections the field list is a sample, not exhaustive. "
        "`markets covered` = markets with at least one row in that section.\n"
    )

    md.append("\n## 4. US State & Federal Laws\n")
    md.append(
        f"Total: **{index['usStateLaws']['total']}** across {index['usStateLaws']['states']} states. "
        f"Status: {index['usStateLaws']['statusCounts']}\n"
    )
    for state, state_laws_list in sorted(by_state.items()):
        md.append(f"### {state}")
        for law in state_laws_list:
            md.append(
                f"- {law['lawName']} — {law['status']} (effective {law['effectiveDate'] or 'TBD'})"
            )
        md.append("")

    md.append("\n## 5. Pre-computed Compliance Metrics (glossary)\n")
    for m in metrics:
        name, _, desc = m.partition(" — ")
        md.append(f"- **{name}** — {desc}")

    md.append("\n## 6. Live KB Change Feed (recent updates)\n")
    md.append(
        f"{index['recentUpdates']['count']} recent changes across markets: "
        f"{', '.join(index['recentUpdates']['marketsTouched'][:30])}{'…' if len(index['recentUpdates']['marketsTouched']) > 30 else ''}\n"
    )
    md.append("| Market | Section | Field | Column | Before → After | Published | Status |")
    md.append("|---|---|---|---|---|---|---|")
    for r in index["recentUpdates"]["latest"]:
        md.append(
            f"| {r['market']} | {r['section']} | {r['field']} | {r['column']} | "
            f"{r.get('valueBefore') or '∅'} → {r.get('valueAfter')} | {r['publishedAt'][:10]} | {r['verificationStatus']} |"
        )

    md.append("\n## 7. Legal Horizons (newsletter archive)\n")
    for i in index["legalHorizons"]["sample"]:
        md.append(f"- [{i['newsletter']}] {i['title']} ({i['jurisdiction']})")

    md.append("\n## 8. Market Profile Shape (sample: DE)\n")
    mp = index["marketProfileSample"]
    md.append(f"DE has **{mp['totalRows']}** KB rows. Row shape: `{', '.join(mp['rowShape'])}`\n")
    md.append(
        "Each row: market, section, sectionKey, field, column, value, reference (law + URL), "
        "necessity (e.g. mandatory_legal_requirement), status (lifecycle), verificationStatus (kid-reviewed).\n"
    )

    with open(os.path.join(OUT, "INDEX.md"), "w") as fh:
        fh.write("\n".join(md))

    print(f"index.json: {os.path.getsize(os.path.join(OUT, 'index.json'))} bytes")
    print(f"INDEX.md:   {os.path.getsize(os.path.join(OUT, 'INDEX.md'))} bytes")
    print(
        f"markets={index['markets']['count']} sections={len(sections)} "
        f"us_laws={index['usStateLaws']['total']} metrics={index['metricGlossary']['count']}"
    )


if __name__ == "__main__":
    main()
