# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Wonnet scaling model.

Cost/value matrix from the Asset-Gose briefing: one Wonnet instance
processes ``units_per_asset * assets * crypto_pairs`` functional units
(580 * 30 000 * 300 = 5.22 billion), and the federated network scales this
across 130 identical instances (678.6 billion units).  The cost matrix
expresses per-unit micro-costs (API calls, validation, compute) against the
aggregate asset value the network secures.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

DEFAULT_UNITS_PER_ASSET = 580
DEFAULT_ASSETS = 30_000
DEFAULT_CRYPTO_PAIRS = 300
DEFAULT_INSTANCES = 130
DEFAULT_UNIT_COSTS = (0.000_01, 0.000_1, 0.001)


@dataclass
class WonnetModel:
    """Parameterised Wonnet capacity and cost model."""

    units_per_asset: int = DEFAULT_UNITS_PER_ASSET
    assets: int = DEFAULT_ASSETS
    crypto_pairs: int = DEFAULT_CRYPTO_PAIRS
    instances: int = DEFAULT_INSTANCES
    unit_costs_eur: tuple[float, ...] = DEFAULT_UNIT_COSTS

    @classmethod
    def default(cls) -> WonnetModel:
        return cls()

    def units_per_wonnet(self) -> int:
        """Functional units processed by a single Wonnet instance."""
        return self.units_per_asset * self.assets * self.crypto_pairs

    def network_units(self) -> int:
        """Functional units across the whole Wonnet federation."""
        return self.units_per_wonnet() * self.instances

    def estimate_cost(self, unit_cost_eur: float) -> dict[str, float]:
        """Cost for one Wonnet and the full network at a unit price."""
        return {
            "unit_cost_eur": unit_cost_eur,
            "cost_per_wonnet_eur": self.units_per_wonnet() * unit_cost_eur,
            "cost_network_eur": self.network_units() * unit_cost_eur,
        }

    def cost_matrix(self) -> list[dict[str, float]]:
        """Cost rows for every configured unit-cost tier."""
        return [self.estimate_cost(c) for c in self.unit_costs_eur]

    def leverage_ratio(self, unit_cost_eur: float, asset_value_eur: float) -> float:
        """Aggregate secured asset value per euro of infrastructure cost."""
        cost = self.network_units() * unit_cost_eur
        if cost <= 0:
            return 0.0
        return self.units_per_wonnet() * asset_value_eur / cost

    def to_dict(self) -> dict[str, Any]:
        return {
            "parameters": {
                "units_per_asset": self.units_per_asset,
                "assets": self.assets,
                "crypto_pairs": self.crypto_pairs,
                "instances": self.instances,
            },
            "units_per_wonnet": self.units_per_wonnet(),
            "network_units": self.network_units(),
            "cost_matrix": self.cost_matrix(),
        }

    def summary(self) -> str:
        return (
            f"WonnetModel: {self.units_per_wonnet():,} units/wonnet x "
            f"{self.instances} instances = {self.network_units():,} units"
        )
