# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""FFmpeg assembly: PNG/EXR frame sequences -> MP4 / WebM / MOV / GIF."""

from __future__ import annotations

import shutil
import subprocess
from pathlib import Path


def _check_ffmpeg() -> str:
    exe = shutil.which("ffmpeg")
    if exe is None:
        raise RuntimeError("ffmpeg not found on PATH")
    return exe


def encode_frames(
    frames_dir: str | Path,
    out_path: str | Path,
    fps: int,
    pattern: str = "frame_%04d.png",
    crf: int = 18,
) -> Path:
    """Encode ``frames_dir/pattern`` into a container based on ``out_path``.

    Supported: .mp4 (libx264), .webm (libvpx-vp9), .mov (prores_ks),
    .gif (palette two-pass).
    """
    frames_dir = Path(frames_dir)
    out_path = Path(out_path)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    ffmpeg = _check_ffmpeg()
    src = str(frames_dir / pattern)
    ext = out_path.suffix.lower()

    if ext == ".mp4":
        cmd = [
            ffmpeg,
            "-y",
            "-framerate",
            str(fps),
            "-i",
            src,
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-crf",
            str(crf),
            str(out_path),
        ]
    elif ext == ".mov":
        cmd = [
            ffmpeg,
            "-y",
            "-framerate",
            str(fps),
            "-i",
            src,
            "-c:v",
            "prores_ks",
            "-profile:v",
            "3",
            str(out_path),
        ]
    elif ext == ".webm":
        cmd = [
            ffmpeg,
            "-y",
            "-framerate",
            str(fps),
            "-i",
            src,
            "-c:v",
            "libvpx-vp9",
            "-b:v",
            "0",
            "-crf",
            str(crf + 8),
            "-pix_fmt",
            "yuv420p",
            str(out_path),
        ]
    elif ext == ".gif":
        palette = out_path.with_suffix(".palette.png")
        subprocess.run(
            [
                ffmpeg,
                "-y",
                "-framerate",
                str(fps),
                "-i",
                src,
                "-vf",
                "fps=%d,scale=640:-1:flags=lanczos,palettegen" % fps,
                str(palette),
            ],
            check=True,
            capture_output=True,
        )
        subprocess.run(
            [
                ffmpeg,
                "-y",
                "-framerate",
                str(fps),
                "-i",
                src,
                "-i",
                str(palette),
                "-lavfi",
                "fps=%d,scale=640:-1:flags=lanczos [x]; [x][1:v] paletteuse" % fps,
                str(out_path),
            ],
            check=True,
            capture_output=True,
        )
        palette.unlink(missing_ok=True)
        return out_path
    else:
        raise ValueError(f"unsupported container {ext!r}; use .mp4/.webm/.mov/.gif")

    subprocess.run(cmd, check=True, capture_output=True)
    return out_path
