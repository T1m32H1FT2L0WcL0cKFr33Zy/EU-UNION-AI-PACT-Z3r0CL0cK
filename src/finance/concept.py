# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Finance concept document and build-complete metadata."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

from ._base import SummarisableDataclass


@dataclass
class FinanceConceptDocument(SummarisableDataclass):
    """High-level finance concept document."""

    title: str = "Finance Concept Document"
    sections: list[str] = field(default_factory=list)
    metadata: dict[str, Any] = field(default_factory=dict)

    @classmethod
    def default(cls) -> FinanceConceptDocument:
        """Return a populated concept document."""
        return cls(
            title="Finance Systems Compliance Concept",
            sections=["Vision", "Architecture", "Modules", "Compliance"],
            metadata={"version": "1.0.0", "audience": "EU regulators and architects"},
        )


@dataclass
class BuildComplete(SummarisableDataclass):
    """Build-complete marker used by report generators."""

    name: str = "Build Complete"
    modules: list[str] = field(default_factory=list)
    status: str = "green"

    @classmethod
    def default(cls) -> BuildComplete:
        """Return a populated build-complete marker."""
        return cls(
            name="Finance Systems Compliance Build",
            modules=["ai_fraternity_network", "archive", "concept", "ui", "universe"],
            status="green",
        )


__all__ = ["BuildComplete", "FinanceConceptDocument"]
