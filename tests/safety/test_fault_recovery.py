# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Phase 02 / Phase 09 Safety Tests: Fault Recovery, Rollback & Audit Trail Survival."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from compliance.guard import WriteBlockedError, guarded_write
from finance.models import PaymentStatus, PaymentType, Wallet
from finance.payment_engine import create_payment, reverse_payment, route_payment, settle_payment
from mesh.control_plane import ControlPlane
from mesh.explainability_ledger import ExplainabilityLedger
from mesh.identity import AgentIdentity, AgentRole
from mesh.policy_engine import PolicyEngine
from mesh.tool_registry import ToolRegistry


def test_reg04_payment_reversal_restores_exact_balances() -> None:
    """REG-04: Reversing a settled synthetic payment must restore exact pre-settlement balances."""
    wallets = {
        "src": Wallet(wallet_id="src", owner_id="u1", currency="EUR", balance=1000.0),
        "dst": Wallet(wallet_id="dst", owner_id="u2", currency="EUR", balance=200.0),
    }
    payment = create_payment(
        payment_id="pay-reg-04",
        type=PaymentType.INTERNAL,
        amount=350.0,
        currency="EUR",
        source="src",
        target="dst",
    )
    validated = route_payment(payment, wallets)
    settled = settle_payment(validated, wallets)
    assert settled.status == PaymentStatus.SETTLED
    assert wallets["src"].balance == 650.0
    assert wallets["dst"].balance == 550.0

    reversed_payment = reverse_payment(settled, wallets)
    assert reversed_payment.status == PaymentStatus.REVERSED
    assert wallets["src"].balance == 1000.0
    assert wallets["dst"].balance == 200.0


def test_reg02_audit_trails_survive_kill_switch_and_read_only_faults(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """REG-02: Both ExplainabilityLedger and write_guard_audit must remain intact under faults."""
    ledger_path = tmp_path / "explainability.jsonl"
    identity = AgentIdentity(name="fault-agent", role=AgentRole.OPERATOR, approved=True)
    cp = ControlPlane(
        identity=identity,
        tools=ToolRegistry(),
        policy=PolicyEngine(),
        ledger=ExplainabilityLedger(path=str(ledger_path)),
    )
    cp.kill_switch("fault injection drill")
    assert identity.approved is False
    records = [json.loads(line) for line in ledger_path.read_text(encoding="utf-8").splitlines()]
    assert len(records) == 1
    assert records[0]["action"] == "KILL_SWITCH"

    monkeypatch.chdir(tmp_path)
    (tmp_path / ".read_only_mode").write_text("FAULT_LOCK\n", encoding="utf-8")
    with pytest.raises(WriteBlockedError):
        guarded_write(tmp_path / "blocked.dat", "x", "fault:write", "fault-agent")
    guard_log = tmp_path / "logs" / "write_guard_audit.jsonl"
    assert guard_log.is_file()
    guard_entries = [
        json.loads(line) for line in guard_log.read_text(encoding="utf-8").splitlines()
    ]
    assert guard_entries[-1]["allowed"] is False
