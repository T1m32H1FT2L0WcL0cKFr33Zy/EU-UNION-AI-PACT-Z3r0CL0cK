# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Generate ``docs/complete.html`` from the complete build report."""

from __future__ import annotations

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


def _write_complete_html(output_path: Path, report: dict[str, object]) -> None:
    """Generate a high-level HTML overview at the given path."""
    sections = []
    for module in report.get("modules", []):
        name = html.escape(str(module.get("name", "")))
        summary = html.escape(str(module.get("summary", "")))
        sections.append(f"<section><h2>{name}</h2><p>{summary}</p></section>")
    body = "\n".join(sections)
    content = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Finance Systems Compliance — Complete Build</title>
  <style>
    body {{ font-family: system-ui, sans-serif; margin: 2rem; }}
    h1 {{ color: #0369a1; }}
    section {{ background: #f8fafc; border: 1px solid #e2e8f0;
                border-radius: .5rem; padding: 1rem; margin: 1rem 0; }}
    h2 {{ color: #4f46e5; margin-top: 0; }}
    footer {{ color: #64748b; font-size: .85rem; margin-top: 2rem; }}
  </style>
</head>
<body>
  <h1>Finance Systems Compliance — Complete Build</h1>
  <p>Project: {html.escape(str(report.get("project", "")))}</p>
  <p>Version: {html.escape(str(report.get("version", "")))}</p>
  {body}
  <footer>Generated at {_now()}</footer>
</body>
</html>
"""
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(content, encoding="utf-8")


def main() -> Path:
    """CLI entry point."""
    output_path = ROOT / "docs" / "complete.html"
    report = CompleteBuild().build_report()
    _write_complete_html(output_path, report)
    print(f"Complete HTML report written to {output_path}")
    return output_path


if __name__ == "__main__":
    main()
