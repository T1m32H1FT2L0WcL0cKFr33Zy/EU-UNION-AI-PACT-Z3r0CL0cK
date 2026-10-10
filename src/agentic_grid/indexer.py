# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Code indexer: every source file -> hash, size, lines, top-level definitions, docstring."""

from __future__ import annotations

import ast
import hashlib
from dataclasses import asdict, dataclass, field
from pathlib import Path

INDEXED_SUFFIXES = {".py", ".sh", ".json", ".yml", ".yaml", ".md"}


@dataclass
class FileIndex:
    path: str
    kind: str
    bytes: int
    lines: int
    sha256: str
    definitions: list[str] = field(default_factory=list)
    docstring: str = ""

    def to_dict(self) -> dict[str, object]:
        return asdict(self)


def index_file(path: Path, root: Path) -> FileIndex:
    data = path.read_bytes()
    text = data.decode("utf-8", errors="replace")
    entry = FileIndex(
        path=str(path.relative_to(root)),
        kind=path.suffix.lstrip("."),
        bytes=len(data),
        lines=text.count("\n") + (0 if text.endswith("\n") or not text else 1),
        sha256=hashlib.sha256(data).hexdigest(),
    )
    if path.suffix == ".py":
        try:
            tree = ast.parse(text)
        except SyntaxError as exc:  # still index the file, but flag it
            entry.definitions.append(f"!syntax-error: {exc.msg} (line {exc.lineno})")
            return entry
        entry.docstring = (
            (ast.get_docstring(tree) or "").strip().splitlines()[0]
            if ast.get_docstring(tree)
            else ""
        )
        for node in tree.body:
            if isinstance(node, ast.ClassDef):
                methods = [
                    n.name
                    for n in node.body
                    if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))
                ]
                entry.definitions.append(f"class {node.name}({', '.join(methods)})")
            elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                prefix = "async def" if isinstance(node, ast.AsyncFunctionDef) else "def"
                entry.definitions.append(
                    f"{prefix} {node.name}({', '.join(a.arg for a in node.args.args)})"
                )
    elif path.suffix == ".sh":
        entry.definitions = [
            line.split("(")[0].strip()
            for line in text.splitlines()
            if line.rstrip().endswith("() {")
        ]
    return entry


def collect_files(root: Path, subdirs: list[str]) -> list[Path]:
    files: list[Path] = []
    for sub in subdirs:
        base = root / sub
        if base.is_file():
            files.append(base)
            continue
        for p in sorted(base.rglob("*")):
            if p.is_file() and p.suffix in INDEXED_SUFFIXES and "__pycache__" not in p.parts:
                files.append(p)
    return files
