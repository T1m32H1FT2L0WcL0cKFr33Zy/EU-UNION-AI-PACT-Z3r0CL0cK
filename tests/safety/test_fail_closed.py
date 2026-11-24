# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Phase 02 Safety Tests: Fail-Closed under Policy Timeout & Outage (NEG-007..NEG-008)."""

from __future__ import annotations

from pathlib import Path

import pytest

from compliance.guard import WriteBlockedError, guarded_write
from mesh.control_plane import ControlPlane
from mesh.explainability_ledger import ExplainabilityLedger
from mesh.identity import AgentIdentity, AgentRole
from mesh.policy_engine import PolicyEngine, RiskTier
from mesh.tool_registry import Tool, ToolRegistry


def _make_control_plane(tmp_path: Path, rule_fn, executed: list[str]) -> ControlPlane:
    identity = AgentIdentity(name="safety-agent", role=AgentRole.OPERATOR, approved=True)
    identity.allowed_tool_patterns = ["execute_op"]
    tools = ToolRegistry()
    tools.register(
        Tool(
            name="execute_op",
            owner="ops",
            business_purpose="synthetic controlled op",
            allowed_roles=["operator"],
            data_classification="internal",
            risk_tier="low",
            requires_approval=False,
            handler=lambda **kw: executed.append("ran") or "OK",
        )
    )
    policy = PolicyEngine()
    policy.add_rule("injected_fault", rule_fn, RiskTier.LOW, False)
    return ControlPlane(
        identity=identity,
        tools=tools,
        policy=policy,
        ledger=ExplainabilityLedger(path=str(tmp_path / "fail_closed.jsonl")),
    )


def test_neg007_policy_timeout_fails_closed(tmp_path: Path) -> None:
    """NEG-007: Policy engine TimeoutError must fail closed without invoking tool handler."""
    executed: list[str] = []

    def timeout_rule(_ctx: dict[str, object]) -> bool:
        raise TimeoutError("simulated policy timeout")

    cp = _make_control_plane(tmp_path, timeout_rule, executed)
    with pytest.raises(TimeoutError):
        cp.execute("execute_op", "op", "timeout test", {})
    assert executed == []


def test_neg008_policy_service_outage_and_read_only_lock_fail_closed(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """NEG-008: Policy backend ConnectionError and read-only lock must never silently allow."""
    executed: list[str] = []

    def outage_rule(_ctx: dict[str, object]) -> bool:
        raise ConnectionError("policy service unreachable")

    cp = _make_control_plane(tmp_path, outage_rule, executed)
    with pytest.raises(ConnectionError):
        cp.execute("execute_op", "op", "outage test", {})
    assert executed == []

    monkeypatch.chdir(tmp_path)
    (tmp_path / ".read_only_mode").write_text("LOCKED\n", encoding="utf-8")
    target = tmp_path / "state.json"
    with pytest.raises(WriteBlockedError):
        guarded_write(target, "{}", "safety:write", "safety-agent")
    assert not target.exists()
