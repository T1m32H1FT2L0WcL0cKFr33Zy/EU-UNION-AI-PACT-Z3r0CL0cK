#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""CLI wrapper to run the -|zEpTaR|- semantic scanner."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from finance.zeptar_semantic_scanner import ArchitecturalBinding, ZeptarSemanticScanner


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Run the -|zEpTaR|- semantic AST scanner.")
    parser.add_argument("path", nargs="?", default=".", help="Path to file or directory")
    parser.add_argument(
        "--binding",
        choices=["uno", "avalonia"],
        default="uno",
        help="Architectural binding to annotate",
    )
    parser.add_argument("--output", "-o", help="Optional JSON output file")
    args = parser.parse_args(argv)

    binding = ArchitecturalBinding(args.binding)
    scanner = ZeptarSemanticScanner(binding=binding)
    registry = scanner.scan_path(Path(args.path))
    json_output = registry.to_json()

    if args.output:
        Path(args.output).write_text(json_output, encoding="utf-8")
    else:
        print(json_output)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
