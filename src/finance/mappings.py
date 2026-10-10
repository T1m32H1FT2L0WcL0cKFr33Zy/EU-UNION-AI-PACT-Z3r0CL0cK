# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Asset mapping modules for IPO and luxury stablecoin concepts."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

from ._base import SummarisableDataclass


@dataclass
class IPOAssetMapping(SummarisableDataclass):
    """Mapping between IPO instruments and their token representations."""

    name: str = "IPO Asset Mapping"
    mappings: dict[str, Any] = field(default_factory=dict)

    @classmethod
    def default(cls) -> IPOAssetMapping:
        """Return a populated IPO asset mapping."""
        return cls(
            name="IPO to Token Mapping",
            mappings={
                "EQUITY:EXAMPLE": "TOKEN:EXAMPLE",
                "SHARE_CLASS_A": "TOKEN_CLASS_A",
            },
        )


@dataclass
class LuxuryAssetStablecoinMapping(SummarisableDataclass):
    """Mapping between luxury assets and stablecoin representations."""

    name: str = "Luxury Asset Stablecoin Mapping"
    mappings: dict[str, Any] = field(default_factory=dict)

    @classmethod
    def default(cls) -> LuxuryAssetStablecoinMapping:
        """Return a populated luxury asset mapping."""
        return cls(
            name="Luxury Asset to Stablecoin Mapping",
            mappings={
                "ASSET:WATCH": "STABLECOIN:EUR_WATCH",
                "ASSET:ART": "STABLECOIN:EUR_ART",
            },
        )


__all__ = ["IPOAssetMapping", "LuxuryAssetStablecoinMapping"]
