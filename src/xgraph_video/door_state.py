# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Door state machine driven by virtual time.

The X-Graph hands each frame a virtual instant ``vt`` in [0, 1]; the
DoorController translates it into a discrete state plus a continuous
``open_amount`` (0 = shut, 1 = fully open):

    0.00 ───── CLOSED
    0.20 ───── OPENING
    0.40 ───── OPEN
    0.70 ───── HOLD
    0.85 ───── CLOSING
    1.00 ───── CLOSED
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import Enum

from xgraph_video.easing import apply_easing


class DoorState(Enum):
    CLOSED = "closed"
    OPENING = "opening"
    OPEN = "open"
    HOLD = "hold"
    CLOSING = "closing"


@dataclass(frozen=True)
class DoorStateResult:
    state: DoorState
    open_amount: float


@dataclass
class DoorController:
    """Threshold-driven door controller.

    Thresholds are virtual-time positions where the state changes;
    ``easing`` shapes the open/close ramps.
    """

    opening_start: float = 0.20
    open_at: float = 0.40
    hold_start: float = 0.70
    hold_until: float = 0.85
    closed_at: float = 1.00
    easing: str = "ease_in_out"

    def evaluate(self, vt: float) -> DoorStateResult:
        vt = min(1.0, max(0.0, vt))
        if vt < self.opening_start:
            return DoorStateResult(DoorState.CLOSED, 0.0)
        if vt < self.open_at:
            span = self.open_at - self.opening_start
            local = apply_easing(self.easing, (vt - self.opening_start) / span)
            return DoorStateResult(DoorState.OPENING, local)
        if vt < self.hold_start:
            return DoorStateResult(DoorState.OPEN, 1.0)
        if vt < self.hold_until:
            return DoorStateResult(DoorState.HOLD, 1.0)
        if vt < self.closed_at:
            span = self.closed_at - self.hold_until
            local = apply_easing(self.easing, (vt - self.hold_until) / span)
            return DoorStateResult(DoorState.CLOSING, 1.0 - local)
        return DoorStateResult(DoorState.CLOSED, 0.0)

    def state_at(self, vt: float) -> DoorState:
        return self.evaluate(vt).state
