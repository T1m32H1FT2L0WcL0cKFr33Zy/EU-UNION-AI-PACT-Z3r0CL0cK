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
    "registry": 0, "git-forge": 1, "boot-chain": 2,
    "mcp-gateway": 3, "observability": 4, "ai-router": 5,
    "datasets": 6, "docs": 7,
}


def plan(manifest: dict) -> dict:
    modules = sorted(
        manifest.get("modules", []),
        key=lambda m: (PRIORITY.get(m.get("type", "docs"), 99), m["name"]),
    )
    return {
        "stages": [
            {
                "order": i + 1,
                "module": m["name"],
                "type": m.get("type", "docs"),
                "action": m.get("action", "deploy"),
                "depends_on": m.get("depends_on", []),
            }
            for i, m in enumerate(modules)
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
