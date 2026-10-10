# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Index Proof of Concept.

Builds a deterministic index over a source document: letters, words,
lines and Leitsaetze (key theses). Output is JSON-serializable and
sha256-bound so later diffs are provable.

Usage: python -m freezy_cloud index <source.txt> [--out index.json]
"""

from __future__ import annotations

import argparse
import collections
import hashlib
import json
import re
import unicodedata

WORD_RE = re.compile(r"[A-Za-zÀ-ÿ0-9_'-]+")
LEITSATZ_PATTERNS = (
    "Quelle → Identität",
    "Meta-Architektur",
    "Recovery Registry",
    "jede Verbindung kann validieren",
    "Bootpfad",
    "kanonischen Kern",
    "Function- und Resource-Graph",
)


def build_index(text: str) -> dict:
    lines = text.splitlines()
    words = WORD_RE.findall(text.lower())
    letters = collections.Counter(
        ch.lower() for ch in text if unicodedata.category(ch).startswith("L")
    )
    word_freq = collections.Counter(words)
    leitsaetze = {
        pat: [i + 1 for i, ln in enumerate(lines) if pat.lower() in ln.lower()]
        for pat in LEITSATZ_PATTERNS
    }
    digest = hashlib.sha256(text.encode("utf-8")).hexdigest()
    return {
        "source_sha256": digest,
        "stats": {
            "lines": len(lines),
            "words": len(words),
            "unique_words": len(word_freq),
            "letters": sum(letters.values()),
        },
        "letter_frequencies": dict(letters.most_common()),
        "top_words": dict(word_freq.most_common(100)),
        "leitsaetze": leitsaetze,
        "line_hashes": [
            hashlib.sha256(ln.encode("utf-8")).hexdigest()[:16] for ln in lines
        ],
    }


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="freezy_cloud.index")
    ap.add_argument("source")
    ap.add_argument("--out")
    args = ap.parse_args(argv)
    text = open(args.source, encoding="utf-8", errors="replace").read()
    idx = build_index(text)
    out = json.dumps(idx, indent=2, ensure_ascii=False)
    if args.out:
        with open(args.out, "w", encoding="utf-8") as fh:
            fh.write(out + "\n")
    else:
        print(out)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
