# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`finance.masterbook_registry` — DP Masterbook catalog & search registry.

Provides read-only programmatic indexing, search, and SHA-256 fingerprinting
for the integrated DP Masterbook knowledge corpus under
``docs/konzepte/dp_masterbook/``. Never mutates authored source texts.
"""

from __future__ import annotations

import hashlib
import json
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

DEFAULT_MASTERBOOK_REL = Path("docs") / "konzepte" / "dp_masterbook"


@dataclass(frozen=True)
class MasterbookEntry:
    """Single indexed file inside the DP Masterbook corpus."""

    rel_path: str
    section: str
    name: str
    kind: str
    size_bytes: int


@dataclass
class MasterbookIndex:
    """Structured read-only index of the DP Masterbook corpus."""

    root: Path
    entries: list[MasterbookEntry] = field(default_factory=list)
    catalog_sha256: str = ""

    @classmethod
    def default(cls, repo_root: Path | None = None) -> MasterbookIndex:
        base = repo_root or Path(__file__).resolve().parents[2]
        return cls.from_directory(base / DEFAULT_MASTERBOOK_REL)

    @classmethod
    def from_directory(cls, directory: Path) -> MasterbookIndex:
        resolved = directory.resolve()
        if not resolved.is_dir():
            return cls(root=resolved, entries=[], catalog_sha256="")

        entries: list[MasterbookEntry] = []
        for path in sorted(resolved.rglob("*")):
            if not path.is_file():
                continue
            rel = path.relative_to(resolved).as_posix()
            section = rel.split("/", 1)[0] if "/" in rel else "ROOT"
            suffix = path.suffix.lower()
            if suffix == ".md":
                kind = "markdown"
            elif suffix == ".pdf":
                kind = "pdf"
            elif suffix in {".jpg", ".jpeg", ".png", ".svg", ".webp"}:
                kind = "image"
            else:
                kind = "other"
            entries.append(
                MasterbookEntry(
                    rel_path=rel,
                    section=section,
                    name=path.name,
                    kind=kind,
                    size_bytes=path.stat().st_size,
                )
            )

        canonical = json.dumps(
            [(e.rel_path, e.size_bytes) for e in entries],
            separators=(",", ":"),
            ensure_ascii=False,
        )
        digest = hashlib.sha256(canonical.encode("utf-8")).hexdigest()
        return cls(root=resolved, entries=entries, catalog_sha256=digest)

    def sections(self) -> dict[str, int]:
        counts: dict[str, int] = {}
        for entry in self.entries:
            counts[entry.section] = counts.get(entry.section, 0) + 1
        return dict(sorted(counts.items()))

    def infographics(self) -> list[MasterbookEntry]:
        return [e for e in self.entries if e.section == "BILDER" and e.kind == "image"]

    def search(self, query: str, *, limit: int = 25) -> list[MasterbookEntry]:
        needle = query.strip().lower()
        if not needle:
            return self.entries[: max(1, limit)]
        matches = [
            e
            for e in self.entries
            if needle in e.name.lower()
            or needle in e.section.lower()
            or needle in e.rel_path.lower()
        ]
        return matches[: max(1, limit)]

    def to_dict(self) -> dict[str, Any]:
        return {
            "present": self.root.is_dir() and bool(self.entries),
            "total_files": len(self.entries),
            "total_bytes": sum(e.size_bytes for e in self.entries),
            "infographics_count": len(self.infographics()),
            "sections": self.sections(),
            "catalog_sha256": self.catalog_sha256,
        }

    def summary(self) -> str:
        return (
            f"DP Masterbook: {len(self.entries)} files across {len(self.sections())} sections "
            f"({len(self.infographics())} infographics, sha256={self.catalog_sha256[:12]})"
        )
