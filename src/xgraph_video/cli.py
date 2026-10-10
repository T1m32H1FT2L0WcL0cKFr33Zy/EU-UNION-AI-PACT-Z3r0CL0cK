# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""CLI: python -m xgraph_video.cli --duration 10 --fps 60 --out out/"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from xgraph_video.door_state import DoorController
from xgraph_video.engine import EngineConfig, XGraphVideoEngine
from xgraph_video.sampler import Sampler
from xgraph_video.xgraph import KeyPoint, XGraphCurve


def _curve(spec: str) -> XGraphCurve:
    """'t:v:easing,t:v:easing,...' e.g. '0:0:linear,2:0.18,10:1:smoothstep'."""
    pts = []
    for tok in spec.split(","):
        parts = tok.split(":")
        t, v = float(parts[0]), float(parts[1])
        pts.append(KeyPoint(t, v, parts[2] if len(parts) > 2 else "ease_in_out"))
    return XGraphCurve(pts).normalized()


def _sampler(name: str, interval: int, varspec: str) -> Sampler:
    if name == "normal":
        return Sampler.normal()
    if name == "interval":
        return Sampler.interval(interval)
    if name == "variable":
        # '60:1,30:1,15:1,30:1,60:1' -> (fps, weight) segments
        return Sampler.variable(
            [(int(f.split(":")[0]), float(f.split(":")[1])) for f in varspec.split(",")]
        )
    raise ValueError(name)


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(prog="xgraph-video", description="X-Graph Video Engine")
    p.add_argument("--duration", type=float, default=10.0)
    p.add_argument("--fps", type=int, default=60)
    p.add_argument("--size", default="1920x1080")
    p.add_argument("--seed", type=int, default=7)
    p.add_argument(
        "--curve",
        default="0:0:linear,0.1:0.08,0.2:0.18,0.3:0.35,0.4:0.55,"
        "0.5:0.72,0.6:0.84,0.7:0.92,0.8:0.97,0.9:1:hold,1:1:hold",
        help="remap keyframes 't:v:easing,...' (t normalized 0..1)",
    )
    p.add_argument("--sampler", choices=["normal", "interval", "variable"], default="normal")
    p.add_argument("--interval", type=int, default=6, help="every_n for INTERVAL")
    p.add_argument("--varspec", default="60:1,30:1,15:1,30:1,60:1")
    p.add_argument("--srt", default=None, help="SRT file for kinetic captions")
    p.add_argument("--formats", default="mp4", help="comma list: mp4,webm,mov,gif")
    p.add_argument("--out", default="out/xgraph_door")
    p.add_argument("--preview-spec", default=None, help="write preview JSON here")
    p.add_argument("--no-video", action="store_true", help="render frames only")
    args = p.parse_args(argv)

    w, h = (int(x) for x in args.size.lower().split("x"))
    cfg = EngineConfig(
        duration_s=args.duration,
        fps=args.fps,
        width=w,
        height=h,
        seed=args.seed,
        remap_curve=_curve(args.curve),
        sampler=_sampler(args.sampler, args.interval, args.varspec),
        door=DoorController(),
        srt_path=args.srt,
    )
    engine = XGraphVideoEngine(cfg)

    if args.preview_spec:
        engine.write_preview_spec(args.preview_spec)
        print(f"preview spec -> {args.preview_spec}")

    def progress(done: int, total: int) -> None:
        print(f"\rframes {done}/{total}", end="", flush=True)

    out = Path(args.out)
    if args.no_video:
        engine.render_frames(out / "frames", on_progress=progress)
        print()
        return 0
    outputs = engine.render_video(out, formats=tuple(args.formats.split(",")), on_progress=progress)
    print()
    for fmt, path in outputs.items():
        print(f"{fmt}: {path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
