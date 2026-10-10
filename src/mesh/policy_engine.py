# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Policy engine for the Enterprise Agent Mesh Fabric."""

from collections.abc import Callable
from dataclasses import dataclass
from enum import Enum
from typing import Any

RISK_ORDER = {"low": 1, "medium": 2, "high": 3, "critical": 4}


class RiskTier(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


@dataclass
class PolicyResult:
    allowed: bool
    risk_tier: RiskTier
    requires_human_approval: bool
    reasons: list[str]


class PolicyEngine:
    """Regelbasierte Policy-Engine mit Eskalations- und Freigabe-Logik."""

    def __init__(self) -> None:
        self.rules: list[dict[str, Any]] = []

    def add_rule(
        self,
        name: str,
        condition: Callable[[dict[str, Any]], bool],
        risk_tier: RiskTier,
        requires_approval: bool,
    ) -> None:
        self.rules.append(
            {
                "name": name,
                "condition": condition,
                "risk_tier": risk_tier,
                "requires_approval": requires_approval,
            }
        )

    def evaluate(self, context: dict[str, Any]) -> PolicyResult:
        max_risk = RiskTier.LOW
        requires_approval = False
        reasons = ["Keine Policy-Regel verletzt."]

        for rule in self.rules:
            if rule["condition"](context):
                if RISK_ORDER[rule["risk_tier"].value] > RISK_ORDER[max_risk.value]:
                    max_risk = rule["risk_tier"]
                if rule["requires_approval"]:
                    requires_approval = True
                reasons.append(f"Regel '{rule['name']}' erfüllt: {rule['risk_tier'].value}")

        allowed = max_risk not in (RiskTier.CRITICAL,)

        return PolicyResult(
            allowed=allowed,
            risk_tier=max_risk,
            requires_human_approval=requires_approval
            or max_risk in (RiskTier.HIGH, RiskTier.CRITICAL),
            reasons=reasons,
        )

    def default(self) -> PolicyResult:
        return PolicyResult(
            allowed=True,
            risk_tier=RiskTier.LOW,
            requires_human_approval=False,
            reasons=["Standard-Policy: LOW, keine Freigabe erforderlich."],
        )
