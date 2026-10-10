# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests for compliance engine and EU Act checks."""

from pathlib import Path

from compliance.compliance_engine import ComplianceEngine, ComplianceStatus
from compliance.eu_act_check import EUActSovereigntyCheck, SovereigntyStatus


def test_compliance_green_for_safe_code():
    engine = ComplianceEngine(source_url="https://example.com/source")
    result = engine.check("def safe(x): return x + 1")
    assert result.status == ComplianceStatus.GREEN


def test_compliance_red_for_hardcoded_secret():
    engine = ComplianceEngine(source_url="https://example.com/source")
    result = engine.check("api_key = 'supersecret123'")
    assert result.status == ComplianceStatus.RED
    assert any("secret" in r.lower() for r in result.reasons)


def test_eu_act_sovereignty_project(tmp_path):
    checker = EUActSovereigntyCheck(tmp_path)
    result = checker.check_project()
    # Missing required files in temp path
    assert result.status == SovereigntyStatus.RED


def test_eu_act_sovereignty_code_with_violation():
    checker = EUActSovereigntyCheck(Path("."))
    result = checker.check_code("mass_surveillance = True")
    assert result.status == SovereigntyStatus.RED
    assert any("mass_surveillance" in v for v in result.violations)
