# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`finance.datapipe.resonance` — Ping-resonance & state synchronisation.

Implements module 3 of the *Finance Datapipe / Atomic Code Projector*
specification: every interaction with a pipeline artefact (ingestion,
inspection, deployment event, view) emits a timestamped *pulse*.  Pulses are
hash-chained into a ledger — the same tamper-evident chaining used by
``finance.ledger_service`` — so the activity history of every twin asset
remains verifiable and explainable.
"""

from __future__ import annotations

import hashlib
import json
from dataclasses import asdict, dataclass, field, replace


@dataclass(frozen=True)
class ResonancePulse:
    """A single timestamped state update in the resonance ledger."""

    sequence: int
    asset: str
    event: str
    timestamp: str
    resonance_score: float
    previous_hash: str = ""
    hash: str = ""

    def canonical_dict(self) -> dict[str, object]:
        """Return the pulse as a dict excluding the hash field itself."""
        return {k: v for k, v in asdict(self).items() if k != "hash"}


def hash_pulse(pulse: ResonancePulse) -> str:
    """Compute a SHA-256 hash over the canonical pulse contents."""
    payload = json.dumps(pulse.canonical_dict(), sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


@dataclass
class PingResonanceLedger:
    """Append-only, hash-chained ledger of resonance pulses."""

    pulses: list[ResonancePulse] = field(default_factory=list)

    def emit(
        self,
        asset: str,
        event: str,
        timestamp: str,
        resonance_score: float = 0.0,
    ) -> ResonancePulse:
        """Append a new pulse for an asset and return the sealed pulse."""
        previous_hash = self.pulses[-1].hash if self.pulses else ""
        pulse = ResonancePulse(
            sequence=len(self.pulses),
            asset=asset,
            event=event,
            timestamp=timestamp,
            resonance_score=resonance_score,
            previous_hash=previous_hash,
        )
        sealed = replace(pulse, hash=hash_pulse(pulse))
        self.pulses.append(sealed)
        return sealed

    def verify(self) -> bool:
        """Verify the integrity of the whole pulse chain."""
        previous_hash = ""
        for pulse in self.pulses:
            if pulse.previous_hash != previous_hash:
                return False
            if pulse.hash != hash_pulse(pulse):
                return False
            previous_hash = pulse.hash
        return True

    def for_asset(self, asset: str) -> list[ResonancePulse]:
        """Return all pulses belonging to one asset."""
        return [p for p in self.pulses if p.asset == asset]

    def summary(self) -> str:
        """Return a short human-readable summary."""
        assets = {p.asset for p in self.pulses}
        return f"PingResonanceLedger: {len(self.pulses)} pulses, {len(assets)} assets"

    def to_dict(self) -> dict[str, object]:
        """Serialise the ledger into a plain dictionary."""
        return {
            "valid": self.verify(),
            "pulses": [asdict(p) for p in self.pulses],
        }


__all__ = ["PingResonanceLedger", "ResonancePulse", "hash_pulse"]
