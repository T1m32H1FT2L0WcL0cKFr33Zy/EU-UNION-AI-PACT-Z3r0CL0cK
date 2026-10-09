"""Health check for the Finance Systems Compliance project."""

from __future__ import annotations

import argparse
import importlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))


def _check_imports() -> dict[str, str]:
    """Verify that every public finance module can be imported."""
    modules = [
        "finance",
        "finance.ai_fraternity_network",
        "finance.api",
        "finance.api_credentials",
        "finance.api_gateway",
        "finance.archive",
        "finance.bridge",
        "finance.complete_universe",
        "finance.concept",
        "finance.connectors",
        "finance.connectors.deutsche_boerse",
        "finance.contract",
        "finance.eu_dashboard",
        "finance.mappings",
        "finance.ma_tis",
        "finance.matis",
        "finance.nextcloud_index",
        "finance.premium_glob",
        "finance.ui",
        "finance.universe",
        "finance.webhooks",
        "finance.zeptar_semantic_scanner",
    ]
    results: dict[str, str] = {}
    for mod in modules:
        try:
            importlib.import_module(mod)
            results[mod] = "ok"
        except Exception as exc:  # pragma: no cover - defensive
            results[mod] = "fail: {}".format(exc)
    return results


def _check_complete_build() -> dict[str, object]:
    """Run the complete build and report module count."""
    try:
        from finance.complete_universe import CompleteBuild

        report = CompleteBuild().build_report()
        return {
            "complete_build": "ok",
            "module_count": len(report.get("modules", [])),
            "summary": CompleteBuild().summary(),
        }
    except Exception as exc:  # pragma: no cover - defensive
        return {"complete_build": "fail: {}".format(exc)}


def _check_artefacts() -> dict[str, str]:
    """Verify that generated artefacts and directories exist."""
    paths = [
        "docs/complete.html",
        "docs/audit.html",
        "docs/build_complete_report.json",
        "docs/source_manifest.md",
        "logs/decision_log.md",
        "research/external/nextcloud",
    ]
    results: dict[str, str] = {}
    for rel in paths:
        target = ROOT / rel
        if target.exists():
            results[rel] = "exists"
        else:
            results[rel] = "missing"
            if "research/external" in rel:
                target.mkdir(parents=True, exist_ok=True)
                results[rel] = "created"
    return results


def main() -> None:
    """CLI entry point."""
    parser = argparse.ArgumentParser(description="Project health check.")
    parser.add_argument("--json", action="store_true", help="Output JSON")
    args = parser.parse_args()

    checks: dict[str, object] = {}
    checks.update(_check_imports())
    checks.update(_check_complete_build())
    checks.update(_check_artefacts())

    failures = [
        str(v)
        for v in checks.values()
        if isinstance(v, str) and any(marker in v.lower() for marker in ("fail", "missing"))
    ]
    status = "GREEN" if not failures else "RED"
    checks["status"] = status

    if args.json:
        print(json.dumps(checks, indent=2))
    else:
        for key, value in checks.items():
            print("{}: {}".format(key, value))
    sys.exit(0 if status == "GREEN" else 1)


if __name__ == "__main__":
    main()
