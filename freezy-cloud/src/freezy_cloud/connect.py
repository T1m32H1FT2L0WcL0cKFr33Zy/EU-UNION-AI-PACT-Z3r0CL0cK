# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Connect Core — path resolution for the Multi-Working-Bus.

Implements the concept's abstraction ladder:

    PWA (intent) -> Capability -> Connect Core (resolution)
    -> Multi-Working-Bus (transport) -> Dockstation -> Function -> Close Loop

resolve() answers "I need Capability X" without knowing how the
connection is made: it walks the meta-graph (catalog-seeded paths) and
returns ordered candidate realisation paths — validated paths first,
then enabled, then external — each keeping its connectivity resource
(Tailscale exit node, privacy VPN, local, offline) interchangeable.

Usage: PYTHONPATH=src python3 -m freezy_cloud connect "db:telemetry"
"""

from __future__ import annotations

import argparse
import json

from .registry import Registry

STATE_ORDER = {"validated": 0, "enabled": 1, "external": 2, "candidate": 3}


def resolve(reg: Registry, capability: str) -> dict:
    """Resolve a capability request to ordered realisation paths."""
    cur = reg.db.cursor()
    caps = cur.execute(
        "SELECT id, resource_id, name FROM capability "
        "WHERE name=? OR name LIKE ?",
        (capability, f"%{capability}%")).fetchall()
    resolved = []
    for cap_id, res_id, cap_name in caps:
        paths = cur.execute(
            "SELECT id, realisation, state FROM path WHERE capability_id=?",
            (cap_id,)).fetchall()
        uri = cur.execute("SELECT uri FROM resource WHERE id=?",
                          (res_id,)).fetchone()
        resolved.append({
            "capability": cap_name,
            "resource": res_id,
            "resource_uri": uri[0] if uri else None,
            "paths": sorted(
                [{"id": p[0], "route": p[1], "state": p[2]} for p in paths],
                key=lambda p: STATE_ORDER.get(p["state"], 9)),
        })
    resolved.sort(key=lambda r: (len(r["paths"]) == 0, r["capability"]))
    return {"request": capability, "resolved": resolved}


def main() -> int:
    ap = argparse.ArgumentParser(prog="freezy_cloud.connect")
    ap.add_argument("capability", help="capability or substring, e.g. 'db:telemetry'")
    ap.add_argument("--db", default="freezy.db")
    args = ap.parse_args()
    out = resolve(Registry(args.db), args.capability)
    print(json.dumps(out, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
