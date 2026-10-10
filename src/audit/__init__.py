# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Code-based audit system.

Executable counterpart to the document-only audit framework in
``docs/audit_system/``: pluggable :class:`AuditRule` checks run by an
:class:`Auditor` engine produce a JSON-/markdown-serialisable
:class:`AuditReport` with K0–K3 findings and a GREEN/YELLOW/RED verdict.
"""

from .engine import Auditor, AuditReport, Severity, SeverityOrder
from .findings import AuditRule, Finding, RuleContext
from .rules_default import default_rules, slow_rules

__all__ = [
    "AuditReport",
    "AuditRule",
    "Auditor",
    "Finding",
    "RuleContext",
    "Severity",
    "SeverityOrder",
    "default_rules",
    "slow_rules",
]
