# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`finance.datapipe.twin_asset` — Twin-Asset & Financial Matrix.

Implements module 4 of the *Finance Datapipe / Atomic Code Projector*
specification: every registered repository receives a *twin asset* — a
metadata twin plus a financial twin — whose simulated valuation circulates
between atomic resonance, view statistics and benchmark results in a closed,
interconnect-style loop.

All figures produced here are **simulated projections** inside a local
ledger.  No real payment instruments are touched and no external
transactions are executed; the module stays a deterministic model suitable
for EU AI Act / DSA auditability.  Enterprise anchoring is provided through
standard registration identifiers (LEI, DUNS, PIC).
"""

from __future__ import annotations

import hashlib
from dataclasses import asdict, dataclass, field

# Bounded multipliers of the valuation model (deterministic, explainable).
VIEW_WEIGHT = 0.05
BENCHMARK_WEIGHT = 0.1
MAX_MULTIPLIER = 100.0
DAY_FACTOR = 0.03
MONTH_FACTOR = 0.9
YEAR_FACTOR = 10.8


def derive_wallet_address(name: str, entity_id: str = "") -> str:
    """Derive a deterministic, simulated wallet address for a twin asset."""
    digest = hashlib.sha256(f"{entity_id}:{name}".encode()).hexdigest()
    return f"0x{digest[:40]}"


@dataclass(frozen=True)
class FinancialMatrix:
    """Simulated revenue projection of a twin asset."""

    valuation: float
    tagesumsatz: float
    monatsumsatz: float
    jahresumsatz: float
    plusgewinnungssatz: str
    simulated: bool = True


@dataclass
class TwinAsset:
    """Digital twin of a pipeline artefact with a simulated financial twin."""

    name: str
    base_valuation: float = 100.0
    entity_id: str = ""
    wallet_address: str = ""
    created_at: str = ""
    view_count: int = 0
    benchmark_score: float = 1.0
    resonance_score: float = 1.0

    def __post_init__(self) -> None:
        if not self.wallet_address:
            self.wallet_address = derive_wallet_address(self.name, self.entity_id)

    def multiplier(self) -> float:
        """Return the bounded valuation multiplier from activity metrics."""
        raw = (
            1.0
            + self.view_count * VIEW_WEIGHT
            + self.benchmark_score * BENCHMARK_WEIGHT
            + self.resonance_score * 0.1
        )
        return min(raw, MAX_MULTIPLIER)

    def financial_matrix(self) -> FinancialMatrix:
        """Project the simulated daily, monthly and yearly turnover."""
        valuation = self.base_valuation * self.multiplier()
        return FinancialMatrix(
            valuation=round(valuation, 2),
            tagesumsatz=round(valuation * DAY_FACTOR, 2),
            monatsumsatz=round(valuation * MONTH_FACTOR, 2),
            jahresumsatz=round(valuation * YEAR_FACTOR, 2),
            plusgewinnungssatz=f"+{round((self.multiplier() - 1) * 100, 2)}%",
        )

    def pulse_circulation(
        self, views_delta: int = 0, benchmark_multiplier: float = 1.0
    ) -> FinancialMatrix:
        """Apply one circulation step (views, benchmark) and return the matrix."""
        self.view_count += max(views_delta, 0)
        self.benchmark_score *= max(benchmark_multiplier, 0.0)
        return self.financial_matrix()

    def to_dict(self) -> dict[str, object]:
        """Serialise the twin asset into a plain dictionary."""
        data = asdict(self)
        data["multiplier"] = round(self.multiplier(), 4)
        data["financial_matrix"] = asdict(self.financial_matrix())
        return data

    def summary(self) -> str:
        """Return a short human-readable summary."""
        matrix = self.financial_matrix()
        return (
            f"TwinAsset: {self.name} "
            f"(valuation={matrix.valuation}, multiplier={self.multiplier():.2f}x)"
        )


@dataclass(frozen=True)
class EntityRegistration:
    """Regulatory registration identifiers anchoring an enterprise instance."""

    entity_name: str
    lei: str = ""  # Legal Entity Identifier (ISO 17442)
    duns: str = ""  # D-U-N-S number
    pic: str = ""  # Participant Identification Code

    def is_registered(self) -> bool:
        """Return whether at least one official identifier is present."""
        return bool(self.lei or self.duns or self.pic)

    def summary(self) -> str:
        """Return a short human-readable summary."""
        status = "registered" if self.is_registered() else "unregistered"
        return f"EntityRegistration: {self.entity_name} ({status})"


@dataclass
class TwinAssetRegistry:
    """Registry of twin assets keyed by slug."""

    entity: EntityRegistration = field(
        default_factory=lambda: EntityRegistration(entity_name="EU-UNION-AI-PACT")
    )
    assets: dict[str, TwinAsset] = field(default_factory=dict)

    def get_or_create(
        self, slug: str, base_valuation: float = 100.0, created_at: str = ""
    ) -> TwinAsset:
        """Return the twin asset for a slug, creating it if absent."""
        if slug not in self.assets:
            self.assets[slug] = TwinAsset(
                name=slug,
                base_valuation=base_valuation,
                entity_id=self.entity.lei or self.entity.entity_name,
                created_at=created_at,
            )
        return self.assets[slug]

    def summary(self) -> str:
        """Return a short human-readable summary."""
        return f"TwinAssetRegistry: {len(self.assets)} assets for {self.entity.entity_name}"

    def to_dict(self) -> dict[str, object]:
        """Serialise the registry into a plain dictionary."""
        return {
            "entity": asdict(self.entity),
            "assets": {slug: asset.to_dict() for slug, asset in sorted(self.assets.items())},
        }


__all__ = [
    "EntityRegistration",
    "FinancialMatrix",
    "TwinAsset",
    "TwinAssetRegistry",
    "derive_wallet_address",
]
