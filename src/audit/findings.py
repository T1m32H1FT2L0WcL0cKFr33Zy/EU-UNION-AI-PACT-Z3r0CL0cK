# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Findings, rules and context for the audit engine."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass, field
from enum import Enum
from pathlib import Path
from typing import Any


class Severity(str, Enum):
    """Finding severity, aligned with the K0–K3 model of the doc framework."""

    BLOCKER = "blocker"  # K0
    HIGH = "high"  # K1
    MEDIUM = "medium"  # K2
    LOW = "low"  # K3


@dataclass(frozen=True)
class Finding:
    """A single audit finding produced by a rule."""

    rule_id: str
    severity: Severity
    title: str
    evidence: str = ""
    recommendation: str = ""


@dataclass
class RuleContext:
    """Shared, lazily-resolved context handed to every rule."""

    root: Path
    cache: dict[str, Any] = field(default_factory=dict)

    def path(self, relative: str) -> Path:
        return self.root / relative

    def exists(self, relative: str) -> bool:
        return self.path(relative).exists()

    def read_text(self, relative: str) -> str:
        path = self.path(relative)
        return path.read_text(encoding="utf-8") if path.is_file() else ""


@dataclass(frozen=True)
class AuditRule:
    """An audit rule: metadata plus a check producing zero or more findings."""

    rule_id: str
    title: str
    check: Callable[[RuleContext], list[Finding]]
