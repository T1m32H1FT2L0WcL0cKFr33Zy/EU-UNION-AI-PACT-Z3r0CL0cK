# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Phase 02 Security Tests: Direct Path & State-Machine Bypass Prevention (NEG-005)."""

from __future__ import annotations

from pathlib import Path

import pytest

from compliance.guard import WriteBlockedError, guarded_write
from finance.models import PaymentType, Wallet, WalletStatus
from finance.payment_engine import create_payment, reverse_payment, route_payment, settle_payment
from mesh.control_plane import ControlPlane
from mesh.explainability_ledger import ExplainabilityLedger
from mesh.identity import AgentIdentity, AgentRole
from mesh.policy_engine import PolicyEngine
from mesh.tool_registry import ToolRegistry


def test_neg005_direct_settlement_bypass_without_validation_blocked() -> None:
    """NEG-005: Calling settle_payment directly on CREATED payment must fail without state change."""
    wallets = {
        "w1": Wallet(wallet_id="w1", owner_id="u1", currency="EUR", balance=500.0),
        "w2": Wallet(wallet_id="w2", owner_id="u2", currency="EUR", balance=0.0),
    }
    created = create_payment(
        payment_id="pay-neg-005-bypass",
        type=PaymentType.INTERNAL,
        amount=100.0,
        currency="EUR",
        source="w1",
        target="w2",
    )
    with pytest.raises(ValueError, match="validated or cleared"):
        settle_payment(created, wallets)
    assert wallets["w1"].balance == 500.0
    assert wallets["w2"].balance == 0.0

    # Also cannot reverse an unsettled payment.
    with pytest.raises(ValueError, match="settled"):
        reverse_payment(created, wallets)


def test_neg005_frozen_wallet_cannot_route_payment() -> None:
    """NEG-005: A FROZEN wallet must be rejected by route_payment."""
    wallets = {
        "w1": Wallet(
            wallet_id="w1",
            owner_id="u1",
            currency="EUR",
            balance=500.0,
            status=WalletStatus.FROZEN,
        ),
        "w2": Wallet(wallet_id="w2", owner_id="u2", currency="EUR", balance=0.0),
    }
    created = create_payment(
        payment_id="pay-neg-005-frozen",
        type=PaymentType.INTERNAL,
        amount=50.0,
        currency="EUR",
        source="w1",
        target="w2",
    )
    with pytest.raises(ValueError, match="not active"):
        route_payment(created, wallets)


def test_neg005_unregistered_tool_and_protected_core_bypass_blocked(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """NEG-005: Unregistered tools and direct protected-core writes must be blocked."""
    identity = AgentIdentity(name="agent", role=AgentRole.OPERATOR, approved=True)
    identity.allowed_tool_patterns = ["unregistered_internal_api"]
    cp = ControlPlane(
        identity=identity,
        tools=ToolRegistry(),
        policy=PolicyEngine(),
        ledger=ExplainabilityLedger(path=str(tmp_path / "neg005.jsonl")),
    )
    with pytest.raises(ValueError, match="Registry"):
        cp.execute("unregistered_internal_api", "invoke", "direct bypass", {})

    monkeypatch.chdir(tmp_path)
    core_target = tmp_path / "src" / "mesh" / "control_plane.py"
    with pytest.raises(WriteBlockedError):
        guarded_write(
            core_target,
            "# tampered",
            "neg005:core",
            "tester",
            protected_paths=["src/mesh/control_plane.py"],
        )
    assert not core_target.exists()
