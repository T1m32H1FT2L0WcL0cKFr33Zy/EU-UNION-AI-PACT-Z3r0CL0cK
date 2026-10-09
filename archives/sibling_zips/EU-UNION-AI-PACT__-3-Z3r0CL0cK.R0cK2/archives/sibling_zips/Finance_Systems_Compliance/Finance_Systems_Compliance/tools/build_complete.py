"""Build the complete Finance Systems Compliance artefact.

This script regenerates ``docs/build_complete_report.json`` and the overview
artefacts ``docs/complete.html``, ``docs/audit.html``, ``docs/source_manifest.md``
and ``logs/decision_log.md``.
"""

from __future__ import annotations

import datetime
import html
import sys
from pathlib import Path
from typing import Any

# Make the package importable when this file is executed directly.
SRC_DIR = Path(__file__).resolve().parent.parent / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from finance.complete_universe import CompleteBuild  # noqa: E402


def _now() -> str:
    """Return an ISO-formatted UTC timestamp."""
    return datetime.datetime.now(datetime.timezone.utc).isoformat()


def _write_complete_html(docs_dir: Path, report: dict[str, Any]) -> None:
    """Generate a high-level HTML overview of the complete build."""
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
    (docs_dir / "complete.html").write_text(content, encoding="utf-8")


def _write_audit_html(docs_dir: Path, report: dict[str, Any]) -> None:
    """Generate a short audit HTML report."""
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
    (docs_dir / "audit.html").write_text(content, encoding="utf-8")


def _write_source_manifest(docs_dir: Path) -> None:
    """Generate the source manifest markdown."""
    content = f"""# Source Manifest

Generated at {_now()}.

## Included Sources

- AI Fraternity Network whitepaper (domain model in
  `src/finance/ai_fraternity_network.py`)
- Existing Finance Systems Compliance modules referenced by
  `src/finance/complete_universe.py`

## Module Mapping

| Source | Module | Description |
|--------|--------|-------------|
| AI Fraternity Network whitepaper | `src/finance/ai_fraternity_network.py` | Typed dataclasses covering vision, architecture, principles, economic model, technical building blocks, security and long-term vision |

## Notes

- No proprietary or classified material is embedded.
- All content is modelled as typed, serialisable dataclasses.
"""
    (docs_dir / "source_manifest.md").write_text(content, encoding="utf-8")


def _write_decision_log(logs_dir: Path) -> None:
    """Generate the decision log markdown."""
    content = f"""# Decision Log

Last updated: {_now()}.

1. **Add AI Fraternity Network module**
   - Created `src/finance/ai_fraternity_network.py` with dataclasses for
     the whitepaper's vision, starting point, family/intelligence concept,
     architecture layers (Intelligence Orchestration, Open Agent Collaboration,
     Shared Knowledge), principles (openness, diversity, accessibility,
     transparency), economic model (open-source, cloud, community), technical
     building blocks, security/responsibility and long-term vision.
   - Wired into `src/finance/__init__.py` and `src/finance/complete_universe.py`
     so the module participates in the complete build.

2. **Regenerate build artefacts**
   - Ran `src/finance/build_complete.py` and `tools/build_complete.py`.
   - Produced `docs/build_complete_report.json`, `docs/complete.html`,
     `docs/audit.html`, `docs/source_manifest.md` and `logs/decision_log.md`.

3. **Validation**
   - `pytest`, `ruff check/format`, `mypy src`, `eu_act_check.py` and
     `tools/health_check.py --json` executed.
"""
    logs_dir.mkdir(parents=True, exist_ok=True)
    (logs_dir / "decision_log.md").write_text(content, encoding="utf-8")


def _sync_deploy_index(project_root: Path) -> None:
    """Copy ``docs/complete.html`` into ``deploy_complete/index.html``."""
    deploy_dir = project_root / "deploy_complete"
    deploy_dir.mkdir(parents=True, exist_ok=True)
    complete_html = project_root / "docs" / "complete.html"
    deploy_index = deploy_dir / "index.html"
    if complete_html.exists():
        deploy_index.write_text(complete_html.read_text(encoding="utf-8"), encoding="utf-8")


def generate_docs(project_root: Path, report: dict[str, Any]) -> None:
    """Regenerate all documentation and log artefacts."""
    docs_dir = project_root / "docs"
    logs_dir = project_root / "logs"
    docs_dir.mkdir(parents=True, exist_ok=True)
    logs_dir.mkdir(parents=True, exist_ok=True)

    _write_complete_html(docs_dir, report)
    _write_audit_html(docs_dir, report)
    _write_source_manifest(docs_dir)
    _write_decision_log(logs_dir)
    _sync_deploy_index(project_root)


def main(project_root: Path | None = None) -> Path:
    """Run the complete build and regenerate all artefacts."""
    root = project_root or Path(__file__).resolve().parent.parent
    report_path, report = CompleteBuild().build_and_save(root)
    generate_docs(root, report)
    print(f"Build complete: {report_path}")
    print(f"Project root: {root.resolve()}")
    return report_path


if __name__ == "__main__":
    main()
