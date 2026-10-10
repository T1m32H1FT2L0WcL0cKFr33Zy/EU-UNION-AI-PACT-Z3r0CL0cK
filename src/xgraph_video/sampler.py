# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Sampling profiles — the intervallometer.

Instead of "every N seconds one picture", a profile decides at which
*real* times the virtual world is sampled to produce each output frame.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum

from xgraph_video.timeline import Timeline


class SamplingProfile(Enum):
    NORMAL = "normal"
    INTERVAL = "interval"
    VARIABLE = "variable"


@dataclass
class Sampler:
    """Produces the real-time instant rendered into each output frame.

    - ``NORMAL``: every output frame samples a new instant (full fps).
    - ``INTERVAL``: every ``every_n``-th output frame samples a new
      instant; the frames in between repeat the last sample — this is the
      classic intervallometer (e.g. 10/5/2 fps on a 60 fps timeline).
    - ``VARIABLE``: a list of ``(fps, weight)`` segments distributed over
      the clip. E.g. ``[(60,1),(30,1),(15,1),(30,1),(60,1)]`` yields slow
      sampling in the middle and fast sampling at both ends.
    """

    profile: SamplingProfile = SamplingProfile.NORMAL
    every_n: int = 2
    segments: list[tuple[int, float]] = field(default_factory=list)

    @classmethod
    def normal(cls) -> "Sampler":
        return cls(SamplingProfile.NORMAL)

    @classmethod
    def interval(cls, every_n: int = 6) -> "Sampler":
        """``every_n=6`` on a 60 fps timeline samples at 10 fps."""
        return cls(SamplingProfile.INTERVAL, every_n=every_n)

    @classmethod
    def variable(cls, segments: list[tuple[int, float]]) -> "Sampler":
        return cls(SamplingProfile.VARIABLE, segments=list(segments))

    def effective_fps(self, index: int, timeline: Timeline) -> float:
        """Sample rate active for output frame ``index``."""
        if self.profile is SamplingProfile.NORMAL:
            return float(timeline.fps)
        if self.profile is SamplingProfile.INTERVAL:
            return timeline.fps / max(1, self.every_n)
        # VARIABLE: locate the segment this frame falls in.
        total_weight = sum(w for _, w in self.segments) or 1.0
        rel = index / max(1, timeline.frame_count)
        acc = 0.0
        for fps, w in self.segments:
            acc += w / total_weight
            if rel <= acc:
                return float(fps)
        return float(self.segments[-1][0]) if self.segments else float(timeline.fps)

    def sample_times(self, timeline: Timeline) -> list[float]:
        """Real seconds to render for each output frame."""
        n = timeline.frame_count
        if self.profile is SamplingProfile.NORMAL:
            return [i / timeline.fps for i in range(n)]

        times: list[float] = []
        last = 0.0
        if self.profile is SamplingProfile.INTERVAL:
            step = max(1, self.every_n)
            for i in range(n):
                if i % step == 0:
                    last = i / timeline.fps
                times.append(last)
            return times

        # VARIABLE: per segment emit ``seg_fps`` distinct samples stretched
        # over the segment's share of output frames.
        total_weight = sum(w for _, w in self.segments) or 1.0
        frame_at = 0
        t = 0.0
        for fps, w in self.segments:
            seg_frames = int(round(n * w / total_weight))
            seg_frames = max(1, min(seg_frames, n - frame_at))
            seg_dur = seg_frames / timeline.fps
            n_samples = max(1, int(round(seg_dur * fps)))
            for i in range(seg_frames):
                s = min(n_samples - 1, i * n_samples // seg_frames)
                times.append(t + s / fps)
            t += seg_dur
            frame_at += seg_frames
        while len(times) < n:
            times.append(t)
        return times[:n]
