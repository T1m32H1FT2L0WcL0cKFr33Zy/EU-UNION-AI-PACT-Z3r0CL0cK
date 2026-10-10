# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests that pin the protected functional identities (HCR-HF, S7).

Each test anchors one functional identity documented in
``docs/veredelung/FUNCTIONAL_IDENTITIES.md``. A change to a core function
that breaks one of these identities must either update the identity (with a
justification + anchor update) or be rejected by the CI gate (S4).

Leitprinzip: *Veredeln, ergänzen, bewahren — niemals eigenmächtig überschreiben.*
"""

from __future__ import annotations

import importlib.util
import sys
from datetime import date
from pathlib import Path

import pytest

from compliance.eu_act_check import EUActSovereigntyCheck, SovereigntyStatus
from finance.open_banking_platform import Role, RoleTokenService
from mesh.control_plane import ControlPlane
from mesh.explainability_ledger import ExplainabilityLedger
from mesh.identity import AgentIdentity, AgentRole
from mesh.policy_engine import PolicyEngine, RiskTier
from mesh.tool_registry import Tool, ToolRegistry

ROOT = Path(__file__).resolve().parents[1]


# ---------------------------------------------------------------------------
# FI-EUACT-GREEN — Souveränitäts-Check bleibt grün
# ---------------------------------------------------------------------------
def test_eu_act_check_is_green():
    """The project's sovereignty check must stay GREEN (no prohibited
    patterns, all required documents present)."""
    result = EUActSovereigntyCheck(ROOT).check_project()
    assert result.status == SovereigntyStatus.GREEN, (
        f"Souveränitäts-Check ist ROT: {result.violations}"
    )


# ---------------------------------------------------------------------------
# FI-CP-DENY — ControlPlane verweigert nicht freigegebenen Agenten
# ---------------------------------------------------------------------------
def _control_plane(identity: AgentIdentity) -> ControlPlane:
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
    ledger = ExplainabilityLedger(path="logs/test_ledger.jsonl")
    return ControlPlane(identity=identity, tools=tools, policy=policy, ledger=ledger)


def test_control_plane_denies_unapproved_agent():
    """An agent that is not approved must be rejected with PermissionError
    before any tool execution or policy evaluation."""
    identity = AgentIdentity(name="rogue", approved=False)
    cp = _control_plane(identity)
    with pytest.raises(PermissionError):
        cp.execute("market_data", "fetch", "symbol=ABC", {"symbol": "ABC"})


def test_control_plane_denies_unassigned_tool():
    """An approved agent may only use tools matching its allowed patterns;
    a non-matching tool is rejected with PermissionError."""
    identity = AgentIdentity(name="analyst", role=AgentRole.ANALYST, approved=True)
    identity.allowed_tool_patterns = ["market_data"]
    cp = _control_plane(identity)
    with pytest.raises(PermissionError):
        cp.execute("wire_transfer", "execute", "amount=1", {"amount": 1})


# ---------------------------------------------------------------------------
# FI-RBAC-VERIFY — RBAC-Token-Verifikation
# ---------------------------------------------------------------------------
def test_rbac_token_roundtrip():
    """A valid, unexpired token verifies to a Principal with the correct
    subject and role."""
    service = RoleTokenService(b"0123456789abcdef0123456789abcdef")
    token = service.issue("alice", Role.OPERATOR)
    principal = service.verify(token)
    assert principal.subject == "alice"
    assert principal.role == Role.OPERATOR


def test_rbac_token_rejects_tampered():
    """A token with a modified signature must be rejected with ValueError."""
    service = RoleTokenService(b"0123456789abcdef0123456789abcdef")
    token = service.issue("alice", Role.OPERATOR)
    encoded, signature = token.split(".", 1)
    flipped = ("A" if signature[0] != "A" else "B") + signature[1:]
    with pytest.raises(ValueError):
        service.verify(f"{encoded}.{flipped}")


def test_rbac_token_rejects_expired():
    """An expired token must be rejected with ValueError."""
    service = RoleTokenService(b"0123456789abcdef0123456789abcdef")
    token = service.issue("alice", Role.OPERATOR, ttl_seconds=-1)
    with pytest.raises(ValueError):
        service.verify(token)


def test_rbac_rejects_short_secret():
    """A signing secret shorter than 32 bytes must be rejected at
    construction time."""
    with pytest.raises(ValueError):
        RoleTokenService(b"tooshort")


# ---------------------------------------------------------------------------
# FI-PROV-DETERMINISM — Provenanz-Determinismus
# ---------------------------------------------------------------------------
def _load_provenance_module():
    """Load tools/provenance.py as a module (tools/ is not a package)."""
    path = ROOT / "tools" / "provenance.py"
    spec = importlib.util.spec_from_file_location("provenance_under_test", path)
    module = importlib.util.module_from_spec(spec)
    sys.modules["provenance_under_test"] = module
    spec.loader.exec_module(module)
    return module


def test_provenance_is_deterministic(tmp_path: Path):
    """build_provenance() must produce the same merkle_root and
    production_id for the same tree (same paths + contents)."""
    (tmp_path / "a.txt").write_text("alpha", encoding="utf-8")
    (tmp_path / "b.txt").write_text("beta", encoding="utf-8")
    (tmp_path / "sub").mkdir()
    (tmp_path / "sub" / "c.txt").write_text("gamma", encoding="utf-8")

    prov = _load_provenance_module()
    stamp = date(2026, 1, 1)
    first = prov.build_provenance(tmp_path, produced_on=stamp)
    second = prov.build_provenance(tmp_path, produced_on=stamp)

    assert first.merkle_root == second.merkle_root
    assert first.production_id == second.production_id
    assert first.production_uuid == second.production_uuid
