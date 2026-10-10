# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""International regulatory compliance map for the HTKTC infrastructure.

Profiles each target jurisdiction from the international-integration
briefing: EU (MiCAR, eIDAS, BaFin, EU-passporting), USA (SEC/CFTC, AML/KYC),
Switzerland (DLT-Law, FINMA), plus universal standards (ISO 27001) and UN /
UNESCO alignment (SDG 8/9, heritage tokenisation).
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True)
class Jurisdiction:
    """A regulatory jurisdiction targeted by the infrastructure."""

    code: str
    name: str


@dataclass(frozen=True)
class ComplianceProfile:
    """Regulatory obligations and interfaces for one jurisdiction."""

    jurisdiction: Jurisdiction
    frameworks: tuple[str, ...]
    supervisor: str
    cross_border_mechanism: str = ""
    notes: str = ""


EU = Jurisdiction(code="EU", name="European Union")
US = Jurisdiction(code="US", name="United States")
CH = Jurisdiction(code="CH", name="Switzerland")
GLOBAL = Jurisdiction(code="GLOBAL", name="Universal Standards")

COMPLIANCE_MAP: tuple[ComplianceProfile, ...] = (
    ComplianceProfile(
        jurisdiction=EU,
        frameworks=("MiCAR", "eIDAS", "DORA", "GDPR", "AML5"),
        supervisor="BaFin",
        cross_border_mechanism="EU-Passporting",
        notes="Full MiCAR compliance for crypto-asset service operation.",
    ),
    ComplianceProfile(
        jurisdiction=US,
        frameworks=("SEC guidelines", "CFTC guidelines", "AML/KYC"),
        supervisor="SEC / CFTC",
        notes="Transparent, non-speculative asset backing required.",
    ),
    ComplianceProfile(
        jurisdiction=CH,
        frameworks=("DLT-Law",),
        supervisor="FINMA",
        notes="Swiss DLT-Law adherence for ledger-based securities.",
    ),
    ComplianceProfile(
        jurisdiction=GLOBAL,
        frameworks=("ISO 27001", "UN SDG 8", "UN SDG 9", "UNESCO heritage"),
        supervisor="Universal",
        cross_border_mechanism="ISO 27001 data-exchange interfaces",
        notes=(
            "Standardised interfaces for banking and custody providers; "
            "financial-inclusion and resilient-infrastructure goals."
        ),
    ),
)


def profiles_for(framework: str) -> list[ComplianceProfile]:
    """Return every jurisdiction profile that references a framework."""
    needle = framework.lower()
    return [p for p in COMPLIANCE_MAP if any(needle in f.lower() for f in p.frameworks)]


def map_summary() -> dict[str, Any]:
    """Serialisable overview of the whole compliance map."""
    return {
        "jurisdictions": [
            {
                "code": p.jurisdiction.code,
                "name": p.jurisdiction.name,
                "supervisor": p.supervisor,
                "frameworks": list(p.frameworks),
                "cross_border_mechanism": p.cross_border_mechanism,
            }
            for p in COMPLIANCE_MAP
        ]
    }


__all__ = [
    "CH",
    "COMPLIANCE_MAP",
    "EU",
    "GLOBAL",
    "US",
    "ComplianceProfile",
    "Jurisdiction",
    "map_summary",
    "profiles_for",
]
