# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Phase 02 Security Tests: Policy Enforcement & AML Risk Blocking."""

from __future__ import annotations

from pathlib import Path

import pytest

from finance.models import PaymentType, Wallet
from finance.payment_engine import create_payment, route_payment, settle_payment
from mesh.control_plane import ControlPlane
from mesh.explainability_ledger import ExplainabilityLedger
from mesh.identity import AgentIdentity, AgentRole
from mesh.policy_engine import PolicyEngine, RiskTier
from mesh.tool_registry import Tool, ToolRegistry


def test_policy_blocks_critical_and_pauses_high_risk(tmp_path: Path) -> None:
    """CRITICAL risk must abort; HIGH risk must pause for human approval without running handler."""
    executed: list[str] = []
    identity = AgentIdentity(name="operator", role=AgentRole.OPERATOR, approved=True)
    identity.allowed_tool_patterns = ["transfer"]

    tools = ToolRegistry()
    tools.register(
        Tool(
            name="transfer",
            owner="treasury",
            business_purpose="synthetic transfer",
            allowed_roles=["operator"],
            data_classification="confidential",
            risk_tier="high",
            requires_approval=True,
            handler=lambda **kw: executed.append("executed") or "DONE",
        )
    )

    policy = PolicyEngine()
    policy.add_rule(
        "blocked_country", lambda ctx: bool(ctx.get("blocked")), RiskTier.CRITICAL, True
    )
    policy.add_rule(
        "large_amount", lambda ctx: float(ctx.get("amount", 0)) > 5000, RiskTier.HIGH, True
    )

    cp = ControlPlane(
        identity=identity,
        tools=tools,
        policy=policy,
        ledger=ExplainabilityLedger(path=str(tmp_path / "policy.jsonl")),
    )

    with pytest.raises(RuntimeError):
        cp.execute("transfer", "wire", "blocked country", {"blocked": True, "amount": 100})
    assert executed == []

    paused = cp.execute("transfer", "wire", "high value", {"blocked": False, "amount": 10000})
    assert paused["status"] == "pending_approval"
    assert paused["output_summary"] == "PENDING_HUMAN_APPROVAL"
    assert executed == []


def test_aml_compliance_risk_blocks_payment_settlement() -> None:
    """High-risk payment identifiers must be blocked before wallet balances mutate."""
    wallets = {
        "src": Wallet(wallet_id="src", owner_id="u-src", currency="EUR", balance=1000.0),
        "dst": Wallet(wallet_id="dst", owner_id="u-dst", currency="EUR", balance=0.0),
    }
    payment = create_payment(
        payment_id="pay-risk-high-001",
        type=PaymentType.SEPA,
        amount=250.0,
        currency="EUR",
        source="src",
        target="dst",
    )
    validated = route_payment(payment, wallets)
    with pytest.raises(ValueError, match="compliance risk"):
        settle_payment(validated, wallets)
    assert wallets["src"].balance == 1000.0
    assert wallets["dst"].balance == 0.0
