# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`finance.twin_taxi` — TWIN TAXI Asset Engine.

Implements the 5 core modules from the *TWIN TAXI ASSET KOMPLETTES KONZEPT*:
Valuation Engine, Trigger System, Freeze System, Cross-Connection (Fractal
Mosaic), and Audit System.
"""

from __future__ import annotations

from dataclasses import dataclass, replace

from finance.valuation import fractal_synergy, live_market_value, market_cap


@dataclass
class Asset:
    asset_id: str
    price: float
    shares: float
    premium: float = 0.0
    frozen: bool = False
    metadata: dict[str, object] | None = None


def evaluate_asset(asset: Asset) -> dict[str, float]:
    """Run the TWIN TAXI valuation engine for a single asset."""
    mc = market_cap(asset.price, asset.shares)
    lmv = live_market_value(asset.price, asset.shares, asset.premium)
    fs = fractal_synergy(mc, lmv)
    return {
        "market_cap": mc,
        "live_market_value": lmv,
        "fractal_synergy": fs,
    }


def check_trigger(asset: Asset, threshold: float) -> dict[str, object]:
    """Trigger system: fire when price crosses a threshold."""
    if asset.price >= threshold:
        return {"triggered": True, "action": "evaluate", "price": asset.price}
    return {"triggered": False, "action": "hold", "price": asset.price}


def freeze_asset(asset: Asset) -> Asset:
    """Freeze an asset."""
    return replace(asset, frozen=True)


def cross_connect(asset_a: Asset, asset_b: Asset) -> float:
    """Cross-connection (Fractal Mosaic) between two assets."""
    value_a = market_cap(asset_a.price, asset_a.shares)
    value_b = live_market_value(asset_b.price, asset_b.shares, asset_b.premium)
    return fractal_synergy(value_a, value_b)


def audit_asset(asset: Asset) -> dict[str, object]:
    """Audit system: snapshot of asset valuation and state."""
    metrics = evaluate_asset(asset)
    return {
        "asset_id": asset.asset_id,
        "frozen": asset.frozen,
        "metrics": metrics,
        "premium": asset.premium,
    }
