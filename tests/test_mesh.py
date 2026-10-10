# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests for the agent mesh fabric."""

import pytest

from mesh.control_plane import ControlPlane
from mesh.explainability_ledger import ExplainabilityLedger
from mesh.identity import AgentIdentity, AgentRole
from mesh.orchestrator import AgentOrchestrator, WorkflowStep
from mesh.policy_engine import PolicyEngine, RiskTier
from mesh.tool_registry import Tool, ToolRegistry


def test_agent_identity_least_privilege():
    agent = AgentIdentity(name="test", role=AgentRole.READ_ONLY, approved=True)
    agent.allowed_tool_patterns = ["calculator"]
    assert agent.can_use_tool("calculator") is True
    assert agent.can_use_tool("ledger_writer") is False


def test_tool_registry_high_risk_requires_approval():
    registry = ToolRegistry()
    tool = Tool(
        name="wire_transfer",
        owner="treasury",
        business_purpose="execute payment",
        allowed_roles=["operator"],
        data_classification="confidential",
        risk_tier="critical",
        requires_approval=False,
    )
    with pytest.raises(ValueError):
        registry.register(tool)


def test_control_plane_approves_low_risk():
    identity = AgentIdentity(name="analyst", role=AgentRole.ANALYST, approved=True)
    identity.allowed_tool_patterns = ["market_data"]
    tools = ToolRegistry()
    tools.register(
        Tool(
            name="market_data",
            owner="data_team",
            business_purpose="read market data",
            allowed_roles=["analyst"],
            data_classification="internal",
            risk_tier="low",
            requires_approval=False,
            handler=lambda symbol: {"price": 100.0},
        )
    )
    policy = PolicyEngine()
    policy.add_rule(
        "always_allow",
        lambda ctx: True,
        RiskTier.LOW,
        False,
    )
    ledger = ExplainabilityLedger(path="logs/test_ledger.jsonl")
    cp = ControlPlane(identity=identity, tools=tools, policy=policy, ledger=ledger)
    result = cp.execute(
        tool_name="market_data",
        action="fetch_price",
        input_summary="symbol=ABC",
        context={"symbol": "ABC"},
    )
    assert result["status"] == "completed"


def test_control_plane_blocks_unapproved_agent():
    identity = AgentIdentity(name="rogue", approved=False)
    tools = ToolRegistry()
    policy = PolicyEngine()
    ledger = ExplainabilityLedger(path="logs/test_ledger2.jsonl")
    cp = ControlPlane(identity=identity, tools=tools, policy=policy, ledger=ledger)
    with pytest.raises(PermissionError):
        cp.execute("market_data", "fetch", "", {})


def test_orchestrator_runs_steps():
    identity = AgentIdentity(name="analyst", role=AgentRole.ANALYST, approved=True)
    identity.allowed_tool_patterns = ["market_data"]
    tools = ToolRegistry()
    tools.register(
        Tool(
            name="market_data",
            owner="data_team",
            business_purpose="read market data",
            allowed_roles=["analyst"],
            data_classification="internal",
            risk_tier="low",
            requires_approval=False,
            handler=lambda symbol: {"price": 100.0},
        )
    )
    policy = PolicyEngine()
    policy.add_rule("always_allow", lambda ctx: True, RiskTier.LOW, False)
    ledger = ExplainabilityLedger(path="logs/test_ledger3.jsonl")
    cp = ControlPlane(identity=identity, tools=tools, policy=policy, ledger=ledger)
    orchestrator = AgentOrchestrator(cp)
    orchestrator.add_step(
        WorkflowStep(
            name="fetch_price",
            tool="market_data",
            input_summary="symbol=ABC",
            context={"symbol": "ABC"},
        )
    )
    result = orchestrator.run()
    assert result["steps"][0]["status"] == "completed"
