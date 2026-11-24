# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Scan the repository for retired-partner references."""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

# Historical decoupling policy and audit trail remain intentionally visible.
ALLOWLISTED_PATHS = frozenset(
    {
        "docs/PARTNER_DECOUPLING.md",  # Authored policy record.
        "docs/SESSION_ANALYSIS.md",  # Authored session analysis.
        "docs/MASTERPLAN.md",  # Authored project plan.
        "docs/INDEX.md",  # Generated index may echo headings.
        "docs/index.json",  # Generated index may echo paths.
        "docs/provenance_manifest.json",  # Generated provenance may echo paths.
        "docs/sibling_repos.md",  # Generated index of archived sibling repos (echoes repo names).
        "docs/sibling_repos_manifest.json",  # Generated manifest of archived sibling repos.
        "deploy_complete/sibling_repos.html",  # Generated explorer of archived sibling repos.
        "logs/decision_log.md",  # Append-only audit trail.
        "tools/decouple_check.py",  # Scanner contains its own policy terms.
        "tools/redact_decoupled_partner.py",  # Redactor contains its own terms.
        "src/finance/partners.py",  # Partner registry of record.
        "src/finance/api_credentials.py",  # Decoupling filter term list.
        "README.md",  # Documentation: Institutionen-Mapping / Tech-Stack references.
        "docs/MASTERPLAN_GITHUB_SETUP.md",  # Documentation: Institutionen-Mapping (ECB T2S etc.).
        "docs/analytics.json",  # Generated analytics echoes archived org names.
        "deploy_complete/analytics.html",  # Generated analytics page (embedded data).
        "docs/analyse/dashboard.html",  # Generated analysis dashboard (embedded archive data).
        "docs/analyse/kategorisierung.md",  # Generated categorization (echoes archived repo names).
    }
)
# Historical scopes that legitimately contain retired-partner references.
# The proof tool ingests the original MONEYFLUSS / Fahrradfinanzierung source
# documents (input) and emits generated reports (output); both are historical
# records, not runtime code, so they are exempt from the decoupling scan.
ALLOWLISTED_DIRS = frozenset(
    {
        "proof_tool/input",  # Original source documents (proof tool input).
        "proof_tool/output",  # Generated proof tool reports.
        "archives",  # Archived sibling-repo snapshots (historical records).
        "website",  # Concept-portfolio website (historical record).
        "docs/konzepte",  # Per-concept documentation of the source material (historical record).
        "src/compliance/open_compliance",  # ISO 20022 / T2S bridge references.
    }
)
QUARANTINE_DIR = ".decoupled_quarantine"
EXCLUDED_DIRS = frozenset(
    {
        ".venv",
        "__pycache__",
        ".mypy_cache",
        ".pytest_cache",
        ".ruff_cache",
        "node_modules",
        "work",
        # Archived third-party sibling-repo snapshots and PR patches are
        # historical records, not active project content.
        "archives",
    }
)
BINARY_SUFFIXES = {".gif", ".jpeg", ".jpg", ".pdf", ".png", ".zip"}
PARTNER_PATTERN = re.compile(
    r"(?<![A-Za-z0-9_])(?:Deutsche[ -](?:Börse|Boerse)|Eurex|Clearstream|Xetra)"
    r"(?![A-Za-z0-9_])",
    re.IGNORECASE,
)
SHORT_CODE_PATTERN = re.compile(r"(?<![A-Za-z0-9_])(?:T2S|T7|D7)(?![A-Za-z0-9_])")


def findings(root: Path) -> list[dict[str, object]]:
    result: list[dict[str, object]] = []
    for path in sorted(root.rglob("*")):
        if not path.is_file():
            continue
        relative_path = path.relative_to(root)
        relative = relative_path.as_posix()
        rel_parts = relative_path.parts
        if relative in ALLOWLISTED_PATHS or ".git" in rel_parts:
            continue
        if any(relative.startswith(d + "/") for d in ALLOWLISTED_DIRS):
            continue
        if QUARANTINE_DIR in rel_parts:
            continue
        if set(rel_parts) & EXCLUDED_DIRS:
            continue
        if path.suffix.lower() in BINARY_SUFFIXES:
            continue
        try:
            text = path.read_text(encoding="utf-8")
        except (OSError, UnicodeDecodeError):
            continue
        for pattern in (PARTNER_PATTERN, SHORT_CODE_PATTERN):
            for match in pattern.finditer(text):
                line = text.count("\n", 0, match.start()) + 1
                result.append({"path": relative, "line": line, "term": match.group(0)})
    return result


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("root", nargs="?", default=".")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()
    result = findings(Path(args.root).resolve())
    if args.json:
        print(json.dumps({"status": "FAIL" if result else "PASS", "findings": result}))
    elif result:
        print("Decoupling check: FAIL")
        for item in result:
            print(f"{item['path']}:{item['line']}: {item['term']}")
    else:
        print("Decoupling check: PASS")
    return 1 if result else 0


if __name__ == "__main__":
    raise SystemExit(main())
