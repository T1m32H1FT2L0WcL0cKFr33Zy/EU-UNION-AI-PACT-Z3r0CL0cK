# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`finance.valuation` — Asset valuation methods.

Implements the valuation methods from the *TWIN TAXI Asset* concept:
Market Cap, Live Market Value, and Fractal Synergy.
"""

from __future__ import annotations

import math


def market_cap(price: float, shares: float) -> float:
    """Market capitalization = price * shares outstanding."""
    if price < 0 or shares < 0:
        raise ValueError("price and shares must be non-negative")
    return price * shares


def live_market_value(price: float, shares: float, premium: float = 0.0) -> float:
    """Live market value with optional premium/discount applied."""
    if price < 0 or shares < 0:
        raise ValueError("price and shares must be non-negative")
    return market_cap(price, shares) * (1.0 + premium)


def fractal_synergy(market_cap_value: float, live_market_value: float) -> float:
    """Geometric synergy between market cap and live market value.

    A simple, explainable proxy for the "Fractal Synergy" valuation method.
    """
    if market_cap_value < 0 or live_market_value < 0:
        raise ValueError("valuation inputs must be non-negative")
    if market_cap_value == 0 and live_market_value == 0:
        return 0.0
    return math.sqrt(market_cap_value * live_market_value)
