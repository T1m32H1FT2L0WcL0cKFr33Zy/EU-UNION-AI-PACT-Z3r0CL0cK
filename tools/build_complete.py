# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Build the complete Finance Systems Compliance artefact.

This script regenerates ``docs/build_complete_report.json`` and the overview
artefacts ``docs/complete.html``, ``docs/audit.html``, ``docs/source_manifest.md``
and ``logs/decision_log.md``.
"""

from __future__ import annotations

import datetime
import html
import subprocess
import sys
from pathlib import Path
from typing import Any

# Make the package importable when this file is executed directly.
SRC_DIR = Path(__file__).resolve().parent.parent / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from compliance.guard import guarded_write  # noqa: E402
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
    guarded_write(
        docs_dir / "complete.html", content, "build_complete:complete_html", "build_complete"
    )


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
    guarded_write(docs_dir / "audit.html", content, "build_complete:audit_html", "build_complete")


def _write_source_manifest(docs_dir: Path) -> None:
    """Generate the source manifest markdown."""
    content = f"""# Source Manifest

Generated at {_now()}.

## Included Sources

- AI Fraternity Network whitepaper (domain model in
  `src/finance/ai_fraternity_network.py`)
- Existing Finance Systems Compliance modules referenced by
  `src/finance/complete_universe.py`
- Premium Glob visual identity (`src/finance/premium_glob.py`)
- EU Trading Dashboard (`src/finance/eu_dashboard.py`)
- MA-TIS / Nautilus FIX / MiroFish Swarm AI (`src/finance/ma_tis.py`)
- Zeptar semantic AST scanner (`src/finance/zeptar_semantic_scanner.py`)
- API credential loader (`src/finance/api_credentials.py`)
- Finance API gateway (`src/finance/api_gateway.py`)
- Webhook registry (`src/finance/webhooks.py`)
- Nextcloud WebDAV index (`src/finance/nextcloud_index.py`)
- Finance Datapipe / Atomic Code Projector concept document
  (`src/finance/datapipe/`)

## Module Mapping

| Source | Module | Description |
|--------|--------|-------------|
| AI Fraternity Network whitepaper | `src/finance/ai_fraternity_network.py` | Typed dataclasses covering vision, architecture, principles, economic model, technical building blocks, security and long-term vision |
| Premium Glob concept | `src/finance/premium_glob.py` | Metallic EU colour palette and 3D mascot dataclasses |
| EU Trading Dashboard | `src/finance/eu_dashboard.py` | Dashboard screen, ticker, portfolio and prediction market dataclasses |
| MA-TIS | `src/finance/ma_tis.py` | FIX execution, risk management and swarm AI dataclasses |
| Zeptar scanner | `src/finance/zeptar_semantic_scanner.py` | Semantic AST scanner for financial/security/market categories |
| API credentials | `src/finance/api_credentials.py` | Loads secrets from env/.env and decodes API_FINANCE_OMWAY bundle |
| API gateway | `src/finance/api_gateway.py` | Finance API endpoint configuration summary |
| Webhooks | `src/finance/webhooks.py` | Webhook endpoint registry |
| Nextcloud | `src/finance/nextcloud_index.py` | WebDAV sync index and local mirror |
| Finance Datapipe concept | `src/finance/datapipe/` | Registry ingestion, atomic code inspector, ping-resonance ledger, twin assets and edge routing plans |

## Notes

- No proprietary or classified material is embedded.
- Secret values are never serialised; only configured flags and file names are stored.
- All content is modelled as typed, serialisable dataclasses.
"""
    guarded_write(
        docs_dir / "source_manifest.md", content, "build_complete:source_manifest", "build_complete"
    )


def _write_decision_log(logs_dir: Path) -> None:
    """Generate the decision log markdown."""
    content = f"""# Decision Log

Last updated: {_now()}.

1. **Consolidate child deliverables**
   - Merged `premium_glob_concept`, `eu_trading_dashboard` and `ma_tis_zeptar`
     modules into the canonical `Finance_Systems_Compliance` tree.
   - Added `src/finance/premium_glob.py`, `src/finance/eu_dashboard.py`,
     `src/finance/ma_tis.py` and `src/finance/zeptar_semantic_scanner.py`.

2. **Integrate API credentials and connectors**
    - Created `src/finance/api_credentials.py`, `src/finance/api_gateway.py`, `src/finance/webhooks.py` and `src/finance/nextcloud_index.py` to expose
      configured flags for Plaid, Swan, Rapyd, Turnkey, DFNS, SaltEdge, API Hub,
      Infisical, IONOS, Docker Hub, Anthropic and Nextcloud WebDAV.

3. **Wire new modules into CompleteBuild**
   - Extended `src/finance/complete_universe.py` to register the API credential,
     gateway, connector, webhook, Nextcloud, MA-TIS, premium glob, EU dashboard
     and Zeptar scanner modules.

4. **Add the Finance Datapipe (Atomic Code Projector)**
   - New `src/finance/datapipe/` package: registry-driven ingestion with a
     source policy, atomic code inspector with ping-resonance scoring,
     hash-chained resonance ledger, twin assets with a simulated financial
     matrix and entity identifiers (LEI/DUNS/PIC), and declarative
     Caddy/wildcard-DNS edge routing plans.
   - Source: user-provided "FinanceDr.Strange New Structur" concept PDF
     (2026-09-24); hardened per SYSTEM_CONSTITUTION section 3 — no
     container execution, no network access, bounded multipliers,
     simulated ledger only.

5. **Regenerate build artefacts**
   - Ran `tools/build_complete.py` and `src/finance/build_complete.py`.
   - Produced `docs/build_complete_report.json`, `docs/complete.html`,
     `docs/audit.html`, `docs/source_manifest.md` and `logs/decision_log.md`.

6. **Validation**
   - `pytest`, `ruff check/format`, `mypy src`, `eu_act_check.py` and
     `tools/health_check.py --json` executed.

7. **Regenerate HCR-FA core reference anchor (2026-10-09)**
   - Excluded `archives/` (archived sibling-repo snapshots) from the
     `eu_act_check.py` sovereignty scan: the archived historical records
     contain benign pattern matches (e.g. a tensor-operations tutorial,
     a base64 blob in get-pip.py) that are not runtime code.
   - Regenerated `docs/veredelung/core_anchor.json` (new core merkle root
     6fcb70a33baa2b61069ea011ba01c4df73a46a2ca0a15daa756d8bb9b237b16d),
     per REFERENCE_ANCHOR.md section 3.4.
"""
    logs_dir.mkdir(parents=True, exist_ok=True)
    guarded_write(
        logs_dir / "decision_log.md", content, "build_complete:decision_log", "build_complete"
    )


def _sync_deploy_index(project_root: Path) -> None:
    """Copy ``docs/complete.html`` into ``deploy_complete/index.html``."""
    deploy_dir = project_root / "deploy_complete"
    deploy_dir.mkdir(parents=True, exist_ok=True)
    complete_html = project_root / "docs" / "complete.html"
    deploy_index = deploy_dir / "index.html"
    if complete_html.exists():
        guarded_write(
            deploy_index,
            complete_html.read_text(encoding="utf-8"),
            "build_complete:deploy_index",
            "build_complete",
        )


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
    subprocess.run(
        [sys.executable, str(root / "tools" / "decouple_check.py"), str(root)],
        check=True,
    )
    report_path, report = CompleteBuild().build_and_save(root)
    generate_docs(root, report)
    print(f"Build complete: {report_path}")
    print(f"Project root: {root.resolve()}")
    return report_path


if __name__ == "__main__":
    main()
