# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Resonance contract module."""

from __future__ import annotations

from dataclasses import dataclass, field

from ._base import SummarisableDataclass


@dataclass
class ResonanceContract(SummarisableDataclass):
    """Self-describing resonance contract for multi-agent agreements."""

    name: str = "Resonance Contract"
    parties: list[str] = field(default_factory=list)
    terms: list[str] = field(default_factory=list)

    @classmethod
    def default(cls) -> ResonanceContract:
        """Return a populated resonance contract."""
        return cls(
            name="AI Fraternity Resonance Contract",
            parties=["AI Agent A", "AI Agent B", "Human Auditor"],
            terms=["Cooperation", "Transparency", "Human Oversight"],
        )


__all__ = ["ResonanceContract"]
