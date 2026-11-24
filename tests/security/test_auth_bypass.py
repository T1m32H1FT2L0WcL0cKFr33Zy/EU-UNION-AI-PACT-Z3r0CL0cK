# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Phase 02 Security Tests: Authentication, Credential & Scope Denials (NEG-001..NEG-003)."""

from __future__ import annotations

from pathlib import Path

import pytest

from finance.identity_service import authenticate, authorize, register_user, reset_password
from finance.models import KycLevel
from mesh.control_plane import ControlPlane
from mesh.explainability_ledger import ExplainabilityLedger
from mesh.identity import AgentIdentity, AgentRole
from mesh.policy_engine import PolicyEngine
from mesh.tool_registry import Tool, ToolRegistry


def test_neg001_missing_or_unapproved_identity_denied(tmp_path: Path) -> None:
    """NEG-001: Missing credential hash or unapproved agent identity must be denied."""
    user = register_user(
        user_id="usr-neg-001",
        email="neg001@example.org",
        phone="+4900000001",
        password_hash="sha256:valid-synthetic-hash",
    )
    assert authenticate(user, "") is False

    executed: list[str] = []
    tools = ToolRegistry()
    tools.register(
        Tool(
            name="read_balance",
            owner="finance",
            business_purpose="read synthetic balance",
            allowed_roles=["analyst"],
            data_classification="internal",
            risk_tier="low",
            requires_approval=False,
            handler=lambda **kw: executed.append("called") or "OK",
        )
    )
    unapproved = AgentIdentity(name="missing-approval", role=AgentRole.ANALYST, approved=False)
    unapproved.allowed_tool_patterns = ["read_balance"]
    cp = ControlPlane(
        identity=unapproved,
        tools=tools,
        policy=PolicyEngine(),
        ledger=ExplainabilityLedger(path=str(tmp_path / "neg001.jsonl")),
    )
    with pytest.raises(PermissionError):
        cp.execute("read_balance", "balance_check", "missing approval", {})
    assert executed == []


def test_neg002_invalid_or_tampered_credential_digest_denied() -> None:
    """NEG-002: Tampered or stale password digest must fail constant-time auth."""
    user = register_user(
        user_id="usr-neg-002",
        email="neg002@example.org",
        phone="+4900000002",
        password_hash="sha256:original-digest-abcdef",
    )
    assert authenticate(user, "sha256:tampered-digest-abcdef") is False
    rotated = reset_password(user, "sha256:rotated-digest-123456")
    assert authenticate(rotated, "sha256:original-digest-abcdef") is False
    assert authenticate(rotated, "sha256:rotated-digest-123456") is True


def test_neg003_missing_scope_or_insufficient_kyc_denied(tmp_path: Path) -> None:
    """NEG-003: Missing tool scope and insufficient KYC tier must be denied."""
    user = register_user(
        user_id="usr-neg-003",
        email="neg003@example.org",
        phone="+4900000003",
        password_hash="sha256:kyc-user-hash",
    )
    assert authorize(user, KycLevel.LEVEL_1) is True
    assert authorize(user, KycLevel.LEVEL_2) is False
    assert authorize(user, KycLevel.LEVEL_3) is False

    executed: list[str] = []
    tools = ToolRegistry()
    tools.register(
        Tool(
            name="treasury_wire",
            owner="treasury",
            business_purpose="synthetic wire",
            allowed_roles=["operator"],
            data_classification="confidential",
            risk_tier="high",
            requires_approval=True,
            handler=lambda **kw: executed.append("wire") or "SENT",
        )
    )
    limited = AgentIdentity(name="scoped-analyst", role=AgentRole.ANALYST, approved=True)
    limited.allowed_tool_patterns = ["market_*"]
    cp = ControlPlane(
        identity=limited,
        tools=tools,
        policy=PolicyEngine(),
        ledger=ExplainabilityLedger(path=str(tmp_path / "neg003.jsonl")),
    )
    with pytest.raises(PermissionError):
        cp.execute("treasury_wire", "wire", "out of scope", {})
    assert executed == []
