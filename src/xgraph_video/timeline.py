# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Video timeline in real seconds / frame indices."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Timeline:
    """A ``duration``-second clip at ``fps`` frames per second.

    Real time only — which *virtual* instant each frame shows is decided
    by the X-Graph curve, not here.
    """

    duration_s: float
    fps: int

    def __post_init__(self) -> None:
        if self.duration_s <= 0:
            raise ValueError("duration_s must be > 0")
        if self.fps <= 0:
            raise ValueError("fps must be > 0")

    @property
    def frame_count(self) -> int:
        return int(round(self.duration_s * self.fps))

    def frame_time(self, index: int) -> float:
        """Real seconds of output frame ``index``."""
        return index / self.fps
