"""Compliance helpers for MA-TIS & Zeptar."""

from .eu_act_check import HIGH_RISK_CATEGORIES, scan_for_high_risk

__all__ = ["HIGH_RISK_CATEGORIES", "scan_for_high_risk"]
