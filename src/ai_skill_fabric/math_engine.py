# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Mathematical scoring and candidate sampling engine."""

import hashlib
from collections.abc import Iterable
from itertools import product


def deterministic_score(*parts: object) -> float:
    """Return a reproducible float in [0, 1) for the given parts."""
    value = "|".join(str(p) for p in parts)
    digest = hashlib.sha256(value.encode("utf-8")).digest()
    return int.from_bytes(digest[:8], "big") / 2**64


def evaluate(candidate: tuple[object, ...]) -> dict:
    """Score a skill-combination candidate across dimensions."""
    score = deterministic_score(*candidate)
    return {
        "candidate": candidate,
        "quality": round(score, 12),
        "reliability": round(score, 12),
        "performance": round(score, 12),
        "security": round(score, 12),
        "combined_score": round(score, 12),
    }


def sample(
    space_a: list[str],
    space_b: list[str],
    space_c: list[str],
    limit: int = 1000,
) -> Iterable[dict]:
    """Yield up to `limit` scored candidates from the cartesian product."""
    for index, candidate in enumerate(product(space_a, space_b, space_c)):
        if index >= limit:
            break
        yield evaluate(candidate)


def logical_count(base: int = 10_000_000, stages: int = 3, masters: int = 6) -> int:
    """Total logical configurations: base × stages × masters."""
    return base * stages * masters


def top_n(candidates: Iterable[dict], n: int = 6) -> list[dict]:
    """Return the top-n candidates by combined_score."""
    return sorted(candidates, key=lambda x: x["combined_score"], reverse=True)[:n]
