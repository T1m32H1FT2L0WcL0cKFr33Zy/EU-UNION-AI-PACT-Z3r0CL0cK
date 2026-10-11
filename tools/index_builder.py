#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Build a line, block and word index over the unified repository.

The index is produced on three levels:

* file level    - path, category, lines, blocks, words, characters, sha256
* block level   - blank-line separated blocks with start/end line numbers
* corpus level  - per-directory and per-extension roll-ups plus a global
                  word frequency table

Usage:
    python tools/index_builder.py [--root ROOT] [--top-words N] [--check]

Outputs ``docs/index.json`` (machine readable, includes block index) and
``docs/INDEX.md`` (human readable summary).  With ``--check`` nothing is
written; the command instead fails when the committed index is stale.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
import sys
from collections import Counter
from dataclasses import asdict, dataclass, field
from pathlib import Path

__all__ = [
    "BlockEntry",
    "FileIndex",
    "RepositoryIndex",
    "build_index",
    "main",
]

EXCLUDED_DIRS = frozenset(
    {
        ".git",
        ".mypy_cache",
        ".pytest_cache",
        ".ruff_cache",
        "__pycache__",
        ".secrets",
        "node_modules",
        ".venv",
        "work",
        # Append-only runtime logs (e.g. write_guard_audit.jsonl) change on
        # every run; indexing them would prevent --check from ever reaching a
        # fixed point. Mirrors the provenance tool's exclusion.
        "logs",
    }
)

# Artefacts derived from this index are excluded, otherwise indexing its own
# output (and the provenance record built on top of it) would never reach a
# fixed point and ``--check`` could never succeed.
EXCLUDED_FILES = frozenset(
    {
        "PRODUCTION_ID.json",
        "docs/INDEX.md",
        "docs/PROVENANCE.md",
        "docs/index.json",
        "docs/provenance_manifest.json",
    }
)

TEXT_SUFFIXES = frozenset(
    {
        "",
        ".cfg",
        ".css",
        ".html",
        ".ini",
        ".js",
        ".json",
        ".jsonl",
        ".md",
        ".py",
        ".sh",
        ".toml",
        ".tpl",
        ".txt",
        ".yaml",
        ".yml",
    }
)

CATEGORIES: tuple[tuple[str, str], ...] = (
    ("src/ai_skill_fabric", "ai-skill-fabric"),
    ("src/finance", "finance-core"),
    ("src/compliance", "compliance"),
    ("src/mesh", "agent-mesh"),
    ("src/research", "research"),
    ("tests", "tests"),
    ("tools", "tooling"),
    ("docs", "documentation"),
    ("deploy_complete", "deploy-pages"),
    ("deploy", "deployment"),
    ("mcp", "mcp-integration"),
    ("research/concepts", "concept-corpus"),
    ("archives", "session-archives"),
    ("logs", "audit-logs"),
    (".agents", "skills"),
    (".devin", "environment"),
)

WORD_RE = re.compile(r"[A-Za-zÄÖÜäöüß_][A-Za-zÄÖÜäöüß0-9_\-]+")
STOPWORDS = frozenset(
    {
        "and",
        "are",
        "der",
        "die",
        "das",
        "den",
        "des",
        "for",
        "from",
        "not",
        "self",
        "the",
        "this",
        "und",
        "was",
        "with",
    }
)


@dataclass
class BlockEntry:
    """A blank-line separated block inside a text file."""

    index: int
    start_line: int
    end_line: int
    lines: int
    words: int
    heading: str


@dataclass
class FileIndex:
    """Index record for a single file."""

    path: str
    category: str
    suffix: str
    bytes: int
    lines: int
    code_lines: int
    blank_lines: int
    blocks: int
    words: int
    unique_words: int
    characters: int
    sha256: str
    binary: bool
    block_index: list[BlockEntry] = field(default_factory=list)


@dataclass
class RepositoryIndex:
    """Complete repository index."""

    root: str
    generated_by: str
    files: int
    binary_files: int
    lines: int
    code_lines: int
    blank_lines: int
    blocks: int
    words: int
    characters: int
    bytes: int
    by_category: dict[str, dict[str, int]]
    by_suffix: dict[str, dict[str, int]]
    top_words: list[list[object]]
    file_index: list[FileIndex]


def _category(relative: str) -> str:
    for prefix, name in sorted(CATEGORIES, key=lambda item: -len(item[0])):
        if relative == prefix or relative.startswith(prefix + "/"):
            return name
    return "root"


def _gitignored_files(root: Path) -> frozenset[str]:
    """Return the set of gitignored file paths (relative to *root*).

    Uses ``git ls-files --ignored --exclude-standard`` so that test
    artefacts and other ignored files never enter the index.  Falls back
    to an empty set when git is unavailable or the directory is not a
    repository, preserving the previous behaviour.
    """
    try:
        result = subprocess.run(
            ["git", "ls-files", "--ignored", "--exclude-standard", "-o", "-z"],
            cwd=root,
            capture_output=True,
            text=True,
            check=True,
        )
    except (OSError, subprocess.CalledProcessError):
        return frozenset()
    return frozenset(entry for entry in result.stdout.split("\0") if entry)


def _iter_files(root: Path) -> list[Path]:
    files: list[Path] = []
    ignored = _gitignored_files(root)
    for path in sorted(root.rglob("*")):
        if not path.is_file() or path.is_symlink():
            continue
        relative = path.relative_to(root)
        if set(relative.parts) & EXCLUDED_DIRS:
            continue
        if relative.as_posix() in EXCLUDED_FILES:
            continue
        if relative.as_posix() in ignored:
            continue
        files.append(path)
    return files


def _blocks(lines: list[str]) -> list[BlockEntry]:
    blocks: list[BlockEntry] = []
    start: int | None = None
    buffer: list[str] = []

    def flush(end_line: int) -> None:
        if start is None:
            return
        text = " ".join(buffer)
        heading = buffer[0].strip()[:120] if buffer else ""
        blocks.append(
            BlockEntry(
                index=len(blocks) + 1,
                start_line=start,
                end_line=end_line,
                lines=len(buffer),
                words=len(WORD_RE.findall(text)),
                heading=heading,
            )
        )

    for number, line in enumerate(lines, start=1):
        if line.strip():
            if start is None:
                start = number
                buffer = []
            buffer.append(line)
        elif start is not None:
            flush(number - 1)
            start = None
            buffer = []
    if start is not None:
        flush(len(lines))
    return blocks


def _stable_suffix(path: Path) -> str:
    """Return a version-independent, lower-cased file suffix.

    ``pathlib.Path.suffix`` changed behaviour between Python 3.12 (returns
    ``''``) and 3.14 (returns ``'.'``) for filenames that end in a trailing
    dot.  Because ``''`` is a text suffix while ``'.'`` is not, the same file
    is classified as text on one interpreter and binary on the other, which
    makes the repository index differ across Python versions and breaks
    ``--check`` on CI (which pins a specific minor version).  We therefore
    compute the suffix manually and normalise a trailing dot to ``'.'``,
    matching the 3.14+ behaviour, so the index is byte-identical everywhere.
    """
    name = path.name
    if "." not in name[1:]:
        return ""
    _head, _sep, tail = name.rpartition(".")
    return ("." + tail).lower() if tail else "."


def _index_file(path: Path, root: Path, counter: Counter[str]) -> FileIndex:
    relative = path.relative_to(root).as_posix()
    raw = path.read_bytes()
    digest = hashlib.sha256(raw).hexdigest()
    suffix = _stable_suffix(path)
    is_text = suffix in TEXT_SUFFIXES
    if is_text:
        try:
            text = raw.decode("utf-8")
        except UnicodeDecodeError:
            is_text = False
            text = ""
    else:
        text = ""

    if not is_text:
        return FileIndex(
            path=relative,
            category=_category(relative),
            suffix=suffix or "<none>",
            bytes=len(raw),
            lines=0,
            code_lines=0,
            blank_lines=0,
            blocks=0,
            words=0,
            unique_words=0,
            characters=0,
            sha256=digest,
            binary=True,
        )

    lines = text.splitlines()
    words = WORD_RE.findall(text)
    lowered = [word.lower() for word in words if len(word) > 2]
    counter.update(word for word in lowered if word not in STOPWORDS)
    blank = sum(1 for line in lines if not line.strip())
    block_index = _blocks(lines)
    return FileIndex(
        path=relative,
        category=_category(relative),
        suffix=suffix or "<none>",
        bytes=len(raw),
        lines=len(lines),
        code_lines=len(lines) - blank,
        blank_lines=blank,
        blocks=len(block_index),
        words=len(words),
        unique_words=len(set(lowered)),
        characters=len(text),
        sha256=digest,
        binary=False,
        block_index=block_index,
    )


def _rollup(entries: list[FileIndex], key: str) -> dict[str, dict[str, int]]:
    grouped: dict[str, dict[str, int]] = {}
    for entry in entries:
        bucket = grouped.setdefault(
            str(getattr(entry, key)),
            {"files": 0, "lines": 0, "blocks": 0, "words": 0, "bytes": 0},
        )
        bucket["files"] += 1
        bucket["lines"] += entry.lines
        bucket["blocks"] += entry.blocks
        bucket["words"] += entry.words
        bucket["bytes"] += entry.bytes
    return dict(sorted(grouped.items(), key=lambda item: -item[1]["lines"]))


# Stable repository identifier for the index ``root`` field, used as a
# fallback when the git origin remote is unavailable.
DEFAULT_ROOT_NAME = "eu-union-ai-pact"


def _stable_root_name(root: Path) -> str:
    """Return a stable repository identifier for the index ``root`` field.

    The directory name (``root.name``) is not stable across worktrees and
    checkouts, which made ``--check`` fail spuriously whenever the repository
    was checked out under a different directory name. Instead, derive the
    identifier from the git ``origin`` remote (lower-cased repository name) so
    the index is portable. Falls back to :data:`DEFAULT_ROOT_NAME` when git is
    unavailable or the remote has no usable name.
    """
    try:
        url = subprocess.check_output(
            ["git", "-C", str(root), "remote", "get-url", "origin"],
            text=True,
            stderr=subprocess.DEVNULL,
            timeout=10,
        ).strip()
    except (subprocess.CalledProcessError, subprocess.TimeoutExpired, OSError):
        return DEFAULT_ROOT_NAME
    name = url.rstrip("/").rsplit("/", 1)[-1]
    if name.endswith(".git"):
        name = name[: -len(".git")]
    name = name.lower()
    return name or DEFAULT_ROOT_NAME


def build_index(root: Path, top_words: int = 60) -> RepositoryIndex:
    """Return the full index of the repository rooted at ``root``."""
    counter: Counter[str] = Counter()
    entries = [_index_file(path, root, counter) for path in _iter_files(root)]
    return RepositoryIndex(
        root=_stable_root_name(root),
        generated_by="tools/index_builder.py",
        files=len(entries),
        binary_files=sum(1 for entry in entries if entry.binary),
        lines=sum(entry.lines for entry in entries),
        code_lines=sum(entry.code_lines for entry in entries),
        blank_lines=sum(entry.blank_lines for entry in entries),
        blocks=sum(entry.blocks for entry in entries),
        words=sum(entry.words for entry in entries),
        characters=sum(entry.characters for entry in entries),
        bytes=sum(entry.bytes for entry in entries),
        by_category=_rollup(entries, "category"),
        by_suffix=_rollup(entries, "suffix"),
        top_words=[[word, count] for word, count in counter.most_common(top_words)],
        file_index=entries,
    )


def _markdown(index: RepositoryIndex) -> str:
    lines: list[str] = []
    lines.append("# Repository Index — Zeilen, Blöcke und Wörter")
    lines.append("")
    lines.append(
        "Generated by `tools/index_builder.py`. "
        "Machine readable form with block-level index: `docs/index.json`."
    )
    lines.append("")
    lines.append("## Summe")
    lines.append("")
    lines.append("| Kennzahl | Wert |")
    lines.append("| --- | ---: |")
    lines.append(f"| Dateien | {index.files} |")
    lines.append(f"| davon binär | {index.binary_files} |")
    lines.append(f"| Zeilen | {index.lines} |")
    lines.append(f"| Codezeilen (nicht leer) | {index.code_lines} |")
    lines.append(f"| Leerzeilen | {index.blank_lines} |")
    lines.append(f"| Blöcke | {index.blocks} |")
    lines.append(f"| Wörter | {index.words} |")
    lines.append(f"| Zeichen | {index.characters} |")
    lines.append(f"| Bytes | {index.bytes} |")
    lines.append("")
    lines.append("## Nach Kategorie")
    lines.append("")
    lines.append("| Kategorie | Dateien | Zeilen | Blöcke | Wörter |")
    lines.append("| --- | ---: | ---: | ---: | ---: |")
    for name, stats in index.by_category.items():
        lines.append(
            "| {} | {} | {} | {} | {} |".format(
                name,
                stats["files"],
                stats["lines"],
                stats["blocks"],
                stats["words"],
            )
        )
    lines.append("")
    lines.append("## Nach Dateityp")
    lines.append("")
    lines.append("| Endung | Dateien | Zeilen | Blöcke | Wörter |")
    lines.append("| --- | ---: | ---: | ---: | ---: |")
    for name, stats in index.by_suffix.items():
        lines.append(
            "| `{}` | {} | {} | {} | {} |".format(
                name,
                stats["files"],
                stats["lines"],
                stats["blocks"],
                stats["words"],
            )
        )
    lines.append("")
    lines.append("## Häufigste Begriffe")
    lines.append("")
    lines.append("| Begriff | Vorkommen |")
    lines.append("| --- | ---: |")
    for word, count in index.top_words:
        lines.append(f"| {word} | {count} |")
    lines.append("")
    lines.append("## Dateiindex")
    lines.append("")
    lines.append("| Datei | Kategorie | Zeilen | Blöcke | Wörter | sha256 |")
    lines.append("| --- | --- | ---: | ---: | ---: | --- |")
    for entry in sorted(index.file_index, key=lambda item: item.path):
        lines.append(
            "| `{}` | {} | {} | {} | {} | `{}` |".format(
                entry.path,
                entry.category,
                entry.lines,
                entry.blocks,
                entry.words,
                entry.sha256[:16],
            )
        )
    lines.append("")
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    """Write or verify the repository index."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", default=".", help="repository root")
    parser.add_argument("--top-words", type=int, default=60)
    parser.add_argument(
        "--check",
        action="store_true",
        help="fail if the committed index differs from the current tree",
    )
    args = parser.parse_args(argv)

    root = Path(args.root).resolve()
    index = build_index(root, top_words=args.top_words)
    payload = json.dumps(asdict(index), indent=2, ensure_ascii=False) + "\n"
    markdown = _markdown(index)

    json_path = root / "docs" / "index.json"
    markdown_path = root / "docs" / "INDEX.md"
    if args.check:
        stale = [
            path.name
            for path, expected in ((json_path, payload), (markdown_path, markdown))
            if not path.exists() or path.read_text(encoding="utf-8") != expected
        ]
        if stale:
            print("index out of date: {}".format(", ".join(stale)))
            return 1
        print("index up to date")
        return 0

    json_path.parent.mkdir(parents=True, exist_ok=True)
    json_path.write_text(payload, encoding="utf-8")
    markdown_path.write_text(markdown, encoding="utf-8")
    print(
        "indexed {} files: {} lines, {} blocks, {} words".format(
            index.files, index.lines, index.blocks, index.words
        )
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
