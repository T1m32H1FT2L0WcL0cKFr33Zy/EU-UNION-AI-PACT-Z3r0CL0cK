# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`finance.datapipe.registry` — Ingestion & Storage layer.

Implements module 1 of the *Finance Datapipe / Atomic Code Projector*
specification: a registry-driven ingestion layer.  Repositories enter the
pipeline exclusively through explicit registration — either by parsing a
Markdown registry file (``repositories.md`` on the storage pool) or through
the programmatic API — and every record is validated against a source policy
before it may reach the build engine.  There is no bulk ingestion: every
entry is a deliberate, auditable act.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from enum import Enum

_MARKDOWN_LINK = re.compile(r"\[(?P<name>[^\]]+)\]\((?P<url>https?://[^\s)]+)\)")
_SLUG_STRIP = re.compile(r"[^a-z0-9-]+")


class SourceKind(str, Enum):
    """Supported repository source platforms."""

    GITHUB = "github"
    GITLAB = "gitlab"
    HUGGINGFACE = "huggingface"
    RADICLE = "radicle"
    SELF_HOSTED = "self_hosted"


class PolicyVerdict(str, Enum):
    """Outcome of a source-policy check."""

    ACCEPTED = "ACCEPTED"
    REJECTED = "REJECTED"


DEFAULT_ALLOWED_HOSTS: dict[SourceKind, tuple[str, ...]] = {
    SourceKind.GITHUB: ("github.com", "www.github.com"),
    SourceKind.GITLAB: ("gitlab.com", "www.gitlab.com"),
    SourceKind.HUGGINGFACE: ("huggingface.co", "www.huggingface.co"),
    SourceKind.RADICLE: ("radicle.xyz", "app.radicle.xyz"),
    SourceKind.SELF_HOSTED: (),
}


def slugify(name: str) -> str:
    """Normalise a repository display name into a deployment-safe slug."""
    slug = name.strip().lower().replace(" ", "-").replace("_", "-")
    slug = _SLUG_STRIP.sub("", slug)
    return slug or "unnamed"


@dataclass(frozen=True)
class SourcePolicy:
    """Policy deciding which repository sources may enter the pipeline."""

    allowed_hosts: dict[SourceKind, tuple[str, ...]] = field(
        default_factory=lambda: dict(DEFAULT_ALLOWED_HOSTS)
    )
    allowed_self_hosted_suffixes: tuple[str, ...] = ()

    @classmethod
    def default(cls) -> SourcePolicy:
        """Return the default multi-source policy."""
        return cls(allowed_self_hosted_suffixes=(".internal", ".local", ".corp"))

    def classify(self, url: str) -> SourceKind | None:
        """Classify a repository URL into a source kind or ``None``."""
        from urllib.parse import urlparse

        parsed = urlparse(url)
        if parsed.username or parsed.password:
            return None
        host = (parsed.hostname or "").lower()
        if not host:
            return None
        for kind, hosts in self.allowed_hosts.items():
            if host in hosts:
                return kind
        if any(host.endswith(suffix) for suffix in self.allowed_self_hosted_suffixes):
            return SourceKind.SELF_HOSTED
        return None

    def check(self, url: str) -> tuple[PolicyVerdict, SourceKind | None, str]:
        """Validate a URL and return verdict, source kind and a reason."""
        if not url.startswith(("https://", "http://")):
            return PolicyVerdict.REJECTED, None, "URL must use http(s) scheme"
        kind = self.classify(url)
        if kind is None:
            return PolicyVerdict.REJECTED, None, "host not in allowed sources"
        if url.startswith("http://") and kind is not SourceKind.SELF_HOSTED:
            return PolicyVerdict.REJECTED, kind, "public sources require https"
        return PolicyVerdict.ACCEPTED, kind, "ok"


@dataclass
class RepositoryRecord:
    """A repository registered for ingestion into the datapipe."""

    name: str
    url: str
    source: SourceKind
    slug: str = ""
    verdict: PolicyVerdict = PolicyVerdict.ACCEPTED
    reason: str = ""
    registered_at: str = ""

    def __post_init__(self) -> None:
        if not self.slug:
            self.slug = slugify(self.name)

    def summary(self) -> str:
        """Return a short human-readable summary."""
        return f"{self.__class__.__name__}: {self.name}"


def parse_repositories_markdown(text: str) -> list[tuple[str, str]]:
    """Extract ``[name](url)`` repository entries from a Markdown registry."""
    return [(match.group("name"), match.group("url")) for match in _MARKDOWN_LINK.finditer(text)]


@dataclass
class IngestionRegistry:
    """Registry of validated repositories feeding the datapipe.

    The registry deduplicates by slug and keeps both accepted and rejected
    records so that every ingestion decision stays auditable.
    """

    policy: SourcePolicy = field(default_factory=SourcePolicy.default)
    records: dict[str, RepositoryRecord] = field(default_factory=dict)
    rejected: list[RepositoryRecord] = field(default_factory=list)

    def register(self, name: str, url: str, registered_at: str = "") -> RepositoryRecord:
        """Validate and register a repository; returns the stored record."""
        verdict, kind, reason = self.policy.check(url)
        record = RepositoryRecord(
            name=name.strip(),
            url=url,
            source=kind or SourceKind.SELF_HOSTED,
            verdict=verdict,
            reason=reason,
            registered_at=registered_at,
        )
        if verdict is PolicyVerdict.ACCEPTED:
            self.records[record.slug] = record
        else:
            self.rejected.append(record)
        return record

    def ingest_markdown(self, text: str, registered_at: str = "") -> list[RepositoryRecord]:
        """Parse a Markdown registry file and register every entry."""
        return [
            self.register(name, url, registered_at=registered_at)
            for name, url in parse_repositories_markdown(text)
        ]

    def accepted(self) -> list[RepositoryRecord]:
        """Return accepted records in deterministic slug order."""
        return [self.records[slug] for slug in sorted(self.records)]

    def summary(self) -> str:
        """Return a short human-readable summary."""
        return f"IngestionRegistry: {len(self.records)} accepted, {len(self.rejected)} rejected"

    def to_dict(self) -> dict[str, object]:
        """Serialise the registry into a plain dictionary."""
        from dataclasses import asdict

        return {
            "accepted": [asdict(r) for r in self.accepted()],
            "rejected": [asdict(r) for r in self.rejected],
        }


__all__ = [
    "DEFAULT_ALLOWED_HOSTS",
    "IngestionRegistry",
    "PolicyVerdict",
    "RepositoryRecord",
    "SourceKind",
    "SourcePolicy",
    "parse_repositories_markdown",
    "slugify",
]
