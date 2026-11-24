# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`spatial_state_machine.machine` — Spatial State Machine für physisch-digitale Assets.

Das Maybe-Prinzip: Jedes physische Asset (z. B. ein Block-Insel-Container mit
Pflasterstein-Paletten) durchläuft eine Zustandsmaschine, bevor es in die
digitale Welt übernommen wird:

* **MAYBE** (Pending/Unverified) — Asset im Erfassungsraum, noch nicht
  sensorisch validiert.
* **APPROVED** (Released/Cleared) — alle Schema- und Plausibilitäts-Checks
  bestanden, kryptografisches SHA-256-Siegel gesetzt.
* **REJECTED** (Exception) — Audit-Trail rot, Asset in Quarantäne.

Beispiel: Berkemann Baustoffe Detmold, EU-REF EX2025D1218310,
Block 19 (Pflasterstein-Paletten), Block 42 (3D-Container).
"""

from __future__ import annotations

import hashlib
import json
from dataclasses import dataclass, field
from datetime import datetime, timezone
from enum import Enum
from typing import Any


class AssetState(str, Enum):
    """Zustände der Spatial State Machine (Maybe-Prinzip)."""

    MAYBE = "maybe"  # Pending/Unverified — im Erfassungsraum
    APPROVED = "approved"  # Released/Cleared — validiert + versiegelt
    REJECTED = "rejected"  # Exception — Quarantäne


class CheckKind(str, Enum):
    """Arten der Validierungs-Checks."""

    SCHEMA = "schema"  # Schema-Validität (Pflichtfelder, Typen)
    PLAUSIBILITY = "plausibility"  # Plausibilität (Mengen, Maße, Preise)
    SENSOR = "sensor"  # Sensorische Validierung (Drone, Kamera, RFID/NFC)
    PROVENANCE = "provenance"  # Provenance-Kette vollständig


@dataclass
class CheckResult:
    """Ergebnis eines einzelnen Validierungs-Checks."""

    kind: CheckKind
    passed: bool
    detail: str = ""
    checked_at: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


@dataclass
class BlockContainer:
    """Ein 3D-Container (Block-Insel) mit physischen Assets.

    Beispiel: Block 19 = Pflasterstein-Paletten, Block 42 = Mischcontainer.
    """

    block_id: str
    site: str  # z. B. "Berkemann Baustoffe Detmold"
    contents: dict[str, Any] = field(default_factory=dict)  # z. B. {"paletten": 120}
    nfc_tag: str = ""  # physischer NFC-Anker


@dataclass
class PhysicalAsset:
    """Ein physisch-digitales Asset in der Spatial State Machine."""

    asset_id: str  # z. B. "EX2025D1218310"
    name: str
    block: BlockContainer
    state: AssetState = AssetState.MAYBE
    checks: list[CheckResult] = field(default_factory=list)
    seal: str = ""  # SHA-256-Siegel (nur bei APPROVED)
    history: list[dict[str, Any]] = field(default_factory=list)

    def _transition(self, new_state: AssetState, reason: str) -> None:
        self.history.append(
            {
                "at": datetime.now(timezone.utc).isoformat(),
                "from": self.state.value,
                "to": new_state.value,
                "reason": reason,
            }
        )
        self.state = new_state

    def add_check(self, result: CheckResult) -> None:
        """Ein Validierungs-Checkergebnis aufnehmen."""
        self.checks.append(result)

    def validate(self) -> AssetState:
        """Alle Checks ausführen und den neuen Zustand bestimmen.

        MAYBE → APPROVED, wenn alle Check-Arten bestanden sind;
        MAYBE → REJECTED, wenn ein Check fehlschlägt.
        """
        failed = [c for c in self.checks if not c.passed]
        if failed:
            self.seal = ""
            self._transition(AssetState.REJECTED, f"Check fehlgeschlagen: {failed[0].detail}")
            return self.state

        kinds = {c.kind for c in self.checks if c.passed}
        missing = {k.value for k in CheckKind} - kinds
        if missing:
            self.seal = ""
            self._transition(AssetState.MAYBE, f"Checks unvollständig: {sorted(missing)}")
            return self.state

        self.seal = self._compute_seal()
        self._transition(AssetState.APPROVED, "Alle Checks bestanden, Siegel gesetzt")
        return self.state

    def _compute_seal(self) -> str:
        """Kryptografisches SHA-256-Siegel über Asset + Checks."""
        canonical = json.dumps(
            {
                "asset_id": self.asset_id,
                "name": self.name,
                "block": self.block.block_id,
                "contents": self.block.contents,
                "checks": [
                    {"kind": c.kind.value, "passed": c.passed, "at": c.checked_at}
                    for c in self.checks
                ],
            },
            sort_keys=True,
            ensure_ascii=False,
        )
        return hashlib.sha256(canonical.encode("utf-8")).hexdigest()

    def verify_seal(self) -> bool:
        """Prüfen, ob das Siegel zum aktuellen Asset-Inhalt passt."""
        if not self.seal:
            return False
        return self.seal == self._compute_seal()

    def quarantine_report(self) -> dict[str, Any]:
        """Quarantäne-Bericht für REJECTED Assets (Audit-Trail rot)."""
        return {
            "asset_id": self.asset_id,
            "state": self.state.value,
            "failed_checks": [
                {"kind": c.kind.value, "detail": c.detail} for c in self.checks if not c.passed
            ],
            "history": self.history,
        }


class SpatialStateMachine:
    """Zustandsmaschine über eine Flotte physisch-digitaler Assets."""

    def __init__(self) -> None:
        self._assets: dict[str, PhysicalAsset] = {}

    def register(self, asset: PhysicalAsset) -> None:
        """Asset in MAYBE-Zustand registrieren (Erfassungsraum)."""
        asset.state = AssetState.MAYBE
        self._assets[asset.asset_id] = asset

    def asset(self, asset_id: str) -> PhysicalAsset:
        """Asset nach ID abrufen."""
        return self._assets[asset_id]

    def process(self, asset_id: str) -> AssetState:
        """Validierungspipeline für ein Asset ausführen."""
        return self._assets[asset_id].validate()

    def approved(self) -> list[PhysicalAsset]:
        """Alle freigegebenen (APPROVED) Assets."""
        return [a for a in self._assets.values() if a.state == AssetState.APPROVED]

    def quarantined(self) -> list[PhysicalAsset]:
        """Alle in Quarantäne (REJECTED) befindlichen Assets."""
        return [a for a in self._assets.values() if a.state == AssetState.REJECTED]

    def stats(self) -> dict[str, Any]:
        """Statistik über die Zustandsverteilung."""
        counts: dict[str, int] = {}
        for a in self._assets.values():
            counts[a.state.value] = counts.get(a.state.value, 0) + 1
        return {"total": len(self._assets), "by_state": counts}


def main() -> None:
    """CLI: Beispiel-Asset (Berkemann Baustoffe) durch die Maschine schieben."""
    import json as _json

    sm = SpatialStateMachine()
    block19 = BlockContainer(
        block_id="block-19",
        site="Berkemann Baustoffe Detmold",
        contents={"paletten": 120, "typ": "Pflasterstein"},
        nfc_tag="NFC-EX2025D1218310-19",
    )
    asset = PhysicalAsset(
        asset_id="EX2025D1218310",
        name="Pflasterstein-Paletten Block 19",
        block=block19,
    )
    sm.register(asset)

    asset.add_check(CheckResult(CheckKind.SCHEMA, True, "Pflichtfelder vollständig"))
    asset.add_check(CheckResult(CheckKind.PLAUSIBILITY, True, "120 Paletten plausibel"))
    asset.add_check(CheckResult(CheckKind.SENSOR, True, "Drone-Scan bestätigt 120 Paletten"))
    asset.add_check(CheckResult(CheckKind.PROVENANCE, True, "NFC-Tag + Lieferkette lückenlos"))

    state = sm.process(asset.asset_id)

    print(
        _json.dumps(
            {
                "final_state": state.value,
                "seal": asset.seal,
                "seal_valid": asset.verify_seal(),
                "stats": sm.stats(),
                "history": asset.history,
            },
            indent=2,
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()
