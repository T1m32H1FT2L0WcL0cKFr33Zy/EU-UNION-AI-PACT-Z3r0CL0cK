#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Production identity and provenance hashing for the unified repository.

Every file of the working tree is hashed with SHA-256.  The leaf hashes are
combined into a domain-separated Merkle root, from which a deterministic
production identifier is derived:

    production_id = EUU-DP-<YYYYMMDD>-<merkle_root[:12]>
    production_uuid = uuid5("eu-union-ai-pact:" + merkle_root)

The identifier therefore changes if and only if the content of the tree
changes, which makes it usable as an originality and origin statement for
the author (Daniel Pohl, EU-Union Commission context).

Usage:
    python tools/provenance.py [--root ROOT] [--date YYYY-MM-DD]
    python tools/provenance.py --verify

Outputs ``PRODUCTION_ID.json`` (identity + Merkle root),
``docs/provenance_manifest.json`` (per-file hashes) and ``docs/PROVENANCE.md``.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import subprocess
import sys
import uuid
from dataclasses import asdict, dataclass, field
from datetime import date
from pathlib import Path

__all__ = [
    "Origin",
    "Provenance",
    "build_provenance",
    "main",
    "merkle_root",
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
        # Append-only runtime/audit logs (write_guard_audit.jsonl,
        # decision_log.md, ...) are not content; hashing them would make the
        # tree identifier unstable on every guard trigger.
        "logs",
        # Generated PDF/A dossier + clearing artefacts (not source content).
        "dist",
    }
)

# Generated artefacts that embed the result of this tool are excluded from the
# hashed set, otherwise the identifier could never be stable.
EXCLUDED_FILES = frozenset(
    {
        "PRODUCTION_ID.json",
        "docs/PROVENANCE.md",
        "docs/provenance_manifest.json",
    }
)

UUID_NAMESPACE = uuid.uuid5(uuid.NAMESPACE_URL, "https://eu-union-ai-pact.eu/provenance")
LEAF_PREFIX = b"eu-union-ai-pact:leaf:"
NODE_PREFIX = b"eu-union-ai-pact:node:"


@dataclass(frozen=True)
class Origin:
    """Origin and authorship statement carried by the production identity."""

    author: str = "Daniel Pohl"
    role: str = "Author and originator, part of the EU-Union Commission context"
    organisation: str = "EU-UNION-AI-PACT"
    contact: str = "trustedorbitscodex@corporationpartner.governmententerprise.org"
    repository: str = "T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK"
    regulatory_frame: tuple[str, ...] = (
        "EU AI Act",
        "EU Digital Services Act",
        "GDPR",
    )
    declaration: str = (
        "This tree is the original work of Daniel Pohl. The Merkle root below "
        "binds every indexed file to this production identifier; any later "
        "modification produces a different identifier."
    )
    independence: str = (
        "Partner-neutral: no single market-infrastructure partner is required "
        "to operate this system. Decoupled partners are listed in "
        "src/finance/partners.py."
    )


@dataclass
class FileHash:
    """SHA-256 leaf of a single file."""

    path: str
    bytes: int
    sha256: str


@dataclass
class Provenance:
    """Complete provenance record of the tree."""

    production_id: str
    production_uuid: str
    merkle_root: str
    merkle_algorithm: str
    file_count: int
    total_bytes: int
    produced_on: str
    origin: Origin
    files: list[FileHash] = field(default_factory=list)


def _gitignored_files(root: Path) -> frozenset[str]:
    """Return the set of gitignored file paths (relative to *root*).

    Uses ``git ls-files --ignored --exclude-standard -o`` so that test
    artefacts and other ignored files never enter the provenance hash.
    Falls back to an empty set when git is unavailable or the directory
    is not a repository, preserving the previous behaviour.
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


def _leaf(path: str, payload: bytes) -> bytes:
    digest = hashlib.sha256()
    digest.update(LEAF_PREFIX)
    digest.update(path.encode("utf-8"))
    digest.update(b"\x00")
    digest.update(payload)
    return digest.digest()


def merkle_root(leaves: list[bytes]) -> str:
    """Return the hex Merkle root of ``leaves`` (odd nodes are promoted)."""
    if not leaves:
        return hashlib.sha256(NODE_PREFIX + b"empty").hexdigest()
    level = list(leaves)
    while len(level) > 1:
        nxt: list[bytes] = []
        for position in range(0, len(level) - 1, 2):
            digest = hashlib.sha256()
            digest.update(NODE_PREFIX)
            digest.update(level[position])
            digest.update(level[position + 1])
            nxt.append(digest.digest())
        if len(level) % 2 == 1:
            nxt.append(level[-1])
        level = nxt
    return level[0].hex()


def build_provenance(root: Path, produced_on: date | None = None) -> Provenance:
    """Return the provenance record for the tree rooted at ``root``."""
    stamp = produced_on or date.today()
    hashes: list[FileHash] = []
    leaves: list[bytes] = []
    for path in _iter_files(root):
        relative = path.relative_to(root).as_posix()
        payload = path.read_bytes()
        hashes.append(
            FileHash(
                path=relative,
                bytes=len(payload),
                sha256=hashlib.sha256(payload).hexdigest(),
            )
        )
        leaves.append(_leaf(relative, payload))

    root_hash = merkle_root(leaves)
    production_id = "EUU-DP-{}-{}".format(stamp.strftime("%Y%m%d"), root_hash[:12].upper())
    return Provenance(
        production_id=production_id,
        production_uuid=str(uuid.uuid5(UUID_NAMESPACE, root_hash)),
        merkle_root=root_hash,
        merkle_algorithm="sha256/domain-separated-binary-merkle",
        file_count=len(hashes),
        total_bytes=sum(item.bytes for item in hashes),
        produced_on=stamp.isoformat(),
        origin=Origin(),
        files=hashes,
    )


def _identity_payload(record: Provenance) -> str:
    identity = {
        "production_id": record.production_id,
        "production_uuid": record.production_uuid,
        "merkle_root": record.merkle_root,
        "merkle_algorithm": record.merkle_algorithm,
        "file_count": record.file_count,
        "total_bytes": record.total_bytes,
        "produced_on": record.produced_on,
        "origin": asdict(record.origin),
        "verify": "python tools/provenance.py --verify",
    }
    return json.dumps(identity, indent=2, ensure_ascii=False) + "\n"


def _manifest_payload(record: Provenance) -> str:
    manifest = {
        "production_id": record.production_id,
        "merkle_root": record.merkle_root,
        "files": [asdict(item) for item in record.files],
    }
    return json.dumps(manifest, indent=2, ensure_ascii=False) + "\n"


def _markdown(record: Provenance) -> str:
    origin = record.origin
    lines: list[str] = []
    lines.append("# Provenance — Produktions-ID und Herkunftsnachweis")
    lines.append("")
    lines.append("| Feld | Wert |")
    lines.append("| --- | --- |")
    lines.append(f"| Produktions-ID | `{record.production_id}` |")
    lines.append(f"| Produktions-UUID | `{record.production_uuid}` |")
    lines.append(f"| Merkle-Root (SHA-256) | `{record.merkle_root}` |")
    lines.append(f"| Verfahren | `{record.merkle_algorithm}` |")
    lines.append(f"| Dateien | {record.file_count} |")
    lines.append(f"| Bytes | {record.total_bytes} |")
    lines.append(f"| Erstellt am | {record.produced_on} |")
    lines.append(f"| Autor | {origin.author} |")
    lines.append(f"| Rolle | {origin.role} |")
    lines.append(f"| Organisation | {origin.organisation} |")
    lines.append(f"| Repository | `{origin.repository}` |")
    lines.append("| Regulatorischer Rahmen | {} |".format(", ".join(origin.regulatory_frame)))
    lines.append("")
    lines.append("## Erklärung zur Originalität")
    lines.append("")
    lines.append(origin.declaration)
    lines.append("")
    lines.append("## Partnerunabhängigkeit")
    lines.append("")
    lines.append(origin.independence)
    lines.append("")
    lines.append("## Prüfung")
    lines.append("")
    lines.append("```bash")
    lines.append("python tools/provenance.py --verify")
    lines.append("```")
    lines.append("")
    lines.append(
        "Die Prüfung berechnet alle Datei-Hashes neu, baut den Merkle-Root "
        "erneut auf und vergleicht ihn mit `PRODUCTION_ID.json`. "
        "Die Einzelhashes stehen in `docs/provenance_manifest.json`."
    )
    lines.append("")
    return "\n".join(lines)


def _verify(root: Path) -> int:
    identity_path = root / "PRODUCTION_ID.json"
    manifest_path = root / "docs" / "provenance_manifest.json"
    if not identity_path.exists() or not manifest_path.exists():
        print("provenance artefacts missing; run tools/provenance.py first")
        return 1

    committed = json.loads(identity_path.read_text(encoding="utf-8"))
    stamp = date.fromisoformat(str(committed["produced_on"]))
    current = build_provenance(root, produced_on=stamp)

    if current.merkle_root != committed["merkle_root"]:
        print("MERKLE MISMATCH")
        print("  committed: {}".format(committed["merkle_root"]))
        print("  current:   {}".format(current.merkle_root))
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        expected = {item["path"]: item["sha256"] for item in manifest["files"]}
        actual = {item.path: item.sha256 for item in current.files}
        for path in sorted(set(expected) | set(actual)):
            if expected.get(path) != actual.get(path):
                state = (
                    "added"
                    if path not in expected
                    else "removed"
                    if path not in actual
                    else "changed"
                )
                print(f"  {state}: {path}")
        return 1

    print("provenance verified: {}".format(current.production_id))
    print("merkle root: {}".format(current.merkle_root))
    return 0


def main(argv: list[str] | None = None) -> int:
    """Generate or verify the production identity."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", default=".", help="repository root")
    parser.add_argument("--date", help="production date (YYYY-MM-DD)")
    parser.add_argument(
        "--verify",
        action="store_true",
        help="recompute hashes and compare with PRODUCTION_ID.json",
    )
    args = parser.parse_args(argv)
    root = Path(args.root).resolve()

    if args.verify:
        return _verify(root)

    produced_on = date.fromisoformat(args.date) if args.date else None
    record = build_provenance(root, produced_on=produced_on)
    (root / "PRODUCTION_ID.json").write_text(_identity_payload(record), encoding="utf-8")
    docs = root / "docs"
    docs.mkdir(parents=True, exist_ok=True)
    (docs / "provenance_manifest.json").write_text(_manifest_payload(record), encoding="utf-8")
    (docs / "PROVENANCE.md").write_text(_markdown(record), encoding="utf-8")
    print("production id: {}".format(record.production_id))
    print("merkle root:   {}".format(record.merkle_root))
    print("files hashed:  {}".format(record.file_count))
    return 0


if __name__ == "__main__":
    sys.exit(main())
