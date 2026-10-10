# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests for the MONEYFLUSS credit-rotation simulator and the Konzept model."""

from __future__ import annotations

from finance.credit_rotation import CreditLine, RotationSimulator
from finance.finance_system_konzept import (
    COMPLIANCE_REGIMES,
    FinanceSystemKonzept,
)


def _lines(n: int, limit: float = 500_000.0) -> list[CreditLine]:
    return [
        CreditLine(name=f"card-{i}", limit_eur=limit, annual_rate=0.21, draw_fee_eur=250.0)
        for i in range(n)
    ]


def test_credit_line_draw_and_accrue() -> None:
    line = CreditLine(name="c", limit_eur=1000.0, annual_rate=0.12, draw_fee_eur=10.0)
    assert line.draw(600.0) == 600.0
    assert line.balance == 610.0  # advance + fee
    assert line.available == 390.0
    interest = line.accrue()
    assert interest > 0
    assert line.balance > 610.0


def test_rotation_never_reduces_debt_without_income() -> None:
    sim = RotationSimulator(lines=_lines(10), monthly_bills_eur=1_000_000.0)
    result = sim.run(cycles=6)
    debts = [c.total_debt_eur for c in result.cycles]
    assert all(b >= a for a, b in zip(debts, debts[1:], strict=False))
    assert result.final_debt > 0


def test_rotation_deadlocks_when_limits_exhausted() -> None:
    # Bills far exceed total credit: rotation must deadlock quickly.
    sim = RotationSimulator(lines=_lines(3, limit=100_000.0), monthly_bills_eur=250_000.0)
    result = sim.run(cycles=12)
    assert result.cycles[-1].deadlocked
    assert not result.viable


def test_rotation_liquidity_shrinks_over_time() -> None:
    sim = RotationSimulator(lines=_lines(5, limit=200_000.0), monthly_bills_eur=150_000.0)
    result = sim.run(cycles=8)
    first = result.cycles[0].available_liquidity_eur
    last = result.cycles[-1].available_liquidity_eur
    assert last < first


def test_external_income_extends_rotation() -> None:
    lines_a = _lines(4, limit=200_000.0)
    lines_b = _lines(4, limit=200_000.0)
    no_income = RotationSimulator(lines=lines_a, monthly_bills_eur=150_000.0).run(12)
    with_income = RotationSimulator(
        lines=lines_b,
        monthly_bills_eur=150_000.0,
        external_income_eur=120_000.0,
    ).run(12)
    assert len(with_income.cycles) >= len(no_income.cycles)
    assert with_income.final_debt <= no_income.final_debt


def test_interest_free_cycles() -> None:
    line = CreditLine(name="promo", limit_eur=1000.0, annual_rate=0.24, interest_free_cycles=2)
    line.draw(500.0)
    assert line.accrue() == 0.0
    assert line.accrue() == 0.0
    assert line.accrue() > 0.0


def test_moneyfluss_default_scenario() -> None:
    sim = RotationSimulator.moneyfluss_default()
    assert len(sim.lines) == 10
    assert sim.total_available() == 10 * 500_000.0


def test_konzept_default_model() -> None:
    konzept = FinanceSystemKonzept.default()
    assert konzept.version == "1.0"
    assert konzept.author == "Daniel Pohl"
    assert len(konzept.phases) == 4
    assert set(konzept.compliance) == set(COMPLIANCE_REGIMES)
    assert "MiCA" in konzept.compliance
    assert konzept.kpis["availability"] == "99.9%"
    data = konzept.to_dict()
    assert data["phases"][1]["name"] == "MVP"


def test_konzept_phase_lookup_and_summary() -> None:
    konzept = FinanceSystemKonzept.default()
    assert konzept.phase(3).name == "Advanced & Ecosystem"
    assert konzept.phase(9) is None
    assert "FinanceSystemKonzept" in konzept.summary()
