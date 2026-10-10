# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Finance build-complete coordination module.

This module wires ``tools/build_complete.py`` into ``src/finance`` so that
``python src/finance/build_complete.py`` performs the same regeneration as
``python tools/build_complete.py``.
"""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path
from typing import Any


class BuildComplete:
    """Coordinator that delegates the complete build to ``tools/build_complete.py``."""

    def run(self, project_root: Path | None = None) -> Path:
        """Run the complete build and return the generated report path."""
        root = project_root or Path(__file__).resolve().parent.parent.parent
        result = subprocess.run(
            [sys.executable, "tools/build_complete.py"],
            cwd=str(root),
            capture_output=True,
            text=True,
        )
        if result.returncode != 0:
            raise RuntimeError(result.stderr or "Build failed")
        report_path = root / "docs" / "build_complete_report.json"
        return report_path

    def summary(self) -> str:
        """Return a short status summary."""
        return "BuildComplete coordinator: ready"

    def to_dict(self) -> dict[str, Any]:
        """Return a serialisable representation."""
        return {"name": "BuildComplete", "status": "ready"}


def main() -> Path:
    """CLI entry point for ``python src/finance/build_complete.py``."""
    return BuildComplete().run()


if __name__ == "__main__":
    main()
