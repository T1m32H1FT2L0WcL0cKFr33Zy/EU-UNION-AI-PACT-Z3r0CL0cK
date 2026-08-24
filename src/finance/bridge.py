"""Compliance bridge between finance modules and external frameworks."""

from __future__ import annotations

from dataclasses import dataclass, field

from ._base import SummarisableDataclass


@dataclass
class HnossComplianceBridge(SummarisableDataclass):
    """Bridge mapping finance artefacts onto Hnoss compliance requirements."""

    name: str = "Hnoss Compliance Bridge"
    status: str = "active"
    controls: list[str] = field(default_factory=list)

    @classmethod
    def default(cls) -> HnossComplianceBridge:
        """Return a populated compliance bridge."""
        return cls(
            name="Hnoss Compliance Bridge",
            status="active",
            controls=["Risk Assessment", "Audit Trail", "Data Protection"],
        )


__all__ = ["HnossComplianceBridge"]
