#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""CLI for the code-based audit system.

Examples:
    python tools/audit.py                 # structural rules, markdown report
    python tools/audit.py --json          # JSON report
    python tools/audit.py --full          # include subprocess-backed rules
    python tools/audit.py --fail-on red   # exit 1 when the verdict is >= level
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from audit import Auditor  # noqa: E402
from audit.engine import Verdict  # noqa: E402


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Run the repository audit engine.")
    parser.add_argument("--root", default=None, help="Repository root (default: repo)")
    parser.add_argument("--json", action="store_true", help="Emit JSON instead of markdown")
    parser.add_argument(
        "--full",
        action="store_true",
        help="Include subprocess-backed rules (provenance verify)",
    )
    parser.add_argument("--out", default=None, help="Write the report to a file")
    parser.add_argument(
        "--fail-on",
        default="red",
        choices=["red", "yellow", "never"],
        help="Exit 1 when the verdict is at or above this level (default: red)",
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    auditor = Auditor.full(args.root) if args.full else Auditor.default(args.root)
    report = auditor.run()
    rendered = report.to_json() if args.json else report.render_markdown()
    if args.out:
        Path(args.out).write_text(rendered, encoding="utf-8")
    else:
        print(rendered)
    if args.fail_on == "never":
        return 0
    if args.fail_on == "yellow" and report.verdict is not Verdict.GREEN:
        return 1
    if args.fail_on == "red" and report.verdict is Verdict.RED:
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
