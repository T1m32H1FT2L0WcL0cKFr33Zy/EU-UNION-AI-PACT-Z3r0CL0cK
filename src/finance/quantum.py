# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`finance.quantum` — Quantum amplitude encoding stub.

Python-level reference for the quantum amplitude encoding function from the
*ReadyBLess* source, avoiding an external NumPy dependency.
"""

from __future__ import annotations

import math


def amplitude_encode(data: list[float], n_qubits: int) -> list[float]:
    """Encode a real vector into a normalized amplitude vector of size 2^n_qubits.

    Reference: ReadyBLess source `quantum_encode.py`. The original uses
    `numpy.linalg.norm`; this implementation uses the equivalent Euclidean norm.
    """
    dim = 2**n_qubits
    vector = [0.0] * dim
    for i, value in enumerate(data):
        if i >= dim:
            break
        vector[i] = float(value)

    norm = math.sqrt(sum(x * x for x in vector))
    if norm == 0.0:
        raise ValueError("Null-Vektor kann nicht encodiert werden")

    return [x / norm for x in vector]


def native_quantum_project(state: list[float], axis: list[float]) -> float:
    """Compute the projection of `state` onto `axis` (inner product)."""
    if len(state) != len(axis):
        raise ValueError("state and axis must have the same dimension")
    return sum(s * a for s, a in zip(state, axis, strict=True))
