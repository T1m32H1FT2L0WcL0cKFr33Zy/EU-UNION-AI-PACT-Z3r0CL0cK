# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`finance.datapipe.inspector` — Atomic Code Inspector.

Implements module 2 of the *Finance Datapipe / Atomic Code Projector*
specification: granular tokenisation of a source text into its atomic
constituents — characters, spaces, line breaks, punctuation, words and
logical blocks — and the deterministic *ping-resonance score* derived from
their weighted distribution.  The metrics are grouped on the three levels
used by the concept document: micro (characters/spaces), syntax
(punctuation/operators) and macro (words, sentences, blocks).
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field

_WORD = re.compile(r"\b\w+\b")
_PUNCTUATION = re.compile(r"[^\w\s]")
_BLOCK = re.compile(r"\b(?:def|class|if|for|while|func|fn|struct|impl)\b")
_SENTENCE = re.compile(r"[.!?;:]+(?:\s|$)")

# Weighting factors of the ping-resonance formula (deterministic, explainable).
WEIGHT_CHARACTERS = 0.001
WEIGHT_WORDS = 0.05
WEIGHT_PUNCTUATION = 0.02
WEIGHT_BLOCKS = 1.5
WEIGHT_SPACES = -0.0001
MIN_RESONANCE = 1.0


@dataclass(frozen=True)
class AtomicMetrics:
    """Atomic decomposition of a source text."""

    characters: int = 0
    spaces: int = 0
    newlines: int = 0
    punctuation: int = 0
    words: int = 0
    sentences: int = 0
    blocks: int = 0

    def resonance_score(self) -> float:
        """Compute the deterministic ping-resonance score."""
        score = (
            self.characters * WEIGHT_CHARACTERS
            + self.words * WEIGHT_WORDS
            + self.punctuation * WEIGHT_PUNCTUATION
            + self.blocks * WEIGHT_BLOCKS
            + self.spaces * WEIGHT_SPACES
        )
        return round(max(score, MIN_RESONANCE), 4)


@dataclass(frozen=True)
class InspectionResult:
    """Result of the atomic inspection for one artefact."""

    artefact: str
    metrics: AtomicMetrics
    resonance_score: float
    levels: dict[str, dict[str, int]] = field(default_factory=dict)

    def summary(self) -> str:
        """Return a short human-readable summary."""
        return f"InspectionResult: {self.artefact} (resonance={self.resonance_score})"


def analyze_atoms(text: str) -> AtomicMetrics:
    """Decompose a text into its atomic metrics."""
    return AtomicMetrics(
        characters=len(text),
        spaces=text.count(" "),
        newlines=text.count("\n"),
        punctuation=len(_PUNCTUATION.findall(text)),
        words=len(_WORD.findall(text)),
        sentences=len(_SENTENCE.findall(text)),
        blocks=len(_BLOCK.findall(text)),
    )


def inspect_artefact(name: str, text: str) -> InspectionResult:
    """Inspect a named artefact and return metrics, score and level split."""
    metrics = analyze_atoms(text)
    levels = {
        "micro": {
            "characters": metrics.characters,
            "spaces": metrics.spaces,
            "newlines": metrics.newlines,
        },
        "syntax": {"punctuation": metrics.punctuation},
        "macro": {
            "words": metrics.words,
            "sentences": metrics.sentences,
            "blocks": metrics.blocks,
        },
    }
    return InspectionResult(
        artefact=name,
        metrics=metrics,
        resonance_score=metrics.resonance_score(),
        levels=levels,
    )


__all__ = [
    "AtomicMetrics",
    "InspectionResult",
    "MIN_RESONANCE",
    "analyze_atoms",
    "inspect_artefact",
]
