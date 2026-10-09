"""Spatial State Machine für physisch-digitale Assets.

Maybe-Prinzip: MAYBE (Pending/Unverified) → APPROVED (Released/Cleared,
SHA-256-Siegel) oder REJECTED (Exception, Quarantäne).
"""

from .machine import (
    AssetState,
    BlockContainer,
    CheckKind,
    CheckResult,
    PhysicalAsset,
    SpatialStateMachine,
)

__all__ = [
    "AssetState",
    "BlockContainer",
    "CheckKind",
    "CheckResult",
    "PhysicalAsset",
    "SpatialStateMachine",
]
