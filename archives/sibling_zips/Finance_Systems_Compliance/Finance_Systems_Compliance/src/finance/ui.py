"""UI concept modules for the Finance Systems Compliance project."""

from __future__ import annotations

from dataclasses import dataclass, field

from ._base import SummarisableDataclass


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


@dataclass
class EuPremiumGlob(SummarisableDataclass):
    """Premium global EU finance dashboard concept."""

    title: str = "EU Premium Glob"
    description: str = "Premium global overview dashboard."
    features: list[str] = field(default_factory=list)

    @classmethod
    def default(cls) -> EuPremiumGlob:
        """Return a populated premium global dashboard."""
        return cls(
            title="EU Premium Glob",
            description="Executive dashboard for global EU finance monitoring.",
            features=["Real-time Feeds", "Risk Heatmap", "Compliance Summary"],
        )


__all__ = ["EuPremiumGlob", "EuTradingUi", "LivewireWorkbenchApp"]
