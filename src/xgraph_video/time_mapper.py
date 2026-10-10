# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Time remapping: real video seconds -> virtual seconds via the X-Graph."""

from __future__ import annotations

from dataclasses import dataclass

from xgraph_video.xgraph import XGraphCurve


@dataclass
class TimeMapper:
    """Map real time (seconds within the clip) to virtual time (0..1).

    ``curve`` is evaluated on the normalized domain [0, 1] = the whole
    clip and returns the virtual instant in [0, 1] to display. This is
    the curve from the X-Graph node editor: slow at the start, fast
    through the door, ease-out at the end.
    """

    curve: XGraphCurve
    duration_s: float

    def virtual_time(self, real_s: float) -> float:
        t = real_s / self.duration_s if self.duration_s > 0 else 0.0
        return self.curve.evaluate(t)

    def virtual_times(self, real_times: list[float]) -> list[float]:
        return [self.virtual_time(t) for t in real_times]
