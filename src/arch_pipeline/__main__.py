# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Kommandozeile des universellen Orchestrierers.

    python -m arch_pipeline run    [--catalog PATH] [--out DIR]
    python -m arch_pipeline verify [--dir DIR]

Standard-Katalog: ``catalog/architecture_catalog.yaml`` relativ zum
Repository-Wurzelverzeichnis.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from .archive import WriteOnceArchive
from .catalog import CatalogError, load_catalog
from .chain import verify_chain

REPO_ROOT = Path(__file__).resolve().parents[2]


def _cmd_run(args: argparse.Namespace) -> int:
    try:
        catalog = load_catalog(args.catalog)
    except CatalogError as exc:
        print(json.dumps({"status": "error", "reason": str(exc)}, ensure_ascii=False))
        return 2
    # Spaeterer Import, damit --help ohne Laufzeit-Abhaengigkeiten funktioniert.
    from .orchestrator import PipelineOrchestrator

    orchestrator = PipelineOrchestrator(catalog, args.out, args.repo_root)
    report = orchestrator.run()
    print(
        json.dumps(
            {
                "status": report.status,
                "streams": len(report.streams),
                "chain_entries": report.chain_entries,
                "chain_valid": report.chain_valid,
                "registry_entries": report.registry_entries,
                "mcp_tools": report.mcp_tools,
                "out": str(orchestrator.out_dir),
            },
            ensure_ascii=False,
            indent=2,
        )
    )
    return 0 if report.status != "RED" else 1


def _cmd_verify(args: argparse.Namespace) -> int:
    out_dir = Path(args.dir)
    chain_result = verify_chain(out_dir / "chain.jsonl")
    archive = WriteOnceArchive(out_dir / "archive")
    checked_entries = 0
    corrupted = []
    registry_path = out_dir / "registry.json"
    registry = json.loads(registry_path.read_text()) if registry_path.exists() else []
    for rec in registry:
        result = archive.verify_entry(rec["stream"], rec["pid"])
        checked_entries += 1
        if not result["valid"]:
            corrupted.append({"pid": rec["pid"], "reason": result["reason"]})
    ok = chain_result["valid"] and not corrupted
    print(
        json.dumps(
            {
                "status": "valid" if ok else "invalid",
                "chain": chain_result,
                "archive_entries_checked": checked_entries,
                "corrupted": corrupted,
            },
            ensure_ascii=False,
            indent=2,
        )
    )
    return 0 if ok else 1


def main() -> None:
    parser = argparse.ArgumentParser(
        prog="arch_pipeline",
        description="Universeller Orchestrierer fuer regulierte Datenstroeme.",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    run = sub.add_parser("run", help="Sechs-Schichten-Kette ausfuehren")
    run.add_argument(
        "--catalog",
        default=str(REPO_ROOT / "catalog" / "architecture_catalog.yaml"),
        help="Pfad zum Architektur-Katalog (Compliance-Manifest)",
    )
    run.add_argument(
        "--out",
        default=str(REPO_ROOT / "work" / "arch_pipeline"),
        help="Ausgabeverzeichnis fuer Kette, Archiv, Registry und Evidence",
    )
    run.add_argument(
        "--repo-root",
        default=str(REPO_ROOT),
        help="Wurzelverzeichnis fuer relative Quellpfade im Katalog",
    )
    run.set_defaults(func=_cmd_run)

    ver = sub.add_parser("verify", help="Kette und Write-Once-Archiv verifizieren")
    ver.add_argument(
        "--dir",
        default=str(REPO_ROOT / "work" / "arch_pipeline"),
        help="Ausgabeverzeichnis eines frueheren Laufs",
    )
    ver.set_defaults(func=_cmd_verify)

    args = parser.parse_args()
    sys.exit(args.func(args))


if __name__ == "__main__":
    main()
