# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""CompleteBuild — aggregates all Finance Systems Compliance modules.

The build can be materialised into ``docs/build_complete_report.json`` and is
used to regenerate overview documents under ``docs/`` and ``logs/``.
"""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any

from . import ai_fraternity_network as aifn


def _default_factories() -> list[tuple[str, Callable[[], Any], Callable[[Any], str]]]:
    """Default module factories and summarisers for the complete build."""
    return [
        (
            "ai_fraternity_network",
            aifn.AIFraternityNetworkCorpus,
            lambda corpus: corpus.summary(),
        ),
    ]


@dataclass
class CompleteBuild:
    """Aggregate of all finance modules; the new AI Fraternity Network module
    is included by default and extends the build concept."""

    module_factories: list[tuple[str, Callable[[], Any], Callable[[Any], str]]] = field(
        default_factory=_default_factories
    )

    def build_report(self) -> dict[str, Any]:
        """Return a JSON-serialisable report covering every module."""
        modules: list[dict[str, Any]] = []
        for name, factory, summarise in self.module_factories:
            instance = factory()
            modules.append(
                {
                    "name": name,
                    "summary": summarise(instance),
                    "data": asdict(instance),
                }
            )
        return {
            "project": "Finance Systems Compliance",
            "version": "0.2.0",
            "modules": modules,
        }

    def build_and_save(
        self, project_root: Path | None = None
    ) -> tuple[Path, dict[str, Any]]:
        """Build the report and persist it to ``docs/build_complete_report.json``.

        Returns the path to the generated report and the report dict.
        """
        root = project_root or Path(__file__).parent.parent.parent
        docs_dir = root / "docs"
        docs_dir.mkdir(parents=True, exist_ok=True)
        report = self.build_report()
        report_path = docs_dir / "build_complete_report.json"
        import json

        report_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
        return report_path, report

    def add_module(
        self,
        name: str,
        factory: Callable[[], Any],
        summarise: Callable[[Any], str],
    ) -> CompleteBuild:
        """Register an additional module for the complete build."""
        self.module_factories.append((name, factory, summarise))
        return self


__all__ = ["CompleteBuild"]
