# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`finance.compliance_risk` — Compliance & Risk functions.

Functions 26.5 from the *Finance System Gesamtkonzept*: screen entity, evaluate
rules, create case, review case, freeze, regulatory report.
"""

from __future__ import annotations

from dataclasses import replace
from typing import TypedDict

from finance.models import ComplianceCase, Wallet, WalletStatus


class ScreenResult(TypedDict):
    user_id: str
    payment_id: str
    risk_score: float
    flags: list[str]


def screen_entity(user_id: str, payment_id: str) -> ScreenResult:
    """Screen a payment for AML risk and return a risk score."""
    risk_score = 0.0
    flags: list[str] = []

    if "risk" in payment_id.lower():
        risk_score = 0.95
        flags.append("RISK keyword in payment_id")
    if "flag" in payment_id.lower():
        risk_score = max(risk_score, 0.85)
        flags.append("FLAG keyword in payment_id")

    return {
        "user_id": user_id,
        "payment_id": payment_id,
        "risk_score": risk_score,
        "flags": flags,
    }


def evaluate_rules(
    amount: float,
    currency: str,
    risk_class: str,
) -> dict[str, object]:
    """Evaluate a transaction against compliance rules."""
    threshold = 10000.0 if currency == "EUR" else 5000.0
    alert = amount > threshold or risk_class.upper() == "HIGH"
    return {
        "amount": amount,
        "currency": currency,
        "risk_class": risk_class,
        "threshold": threshold,
        "alert": alert,
    }


def create_case(
    case_id: str,
    case_type: str,
    payment_id: str,
    user_id: str,
    alert_reason: str,
) -> ComplianceCase:
    """Create a compliance case."""
    return ComplianceCase(
        case_id=case_id,
        type=case_type,
        payment_id=payment_id,
        user_id=user_id,
        alert_reason=alert_reason,
    )


def review_case(case: ComplianceCase, reviewer_id: str) -> ComplianceCase:
    """Assign a reviewer to a compliance case."""
    return replace(case, reviewer_id=reviewer_id, status="REVIEWED")


def freeze(case: ComplianceCase, wallet: Wallet) -> tuple[ComplianceCase, Wallet]:
    """Freeze a wallet and update the compliance case."""
    frozen_wallet = replace(wallet, status=WalletStatus.FROZEN)
    updated_case = replace(case, status="FROZEN")
    return updated_case, frozen_wallet


def regulatory_report(
    cases: list[ComplianceCase],
    start_date: str,
    end_date: str,
) -> dict[str, object]:
    """Generate a regulatory report of compliance cases."""
    return {
        "start_date": start_date,
        "end_date": end_date,
        "total_cases": len(cases),
        "open_cases": sum(1 for c in cases if c.status == "OPEN"),
        "reviewed_cases": sum(1 for c in cases if c.status == "REVIEWED"),
        "frozen_cases": sum(1 for c in cases if c.status == "FROZEN"),
    }
