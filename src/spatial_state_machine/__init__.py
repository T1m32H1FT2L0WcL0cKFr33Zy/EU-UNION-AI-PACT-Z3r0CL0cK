# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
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
