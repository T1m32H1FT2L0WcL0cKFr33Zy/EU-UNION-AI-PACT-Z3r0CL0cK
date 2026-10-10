# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""UI concept modules for the Finance Systems Compliance project."""

from __future__ import annotations

from dataclasses import dataclass, field

from ._base import SummarisableDataclass
from .premium_glob import EuPremiumGlob

__all__ = ["EuPremiumGlob", "EuTradingUi", "LivewireWorkbenchApp"]


@dataclass
class LivewireWorkbenchApp(SummarisableDataclass):
    """Livewire workbench application concept."""

    title: str = "Livewire Workbench"
    description: str = "Workbench UI for finance operations."
    components: list[str] = field(default_factory=list)

    @classmethod
    def default(cls) -> LivewireWorkbenchApp:
        """Return a populated workbench app."""
        return cls(
            title="Livewire Workbench App",
            description="Modular workbench for compliance and trading workflows.",
            components=["Dashboard", "Reports", "Auditor", "Module Explorer"],
        )


@dataclass
class EuTradingUi(SummarisableDataclass):
    """European trading user interface concept."""

    title: str = "EU Trading UI"
    description: str = "Trading interface focused on EU asset classes."
    asset_classes: list[str] = field(default_factory=list)

    @classmethod
    def default(cls) -> EuTradingUi:
        """Return a populated EU trading UI."""
        return cls(
            title="EU Trading UI",
            description="Interface for EU sovereign, banking and tokenised assets.",
            asset_classes=["Sovereign Bonds", "Banking Instruments", "Tokenised Assets"],
        )
