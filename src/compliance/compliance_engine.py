#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""
compliance_engine.py

Python-basierte Nachbildung der `.compliance.check`-Prüfung aus dem kdb+-Daemon.
Führt Sicherheits-, Rechts- und Transparenz-Checks auf extrahiertem Code/Logik aus.
"""

import re
from dataclasses import dataclass
from enum import Enum
from pathlib import Path


class ComplianceStatus(str, Enum):
    GREEN = "GREEN"
    AMBER = "AMBER"
    RED = "RED"


@dataclass
class ComplianceResult:
    status: ComplianceStatus
    reasons: list[str]
    hardening_actions: list[str]


class ComplianceEngine:
    """Überprüft Code/Logik auf HNOSS- und EU-AI-Act-Konformität."""

    # Kritische Muster, die in übernommenem Code nicht vorkommen dürfen
    DANGEROUS_PATTERNS = {
        "hardcoded_password": r"(?i)(password|passwd|pwd)\s*=\s*['\"][^'\"]+['\"]",
        "hardcoded_secret": r"(?i)(api_key|apikey|secret|token)\s*=\s*['\"][^'\"]{8,}['\"]",  # noqa: E501
        "private_key": r"-----BEGIN (RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----",
        "unsafe_eval": r"(?i)(\beval\s*\(|\bexec\s*\(compile\s*\()",
        "requests_without_timeout": r"requests\.(get|post|put|delete)\([^)]*\)(?!.*timeout)",  # noqa: E501
        "http_url": r"http://(?!localhost|127\.0\.0\.1)",
    }

    # Erlaubte, aber zu begründende Muster
    WARNING_PATTERNS = {
        "subprocess_shell": r"(?i)subprocess\.(call|run|popen)\s*\([^)]*shell\s*=\s*True",  # noqa: E501
        "broad_exception": r"(?i)except\s*Exception\s*as",
        "plaintext_sql": r"(?i)(SELECT|INSERT|UPDATE|DELETE)\s+.*\+.*\+",
    }

    def __init__(self, source_url: str, source_timestamp: str = "n/a"):
        self.source_url = source_url
        self.source_timestamp = source_timestamp

    def check(self, code: str, context: str | None = None) -> ComplianceResult:
        """Prüft Code und gibt ein ComplianceResult zurück."""
        reasons = []
        hardening_actions = []

        for name, pattern in self.DANGEROUS_PATTERNS.items():
            if re.search(pattern, code):
                if name == "http_url":
                    reasons.append("Unverschlüsselte HTTP-URL erkannt.")
                    hardening_actions.append("URL auf HTTPS umstellen.")
                elif name == "requests_without_timeout":
                    reasons.append("Netzwerkaufruf ohne Timeout erkannt.")
                    hardening_actions.append("Timeout-Parameter hinzufügen.")
                else:
                    reasons.append(f"Kritisches Muster '{name}' erkannt.")
                    hardening_actions.append(
                        f"Entferne oder externalisiere Muster '{name}' (z. B. Secrets in Vault)."
                    )

        for name, pattern in self.WARNING_PATTERNS.items():
            if re.search(pattern, code):
                reasons.append(f"Warnungswürdiges Muster '{name}' erkannt.")
                hardening_actions.append(f"Überprüfe und dokumentiere Muster '{name}'.")

        if not reasons:
            status = ComplianceStatus.GREEN
            reasons.append(
                f"Keine kritischen Sicherheits- oder Compliance-Probleme in Quelle "
                f"{self.source_url} (Timestamp: {self.source_timestamp}) gefunden."
            )
        else:
            status = ComplianceStatus.RED

        return ComplianceResult(status=status, reasons=reasons, hardening_actions=hardening_actions)


def main() -> None:
    import json
    import sys

    if len(sys.argv) < 3:
        print("Usage: python3 compliance_engine.py <source_url> <path_to_code_file>")
        sys.exit(1)

    source_url = sys.argv[1]
    code_path = Path(sys.argv[2])
    code = code_path.read_text(encoding="utf-8")

    engine = ComplianceEngine(source_url=source_url)
    result = engine.check(code)

    print(
        json.dumps(
            {
                "status": result.status,
                "reasons": result.reasons,
                "hardening_actions": result.hardening_actions,
            },
            indent=2,
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()
