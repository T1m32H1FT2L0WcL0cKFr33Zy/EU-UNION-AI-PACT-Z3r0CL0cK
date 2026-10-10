# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Shared mixin for summarisable dataclasses."""

from __future__ import annotations

from dataclasses import asdict
from typing import Any


class SummarisableDataclass:
    """Mixin that provides a generic summary and dict export."""

    def summary(self) -> str:
        """Return a short human-readable summary."""
        for attr in ("title", "name", "concept", "description"):
            value = getattr(self, attr, "")
            if value:
                return f"{self.__class__.__name__}: {value}"
        return self.__class__.__name__

    def to_dict(self) -> dict[str, Any]:
        """Serialise the dataclass into a plain dictionary."""
        return asdict(self)  # type: ignore[call-overload]
