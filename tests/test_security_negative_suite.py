# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Negative, access-denial & fail-closed security/safety suite (NEG-01 .. NEG-06).

Verifies that active Finance System security modules genuinely reject
unauthorized actions, dangerous inputs, policy faults, write attempts during
read-only isolation, and ledger/manifest tampering.
"""

from __future__ import annotations

import importlib
import json
from dataclasses import replace
from pathlib import Path

import pytest

from chain_of_custody.custody import CustodyChain, CustodyLayer, VerificationStatus
from compliance.compliance_engine import ComplianceEngine, ComplianceStatus
from compliance.eu_act_check import EUActSovereigntyCheck, SovereigntyStatus
from compliance.guard import WriteBlockedError, guarded_write, guarded_write_bytes
from finance.compliance_risk import create_case, evaluate_rules, freeze, screen_entity
from finance.identity_service import authenticate, authorize, register_user
from finance.ledger_service import hash_entry, post_payment
from finance.models import KycLevel, Payment, PaymentType, Wallet, WalletStatus
from mesh.control_plane import ControlPlane
from mesh.explainability_ledger import ExplainabilityLedger
from mesh.identity import AgentIdentity, AgentRole
from mesh.policy_engine import PolicyEngine, RiskTier
from mesh.tool_registry import Tool, ToolRegistry

REPO_ROOT = Path(__file__).resolve().parent.parent


# ---------------------------------------------------------------------------
# NEG-01 (VERIFY): Unapproved agent, tool-scope denial, kill-switch & registry
# ---------------------------------------------------------------------------


def test_neg01_unapproved_and_out_of_scope_agent_blocked(tmp_path: Path) -> None:
    """Unapproved agents and out-of-scope tool calls must be rejected without execution."""
    executed: list[str] = []

    tools = ToolRegistry()
    tools.register(
        Tool(
            name="settlement_exec",
            owner="treasury",
            business_purpose="settle payment",
            allowed_roles=["operator"],
            data_classification="confidential",
            risk_tier="high",
            requires_approval=True,
            handler=lambda **kw: executed.append("settlement_exec") or "EXECUTED",
        )
    )
    policy = PolicyEngine()
    ledger = ExplainabilityLedger(path=str(tmp_path / "neg01_ledger.jsonl"))

    # 1. Unapproved agent must fail before tool lookup or execution.
    unapproved = AgentIdentity(name="unapproved-agent", role=AgentRole.OPERATOR, approved=False)
    unapproved.allowed_tool_patterns = ["settlement_exec"]
    cp_unapproved = ControlPlane(identity=unapproved, tools=tools, policy=policy, ledger=ledger)
    with pytest.raises(PermissionError):
        cp_unapproved.execute("settlement_exec", "settle", "unapproved attempt", {})
    assert executed == []

    # 2. Approved read-only agent calling a tool outside its allowed patterns must be rejected.
    scoped = AgentIdentity(name="readonly-agent", role=AgentRole.READ_ONLY, approved=True)
    scoped.allowed_tool_patterns = ["market_data"]
    cp_scoped = ControlPlane(identity=scoped, tools=tools, policy=policy, ledger=ledger)
    with pytest.raises(PermissionError):
        cp_scoped.execute("settlement_exec", "settle", "scope escalation attempt", {})
    assert executed == []


def test_neg01_kill_switch_revokes_access_and_logs_critical_event(tmp_path: Path) -> None:
    """Kill-switch must immediately revoke agent execution and persist a CRITICAL audit entry."""
    executed: list[str] = []
    identity = AgentIdentity(name="ops-agent", role=AgentRole.OPERATOR, approved=True)
    identity.allowed_tool_patterns = ["safe_read"]

    tools = ToolRegistry()
    tools.register(
        Tool(
            name="safe_read",
            owner="ops",
            business_purpose="read status",
            allowed_roles=["operator"],
            data_classification="internal",
            risk_tier="low",
            requires_approval=False,
            handler=lambda **kw: executed.append("ran") or "OK",
        )
    )
    ledger_path = tmp_path / "kill_switch_ledger.jsonl"
    cp = ControlPlane(
        identity=identity,
        tools=tools,
        policy=PolicyEngine(),
        ledger=ExplainabilityLedger(path=str(ledger_path)),
    )

    cp.kill_switch(reason="anomaly detected")
    assert identity.approved is False

    with pytest.raises(PermissionError):
        cp.execute("safe_read", "read", "post-kill-switch attempt", {})
    assert executed == []

    lines = [json.loads(line) for line in ledger_path.read_text(encoding="utf-8").splitlines()]
    assert any(
        entry["action"] == "KILL_SWITCH" and entry["policy_result"]["risk_tier"] == "critical"
        for entry in lines
    )


def test_neg01_critical_tool_without_approval_rejected() -> None:
    """High/critical tools without human-approval requirement cannot be registered."""
    registry = ToolRegistry()
    for tier in ("high", "critical"):
        tool = Tool(
            name=f"unguarded_{tier}",
            owner="treasury",
            business_purpose="restricted op",
            allowed_roles=["operator"],
            data_classification="restricted",
            risk_tier=tier,
            requires_approval=False,
        )
        with pytest.raises(ValueError):
            registry.register(tool)


# ---------------------------------------------------------------------------
# NEG-02 (DENY): Dangerous secrets, eval, insecure HTTP & prohibited patterns
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    "snippet",
    [
        'api_key = "super_secret_token_123456"',
        'password = "hardcoded_prod_password"',
        "-----BEGIN RSA PRIVATE KEY-----\nMIIEowIBAAKCAQEA",
        "result = eval(user_input)",
        'requests.get("https://example.org/data")',
        'endpoint = "http://external-unencrypted.example.org/api"',
    ],
)
def test_neg02_compliance_engine_rejects_dangerous_inputs(snippet: str) -> None:
    """ComplianceEngine must flag secrets, keys, eval, plaintext HTTP, and missing timeouts as RED."""
    engine = ComplianceEngine(source_url="test://neg-02")
    result = engine.check(snippet)
    assert result.status == ComplianceStatus.RED
    assert result.hardening_actions


def test_neg02_eu_ai_act_rejects_prohibited_patterns() -> None:
    """EUActSovereigntyCheck must return RED for prohibited EU AI Act patterns."""
    checker = EUActSovereigntyCheck(REPO_ROOT)
    prohibited_sample = "def bad_feature():\n    return social_scoring(user)\n"
    result = checker.check_code(prohibited_sample)
    assert result.status == SovereigntyStatus.RED
    assert result.violations


# ---------------------------------------------------------------------------
# NEG-03 (VERIFY): Finance identity auth failure, KYC denial & AML freeze
# ---------------------------------------------------------------------------


def test_neg03_identity_auth_and_kyc_escalation_denied() -> None:
    """Wrong credential hashes and insufficient KYC levels must be denied."""
    user = register_user(
        user_id="usr-neg-03",
        email="neg03@example.org",
        phone="+4900000000",
        password_hash="sha256:expected-digest-value",
    )
    assert authenticate(user, "sha256:wrong-digest-value") is False
    assert authenticate(user, "") is False
    assert authorize(user, KycLevel.LEVEL_2) is False
    assert authorize(user, KycLevel.LEVEL_3) is False


def test_neg03_aml_high_risk_triggers_alert_and_wallet_freeze() -> None:
    """High-risk AML signals and threshold breaches must trigger alerts and freeze wallets."""
    screen = screen_entity(user_id="usr-neg-03", payment_id="pay-risk-flag-999")
    assert screen["risk_score"] >= 0.9
    assert len(screen["flags"]) == 2

    rule_eval = evaluate_rules(amount=25000.0, currency="EUR", risk_class="HIGH")
    assert rule_eval["alert"] is True

    case = create_case(
        case_id="case-neg-03",
        case_type="AML",
        payment_id="pay-risk-flag-999",
        user_id="usr-neg-03",
        alert_reason="High-risk screening & threshold breach",
    )
    wallet = Wallet(wallet_id="wal-neg-03", owner_id="usr-neg-03", currency="EUR", balance=25000.0)
    updated_case, frozen_wallet = freeze(case, wallet)
    assert updated_case.status == "FROZEN"
    assert frozen_wallet.status == WalletStatus.FROZEN


# ---------------------------------------------------------------------------
# NEG-04 (ISOLATE): Fail-closed write guard in read-only mode & core paths
# ---------------------------------------------------------------------------


def test_neg04_read_only_isolation_blocks_text_and_binary_writes(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Emergency read-only mode must block both text and binary writes while preserving audit logs."""
    monkeypatch.chdir(tmp_path)
    (tmp_path / ".read_only_mode").write_text("EMERGENCY_LOCK\n", encoding="utf-8")

    text_target = tmp_path / "blocked.txt"
    bin_target = tmp_path / "blocked.bin"

    with pytest.raises(WriteBlockedError):
        guarded_write(text_target, "forbidden", "neg04:text", "neg04-actor")
    with pytest.raises(WriteBlockedError):
        guarded_write_bytes(bin_target, b"\x00\x01", "neg04:bytes", "neg04-actor")

    assert not text_target.exists()
    assert not bin_target.exists()

    audit_file = tmp_path / "logs" / "write_guard_audit.jsonl"
    assert audit_file.exists()
    entries = [json.loads(line) for line in audit_file.read_text(encoding="utf-8").splitlines()]
    assert len(entries) >= 2
    assert all(entry["allowed"] is False for entry in entries)


def test_neg04_protected_core_path_write_blocked(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Protected core paths must reject runtime mutations via guarded_write."""
    monkeypatch.chdir(tmp_path)
    protected = tmp_path / "SYSTEM_CONSTITUTION.md"
    with pytest.raises(WriteBlockedError):
        guarded_write(
            protected,
            "tampered",
            "neg04:core-write",
            "neg04-actor",
            protected_paths=["SYSTEM_CONSTITUTION.md"],
        )
    assert not protected.exists()


# ---------------------------------------------------------------------------
# NEG-05 (DENY / VERIFY): CRITICAL policy block, HIGH pause & fault fail-closed
# ---------------------------------------------------------------------------


def test_neg05_policy_critical_blocked_high_paused_and_fault_fail_closed(tmp_path: Path) -> None:
    """CRITICAL blocks, HIGH pauses for human approval, and policy exceptions fail closed."""
    executed: list[str] = []
    identity = AgentIdentity(name="trader", role=AgentRole.OPERATOR, approved=True)
    identity.allowed_tool_patterns = ["wire"]

    tools = ToolRegistry()
    tools.register(
        Tool(
            name="wire",
            owner="treasury",
            business_purpose="wire funds",
            allowed_roles=["operator"],
            data_classification="confidential",
            risk_tier="high",
            requires_approval=True,
            handler=lambda **kw: executed.append("wire_executed") or "SENT",
        )
    )

    # 1. CRITICAL risk blocks execution completely.
    policy_crit = PolicyEngine()
    policy_crit.add_rule(
        "sanctioned_target",
        lambda ctx: bool(ctx.get("sanctioned")),
        RiskTier.CRITICAL,
        True,
    )
    cp_crit = ControlPlane(
        identity=identity,
        tools=tools,
        policy=policy_crit,
        ledger=ExplainabilityLedger(path=str(tmp_path / "neg05_crit.jsonl")),
    )
    with pytest.raises(RuntimeError):
        cp_crit.execute("wire", "transfer", "sanctioned transfer", {"sanctioned": True})
    assert executed == []

    # 2. HIGH risk pauses execution awaiting human approval (handler NOT executed).
    policy_high = PolicyEngine()
    policy_high.add_rule(
        "large_amount",
        lambda ctx: float(ctx.get("amount", 0)) > 10000.0,
        RiskTier.HIGH,
        True,
    )
    cp_high = ControlPlane(
        identity=identity,
        tools=tools,
        policy=policy_high,
        ledger=ExplainabilityLedger(path=str(tmp_path / "neg05_high.jsonl")),
    )
    res = cp_high.execute("wire", "transfer", "large transfer", {"amount": 50000.0})
    assert res["status"] == "pending_approval"
    assert res["output_summary"] == "PENDING_HUMAN_APPROVAL"
    assert executed == []

    # 3. Simulated policy backend outage/exception fails closed without invoking tool handler.
    def failing_rule(_ctx: dict[str, object]) -> bool:
        raise TimeoutError("policy backend timeout")

    policy_fault = PolicyEngine()
    policy_fault.add_rule("outage_rule", failing_rule, RiskTier.LOW, False)
    cp_fault = ControlPlane(
        identity=identity,
        tools=tools,
        policy=policy_fault,
        ledger=ExplainabilityLedger(path=str(tmp_path / "neg05_fault.jsonl")),
    )
    with pytest.raises(TimeoutError):
        cp_fault.execute("wire", "transfer", "timeout path", {})
    assert executed == []


# ---------------------------------------------------------------------------
# NEG-06 (PROVE): Ledger tamper detection, Custody failure & module manifest
# ---------------------------------------------------------------------------


def test_neg06_ledger_and_custody_detect_tampering() -> None:
    """Altering a posted ledger entry must invalidate its SHA-256 hash; custody fails explicitly."""
    payment = Payment(
        payment_id="pay-neg-06",
        type=PaymentType.SEPA,
        amount=1500.0,
        currency="EUR",
        source="w-src",
        target="w-dst",
    )
    debit_entry, credit_entry = post_payment(payment, wallets={})
    assert hash_entry(debit_entry) == debit_entry.hash
    assert credit_entry.previous_hash == debit_entry.hash
    assert hash_entry(credit_entry) == credit_entry.hash

    tampered = replace(debit_entry, debit=999999.0)
    assert hash_entry(tampered) != tampered.hash

    chain = CustodyChain("neg-06/finance-custody")
    before_hash = chain.chain_hash()
    chain.verify_layer(CustodyLayer.L0_BARE_METAL, "tpm quote ok")
    chain.fail_layer(CustodyLayer.L5_DATA_ETHICS, "pii scrub check failed")
    report = chain.report()
    assert report["complete"] is False
    assert report["chain_hash"] != before_hash
    assert any(
        item["layer"] == CustodyLayer.L5_DATA_ETHICS.value
        and item["status"] == VerificationStatus.FAILED.value
        for item in report["layers"]
    )


def test_neg06_security_modules_manifest_wiring() -> None:
    """Every security module declared in security-modules.json must exist and import cleanly."""
    manifest_path = REPO_ROOT / "security-modules.json"
    assert manifest_path.exists(), "security-modules.json manifest missing"
    data = json.loads(manifest_path.read_text(encoding="utf-8"))
    modules = data.get("modules", [])
    assert len(modules) >= 4

    layers = {entry["layer"] for entry in modules}
    assert {"DENY", "VERIFY", "ISOLATE", "PROVE"}.issubset(layers)

    for entry in modules:
        rel_path = REPO_ROOT / entry["path"]
        assert rel_path.is_file(), f"Declared security module missing on disk: {entry['path']}"
        if entry["path"].startswith("src/"):
            mod = importlib.import_module(entry["module"])
            assert mod is not None
