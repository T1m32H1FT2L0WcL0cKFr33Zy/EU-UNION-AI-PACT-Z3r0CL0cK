# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Parsing of the ``repositories.md`` deployment manifest.

The manifest lives on the shared storage pool and lists one repository per
entry, either as a Markdown link ``[name](https://host/org/repo.git)`` or as
a bare ``https://`` URL on its own line.  Optional metadata is attached via
``key: value`` comments directly under an entry, e.g.::

    [billing-api](https://github.com/org/billing-api.git)
      branch: main
      port: 9100
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path

_LINK_RE = re.compile(r"\[([^\]]+)\]\((https?://[^\s)]+)\)")
_URL_RE = re.compile(r"^(https?://\S+)\s*$")
_META_RE = re.compile(r"^\s*([A-Za-z_][\w-]*)\s*:\s*(\S+)\s*$")
_SLUG_RE = re.compile(r"[^a-z0-9]+")


def slugify(value: str) -> str:
    """Return a DNS-safe slug for a repository or deployment name."""
    slug = _SLUG_RE.sub("-", value.lower()).strip("-")
    return slug or "app"


def name_from_url(url: str) -> str:
    """Derive a repository name from the last path component of its URL."""
    tail = url.rstrip("/").rsplit("/", 1)[-1]
    if tail.endswith(".git"):
        tail = tail[: -len(".git")]
    return slugify(tail)


@dataclass(frozen=True)
class RepositoryEntry:
    """A single repository registered in the deployment manifest."""

    name: str
    url: str
    branch: str = ""
    port: int | None = None
    meta: dict[str, str] = field(default_factory=dict)

    @property
    def slug(self) -> str:
        """DNS-safe identifier used for hostnames and workspace paths."""
        return slugify(self.name)


class ManifestParser:
    """Parse ``repositories.md`` files into :class:`RepositoryEntry` objects."""

    @classmethod
    def parse_file(cls, path: str | Path) -> list[RepositoryEntry]:
        """Read and parse a manifest file; missing files yield no entries."""
        manifest = Path(path)
        if not manifest.is_file():
            return []
        return cls.parse(manifest.read_text(encoding="utf-8"))

    @classmethod
    def parse(cls, text: str) -> list[RepositoryEntry]:
        """Parse manifest text into de-duplicated repository entries."""
        entries: list[RepositoryEntry] = []
        seen_urls: set[str] = set()
        in_fence = False
        for raw_line in text.splitlines():
            line = raw_line.strip()
            if line.startswith("```"):
                in_fence = not in_fence
                continue
            if in_fence or not line or line.startswith("#"):
                continue
            link = _LINK_RE.search(line)
            url_match = _URL_RE.match(line)
            url = link.group(2) if link else (url_match.group(1) if url_match else "")
            if url:
                if url in seen_urls:
                    continue
                seen_urls.add(url)
                name = link.group(1).strip() if link else name_from_url(url)
                entries.append(RepositoryEntry(name=name, url=url))
                continue
            meta = _META_RE.match(line)
            if meta and entries:
                key, value = meta.group(1).lower(), meta.group(2)
                entry = entries[-1]
                if key == "branch":
                    entry = RepositoryEntry(
                        name=entry.name,
                        url=entry.url,
                        branch=value,
                        port=entry.port,
                        meta=entry.meta,
                    )
                    entries[-1] = entry
                elif key == "port" and value.isdigit():
                    entry = RepositoryEntry(
                        name=entry.name,
                        url=entry.url,
                        branch=entry.branch,
                        port=int(value),
                        meta=entry.meta,
                    )
                    entries[-1] = entry
                else:
                    entry.meta[key] = value
        return entries

    @classmethod
    def render(cls, entries: list[RepositoryEntry]) -> str:
        """Render entries back into a canonical manifest document."""
        lines = ["# repositories", ""]
        for entry in entries:
            lines.append(f"[{entry.name}]({entry.url})")
            if entry.branch:
                lines.append(f"  branch: {entry.branch}")
            if entry.port is not None:
                lines.append(f"  port: {entry.port}")
            for key, value in entry.meta.items():
                lines.append(f"  {key}: {value}")
            lines.append("")
        return "\n".join(lines)
