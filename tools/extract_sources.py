#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Extract text from user attachments into research/external/.

This tool unpacks the provided HTML/PDF/TXT sources so they can be analyzed
line-by-line and integrated into the Finance Systems Compliance codebase.
"""

from __future__ import annotations

import re
from html.parser import HTMLParser
from pathlib import Path

from pypdf import PdfReader

ATTACHMENTS_DIR = Path("/home/ubuntu/attachments")
OUTPUT_DIR = Path("research/external")


class TextExtractor(HTMLParser):
    """Collect visible text from an HTML document, skipping script/style."""

    def __init__(self) -> None:
        super().__init__()
        self._text: list[str] = []
        self._skip = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag in {"script", "style"}:
            self._skip += 1

    def handle_endtag(self, tag: str) -> None:
        if tag in {"script", "style"}:
            self._skip -= 1

    def handle_data(self, data: str) -> None:
        if self._skip == 0:
            self._text.append(data)

    def get_text(self) -> str:
        raw = " ".join(self._text)
        return re.sub(r"\s+", " ", raw).strip()


def sanitize_filename(name: str) -> str:
    """Convert a source filename into a safe .txt filename."""
    base = Path(name).stem
    base = re.sub(r"[^\w\s-]", "_", base)
    base = re.sub(r"[-\s]+", "_", base)
    return base.strip("_") + ".txt"


def extract_html(path: Path) -> str:
    extractor = TextExtractor()
    extractor.feed(path.read_text(encoding="utf-8"))
    return extractor.get_text()


def extract_pdf(path: Path) -> str:
    reader = PdfReader(path)
    pages = [page.extract_text() or "" for page in reader.pages]
    return "\n".join(pages)


def extract_text(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="ignore")


def extract(path: Path) -> str:
    if path.suffix.lower() in {".html", ".htm"}:
        return extract_html(path)
    if path.suffix.lower() == ".pdf":
        return extract_pdf(path)
    return extract_text(path)


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    for file in sorted(ATTACHMENTS_DIR.rglob("*")):
        if not file.is_file():
            continue
        if file.suffix.lower() == ".desktop":
            continue
        out_name = sanitize_filename(file.name)
        out_path = OUTPUT_DIR / out_name
        out_path.write_text(extract(file), encoding="utf-8")
        print(f"Extracted: {file} -> {out_path}")


if __name__ == "__main__":
    main()
