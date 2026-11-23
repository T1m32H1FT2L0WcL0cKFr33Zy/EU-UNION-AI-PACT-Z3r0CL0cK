# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""MONEYFLUSS credit-rotation simulator.

Models the "credit rotation" strategy from the Fahrrad Movements
document: multiple credit lines (cards) are drawn in sequence — line B
settles line A before its due date, line C settles B, and so on — while
operating invoices are paid from the rotating liquidity.

The simulation is deliberately honest: rotating debt between lines moves
liabilities around but cannot extinguish them.  Without external income,
every draw fee and every month of accrued interest grows total debt, and
once all limits are consumed the rotation deadlocks.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

CYCLE_DAYS = 30


@dataclass
class CreditLine:
    """A single revolving credit line / corporate card."""

    name: str
    limit_eur: float
    annual_rate: float = 0.0  # e.g. 0.06 = 6 % p.a.
    draw_fee_eur: float = 0.0  # flat fee charged per draw
    interest_free_cycles: int = 0  # promo cycles (e.g. 0% for 12 months)
    balance: float = 0.0
    cycles_elapsed: int = 0

    @property
    def available(self) -> float:
        return max(0.0, self.limit_eur - self.balance)

    def draw(self, amount: float) -> float:
        """Draw funds; returns the amount actually advanced."""
        advanced = min(amount, self.available)
        self.balance += advanced + self.draw_fee_eur
        return advanced

    def accrue(self) -> float:
        """Accrue one cycle of interest on the outstanding balance."""
        if self.cycles_elapsed >= self.interest_free_cycles:
            interest = self.balance * (self.annual_rate / 12.0)
        else:
            interest = 0.0
        self.balance += interest
        self.cycles_elapsed += 1
        return interest

    def settle(self, amount: float) -> float:
        """Pay down the balance; returns amount actually applied."""
        applied = min(amount, self.balance)
        self.balance -= applied
        return applied


@dataclass
class RotationSnapshot:
    """State of the rotation at the end of one cycle."""

    cycle: int
    total_debt_eur: float
    available_liquidity_eur: float
    interest_accrued_eur: float
    fees_accrued_eur: float
    unpaid_bills_eur: float
    deadlocked: bool


@dataclass
class RotationResult:
    """Outcome of a multi-cycle rotation simulation."""

    cycles: list[RotationSnapshot] = field(default_factory=list)

    @property
    def viable(self) -> bool:
        """True when the rotation ran all cycles without deadlocking."""
        return bool(self.cycles) and not self.cycles[-1].deadlocked

    @property
    def final_debt(self) -> float:
        return self.cycles[-1].total_debt_eur if self.cycles else 0.0

    def debt_increased(self) -> bool:
        """True when total debt grew over the simulated period."""
        if len(self.cycles) < 2:
            return False
        return self.cycles[-1].total_debt_eur > self.cycles[0].total_debt_eur

    def to_dict(self) -> dict[str, Any]:
        return {
            "viable": self.viable,
            "final_debt_eur": self.final_debt,
            "cycles": [vars(c) for c in self.cycles],
        }


@dataclass
class RotationSimulator:
    """Simulates the card-rotation cashflow strategy cycle by cycle."""

    lines: list[CreditLine]
    monthly_bills_eur: float = 0.0
    external_income_eur: float = 0.0

    @classmethod
    def moneyfluss_default(cls) -> RotationSimulator:
        """The MONEYFLUSS scenario: 10 cards of 500 000 EUR each."""
        return cls(
            lines=[
                CreditLine(
                    name=f"card-{i + 1}",
                    limit_eur=500_000.0,
                    annual_rate=0.21,
                    draw_fee_eur=250.0,
                )
                for i in range(10)
            ],
            monthly_bills_eur=1_000_000.0,
        )

    def total_debt(self) -> float:
        return sum(line.balance for line in self.lines)

    def total_available(self) -> float:
        return sum(line.available for line in self.lines)

    def run(self, cycles: int) -> RotationResult:
        """Run ``cycles`` monthly rotation steps."""
        result = RotationResult()
        bills_unpaid = 0.0
        interest_total = 0.0
        fees_total = 0.0
        for cycle in range(1, cycles + 1):
            interest_total += sum(line.accrue() for line in self.lines)
            bills_unpaid += self.monthly_bills_eur
            cash = self.external_income_eur
            if cash > 0 and bills_unpaid > 0:
                paid_from_cash = min(bills_unpaid, cash)
                bills_unpaid -= paid_from_cash
                cash -= paid_from_cash
            # Rotating liquidity: draw the next available line to cover
            # remaining bills and settle the oldest outstanding line.
            for line in self.lines:
                if bills_unpaid <= 0 and cash <= 0:
                    break
                needed = max(0.0, bills_unpaid - max(0.0, cash))
                if needed > 0:
                    advanced = line.draw(needed)
                    fees_total += line.draw_fee_eur if advanced > 0 else 0.0
                    cash += advanced
                paid = min(bills_unpaid, max(0.0, cash))
                bills_unpaid -= paid
                cash -= paid
                # Settle the oldest still-balance line with leftovers.
                if cash > 0:
                    cash -= self._settle_oldest(cash, exclude=line)
            snapshot = RotationSnapshot(
                cycle=cycle,
                total_debt_eur=self.total_debt(),
                available_liquidity_eur=self.total_available(),
                interest_accrued_eur=interest_total,
                fees_accrued_eur=fees_total,
                unpaid_bills_eur=bills_unpaid,
                deadlocked=bills_unpaid > 0 and self.total_available() <= 0,
            )
            result.cycles.append(snapshot)
            if snapshot.deadlocked:
                break
        return result

    def _settle_oldest(self, amount: float, exclude: CreditLine) -> float:
        """Pay down the highest-balance other line; returns amount applied."""
        candidates = [line for line in self.lines if line is not exclude]
        candidates.sort(key=lambda line: line.balance, reverse=True)
        for line in candidates:
            if line.balance > 0:
                return line.settle(amount)
        return 0.0

    def summary(self) -> str:
        return (
            f"RotationSimulator: {len(self.lines)} lines, "
            f"{self.total_available():,.0f} EUR available"
        )
