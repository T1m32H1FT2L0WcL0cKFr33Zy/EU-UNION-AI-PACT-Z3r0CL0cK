# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Explicit interface for veredelung (refinement) modules — HCR-VE (S8).

Add-on-only rule (see ``docs/veredelung/06_VEREDELUNGSREGEL.md``):

* A veredelung module lives **only** in ``src/veredelung/``.
* It may only **contribute** (add) functionality through the explicit
  interface below. It must never modify the protected core — any change to a
  protected path is rejected by ``tools/anchor_check.py`` (CI gate, S3/S4).
* The interface is deliberately *additive*: it exposes ``contributes()``
  (what the module adds) and ``validate()`` (a self-check). There is no
  ``modify()`` / ``override()`` surface — the type system makes the
  add-on-only rule explicit.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass

__all__ = ["Contribution", "VeredelungModule"]


@dataclass(frozen=True)
class Contribution:
    """A single additive contribution a veredelung module makes.

    ``kind`` is a short category (e.g. ``"tool"``, ``"check"``, ``"report"``,
    ``"endpoint"``); ``name`` is a stable identifier; ``description`` explains
    what is added. A contribution is always *additive* — it never replaces or
    overwrites an existing core behavior.
    """

    kind: str
    name: str
    description: str


class VeredelungModule(ABC):
    """Base interface every veredelung module must implement.

    Subclasses declare their identity (``name``, ``version``,
    ``description``) and their additive contributions (``contributes()``).
    The add-on-only rule is enforced structurally: the interface has no
    surface for modifying the protected core.
    """

    name: str
    version: str
    description: str

    @abstractmethod
    def contributes(self) -> list[Contribution]:
        """Return the additive contributions this module makes.

        Must be non-empty: a veredelung module that contributes nothing is
        not a refinement.
        """

    def validate(self) -> bool:
        """Self-check: the module is well-formed and additive.

        Returns True when the identity is set and the module contributes at
        least one well-formed contribution.
        """
        if not (self.name and self.version and self.description):
            return False
        contributions = self.contributes()
        if not contributions:
            return False
        return all(c.kind and c.name and c.description for c in contributions)
