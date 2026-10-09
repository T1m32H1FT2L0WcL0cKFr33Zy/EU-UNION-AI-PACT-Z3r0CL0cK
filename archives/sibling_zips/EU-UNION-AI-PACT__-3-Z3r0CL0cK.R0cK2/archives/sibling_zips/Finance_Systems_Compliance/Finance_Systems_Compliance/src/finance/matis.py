"""MaTis integration module."""

from __future__ import annotations

from dataclasses import dataclass, field

from ._base import SummarisableDataclass


@dataclass
class MaTisIntegration(SummarisableDataclass):
    """Integration adapter for MaTis finance services."""

    name: str = "MaTis Integration"
    endpoints: list[str] = field(default_factory=list)
    status: str = "active"

    @classmethod
    def default(cls) -> MaTisIntegration:
        """Return a populated MaTis integration."""
        return cls(
            name="MaTis Finance Integration",
            endpoints=["api/v1/finance", "api/v1/audit", "api/v1/compliance"],
            status="active",
        )


__all__ = ["MaTisIntegration"]
