# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Veredelung (refinement) modules — add-on-only (HCR-VE, S8).

This package is the **only** place where veredelung (refinement) modules may
live. The add-on-only rule (see ``docs/veredelung/06_VEREDELUNGSREGEL.md``):

1. **Location:** a refinement module lives only in ``src/veredelung/``.
2. **Additive:** it may only *contribute* (add) functionality through the
   explicit :class:`VeredelungModule` interface — never modify the protected
   core. Any change to a protected path is rejected by
   ``tools/anchor_check.py`` (CI gate, S3/S4).
3. **Explicit interface:** every module implements
   :class:`~veredelung.base.VeredelungModule` and is discovered by
   :func:`discover_modules`.

Leitprinzip: *Veredeln, ergänzen, bewahren — niemals eigenmächtig
überschreiben.*
"""

from __future__ import annotations

import importlib
import pkgutil
from pathlib import Path

from .base import Contribution, VeredelungModule

__all__ = ["Contribution", "VeredelungModule", "PACKAGE_DIR", "discover_modules"]

PACKAGE_DIR = Path(__file__).resolve().parent


def discover_modules() -> dict[str, VeredelungModule]:
    """Discover all :class:`VeredelungModule` instances in this package.

    Each submodule may expose a module-level ``MODULE`` instance. Only modules
    inside ``src/veredelung/`` are discovered — this enforces the add-on-only
    rule: refinements live here, nowhere else.

    Returns a mapping of module name -> module instance.
    """
    found: dict[str, VeredelungModule] = {}
    for info in pkgutil.iter_modules([str(PACKAGE_DIR)]):
        if info.name.startswith("_") or info.name == "base":
            continue
        module = importlib.import_module(f"{__name__}.{info.name}")
        candidate = getattr(module, "MODULE", None)
        if isinstance(candidate, VeredelungModule):
            found[candidate.name] = candidate
    return found
