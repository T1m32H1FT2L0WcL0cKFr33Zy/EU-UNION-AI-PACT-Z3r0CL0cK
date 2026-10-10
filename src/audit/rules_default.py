# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Default audit rules mirroring the document framework's criteria (A1–A10).

Structural rules run in-process and need no subprocesses; ``slow_rules``
contains the subprocess-backed checks (provenance verify).
"""

from __future__ import annotations

import os
import re
import subprocess
import sys

from .findings import AuditRule, Finding, RuleContext, Severity

EXPECTED_MODULES = (
    "htktc_portal_mesh",
    "htktc_asset_resilience",
    "htktc_wonnet_model",
    "credit_rotation_simulator",
    "finance_system_konzept",
)

MODULE_TEST_MAP = {
    "src/deploy_agent": "tests/test_deploy_agent.py",
    "src/htktc": "tests/test_htktc.py",
    "src/finance/credit_rotation.py": "tests/test_rotation_and_konzept.py",
    "src/finance/finance_system_konzept.py": "tests/test_rotation_and_konzept.py",
}

EXPECTED_JURISDICTIONS = {"EU", "US", "CH", "GLOBAL"}
EXPECTED_REGIMES = {"MiCA", "PSD2", "DORA", "GDPR", "AML5", "GoBD"}


def _build_report(ctx: RuleContext) -> dict:
    """Lazily compute the CompleteBuild report once per audit run."""
    if "build_report" not in ctx.cache:
        src = str(ctx.path("src"))
        if src not in sys.path:
            sys.path.insert(0, src)
        from finance.complete_universe import CompleteBuild

        ctx.cache["build_report"] = CompleteBuild().build_report()
    return ctx.cache["build_report"]


def _check_traceability(ctx: RuleContext) -> list[Finding]:
    """A1: every source document maps to an existing module path."""
    doc = ctx.path("docs/BUILD_ALL_CONCEPTS.md")
    if not doc.is_file():
        return [
            Finding(
                rule_id="A1-traceability",
                severity=Severity.HIGH,
                title="BUILD_ALL_CONCEPTS.md missing — no source→module map",
                evidence=str(doc),
                recommendation="Recreate the mapping document.",
            )
        ]
    text = doc.read_text(encoding="utf-8")
    findings: list[Finding] = []
    for ref in sorted(
        set(re.findall(r"`(src/[^`\s,()]+|tools/[^`\s,()]+|docs/[^`\s,()]+)`", text))
    ):
        target = ctx.path(ref)
        if not target.exists() and not any(target.parent.glob(target.name + ".*")):
            findings.append(
                Finding(
                    rule_id="A1-traceability",
                    severity=Severity.MEDIUM,
                    title=f"Mapped path missing: {ref}",
                    evidence="listed in docs/BUILD_ALL_CONCEPTS.md but not found on disk",
                    recommendation="Fix the mapping or restore the file.",
                )
            )
    return findings


def _check_registry(ctx: RuleContext) -> list[Finding]:
    """A2: expected modules are registered in the CompleteBuild report."""
    findings: list[Finding] = []
    try:
        names = {m["name"] for m in _build_report(ctx).get("modules", [])}
    except Exception as exc:  # noqa: BLE001 - report build failure is a finding
        return [
            Finding(
                rule_id="A2-registry",
                severity=Severity.HIGH,
                title="CompleteBuild report failed to build",
                evidence=str(exc),
                recommendation="Fix the failing module factory.",
            )
        ]
    for name in EXPECTED_MODULES:
        if name not in names:
            findings.append(
                Finding(
                    rule_id="A2-registry",
                    severity=Severity.MEDIUM,
                    title=f"Module not registered in CompleteBuild: {name}",
                    evidence=f"report modules: {sorted(names)}",
                    recommendation="Add a factory in complete_universe._default_factories.",
                )
            )
    return findings


def _check_tests_present(ctx: RuleContext) -> list[Finding]:
    """A3: every new module has a dedicated test file."""
    findings: list[Finding] = []
    for module, test_file in MODULE_TEST_MAP.items():
        if ctx.exists(module) and not ctx.exists(test_file):
            findings.append(
                Finding(
                    rule_id="A3-tests",
                    severity=Severity.MEDIUM,
                    title=f"No tests for {module}",
                    evidence=f"expected {test_file}",
                    recommendation="Add a test module covering the public surface.",
                )
            )
    return findings


def _check_compliance(ctx: RuleContext) -> list[Finding]:
    """A6: compliance map and konzept cover the required regimes."""
    src = str(ctx.path("src"))
    if src not in sys.path:
        sys.path.insert(0, src)
    findings: list[Finding] = []
    try:
        from finance.finance_system_konzept import FinanceSystemKonzept
        from htktc.compliance_map import COMPLIANCE_MAP
    except Exception as exc:  # noqa: BLE001
        return [
            Finding(
                rule_id="A6-compliance",
                severity=Severity.HIGH,
                title="Compliance modules failed to import",
                evidence=str(exc),
                recommendation="Fix the broken import chain.",
            )
        ]
    codes = {p.jurisdiction.code for p in COMPLIANCE_MAP}
    missing_j = EXPECTED_JURISDICTIONS - codes
    if missing_j:
        findings.append(
            Finding(
                rule_id="A6-compliance",
                severity=Severity.MEDIUM,
                title=f"Jurisdictions missing from compliance map: {sorted(missing_j)}",
                evidence=f"present: {sorted(codes)}",
                recommendation="Extend COMPLIANCE_MAP.",
            )
        )
    regimes = set(FinanceSystemKonzept.default().compliance)
    missing_r = EXPECTED_REGIMES - regimes
    if missing_r:
        findings.append(
            Finding(
                rule_id="A6-compliance",
                severity=Severity.MEDIUM,
                title=f"Regimes missing from FinanceSystemKonzept: {sorted(missing_r)}",
                evidence=f"present: {sorted(regimes)}",
                recommendation="Extend COMPLIANCE_REGIMES.",
            )
        )
    return findings


def _check_rotation_viability(ctx: RuleContext) -> list[Finding]:
    """A9: verify the MONEYFLUSS rotation remains documented as non-viable."""
    src = str(ctx.path("src"))
    if src not in sys.path:
        sys.path.insert(0, src)
    from finance.credit_rotation import CreditLine, RotationSimulator

    sim = RotationSimulator(
        lines=[
            CreditLine(
                name=f"c{i}",
                limit_eur=100_000.0,
                annual_rate=0.21,
                draw_fee_eur=250.0,
            )
            for i in range(3)
        ],
        monthly_bills_eur=250_000.0,
    )
    result = sim.run(cycles=12)
    if not result.cycles[-1].deadlocked:
        return [
            Finding(
                rule_id="A9-rotation",
                severity=Severity.MEDIUM,
                title="Credit rotation simulation no longer deadlocks — model changed",
                evidence=f"final debt {result.final_debt:,.0f} EUR after {len(result.cycles)} cycles",
                recommendation="Re-review the viability claim before publishing results.",
            )
        ]
    return [
        Finding(
            rule_id="A9-rotation",
            severity=Severity.MEDIUM,
            title="MONEYFLUSS rotation confirmed non-viable (documented risk)",
            evidence=(
                f"deadlock at cycle {result.cycles[-1].cycle}, "
                f"debt {result.final_debt:,.0f} EUR, "
                f"unpaid bills {result.cycles[-1].unpaid_bills_eur:,.0f} EUR"
            ),
            recommendation="Keep the concept flagged as non-viable in docs and demos.",
        )
    ]


def _check_ci_config(ctx: RuleContext) -> list[Finding]:
    """Process: a CI workflow should enforce the quality gate on merge."""
    workflows = list(ctx.path(".github/workflows").glob("*.yml")) + list(
        ctx.path(".github/workflows").glob("*.yaml")
    )
    if workflows:
        return []
    return [
        Finding(
            rule_id="PROC-ci",
            severity=Severity.MEDIUM,
            title="No CI workflow configured — quality gate is local-only",
            evidence=".github/workflows/ has no YAML files",
            recommendation="Add a workflow running the documented quality gate chain.",
        )
    ]


def _check_deploy_agent_registered(ctx: RuleContext) -> list[Finding]:
    """Known gap: DeployAgent is intentionally absent from CompleteBuild."""
    try:
        names = {m["name"] for m in _build_report(ctx).get("modules", [])}
    except Exception:  # noqa: BLE001 - reported by A2 already
        return []
    if "deploy_agent" in names:
        return []
    return [
        Finding(
            rule_id="A2-deploy-agent",
            severity=Severity.LOW,
            title="DeployAgent not in CompleteBuild (non-serialisable fields)",
            evidence="workspace/builder/router hold Path and callable fields",
            recommendation="Optional: add a JSON-safe report projection for the agent.",
        )
    ]


def _check_env_size(ctx: RuleContext) -> list[Finding]:
    """Environment: oversized injected env vars can break subprocesses (ARG_MAX)."""
    total = sum(len(k) + len(v) + 2 for k, v in os.environ.items())
    if total < 1_500_000:
        return []
    biggest = sorted(os.environ, key=lambda k: len(os.environ[k]), reverse=True)[:3]
    return [
        Finding(
            rule_id="ENV-argmax",
            severity=Severity.MEDIUM,
            title="Environment block near/over ARG_MAX — execve may fail",
            evidence=f"env ~{total / 1_000_000:.2f} MB; largest: {biggest}",
            recommendation="Split oversized secrets into per-file credentials.",
        )
    ]


def _check_provenance(ctx: RuleContext) -> list[Finding]:
    """A7 (slow): provenance --verify must pass on the current tree."""
    proc = subprocess.run(  # noqa: S603
        [sys.executable, "tools/provenance.py", "--verify"],
        cwd=str(ctx.root),
        capture_output=True,
        text=True,
        timeout=300,
        check=False,
    )
    if proc.returncode == 0:
        return []
    return [
        Finding(
            rule_id="A7-provenance",
            severity=Severity.HIGH,
            title="Provenance Merkle root out of date",
            evidence=(proc.stdout + proc.stderr).strip()[-500:],
            recommendation="Run tools/index_builder.py and tools/provenance.py.",
        )
    ]


def default_rules() -> list[AuditRule]:
    """Cheap, in-process structural rules."""
    return [
        AuditRule("A1-traceability", "Source→module traceability", _check_traceability),
        AuditRule("A2-registry", "CompleteBuild registration", _check_registry),
        AuditRule("A3-tests", "Test coverage per module", _check_tests_present),
        AuditRule("A6-compliance", "Compliance map coverage", _check_compliance),
        AuditRule("A9-rotation", "MONEYFLUSS viability", _check_rotation_viability),
        AuditRule("PROC-ci", "CI enforcement", _check_ci_config),
        AuditRule(
            "A2-deploy-agent", "DeployAgent registration gap", _check_deploy_agent_registered
        ),
        AuditRule("ENV-argmax", "Environment size vs ARG_MAX", _check_env_size),
    ]


def slow_rules() -> list[AuditRule]:
    """Subprocess-backed rules (opt-in)."""
    return [
        AuditRule("A7-provenance", "Provenance Merkle verify", _check_provenance),
    ]
