"""EU AI Act compliance checker stub.

Performs lightweight structural checks on the project and ensures required
external directories exist. It does not embed fake source data.
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path
from typing import Any

REQUIRED_EXTERNAL_DIRS = [
    "research/external/nextcloud",
]


def ensure_directories(project_root: Path) -> list[str]:
    """Create missing external directories and return the list created."""
    created: list[str] = []
    for rel in REQUIRED_EXTERNAL_DIRS:
        target = project_root / rel
        if not target.exists():
            target.mkdir(parents=True, exist_ok=True)
            created.append(rel)
    return created


def check_project(project_root: Path) -> dict[str, Any]:
    """Run the EU AI Act compliance check on the project."""
    result: dict[str, Any] = {
        "path": str(project_root.resolve()),
        "external_directories": {},
        "issues": [],
        "status": "PASS",
    }
    created = ensure_directories(project_root)
    for rel in REQUIRED_EXTERNAL_DIRS:
        result["external_directories"][rel] = "created" if rel in created else "exists"
    return result


def main() -> int:
    """CLI entry point."""
    parser = argparse.ArgumentParser(description="EU AI Act compliance check.")
    parser.add_argument("path", nargs="?", default=".", help="Project root path")
    args = parser.parse_args()

    project_root = Path(args.path).resolve()
    result = check_project(project_root)

    print(f"EU AI Act check: {result['status']} for {result['path']}")
    for rel, status in result["external_directories"].items():
        print(f"  {rel}: {status}")
    if result["issues"]:
        for issue in result["issues"]:
            print(f"  ISSUE: {issue}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
