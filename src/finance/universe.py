# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Universe modules for assets, banking and sovereign settlement."""

from __future__ import annotations

from dataclasses import dataclass, field

from ._base import SummarisableDataclass


@dataclass
class AssetTokenUniverse(SummarisableDataclass):
    """Universe of asset-backed and tokenised instruments."""

    name: str = "Asset Token Universe"
    tokens: list[str] = field(default_factory=list)
    jurisdictions: list[str] = field(default_factory=list)

    @classmethod
    def default(cls) -> AssetTokenUniverse:
        """Return a populated asset-token universe."""
        return cls(
            name="EU Asset Token Universe",
            tokens=["EUR-backed Stablecoin", "Sovereign Bond Token", "Real Estate Token"],
            jurisdictions=["DE", "FR", "NL", "LU"],
        )


@dataclass
class BankingUniverse(SummarisableDataclass):
    """Banking universe of institutions and instruments."""

    name: str = "Banking Universe"
    institutions: list[str] = field(default_factory=list)
    instruments: list[str] = field(default_factory=list)

    @classmethod
    def default(cls) -> BankingUniverse:
        """Return a populated banking universe."""
        return cls(
            name="EU Banking Universe",
            institutions=["ECB", "Bundesbank", "Banco de España"],
            instruments=["TARGET 2", "ECB Collateral"],
        )


@dataclass
class EuSovereignSettlement(SummarisableDataclass):
    """EU sovereign settlement network concept."""

    name: str = "EU Sovereign Settlement"
    systems: list[str] = field(default_factory=list)
    currencies: list[str] = field(default_factory=list)

    @classmethod
    def default(cls) -> EuSovereignSettlement:
        """Return a populated sovereign settlement model."""
        return cls(
            name="EU Sovereign Settlement Network",
            systems=["TARGET 2", "Eurosystem securities settlement", "ESES"],
            currencies=["EUR"],
        )


__all__ = ["AssetTokenUniverse", "BankingUniverse", "EuSovereignSettlement"]
