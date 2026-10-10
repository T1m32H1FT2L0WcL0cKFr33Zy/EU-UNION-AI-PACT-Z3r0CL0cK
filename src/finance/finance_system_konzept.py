# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Finance System Konzept — structured model of the 26.06.2026 concept.

Mirrors the ``Finance_System_Konzept_26.06.2026_by_Daniel_Pohl.html``
document: an enterprise-grade payments and partner-management platform
combining banking-standard security (zero-trust, MFA, HSM, immutable audit
ledger) with high-speed processing (async events, caching, CQRS,
auto-scaling), under MiCA / PSD2 / DORA / GDPR / AML5 / GoBD compliance and
integrated into the Hnoss / MOSTVALUE ecosystem.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

from ._base import SummarisableDataclass

COMPLIANCE_REGIMES = ("MiCA", "PSD2", "DORA", "GDPR", "AML5", "GoBD")

CORE_PRINCIPLES = (
    "banking-standard-security",  # zero-trust, MFA, HSM, immutable audit ledger
    "high-speed-processing",  # async events, caching, CQRS, auto-scaling
    "regulatory-compliance",  # MiCA, PSD2, DORA, GDPR, AML5, GoBD
    "ecosystem-integration",  # SystemHeaven, HPS-Architecture, Wallet/POS, Asset-Wonder
)

INTEGRATED_STRUCTURES = (
    "SystemHeaven",
    "HPS-Architecture",
    "Wallet/POS",
    "Asset-Wonder",
)


@dataclass(frozen=True)
class KonzeptPhase:
    """One delivery phase of the konzept roadmap."""

    number: int
    name: str
    timeframe: str
    goals: tuple[str, ...]
    deliverables: tuple[str, ...]


@dataclass
class FinanceSystemKonzept(SummarisableDataclass):
    """Canonical model of the Finance System Konzept (v1.0, 26.06.2026)."""

    title: str = "Finance System — Komplettes Projektkonzept"
    version: str = "1.0"
    author: str = "Daniel Pohl"
    date: str = "2026-06-26"
    principles: list[str] = field(default_factory=lambda: list(CORE_PRINCIPLES))
    compliance: list[str] = field(default_factory=lambda: list(COMPLIANCE_REGIMES))
    integrated_structures: list[str] = field(default_factory=lambda: list(INTEGRATED_STRUCTURES))
    kpis: dict[str, Any] = field(default_factory=dict)
    phases: list[KonzeptPhase] = field(default_factory=list)
    portals: list[str] = field(default_factory=list)

    @classmethod
    def default(cls) -> FinanceSystemKonzept:
        """Return the konzept populated from the concept document."""
        return cls(
            kpis={
                "transactions_per_hour": ">1_000_000",
                "availability": "99.9%",
                "test_coverage": ">85%",
            },
            phases=[
                KonzeptPhase(
                    number=0,
                    name="Foundation",
                    timeframe="Woche 1-4",
                    goals=("Setup", "Struktur", "Architektur-Review"),
                    deliverables=("Repository", "CI/CD", "Architektur-Dokument"),
                ),
                KonzeptPhase(
                    number=1,
                    name="MVP",
                    timeframe="Woche 5-16",
                    goals=("Identity", "Wallet", "SEPA", "Partner-Onboarding"),
                    deliverables=("Registrierung", "KYC", "Einzahlung", "Admin-Portal"),
                ),
                KonzeptPhase(
                    number=2,
                    name="Scale & Compliance",
                    timeframe="Monat 5-9",
                    goals=("Instant Payments", "POS", "AML", "Reporting"),
                    deliverables=("Partner-Portal", "API", "Dashboards", "DORA-Doku"),
                ),
                KonzeptPhase(
                    number=3,
                    name="Advanced & Ecosystem",
                    timeframe="Monat 10-18",
                    goals=("Krypto", "Open Banking", "MiCA", "White-Label"),
                    deliverables=("CASP-Roadmap", "Multi-Tenancy", "Mobile Apps"),
                ),
            ],
            portals=["admin", "partner", "endkunden", "pos"],
        )

    def phase(self, number: int) -> KonzeptPhase | None:
        """Return the phase with the given number, if defined."""
        for phase in self.phases:
            if phase.number == number:
                return phase
        return None

    def to_dict(self) -> dict[str, Any]:
        data = super().to_dict()
        data["phases"] = [
            {
                "number": p.number,
                "name": p.name,
                "timeframe": p.timeframe,
                "goals": list(p.goals),
                "deliverables": list(p.deliverables),
            }
            for p in self.phases
        ]
        return data

    def summary(self) -> str:
        return (
            f"FinanceSystemKonzept v{self.version}: {len(self.phases)} phases, "
            f"{len(self.compliance)} regimes, {len(self.portals)} portals"
        )


__all__ = [
    "COMPLIANCE_REGIMES",
    "CORE_PRINCIPLES",
    "INTEGRATED_STRUCTURES",
    "FinanceSystemKonzept",
    "KonzeptPhase",
]
