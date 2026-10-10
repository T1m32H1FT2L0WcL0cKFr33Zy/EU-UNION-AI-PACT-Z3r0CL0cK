#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""LAW-INDEXER: hash and Merkle-anchor the Legal-as-Code statute.

The statute lives in ``legal/CODEX_LAW.md``.  Every normative line carries a
trailing tag of the form ``@law <article> <status>`` (status in
``active`` / ``amended`` / ``repealed``).  Non-tagged lines are preamble,
explanation or commentary and are NOT anchored.

For each tagged line a SHA-256 hash is computed over the normative text (the
line with the tag stripped).  The line hashes are combined into a
deterministic Merkle tree (sorted by file path then line number; an odd node
is promoted by duplicating the last leaf), yielding a single Merkle root.

Usage:
    python tools/law_tracer.py                 # write dist/law-registry.json
    python tools/law_tracer.py --check         # fail if registry is stale
    python tools/law_tracer.py --verify ROOT   # fail if root != ROOT

Outputs ``dist/law-registry.json`` with per-line hashes, the Merkle root and a
short ``law_hash`` (``LAW-<merkle[:12]>``).  The Merkle root is part of the
production identity (see ``tools/provenance.py`` and ``legal/CODEX_LAW.md`` § 7).
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from pathlib import Path

__all__ = [
    "LawLine",
    "LawRegistry",
    "build_registry",
    "merkle_root",
    "main",
]

# Domain separation so law hashes never collide with provenance hashes.
LEAF_PREFIX = b"eu-union-ai-pact:law:leaf:"
NODE_PREFIX = b"eu-union-ai-pact:law:node:"

SCHEMA_VERSION = "1.0"
STATUTE = "legal/CODEX_LAW.md"
REGISTRY = "dist/law-registry.json"

# Trailing tag: ``@law <article> <status>``.  Article may contain ``§``,
# digits and letters (e.g. ``§1``, ``§6a``).
_TAG_RE = re.compile(r"@law\s+(\S+)\s+(active|amended|repealed)\s*$")


@dataclass(frozen=True)
class LawLine:
    """A single anchored (``@law``-tagged) statute line."""

    file: str
    line_no: int
    article: str
    status: str
    text: str
    sha256: str


@dataclass(frozen=True)
class LawRegistry:
    """The full anchored statute: lines, Merkle root and short hash."""

    schema_version: str
    generated_at: str
    source_files: list[str]
    lines: list[LawLine]
    merkle_root: str
    law_hash: str


def _line_hash(text: str) -> str:
    digest = hashlib.sha256()
    digest.update(LEAF_PREFIX)
    digest.update(text.encode("utf-8"))
    return digest.hexdigest()


def merkle_root(leaves: list[bytes]) -> str:
    """Return the hex Merkle root of ``leaves`` (odd nodes are promoted)."""
    if not leaves:
        return hashlib.sha256(NODE_PREFIX + b"empty").hexdigest()
    level = list(leaves)
    while len(level) > 1:
        if len(level) % 2 == 1:
            level.append(level[-1])
        nxt: list[bytes] = []
        for i in range(0, len(level), 2):
            digest = hashlib.sha256()
            digest.update(NODE_PREFIX)
            digest.update(level[i])
            digest.update(level[i + 1])
            nxt.append(digest.digest())
        level = nxt
    return level[0].hex()


def _parse_statute(path: Path, root: Path) -> list[LawLine]:
    lines: list[LawLine] = []
    if not path.is_file():
        return lines
    relative = path.relative_to(root).as_posix()
    for idx, raw in enumerate(path.read_text(encoding="utf-8").splitlines(), start=1):
        match = _TAG_RE.search(raw)
        if not match:
            continue
        article, status = match.group(1), match.group(2)
        text = raw[: match.start()].rstrip()
        if not text:
            continue
        lines.append(
            LawLine(
                file=relative,
                line_no=idx,
                article=article,
                status=status,
                text=text,
                sha256=_line_hash(text),
            )
        )
    return lines


def build_registry(root: Path) -> LawRegistry:
    """Build the LAW registry from every statute file under ``root``."""
    statute = root / STATUTE
    lines = _parse_statute(statute, root)
    # Deterministic ordering: file path, then line number.
    lines.sort(key=lambda ln: (ln.file, ln.line_no))
    leaves = [hashlib.sha256(ln.sha256.encode("utf-8")).digest() for ln in lines]
    root_hash = merkle_root(leaves)
    return LawRegistry(
        schema_version=SCHEMA_VERSION,
        generated_at=datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        source_files=[STATUTE] if statute.is_file() else [],
        lines=lines,
        merkle_root=root_hash,
        law_hash=f"LAW-{root_hash[:12]}",
    )


def _content(registry: LawRegistry) -> dict:
    """Registry content without the volatile timestamp (for --check)."""
    data = asdict(registry)
    data.pop("generated_at", None)
    return data


def _write_registry(root: Path, registry: LawRegistry) -> Path:
    out = root / REGISTRY
    out.parent.mkdir(parents=True, exist_ok=True)
    payload = asdict(registry)
    out.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return out


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="LAW-INDEXER (Legal-as-Code)")
    parser.add_argument("--root", default=".", help="Repository root (default: cwd).")
    parser.add_argument("--check", action="store_true", help="Fail if registry is stale.")
    parser.add_argument("--verify", metavar="ROOT", help="Fail if Merkle root != ROOT.")
    args = parser.parse_args(argv)

    root = Path(args.root).resolve()
    registry = build_registry(root)

    if args.verify is not None:
        expected = args.verify.strip().lower()
        if registry.merkle_root != expected:
            print(
                f"❌ LAW root mismatch.\n   expected: {expected}\n   actual:   {registry.merkle_root}"
            )
            return 1
        print(f"✅ LAW root verified: {registry.law_hash}")
        return 0

    if args.check:
        out = root / REGISTRY
        if not out.is_file():
            print(f"❌ LAW registry missing: {REGISTRY} (run `python tools/law_tracer.py`)")
            return 1
        stored = json.loads(out.read_text(encoding="utf-8"))
        if _content(registry) != {k: v for k, v in stored.items() if k != "generated_at"}:
            print(f"❌ LAW registry stale: {REGISTRY}")
            print(f"   current root: {registry.merkle_root}")
            print(f"   stored root:  {stored.get('merkle_root')}")
            print("   Regenerate with `python tools/law_tracer.py` and commit.")
            return 1
        print(f"✅ LAW registry current: {registry.law_hash}")
        return 0

    out = _write_registry(root, registry)
    print(f"✅ LAW registry written: {out.relative_to(root)}")
    print(f"   lines: {len(registry.lines)}  root: {registry.merkle_root}")
    print(f"   law_hash: {registry.law_hash}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
