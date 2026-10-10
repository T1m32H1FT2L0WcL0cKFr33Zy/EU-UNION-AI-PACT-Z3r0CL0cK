# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests for the since financial function."""

import pytest

from finance.since import (
    annualized_return,
    cumulative_return_from_returns,
    since,
    since_inception,
)


def test_since_basic():
    series = [
        ("2024-01-01", 100.0),
        ("2024-06-01", 110.0),
        ("2024-12-31", 120.0),
    ]
    result = since(series, "2024-01-01")
    assert result.kind == "price"
    assert result.cumulative_return == pytest.approx(0.20)
    assert result.holding_period_days == 365


def test_since_returns():
    # Dito-Cross-return (Logistic returns): 10%, -5%, 10%
    series = [
        ("2024-01-01", 0.10),
        ("2024-01-02", -0.05),
        ("2024-01-03", 0.10),
    ]
    result = since(series, "2024-01-01", kind="returns")
    # gross = 1.1 * 0.95 * 1.1 = 1.1495 -> cumulative = 0.1495
    assert result.kind == "returns"
    assert result.cumulative_return == pytest.approx(0.1495)
    assert result.reference_value == pytest.approx(1.0)
    assert result.current_value == pytest.approx(1.1495)


def test_since_empty_series():
    with pytest.raises(ValueError):
        since([], "2024-01-01")


def test_since_reference_not_found():
    with pytest.raises(ValueError):
        since([("2024-01-01", 100.0)], "2023-01-01")


def test_since_inception():
    series = [
        ("2024-01-01", 100.0),
        ("2024-12-31", 130.0),
    ]
    result = since_inception(series)
    assert result.cumulative_return == pytest.approx(0.30)


def test_since_inception_returns():
    series = [
        ("2024-01-01", 0.05),
        ("2024-01-02", 0.05),
    ]
    result = since_inception(series, kind="returns")
    assert result.cumulative_return == pytest.approx(0.1025)


def test_cumulative_return_from_returns():
    returns = [0.1, -0.05, 0.1]
    assert cumulative_return_from_returns(returns) == pytest.approx(0.1495)


def test_annualized_return():
    assert annualized_return(0.20, 365) == pytest.approx(0.20)
    assert annualized_return(0.0, 30) == pytest.approx(0.0)
