# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Example veredelung module: core anchor status report.

A minimal, purely additive refinement: it contributes a read-only report of
the core reference anchor status. It does not modify any protected path — it
only *adds* a reporting capability, demonstrating the add-on-only rule
(HCR-VE, S8).
"""

from __future__ import annotations

from .base import Contribution, VeredelungModule

__all__ = ["AnchorStatusModule", "MODULE"]


class AnchorStatusModule(VeredelungModule):
    """Contributes a read-only core-anchor status report."""

    name = "anchor_status"
    version = "1.0.0"
    description = "Read-only report of the core reference anchor status (additive)."

    def contributes(self) -> list[Contribution]:
        return [
            Contribution(
                kind="report",
                name="core_anchor_status",
                description=(
                    "Read-only status of the core reference anchor "
                    "(version, protected file count, Merkle root prefix)."
                ),
            )
        ]


MODULE = AnchorStatusModule()
