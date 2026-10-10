# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""10²⁴ Exascale Namespace Architecture.

79 Storage-Systeme in 15 Tiers, klassifiziert nach Namespace-Skalierbarkeit
(10²⁴ true Exascale, 10¹⁸, 10¹⁵, 2⁶⁴, limited) plus 8-Layer
Quick-Reference-Stack.
"""

from .namespace_tiers import (
    TIERS,
    StorageSystem,
    all_systems,
    by_scale,
    quick_reference_stack,
    stats,
    tier,
)

__all__ = [
    "TIERS",
    "StorageSystem",
    "all_systems",
    "by_scale",
    "quick_reference_stack",
    "stats",
    "tier",
]
