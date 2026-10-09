"""Lightweight EU AI Act high-risk category checker."""

from __future__ import annotations

import ast
import sys
from pathlib import Path
from typing import Any, Dict, List

HIGH_RISK_CATEGORIES = {
    "biometric_identification": ["biometric", "face", "fingerprint", "voiceprint"],
    "critical_infrastructure": ["infrastructure", "transport", "energy", "water", "gas"],
    "education_vocational": ["education", "student", "exam", "grading", "school"],
    "employment": ["employment", "recruitment", "hiring", "resume", "cv"],
    "essential_services": ["credit", "loan", "insurance", "benefit", "welfare"],
    "law_enforcement": ["police", "criminal", "investigation", "evidence"],
    "migration_asylum_border": ["migration", "asylum", "border", "visa"],
    "administration_of_justice": ["court", "judge", "trial", "legal", "evidence"],
}


def scan_for_high_risk(path: Path) -> Dict[str, Any]:
    """Scan Python files for keywords that may indicate EU AI Act high-risk use cases."""
    files = [p for p in path.rglob("*.py") if p.is_file()] if path.is_dir() else [path]
    hits: Dict[str, List[str]] = {category: [] for category in HIGH_RISK_CATEGORIES}
    total_files = 0

    for file_path in files:
        total_files += 1
        try:
            source = file_path.read_text(encoding="utf-8")
            tree = ast.parse(source)
        except (SyntaxError, OSError):
            continue

        for node in ast.walk(tree):
            if isinstance(node, ast.Name):
                token = node.id.lower()
            elif isinstance(node, ast.FunctionDef):
                token = node.name.lower()
            elif isinstance(node, ast.AsyncFunctionDef):
                token = node.name.lower()
            else:
                continue

            for category, keywords in HIGH_RISK_CATEGORIES.items():
                if any(kw in token for kw in keywords):
                    hits[category].append(str(file_path))

    # Deduplicate
    for category in hits:
        hits[category] = sorted(set(hits[category]))

    flagged = {k: v for k, v in hits.items() if v}
    return {
        "scanned_files": total_files,
        "high_risk_categories_flagged": list(flagged.keys()),
        "details": flagged,
        "compliant": len(flagged) == 0,
    }


def main(argv: List[str] = sys.argv[1:]) -> None:
    target = Path(argv[0]) if argv else Path(".")
    result = scan_for_high_risk(target)
    print("EU AI Act high-risk check:")
    for key, value in result.items():
        print(f"  {key}: {value}")
    if not result["compliant"]:
        sys.exit(1)


if __name__ == "__main__":
    main()
