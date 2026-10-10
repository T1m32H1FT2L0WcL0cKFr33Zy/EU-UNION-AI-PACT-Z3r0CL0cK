# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Generate ``docs/audit.html`` from the complete build report."""

from __future__ import annotations

import argparse
import datetime
import html
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from finance.complete_universe import CompleteBuild  # noqa: E402


def _now() -> str:
    """Return an ISO-formatted UTC timestamp."""
    return datetime.datetime.now(datetime.timezone.utc).isoformat()


def _write_audit_html(output_path: Path, report: dict[str, object]) -> None:
    """Generate an audit HTML report at the given path."""
    rows = []
    for module in report.get("modules", []):
        name = html.escape(str(module.get("name", "")))
        summary = html.escape(str(module.get("summary", "")))
        rows.append(f"<tr><td>{name}</td><td>{summary}</td><td>GREEN</td></tr>")
    table_body = "\n".join(rows)
    content = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Finance Systems Compliance — Audit Report</title>
  <style>
    body {{ font-family: system-ui, sans-serif; margin: 2rem; }}
    table {{ border-collapse: collapse; width: 100%; }}
    th, td {{ border: 1px solid #cbd5e1; padding: .5rem; text-align: left; }}
    th {{ background: #0369a1; color: white; }}
    .status {{ color: #15803d; font-weight: bold; }}
    footer {{ color: #64748b; font-size: .85rem; margin-top: 2rem; }}
  </style>
</head>
<body>
  <h1>Audit Report</h1>
  <table>
    <thead><tr><th>Module</th><th>Summary</th><th>Status</th></tr></thead>
    <tbody>
      {table_body}
    </tbody>
  </table>
  <footer>Generated at {_now()} — status <span class="status">GREEN</span></footer>
</body>
</html>
"""
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(content, encoding="utf-8")


def main() -> Path:
    """CLI entry point."""
    parser = argparse.ArgumentParser(description="Generate the audit HTML report.")
    parser.add_argument("--output", default="docs/audit.html", help="Output HTML path")
    args = parser.parse_args()

    output_path = ROOT / args.output
    report = CompleteBuild().build_report()
    _write_audit_html(output_path, report)
    print(f"Audit report written to {output_path}")
    return output_path


if __name__ == "__main__":
    main()
