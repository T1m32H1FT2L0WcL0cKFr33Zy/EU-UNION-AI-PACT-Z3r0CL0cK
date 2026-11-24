# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""RWA asset resilience: tokenised compute, coverage ratios, kill-switch.

Hardware capacities (GPU/CPU/RAM) are represented as ERC-1155-style token
holdings traded on a compute spot market.  The resilience model requires at
least 40 % of total asset value to be physically covered by hardware RWA
plus cold-storage holdings, and a further 20 % strategic reserve against
volatility.  A kill-switch moves all assets into a regulatory vault in
under 5 ms on breach detection; critical actions additionally need a 5/7
multi-sig approval.
"""

from __future__ import annotations

import time
from dataclasses import dataclass, field
from enum import Enum
from typing import Any

PHYSICAL_COVERAGE_TARGET = 0.40
STRATEGIC_RESERVE_RATIO = 0.20
KILL_SWITCH_BUDGET_MS = 5.0
MULTISIG_THRESHOLD = 5
MULTISIG_SIGNERS = 7


class RwaKind(str, Enum):
    """Tokenisable compute resource kinds (ERC-1155 token classes)."""

    GPU = "gpu"
    CPU = "cpu"
    RAM = "ram"


@dataclass
class RwaAsset:
    """A tokenised real-world-asset position."""

    token_id: int
    kind: RwaKind
    capacity_units: float
    value_eur: float
    physically_backed: bool = True
    cold_storage: bool = False
    in_vault: bool = False


@dataclass
class RegulatoryVault:
    """Regulatory-grade vault receiving assets on kill-switch trigger."""

    name: str = "regulatory-vault"
    assets: list[RwaAsset] = field(default_factory=list)
    received_events: list[str] = field(default_factory=list)

    def absorb(self, assets: list[RwaAsset], reason: str) -> None:
        for asset in assets:
            asset.in_vault = True
            self.assets.append(asset)
        self.received_events.append(reason)


@dataclass
class MultiSig:
    """M-of-N multi-signature governance for critical actions."""

    threshold: int = MULTISIG_THRESHOLD
    signers: list[str] = field(
        default_factory=lambda: [f"trustee-{i}" for i in range(MULTISIG_SIGNERS)]
    )
    approvals: dict[str, set[str]] = field(default_factory=dict)

    def approve(self, action: str, signer: str) -> bool:
        """Register an approval; returns True once the threshold is met."""
        if signer not in self.signers:
            raise ValueError(f"unknown signer: {signer}")
        votes = self.approvals.setdefault(action, set())
        votes.add(signer)
        return len(votes) >= self.threshold

    def is_approved(self, action: str) -> bool:
        return len(self.approvals.get(action, ())) >= self.threshold


@dataclass
class KillSwitch:
    """Sub-5ms transfer of all assets into the regulatory vault."""

    vault: RegulatoryVault = field(default_factory=RegulatoryVault)
    multisig: MultiSig = field(default_factory=MultiSig)
    armed: bool = True
    last_response_ms: float = 0.0
    trigger_log: list[str] = field(default_factory=list)

    def trigger(
        self,
        assets: list[RwaAsset],
        reason: str,
        *,
        multisig_action: str = "killswitch",
    ) -> float:
        """Move every non-vaulted asset into the vault; returns elapsed ms."""
        if not self.armed:
            raise RuntimeError("kill-switch is disarmed")
        if not self.multisig.is_approved(multisig_action):
            raise PermissionError("kill-switch requires 5/7 multi-sig approval")
        # Consume approval so a past multisig grant cannot be replayed.
        self.multisig.approvals.pop(multisig_action, None)
        started = time.perf_counter_ns()
        movable = [a for a in assets if not a.in_vault]
        self.vault.absorb(movable, reason)
        self.last_response_ms = (time.perf_counter_ns() - started) / 1_000_000
        self.trigger_log.append(f"{reason} ({self.last_response_ms:.3f} ms)")
        return self.last_response_ms

    def within_budget(self) -> bool:
        """True when the last trigger completed inside the 5 ms budget."""
        return self.last_response_ms < KILL_SWITCH_BUDGET_MS


@dataclass
class AssetResilience:
    """Portfolio-level resilience metrics for tokenised compute assets."""

    assets: list[RwaAsset] = field(default_factory=list)
    physical_coverage_target: float = PHYSICAL_COVERAGE_TARGET
    strategic_reserve_ratio: float = STRATEGIC_RESERVE_RATIO

    @classmethod
    def default(cls) -> AssetResilience:
        """Sample portfolio matching the briefing's coverage profile."""
        assets: list[RwaAsset] = []
        for i in range(40):
            assets.append(
                RwaAsset(
                    token_id=i,
                    kind=RwaKind(list(RwaKind)[i % 3]),
                    capacity_units=100.0,
                    value_eur=1000.0,
                    physically_backed=True,
                    cold_storage=i < 20,
                )
            )
        return cls(assets=assets)

    def total_value(self) -> float:
        return sum(a.value_eur for a in self.assets)

    def covered_value(self) -> float:
        return sum(a.value_eur for a in self.assets if a.physically_backed or a.cold_storage)

    def physical_coverage_ratio(self) -> float:
        total = self.total_value()
        return self.covered_value() / total if total else 0.0

    def reserve_value(self) -> float:
        return self.total_value() * self.strategic_reserve_ratio

    def coverage_report(self) -> dict[str, Any]:
        return {
            "total_value_eur": self.total_value(),
            "physical_coverage_ratio": self.physical_coverage_ratio(),
            "physical_coverage_target": self.physical_coverage_target,
            "coverage_met": self.physical_coverage_ratio() >= self.physical_coverage_target,
            "strategic_reserve_eur": self.reserve_value(),
            "asset_count": len(self.assets),
            "vaulted": sum(1 for a in self.assets if a.in_vault),
        }

    def summary(self) -> str:
        report = self.coverage_report()
        return (
            f"AssetResilience: {report['asset_count']} assets, "
            f"coverage {report['physical_coverage_ratio']:.0%} "
            f"(target {report['physical_coverage_target']:.0%})"
        )
