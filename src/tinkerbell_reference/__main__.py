# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Command-line interface for the proof tool."""

from __future__ import annotations

import argparse
from pathlib import Path

from .checks import run_all_checks
from .report import write_report


def main() -> int:
    parser = argparse.ArgumentParser(description="Tinkerbell Full Function Proof Tool")
    subparsers = parser.add_subparsers(dest="command", required=True)
    run_parser = subparsers.add_parser("run")
    run_parser.add_argument("--out", default="docs/tinkerbell")
    args = parser.parse_args()
    if args.command != "run":
        return 2
    repo_root = Path(__file__).resolve().parents[2]
    checks = run_all_checks(repo_root)
    write_report(checks, repo_root / args.out)
    for check in checks:
        print(f"{check.id:5} {'PASS' if check.passed else 'FAIL':4} {check.title}")
    return 0 if all(check.passed for check in checks) else 1


if __name__ == "__main__":
    raise SystemExit(main())
