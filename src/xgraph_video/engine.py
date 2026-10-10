# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""X-Graph Video Engine: orchestrates timeline -> frames -> video.

Real Time -> Video Timeline -> X-Graph (time remap) -> Virtual Time
-> Door State -> Frame Renderer -> PNG -> FFmpeg -> MP4/WebM/MOV
"""

from __future__ import annotations

import json
from dataclasses import dataclass, field
from pathlib import Path
from typing import Callable, Iterator

from PIL import Image

from xgraph_video.door_state import DoorController, DoorStateResult
from xgraph_video.encoder import encode_frames
from xgraph_video.renderer import DoorSceneRenderer
from xgraph_video.sampler import Sampler
from xgraph_video.srt import Cue, load_srt
from xgraph_video.time_mapper import TimeMapper
from xgraph_video.timeline import Timeline
from xgraph_video.xgraph import XGraphCurve


@dataclass
class EngineConfig:
    duration_s: float = 10.0
    fps: int = 60
    width: int = 1920
    height: int = 1080
    seed: int = 7
    remap_curve: XGraphCurve = field(default_factory=XGraphCurve.linear)
    sampler: Sampler = field(default_factory=Sampler.normal)
    door: DoorController = field(default_factory=DoorController)
    camera_curve: XGraphCurve | None = None
    cues: list[Cue] = field(default_factory=list)
    srt_path: str | None = None


@dataclass(frozen=True)
class FramePlan:
    index: int
    real_s: float
    vt: float
    door: DoorStateResult


class XGraphVideoEngine:
    """Frame engine: same X-Graph drives preview and offline render."""

    def __init__(self, config: EngineConfig):
        self.config = config
        self.timeline = Timeline(config.duration_s, config.fps)
        self.mapper = TimeMapper(config.remap_curve, config.duration_s)
        self.renderer = DoorSceneRenderer(
            width=config.width,
            height=config.height,
            seed=config.seed,
            camera_curve=config.camera_curve
            or XGraphCurve.from_pairs([(0.0, 0.0), (0.45, 0.55), (0.7, 0.75), (1.0, 1.0)]),
        )
        self.cues = list(config.cues)
        if config.srt_path:
            self.cues += load_srt(config.srt_path)
            self.cues.sort(key=lambda c: c.start_s)

    def frame_plan(self) -> list[FramePlan]:
        """(index, real sample time, virtual time, door state) per frame."""
        real_times = self.config.sampler.sample_times(self.timeline)
        return [
            FramePlan(
                index=i,
                real_s=rt,
                vt=(vt := self.mapper.virtual_time(rt)),
                door=self.config.door.evaluate(vt),
            )
            for i, rt in enumerate(real_times)
        ]

    def iter_frames(self) -> Iterator[tuple[FramePlan, Image.Image]]:
        for plan in self.frame_plan():
            yield plan, self.renderer.render(plan.vt, plan.door, cues=self.cues, real_s=plan.real_s)

    def render_frames(
        self,
        frames_dir: str | Path,
        on_progress: Callable[[int, int], None] | None = None,
    ) -> list[Path]:
        frames_dir = Path(frames_dir)
        frames_dir.mkdir(parents=True, exist_ok=True)
        total = self.timeline.frame_count
        paths: list[Path] = []
        for plan, img in self.iter_frames():
            p = frames_dir / f"frame_{plan.index:04d}.png"
            img.save(p)
            paths.append(p)
            if on_progress:
                on_progress(plan.index + 1, total)
        return paths

    def render_video(
        self,
        out_dir: str | Path,
        formats: tuple[str, ...] = ("mp4",),
        name: str = "xgraph_door",
        keep_frames: bool = True,
        on_progress: Callable[[int, int], None] | None = None,
    ) -> dict[str, Path]:
        out_dir = Path(out_dir)
        frames_dir = out_dir / "frames"
        self.render_frames(frames_dir, on_progress=on_progress)
        outputs: dict[str, Path] = {}
        for fmt in formats:
            outputs[fmt] = encode_frames(frames_dir, out_dir / f"{name}.{fmt}", self.config.fps)
        if not keep_frames:
            for p in frames_dir.glob("frame_*.png"):
                p.unlink()
            frames_dir.rmdir()
        return outputs

    def preview_spec(self) -> dict:
        """JSON spec consumed by the realtime canvas preview (same X-Graph)."""
        c = self.config
        return {
            "duration_s": c.duration_s,
            "fps": c.fps,
            "remap_keys": [
                {"t": p.t, "value": p.value, "easing": p.easing} for p in c.remap_curve.points
            ],
            "door": {
                "opening_start": c.door.opening_start,
                "open_at": c.door.open_at,
                "hold_start": c.door.hold_start,
                "hold_until": c.door.hold_until,
                "closed_at": c.door.closed_at,
            },
            "cues": [{"start_s": q.start_s, "end_s": q.end_s, "text": q.text} for q in self.cues],
        }

    def write_preview_spec(self, path: str | Path) -> Path:
        path = Path(path)
        path.write_text(json.dumps(self.preview_spec(), indent=2))
        return path
