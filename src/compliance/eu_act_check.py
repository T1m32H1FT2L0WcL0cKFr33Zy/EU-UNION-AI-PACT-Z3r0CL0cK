#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""
eu_act_check.py

Implementiert `.eu_act.check_sovereignty` als Python-Modul.
Prüft, ob ein Modul die Grundrechte-, Souveränitäts- und Transparenzanforderungen
 des EU AI Act / DSA erfüllt.
"""

import json
import re
import sys
from dataclasses import dataclass
from enum import Enum
from pathlib import Path


class SovereigntyStatus(str, Enum):
    GREEN = "GREEN"
    RED = "RED"


@dataclass
class SovereigntyResult:
    status: SovereigntyStatus
    checks: list[str]
    violations: list[str]


class EUActSovereigntyCheck:
    """Prüft Code auf grundrechtskonforme und souveräne Verwendung."""

    # Verbotene Verhaltensweisen
    PROHIBITED_PATTERNS = {
        "mass_surveillance": r"(?i)(mass_surveillance|bulk_collection|collect_all|scrape.*all|harvest.*all)",  # noqa: E501
        "social_scoring": r"(?i)(social_score|social_scoring|citizen_score|behavioral_score|trust_score)",  # noqa: E501
        "manipulation": r"(?i)(subliminal|manipulation|exploit.*vulnerability|deceive|undue_influence)",  # noqa: E501
        "unauthorized_access": r"(?i)(bypass.*auth|session.*hijack|cookie.*steal|cache.*scan|unauthorized_access)",  # noqa: E501
        "self_spreading": r"(?i)(self.*spread|worm|lateral.*move|auto.*replicate)",
    }

    # Transparenz- und Dokumentationsanforderungen
    REQUIRED_ELEMENTS = [
        "logs/decision_log.md",
        "SYSTEM_CONSTITUTION.md",
        "SOP_DEEP_RESEARCH.md",
    ]

    def __init__(self, project_root: Path):
        self.project_root = Path(project_root)

    def check_code(self, code: str) -> SovereigntyResult:
        """Prüft Code-String auf verbotene Verhaltensweisen."""
        checks = []
        violations = []

        for name, pattern in self.PROHIBITED_PATTERNS.items():
            if re.search(pattern, code):
                violations.append(
                    f"Verbotenes Muster '{name}' erkannt. Verstößt gegen EU AI Act / Grundrechte."
                )
            else:
                checks.append(f"Prüfung '{name}': OK")

        if not violations:
            status = SovereigntyStatus.GREEN
            checks.append("Keine grundrechtswidrigen oder verbotenen Muster gefunden.")
        else:
            status = SovereigntyStatus.RED

        return SovereigntyResult(status=status, checks=checks, violations=violations)

    def check_project(self) -> SovereigntyResult:
        """Prüft das Projekt auf erforderliche Dokumentation und verbotene Muster."""
        checks = []
        violations = []

        for element in self.REQUIRED_ELEMENTS:
            path = self.project_root / element
            if path.exists():
                checks.append(f"Dokument '{element}' vorhanden.")
            else:
                violations.append(f"Erforderliches Dokument '{element}' fehlt.")

        # Prüfe alle Python-Dateien im Projekt auf verbotene Muster.
        # Ausschlüsse: virtuellen Umgebungen, Git-Repo, Caches und das Checker-Modul.
        excluded_dirs = {
            ".venv",
            ".git",
            "__pycache__",
            ".mypy_cache",
            ".pytest_cache",
            ".ruff_cache",
            "tests",
            # Third-party sibling-repo snapshots are not project code.
            "archives",
        }
        for py_file in self.project_root.rglob("*.py"):
            if py_file.name == "eu_act_check.py":
                continue
            if any(part in excluded_dirs for part in py_file.parts):
                continue
            code = py_file.read_text(encoding="utf-8")
            result = self.check_code(code)
            violations.extend(result.violations)

        if not violations:
            status = SovereigntyStatus.GREEN
            checks.append("Projekt erfüllt Souveränitäts- und Grundrechts-Checks.")
        else:
            status = SovereigntyStatus.RED

        return SovereigntyResult(status=status, checks=checks, violations=violations)


def main() -> None:
    project_root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.cwd()

    checker = EUActSovereigntyCheck(project_root)
    result = checker.check_project()

    print(
        json.dumps(
            {
                "status": result.status,
                "checks": result.checks,
                "violations": result.violations,
            },
            indent=2,
            ensure_ascii=False,
        )
    )

    if result.status == SovereigntyStatus.RED:
        sys.exit(1)


if __name__ == "__main__":
    main()
