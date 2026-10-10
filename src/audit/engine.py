# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Audit engine: runs rules, aggregates findings, emits the verdict."""

from __future__ import annotations

import json
from dataclasses import dataclass, field
from datetime import date
from enum import Enum
from pathlib import Path
from typing import Any

from .findings import AuditRule, Finding, RuleContext, Severity

# Ordering for verdict computation and report sorting (worst first).
SeverityOrder = (Severity.BLOCKER, Severity.HIGH, Severity.MEDIUM, Severity.LOW)


class Verdict(str, Enum):
    """Overall audit verdict derived from the worst open finding."""

    GREEN = "green"  # no blocker/high findings
    YELLOW = "yellow"  # medium/low findings open
    RED = "red"  # blocker/high findings open


@dataclass
class AuditReport:
    """Result of an audit run: findings plus the derived verdict."""

    scope: str
    run_date: str
    rules_executed: int
    findings: list[Finding] = field(default_factory=list)

    @property
    def verdict(self) -> Verdict:
        worst = self.worst_severity()
        if worst in (Severity.BLOCKER, Severity.HIGH):
            return Verdict.RED
        if worst is None:
            return Verdict.GREEN
        return Verdict.YELLOW

    def worst_severity(self) -> Severity | None:
        for severity in SeverityOrder:
            if any(f.severity is severity for f in self.findings):
                return severity
        return None

    def by_severity(self) -> dict[str, int]:
        counts = {s.value: 0 for s in Severity}
        for finding in self.findings:
            counts[finding.severity.value] += 1
        return counts

    def to_dict(self) -> dict[str, Any]:
        return {
            "scope": self.scope,
            "run_date": self.run_date,
            "verdict": self.verdict.value,
            "rules_executed": self.rules_executed,
            "counts": self.by_severity(),
            "findings": [
                {
                    "rule_id": f.rule_id,
                    "severity": f.severity.value,
                    "title": f.title,
                    "evidence": f.evidence,
                    "recommendation": f.recommendation,
                }
                for f in sorted(self.findings, key=lambda f: SeverityOrder.index(f.severity))
            ],
        }

    def to_json(self, indent: int = 2) -> str:
        return json.dumps(self.to_dict(), indent=indent)

    def render_markdown(self) -> str:
        counts = self.by_severity()
        lines = [
            f"# Audit Report — {self.scope}",
            "",
            f"Date: {self.run_date} · Rules executed: {self.rules_executed} · "
            f"Verdict: **{self.verdict.value.upper()}**",
            "",
            "| Severity | Count |",
            "| --- | --- |",
        ]
        lines += [f"| {k} | {v} |" for k, v in counts.items()]
        lines += ["", "## Findings", ""]
        for finding in sorted(self.findings, key=lambda f: SeverityOrder.index(f.severity)):
            lines.append(f"- **[{finding.severity.value}] {finding.rule_id}** — {finding.title}")
            if finding.evidence:
                lines.append(f"  - evidence: {finding.evidence}")
            if finding.recommendation:
                lines.append(f"  - recommendation: {finding.recommendation}")
        if not self.findings:
            lines.append("- none")
        return "\n".join(lines) + "\n"

    def summary(self) -> str:
        return (
            f"AuditReport {self.scope}: {self.verdict.value.upper()}, "
            f"{len(self.findings)} findings {self.by_severity()}"
        )


@dataclass
class Auditor:
    """Executes a rule set against a repository root."""

    root: Path | str
    rules: list[AuditRule] = field(default_factory=list)
    scope: str = "repository"

    @classmethod
    def default(cls, root: Path | str | None = None) -> "Auditor":
        """Auditor with the cheap structural rule set (no subprocesses)."""
        from .rules_default import default_rules

        repo_root = Path(root) if root else Path(__file__).resolve().parents[2]
        return cls(root=repo_root, rules=default_rules(), scope="build-all-concepts")

    @classmethod
    def full(cls, root: Path | str | None = None) -> "Auditor":
        """Auditor including subprocess-backed rules (provenance verify)."""
        from .rules_default import default_rules, slow_rules

        repo_root = Path(root) if root else Path(__file__).resolve().parents[2]
        return cls(root=repo_root, rules=default_rules() + slow_rules(), scope="build-all-concepts")

    def run(self) -> AuditReport:
        context = RuleContext(root=Path(self.root))
        findings: list[Finding] = []
        for rule in self.rules:
            findings.extend(rule.check(context))
        return AuditReport(
            scope=self.scope,
            run_date=date.today().isoformat(),
            rules_executed=len(self.rules),
            findings=findings,
        )
