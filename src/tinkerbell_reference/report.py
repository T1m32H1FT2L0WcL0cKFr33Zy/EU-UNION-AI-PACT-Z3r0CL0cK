# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Proof report writers."""

from __future__ import annotations

import json
from datetime import date
from pathlib import Path

from .checks import Check


def write_report(checks: list[Check], out_dir: Path) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    passed = sum(check.passed for check in checks)
    lines = [
        "# Tinkerbell Provisioning Proof",
        "",
        f"Datum: {date.today().isoformat()}",
        "",
        f"Ergebnis: {passed}/{len(checks)} Checks bestanden.",
        "",
        "| ID | Titel | Ergebnis |",
        "| --- | --- | --- |",
    ]
    lines.extend(
        f"| {c.id} | {c.title} | {'BESTANDEN' if c.passed else 'FEHLGESCHLAGEN'} |" for c in checks
    )
    for check in checks:
        lines.extend(
            [
                "",
                f"## {check.id}: {check.title}",
                "",
                f"Befehl: `{check.command}`",
                "",
                "```text",
                check.evidence.rstrip(),
                "```",
            ]
        )
    (out_dir / "PROOF_REPORT.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    (out_dir / "proof.json").write_text(
        json.dumps(
            {
                "date": date.today().isoformat(),
                "passed": passed,
                "total": len(checks),
                "checks": [check.__dict__ for check in checks],
            },
            ensure_ascii=False,
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )
