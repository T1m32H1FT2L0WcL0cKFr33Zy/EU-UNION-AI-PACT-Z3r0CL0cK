# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Easing functions for X-Graph keyframe interpolation."""

from __future__ import annotations

from typing import Callable, Literal

Easing = Literal[
    "linear",
    "hold",
    "ease_in",
    "ease_out",
    "ease_in_out",
    "smoothstep",
    "ease_in_cubic",
    "ease_out_cubic",
    "ease_in_out_cubic",
]

_EASINGS: dict[str, Callable[[float], float]] = {
    "linear": lambda t: t,
    # Step interpolation: keep the previous value until the next keyframe.
    "hold": lambda t: 0.0 if t < 1.0 else 1.0,
    "ease_in": lambda t: t * t,
    "ease_out": lambda t: 1.0 - (1.0 - t) * (1.0 - t),
    "ease_in_out": lambda t: t * t * (3.0 - 2.0 * t),
    "smoothstep": lambda t: t * t * (3.0 - 2.0 * t),
    "ease_in_cubic": lambda t: t * t * t,
    "ease_out_cubic": lambda t: 1.0 - (1.0 - t) ** 3,
    "ease_in_out_cubic": lambda t: (
        4.0 * t * t * t if t < 0.5 else 1.0 - (-2.0 * t + 2.0) ** 3 / 2.0
    ),
}


def apply_easing(name: str, t: float) -> float:
    """Apply named easing to ``t`` in [0, 1]."""
    t = min(1.0, max(0.0, t))
    try:
        return _EASINGS[name](t)
    except KeyError:
        raise ValueError(f"unknown easing {name!r}; choices: {sorted(_EASINGS)}") from None


def available_easings() -> list[str]:
    return sorted(_EASINGS)
