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
