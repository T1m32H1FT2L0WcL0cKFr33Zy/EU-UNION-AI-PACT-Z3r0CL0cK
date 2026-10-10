#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Demo render: 10 s @ 60 fps portal door driven by the X-Graph.

Usage:
    python3 scripts/render_xgraph_video.py [--out output/xgraph_door] [--fast]

Writes MP4/WebM/GIF plus preview_spec.json (consumed verbatim by
deploy_complete/xgraph_door_preview.html).
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "src"))

from xgraph_video import (  # noqa: E402
    DoorController,
    EngineConfig,
    KeyPoint,
    Sampler,
    XGraphCurve,
    XGraphVideoEngine,
)
from xgraph_video.srt import Cue  # noqa: E402

# The 10 s / 60 fps remap from the design notes: creep in, slam through,
# ease out and hold on the last second.
REMAP = XGraphCurve(
    [
        KeyPoint(0.0, 0.00, "linear"),
        KeyPoint(0.1, 0.08, "ease_in_out"),
        KeyPoint(0.2, 0.18, "ease_in_out"),
        KeyPoint(0.3, 0.35, "ease_in_out"),
        KeyPoint(0.4, 0.55, "ease_in_out"),
        KeyPoint(0.5, 0.72, "ease_in_out"),
        KeyPoint(0.6, 0.84, "ease_in_out"),
        KeyPoint(0.7, 0.92, "ease_in_out"),
        KeyPoint(0.8, 0.97, "ease_in_out"),
        KeyPoint(0.9, 1.00, "hold"),
        KeyPoint(1.0, 1.00, "hold"),
    ]
)

DEMO_CUES = [
    Cue(0.4, 2.2, "X-Graph Video Engine"),
    Cue(2.6, 4.4, "Time remapping, not playback"),
    Cue(4.8, 6.6, "The door is the timeline"),
    Cue(7.0, 9.2, "Same curve · browser & render"),
]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="output/xgraph_door")
    ap.add_argument("--fast", action="store_true", help="720p@30 short smoke render")
    ap.add_argument("--sampler", choices=["normal", "interval", "variable"], default="normal")
    args = ap.parse_args()

    if args.fast:
        w, h, fps = 960, 540, 30
    else:
        w, h, fps = 1920, 1080, 60

    sampler = Sampler.normal()
    if args.sampler == "interval":
        sampler = Sampler.interval(6)
    elif args.sampler == "variable":
        sampler = Sampler.variable([(60, 1), (30, 1), (15, 1), (30, 1), (60, 1)])

    engine = XGraphVideoEngine(
        EngineConfig(
            duration_s=10.0,
            fps=fps,
            width=w,
            height=h,
            remap_curve=REMAP,
            sampler=sampler,
            door=DoorController(),
            cues=DEMO_CUES,
        )
    )

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    engine.write_preview_spec(out / "preview_spec.json")

    n = engine.timeline.frame_count
    print(f"X-Graph door demo: {w}x{h} @{fps}fps, {n} frames -> {out}")

    def progress(done: int, total: int) -> None:
        if done % 30 == 0 or done == total:
            print(f"\r  frames {done}/{total}", end="", flush=True)

    formats = ("mp4", "webm", "gif") if not args.fast else ("mp4",)
    outputs = engine.render_video(out, formats=formats, name="xgraph_door", on_progress=progress)
    print()
    for fmt, path in outputs.items():
        print(f"  {fmt}: {path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
