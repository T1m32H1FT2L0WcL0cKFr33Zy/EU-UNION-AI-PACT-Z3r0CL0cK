#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Build the topic-based commit index (INDEX) for the repository.

Generates:
  docs/analyse/commit_index.json  — machine-readable index (all commits, PRs,
                                    merges, direct pushes; grouped by theme)
  docs/analyse/COMMIT_INDEX.md    — human-readable, topic-based index with
                                    completeness validation

The index covers ALL commits on main, ALL pull requests (merged + closed),
ALL merge commits and all direct pushes to main (first-parent, non-merge).
Completeness is validated: every commit is assigned to exactly one group,
and the group counts sum to the total commit count.
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
from collections import Counter, OrderedDict
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_JSON = ROOT / "docs" / "analyse" / "commit_index.json"
OUT_MD = ROOT / "docs" / "analyse" / "COMMIT_INDEX.md"

REPO = "T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK"

# ---------------------------------------------------------------------------
# Functional levels (Kategorien) — consistent with docs/analyse/kategorisierung.md
# ---------------------------------------------------------------------------
LEVELS: "OrderedDict[str, str]" = OrderedDict(
    [
        ("L0", "Governance & Identität"),
        ("L1", "CI/CD & Qualität"),
        ("L2", "Kernlogik (src/)"),
        ("L3", "Infrastruktur"),
        ("L4", "Dokumentation & Konzepte"),
        ("L5", "Website & Edge"),
        ("L6", "Archive & Konsolidierung"),
    ]
)

# ---------------------------------------------------------------------------
# Thematic groups (Gruppen) with their level and aspects (Aspekte)
# ---------------------------------------------------------------------------
GROUPS: "OrderedDict[str, dict]" = OrderedDict(
    [
        (
            "IP-Schutz & Provenance",
            {
                "level": "L0",
                "aspects": [
                    "IP-Header & Urheberschaft",
                    "Hash-Manifeste & Merkle",
                    "eIDAS & Attestation",
                    "Patent (USPTO / EX-Ref)",
                    "EUPL-1.2 & Lizenzdateien",
                    "CODEOWNERS & Governance-Dateien",
                    "Provenance-Snapshots",
                    "Index-Regeneration",
                    "Anchor (L0-Kernschutz)",
                    "IP-Clearing",
                ],
            },
        ),
        (
            "Lizenz & Compliance",
            {
                "level": "L0",
                "aspects": [
                    "EU AI Act & Souveränität",
                    "GDPR / DSGVO",
                    "DORA / MiCA / PSD2 / AMLD",
                    "Legal-as-Code & Law-Registry",
                    "Compliance-Engine",
                ],
            },
        ),
        (
            "CI/CD & Quality Gates",
            {
                "level": "L1",
                "aspects": [
                    "Quality Gate (ruff/mypy/pytest)",
                    "Zero-Fails-Remediation",
                    "CI-Workflows & Matrix",
                    "ESLint & Frontend-Lint",
                    "Security-Scans & SAST",
                    "Release & Semantic Versioning",
                    "Thunder & Lightning Engine",
                    "Cross-Pipeline (3-Lane)",
                    "3-Branch-Pipeline",
                ],
            },
        ),
        (
            "Code-Kern (src/ Python)",
            {
                "level": "L2",
                "aspects": [
                    "Finance Datapipe",
                    "Compliance-Orchestrator",
                    "Audit-System (code & docs)",
                    "SyncFlow",
                    "AI Skill Fabric",
                    "Agentic Grid",
                    "Tinkerbell (proof & reference)",
                    "X-Graph Video Engine",
                    "Open Banking Platform",
                    "FreeZy Cloud / Registry",
                    "Mesh & Control Plane",
                    "Deploy Agent",
                    "HTKTC / Wonnet / Konzept-Module",
                ],
            },
        ),
        (
            "Infrastruktur & Tooling",
            {
                "level": "L3",
                "aspects": [
                    "Terraform & Deploy",
                    "Husky / pre-commit",
                    "install.sh & Installer",
                    "MCP-Server & USPTO-Bridge",
                    "Tooling (tools/, bin/)",
                    "Blueprints (GitHub Settings)",
                ],
            },
        ),
        (
            "Konzepte & Design",
            {
                "level": "L4",
                "aspects": [
                    "Veredelungsarchitektur",
                    "Masterplan & HCR-Regeln",
                    "HeavenLove-Sync",
                    "Papers & Research",
                    "NEIMO (k-ID) Knowledge Binding",
                ],
            },
        ),
        (
            "Dokumentation (interaktiv)",
            {
                "level": "L4",
                "aspects": [
                    "README & Doku-Suiten",
                    "Interaktive Dashboards",
                    "Reports & Audit-Dokumente",
                    "Analyse & Kategorisierung",
                ],
            },
        ),
        (
            "Website & Edge",
            {
                "level": "L5",
                "aspects": [
                    "Website (HNOSS/MOSTVALUE)",
                    "Analytics & Debug",
                    "Edge-Packages",
                    "Frontend & UI",
                ],
            },
        ),
        (
            "Konsolidierung (16 Repos)",
            {
                "level": "L6",
                "aspects": [
                    "Unify / Decouple",
                    "Sibling-Zips & Archives",
                    "PR-Patches & Integration",
                    "Settings-Layer-Sync",
                ],
            },
        ),
        (
            "Merges & Sync",
            {
                "level": "L1",
                "aspects": [
                    "PR-Merges",
                    "Branch-Sync (origin/main)",
                    "Rebase & Konfliktlösung",
                ],
            },
        ),
        (
            "Sonstiges",
            {
                "level": "L4",
                "aspects": ["Initial Commit", "Chore", "Unklassifiziert"],
            },
        ),
    ]
)

# ---------------------------------------------------------------------------
# Classification rules: (group, aspect, regex) — first match wins.
# Order matters: specific before generic.
# ---------------------------------------------------------------------------
RULES: "list[tuple[str, str, re.Pattern]]" = [
    # --- Merges & Sync (merge commits are classified by their subject) ---
    ("Merges & Sync", "PR-Merges", re.compile(r"^Merge pull request #\d+", re.I)),
    ("Merges & Sync", "Rebase & Konfliktlösung", re.compile(r"rebase|konflikt|conflict", re.I)),
    (
        "Merges & Sync",
        "Branch-Sync (origin/main)",
        re.compile(
            r"^Merge (remote-tracking )?branch|Merge origin/main|into (HEAD|pr\d+|eu-union)", re.I
        ),
    ),
    # --- Specific review-fix commits (before generic rules) ---
    (
        "Code-Kern (src/ Python)",
        "Audit-System (code & docs)",
        re.compile(r"devin[- ]review|risk[- ]tier|status[- ]guard", re.I),
    ),
    (
        "Code-Kern (src/ Python)",
        "FreeZy Cloud / Registry",
        re.compile(r"\bzot\b|artifact[- ]keeper", re.I),
    ),
    ("CI/CD & Quality Gates", "Zero-Fails-Remediation", re.compile(r"fix[- ]review", re.I)),
    # --- IP-Schutz & Provenance ---
    ("IP-Schutz & Provenance", "Provenance-Snapshots", re.compile(r"provenance", re.I)),
    (
        "IP-Schutz & Provenance",
        "Index-Regeneration",
        re.compile(r"\bindex\b|index_builder|convergence_index", re.I),
    ),
    (
        "IP-Schutz & Provenance",
        "Hash-Manifeste & Merkle",
        re.compile(r"hash|merkle|manifest", re.I),
    ),
    ("IP-Schutz & Provenance", "Anchor (L0-Kernschutz)", re.compile(r"anchor", re.I)),
    ("IP-Schutz & Provenance", "IP-Clearing", re.compile(r"ip[- ]clearing|clearing", re.I)),
    ("IP-Schutz & Provenance", "Patent (USPTO / EX-Ref)", re.compile(r"patent|uspto|eidas", re.I)),
    (
        "IP-Schutz & Provenance",
        "EUPL-1.2 & Lizenzdateien",
        re.compile(r"eupl|license|licence|notices?\b|notice\b", re.I),
    ),
    ("IP-Schutz & Provenance", "CODEOWNERS & Governance-Dateien", re.compile(r"codeowners", re.I)),
    (
        "IP-Schutz & Provenance",
        "IP-Header & Urheberschaft",
        re.compile(r"ip[- ]header|header|urheber|sole[- ]committer|author", re.I),
    ),
    # --- Lizenz & Compliance ---
    (
        "Lizenz & Compliance",
        "EU AI Act & Souveränität",
        re.compile(r"eu[- ]?ai[- ]?act|ai act|souverän|sovereign", re.I),
    ),
    (
        "Lizenz & Compliance",
        "Legal-as-Code & Law-Registry",
        re.compile(r"legal[- ]as[- ]code|law[- ]tracer|law[- ]registry|@law", re.I),
    ),
    ("Lizenz & Compliance", "GDPR / DSGVO", re.compile(r"gdpr|dsgvo|datenschutz", re.I)),
    (
        "Lizenz & Compliance",
        "DORA / MiCA / PSD2 / AMLD",
        re.compile(r"dora|mica|psd2|amld|psd\b", re.I),
    ),
    (
        "Lizenz & Compliance",
        "Compliance-Engine",
        re.compile(r"compliance[- ](engine|check|alert)", re.I),
    ),
    # --- CI/CD & Quality Gates ---
    (
        "CI/CD & Quality Gates",
        "Thunder & Lightning Engine",
        re.compile(r"thunder|lightning|verblitzt|verthundert", re.I),
    ),
    ("CI/CD & Quality Gates", "Cross-Pipeline (3-Lane)", re.compile(r"cross[- ]pipeline", re.I)),
    ("CI/CD & Quality Gates", "3-Branch-Pipeline", re.compile(r"3[- ]branch|ableger", re.I)),
    ("CI/CD & Quality Gates", "ESLint & Frontend-Lint", re.compile(r"eslint|no[- ]var", re.I)),
    (
        "CI/CD & Quality Gates",
        "Release & Semantic Versioning",
        re.compile(r"release|semantic|versioning|releaserc|changeset", re.I),
    ),
    (
        "CI/CD & Quality Gates",
        "Security-Scans & SAST",
        re.compile(r"security|sast|scan|xray|x[- ]ray", re.I),
    ),
    ("CI/CD & Quality Gates", "Zero-Fails-Remediation", re.compile(r"zero[- ]fail", re.I)),
    (
        "CI/CD & Quality Gates",
        "Quality Gate (ruff/mypy/pytest)",
        re.compile(r"quality[- ]gate|ruff|mypy|pytest|lint|format", re.I),
    ),
    (
        "CI/CD & Quality Gates",
        "CI-Workflows & Matrix",
        re.compile(r"\bci\b|workflow|matrix|actions|sigstore|attest", re.I),
    ),
    # --- Website & Edge (before code-core: website commits mention eslint/analytics) ---
    ("Website & Edge", "Analytics & Debug", re.compile(r"analytics|debug", re.I)),
    ("Website & Edge", "Website (HNOSS/MOSTVALUE)", re.compile(r"website|hnoss|mostvalue", re.I)),
    ("Website & Edge", "Edge-Packages", re.compile(r"\bedge\b", re.I)),
    (
        "Website & Edge",
        "Frontend & UI",
        re.compile(r"frontend|ui\b|dashboard\.html|plasma|gradient", re.I),
    ),
    # --- Konsolidierung ---
    (
        "Konsolidierung (16 Repos)",
        "Settings-Layer-Sync",
        re.compile(r"settings[- ]layer|github[- ]settings|blueprint", re.I),
    ),
    (
        "Konsolidierung (16 Repos)",
        "Unify / Decouple",
        re.compile(r"unify|decouple|decoupling|rebuild|unified", re.I),
    ),
    (
        "Konsolidierung (16 Repos)",
        "Sibling-Zips & Archives",
        re.compile(r"sibling|archive|16 repos|consolidat", re.I),
    ),
    (
        "Konsolidierung (16 Repos)",
        "PR-Patches & Integration",
        re.compile(r"integrate|integration|patch", re.I),
    ),
    # --- Konzepte & Design ---
    ("Konzepte & Design", "NEIMO (k-ID) Knowledge Binding", re.compile(r"neimo|k[- ]id", re.I)),
    ("Konzepte & Design", "HeavenLove-Sync", re.compile(r"heavenlove", re.I)),
    ("Konzepte & Design", "Veredelungsarchitektur", re.compile(r"veredelung", re.I)),
    (
        "Konzepte & Design",
        "Masterplan & HCR-Regeln",
        re.compile(r"masterplan|hcr|bestandsbericht", re.I),
    ),
    ("Konzepte & Design", "Papers & Research", re.compile(r"paper|research|konzept", re.I)),
    # --- Code-Kern (src/ Python) — module-specific ---
    ("Code-Kern (src/ Python)", "Open Compliance Stack", re.compile(r"open[- ]compliance", re.I)),
    (
        "Code-Kern (src/ Python)",
        "DataCenter / Exascale / Spatial / Custody",
        re.compile(
            r"datascale|exascale|spatial|intent[- ]to[- ]production|chain of custody|\bibx", re.I
        ),
    ),
    ("Code-Kern (src/ Python)", "No-Knows Protocol", re.compile(r"noknows", re.I)),
    (
        "Code-Kern (src/ Python)",
        "Finance Datapipe",
        re.compile(r"datapipe|finance[- ]datapipe", re.I),
    ),
    ("Code-Kern (src/ Python)", "Compliance-Orchestrator", re.compile(r"orchestrator", re.I)),
    ("Code-Kern (src/ Python)", "Audit-System (code & docs)", re.compile(r"audit", re.I)),
    ("Code-Kern (src/ Python)", "SyncFlow", re.compile(r"syncflow", re.I)),
    ("Code-Kern (src/ Python)", "AI Skill Fabric", re.compile(r"skill[- ]fabric", re.I)),
    ("Code-Kern (src/ Python)", "Agentic Grid", re.compile(r"agentic", re.I)),
    ("Code-Kern (src/ Python)", "Tinkerbell (proof & reference)", re.compile(r"tinkerbell", re.I)),
    (
        "Code-Kern (src/ Python)",
        "X-Graph Video Engine",
        re.compile(r"x[- ]?graph|video[- ]engine", re.I),
    ),
    ("Code-Kern (src/ Python)", "Open Banking Platform", re.compile(r"open[- ]banking", re.I)),
    ("Code-Kern (src/ Python)", "FreeZy Cloud / Registry", re.compile(r"freezy|registry", re.I)),
    (
        "Code-Kern (src/ Python)",
        "Mesh & Control Plane",
        re.compile(r"\bmesh\b|control[- ]plane", re.I),
    ),
    ("Code-Kern (src/ Python)", "Deploy Agent", re.compile(r"deploy[- ]agent", re.I)),
    (
        "Code-Kern (src/ Python)",
        "HTKTC / Wonnet / Konzept-Module",
        re.compile(r"htktc|wonnet|credit[- ]rotation", re.I),
    ),
    (
        "Code-Kern (src/ Python)",
        "Proof Tool",
        re.compile(r"proof[- ]tool|proof[- ]of[- ]function", re.I),
    ),
    # --- Infrastruktur & Tooling ---
    (
        "Infrastruktur & Tooling",
        "BIOS & Boot-Layer (Redfish)",
        re.compile(r"bootctl|redfish|\bbios\b", re.I),
    ),
    ("Infrastruktur & Tooling", "Skills & Testing-Konventionen", re.compile(r"\bskill", re.I)),
    ("Infrastruktur & Tooling", "MCP-Server & USPTO-Bridge", re.compile(r"\bmcp\b|uspto", re.I)),
    ("Infrastruktur & Tooling", "Terraform & Deploy", re.compile(r"terraform|deploy", re.I)),
    ("Infrastruktur & Tooling", "Husky / pre-commit", re.compile(r"husky|pre[- ]commit", re.I)),
    ("Infrastruktur & Tooling", "install.sh & Installer", re.compile(r"install", re.I)),
    (
        "Infrastruktur & Tooling",
        "Blueprints (GitHub Settings)",
        re.compile(r"blueprint|github[- ]settings", re.I),
    ),
    ("Infrastruktur & Tooling", "Tooling (tools/, bin/)", re.compile(r"tooling|tools/|bin/", re.I)),
    # --- Dokumentation ---
    (
        "Dokumentation (interaktiv)",
        "Analyse & Kategorisierung",
        re.compile(r"analyse|kategorisier", re.I),
    ),
    (
        "Dokumentation (interaktiv)",
        "Interaktive Dashboards",
        re.compile(r"dashboard|interaktiv", re.I),
    ),
    (
        "Dokumentation (interaktiv)",
        "Reports & Audit-Dokumente",
        re.compile(r"report|build[- ]complete", re.I),
    ),
    (
        "Dokumentation (interaktiv)",
        "README & Doku-Suiten",
        re.compile(r"docs?|readme|documentation", re.I),
    ),
    # --- Fallbacks ---
    ("Sonstiges", "Chore", re.compile(r"^chore", re.I)),
    ("Sonstiges", "Initial Commit", re.compile(r"initial", re.I)),
]


def run(cmd: "list[str]") -> str:
    return subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, check=True).stdout


def fetch_commits() -> "list[dict]":
    out = run(
        [
            "git",
            "log",
            "main",
            "--format=%H%x1f%ad%x1f%an%x1f%P%x1f%s",
            "--date=short",
        ]
    )
    commits = []
    for line in out.strip().splitlines():
        h, date, author, parents, subject = line.split("\x1f")
        commits.append(
            {
                "hash": h,
                "short": h[:9],
                "date": date,
                "author": author,
                "parents": parents.split() if parents else [],
                "subject": subject,
                "is_merge": len(parents.split()) >= 2 if parents else False,
            }
        )
    return commits


def fetch_prs() -> "list[dict]":
    out = run(
        [
            "gh",
            "pr",
            "list",
            "--repo",
            REPO,
            "--state",
            "all",
            "--limit",
            "200",
            "--json",
            "number,title,state,mergedAt,mergeCommit,author,headRefName,baseRefName,createdAt",
        ]
    )
    prs = json.loads(out)
    for p in prs:
        p["merge_sha"] = (p.get("mergeCommit") or {}).get("oid", "")
        p["author"] = (p.get("author") or {}).get("login", "")
    return prs


def classify(subject: str, is_merge: bool) -> "tuple[str, str]":
    for group, aspect, pattern in RULES:
        if pattern.search(subject):
            return group, aspect
    return "Sonstiges", "Unklassifiziert"


def main() -> int:
    commits = fetch_commits()
    prs = fetch_prs()

    # Map PRs to merge commits
    pr_by_merge = {p["merge_sha"]: p for p in prs if p["merge_sha"]}

    # Direct pushes to main: first-parent, non-merge commits
    first_parent = run(["git", "log", "main", "--first-parent", "--format=%H"])
    first_parent_set = set(first_parent.strip().splitlines())

    for c in commits:
        group, aspect = classify(c["subject"], c["is_merge"])
        c["group"] = group
        c["aspect"] = aspect
        c["direct_push"] = c["hash"] in first_parent_set and not c["is_merge"]
        # Link PR if this is the merge commit of a PR
        pr = pr_by_merge.get(c["hash"])
        c["pr"] = pr["number"] if pr else None
        if c["is_merge"] and not pr:
            m = re.match(r"^Merge pull request #(\d+)", c["subject"])
            if m:
                c["pr"] = int(m.group(1))

    # --- Completeness validation ---
    total = len(commits)
    group_counts = Counter(c["group"] for c in commits)
    aspect_counts: "Counter[str]" = Counter(f"{c['group']} / {c['aspect']}" for c in commits)
    level_counts = Counter(GROUPS[c["group"]]["level"] for c in commits)
    merge_count = sum(1 for c in commits if c["is_merge"])
    direct_push_count = sum(1 for c in commits if c["direct_push"])
    pr_linked = sum(1 for c in commits if c["pr"])
    unclassified = [c for c in commits if c["aspect"] == "Unklassifiziert"]

    validation = {
        "total_commits": total,
        "sum_of_group_counts": sum(group_counts.values()),
        "groups_cover_all_commits": sum(group_counts.values()) == total,
        "merge_commits": merge_count,
        "direct_pushes_to_main": direct_push_count,
        "non_merge_commits": total - merge_count,
        "pr_total": len(prs),
        "pr_merged": sum(1 for p in prs if p["state"] == "MERGED"),
        "pr_closed": sum(1 for p in prs if p["state"] == "CLOSED"),
        "pr_merge_commits_found_in_history": pr_linked,
        "unclassified_commits": len(unclassified),
        "unclassified_list": [f"{c['short']} {c['subject']}" for c in unclassified],
        "date_range": [commits[-1]["date"], commits[0]["date"]],
        "authors": dict(Counter(c["author"] for c in commits).most_common()),
    }
    ok = (
        validation["groups_cover_all_commits"]
        and validation["unclassified_commits"] == 0
        and validation["merge_commits"] + validation["non_merge_commits"] == total
    )

    # --- JSON output ---
    now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    head_sha = run(["git", "rev-parse", "main"]).strip()
    data = {
        "generated_at": now,
        "repo": REPO,
        "head_sha": head_sha,
        "levels": LEVELS,
        "groups": dict(GROUPS),
        "validation": validation,
        "commits": [
            {
                "hash": c["hash"],
                "short": c["short"],
                "date": c["date"],
                "author": c["author"],
                "subject": c["subject"],
                "group": c["group"],
                "aspect": c["aspect"],
                "level": GROUPS[c["group"]]["level"],
                "is_merge": c["is_merge"],
                "direct_push": c["direct_push"],
                "pr": c["pr"],
            }
            for c in commits
        ],
        "pull_requests": [
            {
                "number": p["number"],
                "title": p["title"],
                "state": p["state"],
                "author": p["author"],
                "head": p["headRefName"],
                "base": p["baseRefName"],
                "created": p["createdAt"][:10],
                "merged_at": (p["mergedAt"] or "")[:10] or None,
                "merge_sha": p["merge_sha"][:9] or None,
            }
            for p in sorted(prs, key=lambda x: x["number"])
        ],
        "merges": [
            {
                "hash": c["short"],
                "date": c["date"],
                "author": c["author"],
                "subject": c["subject"],
                "pr": c["pr"],
            }
            for c in commits
            if c["is_merge"]
        ],
        "direct_pushes": [
            {
                "hash": c["short"],
                "date": c["date"],
                "author": c["author"],
                "subject": c["subject"],
                "group": c["group"],
            }
            for c in commits
            if c["direct_push"]
        ],
    }
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    # --- Markdown output ---
    md = build_markdown(data, commits, prs, group_counts, aspect_counts, level_counts, validation)
    OUT_MD.write_text(md, encoding="utf-8")

    print(f"commits: {total} | merges: {merge_count} | direct pushes: {direct_push_count}")
    print(f"PRs: {len(prs)} (merged {validation['pr_merged']}, closed {validation['pr_closed']})")
    print(f"unclassified: {len(unclassified)}")
    for c in unclassified:
        print(f"  ? {c['short']} {c['subject']}")
    print(f"validation: {'PASS' if ok else 'FAIL'}")
    print(f"wrote {OUT_JSON.relative_to(ROOT)}")
    print(f"wrote {OUT_MD.relative_to(ROOT)}")
    return 0 if ok else 1


def build_markdown(
    data: dict,
    commits: "list[dict]",
    prs: "list[dict]",
    group_counts: "Counter[str]",
    aspect_counts: "Counter[str]",
    level_counts: "Counter[str]",
    validation: dict,
) -> str:
    total = validation["total_commits"]
    lines: "list[str]" = []
    a = lines.append

    a("# 📇 COMMIT INDEX — Vollständiger, themenbasierter Index")
    a("")
    a("> **Creation by Daniel Pohl.** All rights reserved.")
    a("> Licensed under the European Union Public Licence (EUPL-1.2).")
    a("> PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.")
    a("")
    a(
        f"> Vollständiger Index aller **{total} Commits**, **{len(prs)} Pull Requests**, "
        f"**{validation['merge_commits']} Merges** und **{validation['direct_pushes_to_main']} direkten Pushes** nach main."
    )
    a("")
    a(
        f"> Repository: `{REPO}` · HEAD: `{data['head_sha'][:9]}` · "
        f"Zeitraum: {validation['date_range'][0]} → {validation['date_range'][1]} · "
        f"Generiert: {data['generated_at']} via `tools/build_commit_index.py`"
    )
    a("")
    a(
        "> **Maschinenlesbare Fassung:** [commit_index.json](commit_index.json) · Teil der Repository-Dokumentation · EU-UNION-AI-PACT"
    )
    a("")
    a("---")
    a("")

    # --- 1. Overview ---
    a("## 1. Übersicht")
    a("")
    a("| Kennzahl | Wert |")
    a("| :--- | :---: |")
    a(f"| Commits (gesamt, main) | **{total}** |")
    a(f"| Merge-Commits | {validation['merge_commits']} |")
    a(f"| Nicht-Merge-Commits | {validation['non_merge_commits']} |")
    a(
        f"| Direkte Pushes nach main (first-parent, non-merge) | {validation['direct_pushes_to_main']} |"
    )
    a(f"| Pull Requests (gesamt) | {validation['pr_total']} |")
    a(f"| PRs merged | {validation['pr_merged']} |")
    a(f"| PRs closed (unmerged) | {validation['pr_closed']} |")
    a(
        f"| PR-Merge-Commits in Historie gefunden | {validation['pr_merge_commits_found_in_history']} |"
    )
    a(f"| Autoren | {len(validation['authors'])} |")
    a(f"| Zeitraum | {validation['date_range'][0]} → {validation['date_range'][1]} |")
    a("")
    a("**Autoren:**")
    a("")
    a("| Autor | Commits |")
    a("| :--- | :---: |")
    for author, n in validation["authors"].items():
        a(f"| {author} | {n} |")
    a("")

    # --- 2. Categories (levels) ---
    a("## 2. Kategorien (Funktionsebenen L0–L6)")
    a("")
    a("| Kategorie | Bedeutung | Commits | Anteil |")
    a("| :---: | :--- | :---: | :---: |")
    for lvl, meaning in LEVELS.items():
        n = level_counts.get(lvl, 0)
        a(f"| **{lvl}** | {meaning} | {n} | {n / total * 100:.1f}% |")
    a(f"| **Gesamt** | — | **{total}** | 100% |")
    a("")

    # --- 3. Groups ---
    a("## 3. Thematische Gruppen (Gruppen)")
    a("")
    a("| # | Gruppe | Kategorie | Commits | Anteil |")
    a("| :---: | :--- | :---: | :---: | :---: |")
    for i, (g, meta) in enumerate(GROUPS.items(), 1):
        n = group_counts.get(g, 0)
        a(f"| {i:02d} | {g} | {meta['level']} | {n} | {n / total * 100:.1f}% |")
    a(f"| — | **Gesamt** | — | **{total}** | 100% |")
    a("")

    # --- 4. Aspects ---
    a("## 4. Aspekte (pro Gruppe)")
    a("")
    for g, meta in GROUPS.items():
        n = group_counts.get(g, 0)
        if n == 0:
            continue
        a(f"### {g} ({meta['level']}) — {n} Commits")
        a("")
        a("| Aspekt | Commits |")
        a("| :--- | :---: |")
        for aspect in meta["aspects"]:
            key = f"{g} / {aspect}"
            an = aspect_counts.get(key, 0)
            if an:
                a(f"| {aspect} | {an} |")
        a("")

    # --- 5. Complete commit list per group ---
    a("## 5. Vollständige Commit-Liste (pro Gruppe)")
    a("")
    a(
        f"Alle {total} Commits, gruppiert nach thematischer Gruppe. "
        "Legende: 🔀 = Merge-Commit · ⬆️ = direkter Push nach main · #NN = zugehöriger PR."
    )
    a("")
    for g, meta in GROUPS.items():
        gcommits = [c for c in commits if c["group"] == g]
        if not gcommits:
            continue
        a("<details>")
        a(f"<summary><b>{g}</b> ({meta['level']}) — {len(gcommits)} Commits</summary>")
        a("")
        a("| Hash | Datum | Autor | Aspekt | Commit |")
        a("| :--- | :---: | :--- | :--- | :--- |")
        for c in gcommits:
            marks = []
            if c["is_merge"]:
                marks.append("🔀")
            if c["direct_push"]:
                marks.append("⬆️")
            pr = f" · #{c['pr']}" if c["pr"] else ""
            mark = " ".join(marks)
            a(
                f"| `{c['short']}` | {c['date']} | {c['author']} | {c['aspect']} | {mark} {c['subject']}{pr} |"
            )
        a("")
        a("</details>")
        a("")

    # --- 6. PR index ---
    a("## 6. Pull-Request-Index (alle PRs)")
    a("")
    a("| # | Titel | Status | Autor | Head → Base | Erstellt | Gemerged | Merge-Commit |")
    a("| :---: | :--- | :---: | :--- | :--- | :---: | :---: | :--- |")
    for p in sorted(prs, key=lambda x: x["number"]):
        state = "✅ MERGED" if p["state"] == "MERGED" else "❌ CLOSED"
        merged = (p["mergedAt"] or "")[:10] or "—"
        msha = p["merge_sha"][:9] if p["merge_sha"] else "—"
        a(
            f"| #{p['number']} | {p['title'][:80]} | {state} | {p['author']} | "
            f"`{p['headRefName']}` → `{p['baseRefName']}` | {p['createdAt'][:10]} | {merged} | `{msha}` |"
        )
    a("")

    # --- 7. Merge index ---
    a("## 7. Merge-Index (alle Merge-Commits)")
    a("")
    merges = [c for c in commits if c["is_merge"]]
    a(f"Alle **{len(merges)}** Merge-Commits auf main:")
    a("")
    a("| Hash | Datum | Autor | PR | Subject |")
    a("| :--- | :---: | :--- | :---: | :--- |")
    for c in merges:
        pr = f"#{c['pr']}" if c["pr"] else "—"
        a(f"| `{c['short']}` | {c['date']} | {c['author']} | {pr} | {c['subject']} |")
    a("")

    # --- 8. Direct pushes ---
    a("## 8. Direkte Pushes nach main (first-parent, non-merge)")
    a("")
    pushes = [c for c in commits if c["direct_push"]]
    a(f"Alle **{len(pushes)}** direkten Pushes (ohne Merge) nach main:")
    a("")
    a("| Hash | Datum | Autor | Gruppe | Subject |")
    a("| :--- | :---: | :--- | :--- | :--- |")
    for c in pushes:
        a(f"| `{c['short']}` | {c['date']} | {c['author']} | {c['group']} | {c['subject']} |")
    a("")

    # --- 9. Validation ---
    a("## 9. Validierung (Complete)")
    a("")
    a("| Check | Erwartet | Ist | Status |")
    a("| :--- | :---: | :---: | :---: |")
    checks = [
        (
            "Summe der Gruppen == Gesamt-Commits",
            total,
            validation["sum_of_group_counts"],
            validation["groups_cover_all_commits"],
        ),
        (
            "Merge + Nicht-Merge == Gesamt",
            total,
            validation["merge_commits"] + validation["non_merge_commits"],
            validation["merge_commits"] + validation["non_merge_commits"] == total,
        ),
        (
            "Unklassifizierte Commits == 0",
            0,
            validation["unclassified_commits"],
            validation["unclassified_commits"] == 0,
        ),
        (
            "PR-Merge-Commits in Historie gefunden",
            "≥ 1",
            validation["pr_merge_commits_found_in_history"],
            validation["pr_merge_commits_found_in_history"] > 0,
        ),
    ]
    for name, exp, act, passed in checks:
        a(f"| {name} | {exp} | {act} | {'✅ PASS' if passed else '❌ FAIL'} |")
    a("")
    all_ok = all(c[3] for c in checks)
    a(f"**Gesamtstatus: {'✅ COMPLETE — alle Checks bestanden' if all_ok else '❌ INCOMPLETE'}**")
    a("")
    a("---")
    a("")
    a(
        "*Generiert von `tools/build_commit_index.py` — deterministisch aus `git log main` + `gh pr list`. "
        "Neu generieren: `python tools/build_commit_index.py`.*"
    )
    a("")
    return "\n".join(lines)


if __name__ == "__main__":
    sys.exit(main())
