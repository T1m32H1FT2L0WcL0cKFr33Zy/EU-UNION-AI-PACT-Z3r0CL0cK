# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Master Planning Agent (stub → build order).

Reads a module manifest (YAML-free JSON) describing desired modules and
emits a dependency-ordered build plan. Modules listed first in the
concept (registry, git forge, boot chain) take priority.

Usage: python -m freezy_cloud.planner manifest.json [--out plan.json]
"""

from __future__ import annotations

import argparse
import json

PRIORITY = {
    "bare-metal-control": -1,
    "registry": 0, "git-forge": 1, "boot-chain": 2,
    "mcp-gateway": 3, "observability": 4, "ai-router": 5,
    "data-engines": 5, "agent-layer": 6, "datasets": 6, "docs": 7,
}


def plan(manifest: dict) -> dict:
    modules = {m["name"]: m for m in manifest.get("modules", [])}
    for m in modules.values():
        unknown = set(m.get("depends_on", [])) - set(modules)
        if unknown:
            raise ValueError(f"{m['name']}: unknown dependencies {sorted(unknown)}")

    ordered: list[dict] = []
    pending = dict(modules)
    while pending:
        ready = [m for m in pending.values()
                 if all(d in {s["name"] for s in ordered} for d in m.get("depends_on", []))]
        if not ready:
            raise ValueError(f"dependency cycle among {sorted(pending)}")
        ready.sort(key=lambda m: (PRIORITY.get(m.get("type", "docs"), 99), m["name"]))
        ordered.append(ready[0])
        del pending[ready[0]["name"]]

    return {
        "stages": [
            {
                "order": i + 1,
                "module": m["name"],
                "type": m.get("type", "docs"),
                "action": m.get("action", "deploy"),
                "depends_on": m.get("depends_on", []),
            }
            for i, m in enumerate(ordered)
        ]
    }


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="freezy_cloud.planner")
    ap.add_argument("manifest")
    ap.add_argument("--out")
    args = ap.parse_args(argv)
    manifest = json.load(open(args.manifest, encoding="utf-8"))
    result = json.dumps(plan(manifest), indent=2, ensure_ascii=False)
    if args.out:
        open(args.out, "w", encoding="utf-8").write(result + "\n")
    else:
        print(result)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
