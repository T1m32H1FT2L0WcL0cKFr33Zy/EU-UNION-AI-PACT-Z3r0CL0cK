# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Finance metrics for assets and partners.

This module wraps the generic `since` function into domain-specific helpers
(`asset_return_since`, `partner_return_since`) and exposes the public-finance
formulas for cumulative and annualized returns.
"""

from __future__ import annotations

from collections.abc import Sequence

from finance.since import (
    SinceResult,
    annualized_return,
    cumulative_return_from_returns,
    since,
    since_inception,
)


def asset_return_since(
    series: Sequence[tuple[str, float]],
    reference_date: str,
    *,
    kind: str = "price",
) -> SinceResult:
    """Cumulative return of an asset since a reference date."""
    return since(series, reference_date, kind=kind)


def partner_return_since(
    series: Sequence[tuple[str, float]],
    reference_date: str,
    *,
    kind: str = "price",
) -> SinceResult:
    """Cumulative return of a partner portfolio since a reference date."""
    return since(series, reference_date, kind=kind)


def cumulative_return(returns: Sequence[float]) -> float:
    """Compounded cumulative return from a series of periodic returns."""
    return cumulative_return_from_returns(returns)


def gross_return_by_window(returns: Sequence[float]) -> float:
    """Public-finance reference name for cumulative compounded return.

    Formula from `unravel-finance/dataroom` `scripts/factsheet/metrics.py`:
    ``(1.0 + w).prod() - 1.0``.
    """
    return cumulative_return_from_returns(returns)


def net_return(gross_return: float, total_fees: float) -> float:
    """Net return after subtracting fees."""
    return gross_return - total_fees


def annualized(total_return: float, days: int, trading_days: int = 365) -> float:
    """Annualize a cumulative return over a number of days."""
    return annualized_return(total_return, days, trading_days)


def since_inception_return(
    series: Sequence[tuple[str, float]], *, kind: str = "price"
) -> SinceResult:
    """Cumulative return since the first data point in the series."""
    return since_inception(series, kind=kind)
