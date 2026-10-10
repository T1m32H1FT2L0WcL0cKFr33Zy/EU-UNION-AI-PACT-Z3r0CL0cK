# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Archive, corpus and atlas modules for the Finance Systems Compliance project."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

from ._base import SummarisableDataclass


@dataclass
class ArchiveLibrary(SummarisableDataclass):
    """Library of archived finance modules and artefacts."""

    name: str = "Archive Library"
    archives: list[str] = field(default_factory=list)
    modules: dict[str, str] = field(default_factory=dict)

    @classmethod
    def default(cls) -> ArchiveLibrary:
        """Return a populated archive library."""
        return cls(
            name="Finance Archive Library",
            archives=["ai_fraternity_network", "concept", "ui", "universe"],
            modules={
                "ai_fraternity_network": "src/finance/ai_fraternity_network.py",
                "concept": "src/finance/concept.py",
                "ui": "src/finance/ui.py",
                "universe": "src/finance/universe.py",
            },
        )


@dataclass
class SourceCorpus(SummarisableDataclass):
    """Collection of source documents used by the build."""

    name: str = "Source Corpus"
    sources: list[str] = field(default_factory=list)
    metadata: dict[str, Any] = field(default_factory=dict)

    @classmethod
    def default(cls) -> SourceCorpus:
        """Return a populated source corpus."""
        return cls(
            name="Finance Source Corpus",
            sources=["AI Fraternity Network whitepaper"],
            metadata={"version": "1.0.0", "language": "en"},
        )


@dataclass
class UniversalAtlas(SummarisableDataclass):
    """Universal atlas of finance system concepts."""

    name: str = "Universal Atlas"
    entries: list[str] = field(default_factory=list)
    version: str = "1.0.0"

    @classmethod
    def default(cls) -> UniversalAtlas:
        """Return a populated universal atlas."""
        return cls(
            name="Finance Universal Atlas",
            entries=[
                "AI Fraternity Network",
                "Finance Concepts",
                "EU Compliance",
                "Trading UI",
            ],
            version="1.0.0",
        )


ARCHIVE_MODULE_MAP: dict[str, str] = {
    "ArchiveLibrary": "archive.py",
    "SourceCorpus": "archive.py",
    "UniversalAtlas": "archive.py",
}

__all__ = [
    "ARCHIVE_MODULE_MAP",
    "ArchiveLibrary",
    "SourceCorpus",
    "UniversalAtlas",
]
