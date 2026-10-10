# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""X-Graph curve: keyframed value function with per-segment easing."""

from __future__ import annotations

from dataclasses import dataclass, field

from xgraph_video.easing import apply_easing


@dataclass(frozen=True)
class KeyPoint:
    """One keyframe: domain position ``t`` -> ``value`` with an outgoing easing."""

    t: float
    value: float
    easing: str = "ease_in_out"


@dataclass
class XGraphCurve:
    """Piecewise keyframed curve.

    ``points`` are sorted by ``t``; :meth:`evaluate` clamps outside the
    defined domain. The same curve type drives every animated channel
    (time remapping, camera, door, objects) — the X-Graph *is* the
    timeline.
    """

    points: list[KeyPoint] = field(default_factory=list)

    def __post_init__(self) -> None:
        if not self.points:
            raise ValueError("XGraphCurve needs at least one KeyPoint")
        self.points = sorted(self.points, key=lambda p: p.t)

    @classmethod
    def from_pairs(
        cls, pairs: list[tuple[float, float]], easing: str = "ease_in_out"
    ) -> "XGraphCurve":
        return cls([KeyPoint(t, v, easing) for t, v in pairs])

    @classmethod
    def constant(cls, value: float) -> "XGraphCurve":
        return cls([KeyPoint(0.0, value)])

    @classmethod
    def linear(cls) -> "XGraphCurve":
        return cls([KeyPoint(0.0, 0.0, "linear"), KeyPoint(1.0, 1.0)])

    def evaluate(self, t: float) -> float:
        pts = self.points
        if t <= pts[0].t:
            return pts[0].value
        if t >= pts[-1].t:
            return pts[-1].value
        lo, hi = 0, len(pts) - 1
        while hi - lo > 1:
            mid = (lo + hi) // 2
            if pts[mid].t <= t:
                lo = mid
            else:
                hi = mid
        a, b = pts[lo], pts[hi]
        span = b.t - a.t
        local = (t - a.t) / span if span > 0 else 1.0
        eased = apply_easing(a.easing, local)
        return a.value + (b.value - a.value) * eased

    def sample(self, times: list[float]) -> list[float]:
        return [self.evaluate(t) for t in times]

    def normalized(self) -> "XGraphCurve":
        """Return a copy whose domain is remapped to [0, 1]."""
        t0, t1 = self.points[0].t, self.points[-1].t
        span = t1 - t0 or 1.0
        return XGraphCurve([KeyPoint((p.t - t0) / span, p.value, p.easing) for p in self.points])
