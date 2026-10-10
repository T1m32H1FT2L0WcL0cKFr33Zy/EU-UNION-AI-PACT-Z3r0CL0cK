# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Minimal SRT subtitle parser -> timed text cues for kinetic typography."""

from __future__ import annotations

import re
from dataclasses import dataclass
from pathlib import Path

_TS = re.compile(r"(?P<h>\d{1,2}):(?P<m>\d{2}):(?P<s>\d{2})[,.](?P<ms>\d{3})")


@dataclass(frozen=True)
class Cue:
    """Text shown between ``start_s`` and ``end_s`` (real clip seconds)."""

    start_s: float
    end_s: float
    text: str


def _ts_to_seconds(ts: str) -> float:
    m = _TS.match(ts.strip())
    if not m:
        raise ValueError(f"bad SRT timestamp: {ts!r}")
    return int(m["h"]) * 3600 + int(m["m"]) * 60 + int(m["s"]) + int(m["ms"]) / 1000.0


def parse_srt(text: str) -> list[Cue]:
    cues: list[Cue] = []
    for block in re.split(r"\n\s*\n", text.strip()):
        lines = [ln.strip() for ln in block.strip().splitlines() if ln.strip()]
        if len(lines) < 2:
            continue
        if "-->" not in lines[0]:
            lines = lines[1:]
            if not lines or "-->" not in lines[0]:
                continue
        start_s, end_s = (p.strip() for p in lines[0].split("-->", 1))
        body = " ".join(lines[1:])
        cues.append(Cue(_ts_to_seconds(start_s), _ts_to_seconds(end_s), body))
    return cues


def load_srt(path: str | Path) -> list[Cue]:
    return parse_srt(Path(path).read_text(encoding="utf-8"))
