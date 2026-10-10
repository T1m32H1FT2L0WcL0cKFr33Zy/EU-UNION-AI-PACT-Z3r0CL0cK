# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests for the code-based audit system."""

from __future__ import annotations

import json
from pathlib import Path

from audit import Auditor, AuditRule, Finding, RuleContext, Severity
from audit.engine import AuditReport, Verdict
from audit.rules_default import default_rules

REPO_ROOT = Path(__file__).resolve().parents[1]


def _report_with(*severities: Severity) -> AuditReport:
    return AuditReport(
        scope="t",
        run_date="2026-09-24",
        rules_executed=0,
        findings=[Finding(rule_id="r", severity=s, title="t") for s in severities],
    )


def test_verdict_levels() -> None:
    assert _report_with().verdict is Verdict.GREEN
    assert _report_with(Severity.LOW).verdict is Verdict.YELLOW
    assert _report_with(Severity.MEDIUM).verdict is Verdict.YELLOW
    assert _report_with(Severity.HIGH).verdict is Verdict.RED
    assert _report_with(Severity.LOW, Severity.BLOCKER).verdict is Verdict.RED


def test_report_serialisable() -> None:
    report = _report_with(Severity.MEDIUM, Severity.LOW)
    data = json.loads(report.to_json())
    assert data["verdict"] == "yellow"
    assert data["counts"] == {"blocker": 0, "high": 0, "medium": 1, "low": 1}
    assert data["findings"][0]["severity"] == "medium"  # worst first


def test_markdown_render() -> None:
    md = _report_with(Severity.MEDIUM).render_markdown()
    assert "# Audit Report" in md
    assert "YELLOW" in md
    assert "[medium]" in md


def test_engine_runs_rules() -> None:
    rule = AuditRule(
        "t1",
        "always medium",
        lambda ctx: [Finding(rule_id="t1", severity=Severity.MEDIUM, title="x")],
    )
    auditor = Auditor(root=REPO_ROOT, rules=[rule])
    report = auditor.run()
    assert report.rules_executed == 1
    assert len(report.findings) == 1


def test_default_audit_on_repo() -> None:
    """The structural audit runs on the real tree and yields a report."""
    report = Auditor.default(REPO_ROOT).run()
    assert report.rules_executed == len(default_rules())
    # Structural checks of the current tree must produce no HIGH/BLOCKER finding.
    worst = report.worst_severity()
    assert worst not in (Severity.BLOCKER, Severity.HIGH)
    # Known documented gaps are reported as findings.
    rule_ids = {f.rule_id for f in report.findings}
    # CI now exists (.github/workflows/quality-gate.yml), so PROC-ci must NOT fire.
    assert "PROC-ci" not in rule_ids
    assert "A2-deploy-agent" in rule_ids  # DeployAgent intentionally not registered
    assert "A9-rotation" in rule_ids  # MONEYFLUSS non-viability documented


def test_traceability_catches_missing_path(tmp_path: Path) -> None:
    (tmp_path / "docs").mkdir()
    (tmp_path / "docs" / "BUILD_ALL_CONCEPTS.md").write_text("| doc | `src/missing_module` |\n")
    ctx = RuleContext(root=tmp_path)
    from audit.rules_default import _check_traceability

    findings = _check_traceability(ctx)
    assert findings
    assert all(f.rule_id == "A1-traceability" for f in findings)


def test_registry_catches_missing_module(tmp_path: Path, monkeypatch) -> None:
    """Registry rule flags expected modules absent from the build report."""
    import audit.rules_default as rules

    monkeypatch.setattr(rules, "_build_report", lambda ctx: {"modules": []})
    findings = rules._check_registry(RuleContext(root=tmp_path))
    assert len(findings) == len(rules.EXPECTED_MODULES)
    assert all(f.severity is Severity.MEDIUM for f in findings)


def test_summary_string() -> None:
    report = Auditor.default(REPO_ROOT).run()
    assert "AuditReport" in report.summary()
    assert report.summary().split() != ""


def test_report_data_is_json_safe() -> None:
    """CompleteBuild-compatible: report dict must survive json.dumps."""
    report = Auditor.default(REPO_ROOT).run()
    json.dumps(report.to_dict())
