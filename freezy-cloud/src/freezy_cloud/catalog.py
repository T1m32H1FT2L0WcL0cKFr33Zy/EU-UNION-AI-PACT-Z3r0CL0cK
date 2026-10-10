# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Unified catalog seeder — traceable cross-enable ingestion.

Loads data/catalog.json into the meta-graph: every entry becomes an
Identity + Resource + one Capability per listed capability, and every
`cross_enable` edge becomes a Path realisation
`<source> -> <target>` on the source capability. Priority from the
catalog is preserved as provenance metadata.

Usage: python -m freezy_cloud catalog [--db freezy.db]
"""

from __future__ import annotations

import argparse
import json
from importlib import resources

from .registry import Registry


def load_catalog() -> dict:
    ref = resources.files("freezy_cloud").joinpath("data/catalog.json")
    return json.loads(ref.read_text(encoding="utf-8"))


def seed(reg: Registry, catalog: dict) -> dict:
    stats = {"identities": 0, "capabilities": 0, "cross_edges": 0}
    entries = [
        (group, e) for group, items in catalog["groups"].items() for e in items
    ]
    ids = {e["id"] for _, e in entries}
    for group, e in entries:
        reg.register_identity(
            e["id"], kind=e["kind"], name=e["name"],
            provenance=f"group={group};priority={e['priority']}")
        stats["identities"] += 1
        reg.register_resource(
            f"res-{e['id']}", e["id"], e["uri"], fmt=e["kind"])
        for cap in e.get("capabilities", []):
            cap_id = f"cap-{e['id']}-{cap}"
            reg.add_capability(cap_id, f"res-{e['id']}", cap)
            stats["capabilities"] += 1
            for target in e.get("cross_enable", []):
                edge_id = f"path-{e['id']}-{cap}-{target}"
                reg.add_path(
                    edge_id, cap_id,
                    f"{e['id']}:{cap} -> {target}",
                    state="enabled" if target in ids else "external")
                if target in ids:
                    reg.validate_path(edge_id)
                stats["cross_edges"] += 1
    return stats


def main() -> int:
    ap = argparse.ArgumentParser(prog="freezy_cloud.catalog")
    ap.add_argument("--db", default="freezy.db")
    args = ap.parse_args()
    reg = Registry(args.db)
    stats = seed(reg, load_catalog())
    graph = reg.graph()
    print(json.dumps({"seeded": stats,
                      "nodes": len(graph["nodes"])}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
