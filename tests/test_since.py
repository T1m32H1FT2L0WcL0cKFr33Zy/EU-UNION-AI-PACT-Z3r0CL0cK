"""Tests for the since financial function."""

import pytest

from finance.since import since, since_inception


def test_since_basic():
    series = [
        ("2024-01-01", 100.0),
        ("2024-06-01", 110.0),
        ("2024-12-31", 120.0),
    ]
    result = since(series, "2024-01-01")
    assert result.cumulative_return == pytest.approx(0.20)
    assert result.holding_period_days == 365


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
