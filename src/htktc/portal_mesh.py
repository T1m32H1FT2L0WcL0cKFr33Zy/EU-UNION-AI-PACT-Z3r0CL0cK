# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""The 31-portal redundant mesh.

Thirty-one identical, synchronised portals are operated worldwide across
major providers (AWS, Azure, Hetzner, ...).  Each portal replays the same
master ledger; a portal whose ledger deviates by more than 0.5 % from the
master is automatically isolated (quarantined) so the mesh keeps zero
single-point-of-failure without propagating a corrupted replica.
"""

from __future__ import annotations

import hashlib
from dataclasses import dataclass, field
from enum import Enum
from typing import Any

PORTAL_COUNT = 31
DEVIATION_THRESHOLD = 0.005  # 0.5 %


class PortalState(str, Enum):
    """Lifecycle states of a mesh portal."""

    SYNCED = "synced"
    DRIFTING = "drifting"
    ISOLATED = "isolated"


@dataclass
class Portal:
    """A single portal replica in the mesh."""

    portal_id: str
    provider: str = "hetzner"
    region: str = "eu-central"
    state: PortalState = PortalState.SYNCED
    ledger_events: list[str] = field(default_factory=list)

    def ledger_digest(self) -> str:
        """SHA-256 fingerprint of the portal's local ledger."""
        digest = hashlib.sha256()
        for event in self.ledger_events:
            digest.update(event.encode("utf-8") + b"\x00")
        return digest.hexdigest()


@dataclass
class PortalMesh:
    """The synchronised 31-portal mesh with a master ledger."""

    portals: list[Portal] = field(default_factory=list)
    master_events: list[str] = field(default_factory=list)
    deviation_threshold: float = DEVIATION_THRESHOLD
    isolation_log: list[str] = field(default_factory=list)

    @classmethod
    def default(cls) -> PortalMesh:
        """Build the canonical 31-portal mesh."""
        providers = ["aws", "azure", "hetzner", "gcp", "oci"]
        portals = [
            Portal(
                portal_id=f"portal-{i:02d}",
                provider=providers[i % len(providers)],
                region=f"region-{(i % 7) + 1}",
            )
            for i in range(PORTAL_COUNT)
        ]
        return cls(portals=portals)

    def record_event(self, event: str) -> None:
        """Append an event to the master ledger and every synced portal."""
        self.master_events.append(event)
        for portal in self.portals:
            if portal.state is not PortalState.ISOLATED:
                portal.ledger_events.append(event)

    def deviation_of(self, portal: Portal) -> float:
        """Share of master events missing, altered, or extra on this portal."""
        master = list(self.master_events)
        local = list(portal.ledger_events)
        if not master:
            return 1.0 if local else 0.0
        matching = 0
        for index, event in enumerate(local):
            if index < len(master) and master[index] == event:
                matching += 1
        denom = max(len(master), len(local))
        return 1.0 - (matching / denom)

    def check_and_isolate(self) -> list[Portal]:
        """Isolate portals whose deviation exceeds the threshold."""
        isolated: list[Portal] = []
        for portal in self.portals:
            if portal.state is PortalState.ISOLATED:
                continue
            deviation = self.deviation_of(portal)
            if deviation > self.deviation_threshold:
                portal.state = PortalState.ISOLATED
                isolated.append(portal)
                self.isolation_log.append(f"{portal.portal_id} isolated: deviation {deviation:.2%}")
            elif deviation > 0:
                portal.state = PortalState.DRIFTING
        return isolated

    def reintegrate(self, portal_id: str) -> bool:
        """Resynchronise an isolated portal back to the master ledger."""
        for portal in self.portals:
            if portal.portal_id == portal_id and portal.state is PortalState.ISOLATED:
                portal.ledger_events = list(self.master_events)
                portal.state = PortalState.SYNCED
                return True
        return False

    def healthy(self) -> int:
        return sum(1 for p in self.portals if p.state is PortalState.SYNCED)

    def summary(self) -> str:
        return (
            f"PortalMesh: {self.healthy()}/{len(self.portals)} synced, "
            f"{len(self.isolation_log)} isolations"
        )

    def to_dict(self) -> dict[str, Any]:
        return {
            "portals": [
                {
                    "id": p.portal_id,
                    "provider": p.provider,
                    "region": p.region,
                    "state": p.state.value,
                }
                for p in self.portals
            ],
            "master_events": len(self.master_events),
            "isolation_log": list(self.isolation_log),
        }
