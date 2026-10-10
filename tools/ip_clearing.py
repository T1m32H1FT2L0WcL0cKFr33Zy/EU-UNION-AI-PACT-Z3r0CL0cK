#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""IP-CLEARING GATE: quarantine and resolve third-party IP findings.

Every suspected third-party intellectual-property finding (code, text, model
weights, data) is quarantined as a *case* under ``dist/clearing_cases/``.
A case is **OPEN** until it is closed with one of the resolutions
``cleared`` (no infringement / public domain / own work), ``removed``
(material deleted from the repository) or ``licensed`` (a valid licence or
clearance agreement exists).

The CI workflow ``clearing-gate.yml`` runs ``verify`` and blocks the merge
while any OPEN case exists, so no release can ship uncleared material.

Usage:
    python tools/ip_clearing.py open --title "..." [--source PATH] [--ip-type code]
    python tools/ip_clearing.py list [--json]
    python tools/ip_clearing.py close <case-id> --resolution cleared|removed|licensed
    python tools/ip_clearing.py verify
"""

from __future__ import annotations

import argparse
import json
import secrets
import sys
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from pathlib import Path

__all__ = [
    "ClearingCase",
    "RESOLUTIONS",
    "build_case",
    "load_cases",
    "main",
]

SCHEMA_VERSION = "1.0"
CASES_DIR = "dist/clearing_cases"
RESOLUTIONS = ("cleared", "removed", "licensed")
IP_TYPES = ("code", "text", "model", "data", "other")


@dataclass(frozen=True)
class ClearingCase:
    """One quarantined IP finding."""

    case_id: str
    status: str  # "OPEN" | "CLOSED"
    title: str
    source: str
    ip_type: str
    opened_at: str
    closed_at: str | None
    resolution: str | None
    resolution_note: str | None


def _now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def _case_path(root: Path, case_id: str) -> Path:
    return root / CASES_DIR / case_id / "case.json"


def build_case(
    root: Path,
    title: str,
    source: str = "",
    ip_type: str = "other",
    note: str = "",
) -> ClearingCase:
    """Create a new OPEN case and persist it under ``dist/clearing_cases/``."""
    if ip_type not in IP_TYPES:
        raise ValueError(f"ip_type must be one of {IP_TYPES}, got {ip_type!r}")
    stamp = datetime.now(timezone.utc).strftime("%Y%m%d%H%M%S")
    case_id = f"CLR-{stamp}-{secrets.token_hex(2).upper()}"
    case = ClearingCase(
        case_id=case_id,
        status="OPEN",
        title=title,
        source=source,
        ip_type=ip_type,
        opened_at=_now(),
        closed_at=None,
        resolution=None,
        resolution_note=note or None,
    )
    path = _case_path(root, case_id)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(asdict(case), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return case


def load_cases(root: Path) -> list[ClearingCase]:
    """Load all cases, sorted by case id (deterministic)."""
    base = root / CASES_DIR
    cases: list[ClearingCase] = []
    if not base.is_dir():
        return cases
    for path in sorted(base.glob("*/case.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        cases.append(
            ClearingCase(
                case_id=data["case_id"],
                status=data["status"],
                title=data["title"],
                source=data.get("source", ""),
                ip_type=data.get("ip_type", "other"),
                opened_at=data["opened_at"],
                closed_at=data.get("closed_at"),
                resolution=data.get("resolution"),
                resolution_note=data.get("resolution_note"),
            )
        )
    cases.sort(key=lambda c: c.case_id)
    return cases


def _close_case(root: Path, case_id: str, resolution: str, note: str) -> ClearingCase:
    if resolution not in RESOLUTIONS:
        raise ValueError(f"resolution must be one of {RESOLUTIONS}, got {resolution!r}")
    path = _case_path(root, case_id)
    if not path.is_file():
        raise FileNotFoundError(f"unknown case: {case_id}")
    data = json.loads(path.read_text(encoding="utf-8"))
    if data["status"] == "CLOSED":
        raise ValueError(f"case {case_id} is already closed ({data['resolution']})")
    data["status"] = "CLOSED"
    data["closed_at"] = _now()
    data["resolution"] = resolution
    if note:
        data["resolution_note"] = note
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return ClearingCase(**data)


def _print_table(cases: list[ClearingCase]) -> None:
    if not cases:
        print("No clearing cases.")
        return
    for c in cases:
        state = c.status
        if c.status == "CLOSED":
            state = f"CLOSED ({c.resolution})"
        print(f"{c.case_id}  {state:<18}  [{c.ip_type}]  {c.title}")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="IP-Clearing Gate")
    parser.add_argument("--root", default=".", help="Repository root (default: cwd).")
    sub = parser.add_subparsers(dest="command", required=True)

    p_open = sub.add_parser("open", help="Open a new clearing case.")
    p_open.add_argument("--title", required=True, help="Short description of the finding.")
    p_open.add_argument("--source", default="", help="File path or origin of the material.")
    p_open.add_argument("--ip-type", default="other", choices=IP_TYPES, help="Kind of material.")
    p_open.add_argument("--note", default="", help="Optional initial note.")

    p_list = sub.add_parser("list", help="List all clearing cases.")
    p_list.add_argument("--json", action="store_true", help="Emit JSON instead of a table.")

    p_close = sub.add_parser("close", help="Close a case with a resolution.")
    p_close.add_argument("case_id", help="Case id (e.g. CLR-20250101-AB12).")
    p_close.add_argument("--resolution", required=True, choices=RESOLUTIONS)
    p_close.add_argument("--note", default="", help="Optional resolution note.")

    sub.add_parser("verify", help="Exit non-zero if any OPEN case exists.")

    args = parser.parse_args(argv)
    root = Path(args.root).resolve()

    if args.command == "open":
        case = build_case(root, args.title, args.source, args.ip_type, args.note)
        print(f"✅ Case opened: {case.case_id}")
        print(f"   title: {case.title}")
        print(f"   type:  {case.ip_type}")
        print(f"   path:  {_case_path(root, case.case_id).relative_to(root)}")
        return 0

    if args.command == "list":
        cases = load_cases(root)
        if args.json:
            print(json.dumps([asdict(c) for c in cases], indent=2, ensure_ascii=False))
        else:
            _print_table(cases)
        return 0

    if args.command == "close":
        try:
            case = _close_case(root, args.case_id, args.resolution, args.note)
        except (FileNotFoundError, ValueError) as exc:
            print(f"❌ {exc}")
            return 1
        print(f"✅ Case closed: {case.case_id} -> {case.resolution}")
        return 0

    # verify
    cases = load_cases(root)
    open_cases = [c for c in cases if c.status == "OPEN"]
    if open_cases:
        print(f"❌ {len(open_cases)} OPEN clearing case(s) — merge blocked:")
        for c in open_cases:
            print(f"   {c.case_id}  [{c.ip_type}]  {c.title}")
        print("   Resolve with `python tools/ip_clearing.py close <case-id> --resolution ...`")
        return 1
    print(f"✅ IP clearing gate: no open cases ({len(cases)} total).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
