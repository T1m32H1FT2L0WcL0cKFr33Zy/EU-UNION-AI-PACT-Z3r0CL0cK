#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Core reference anchor check (HCR-FA) for IHoLyCLaC.

Verifies that the protected core paths (see
``docs/veredelung/REFERENCE_ANCHOR.md``) are intact:

* every protected file exists,
* its SHA-256 and size match the recorded value,
* the recomputed domain-separated Merkle root equals the recorded
  ``core_merkle_root``.

This is the CI gate that enforces the versioning rule from
``REFERENCE_ANCHOR.md`` section 3.1: a change to a protected core path is
only admissible when ``docs/veredelung/core_anchor.json`` is updated in the
same pull request (visible in the diff, requires explicit approval).

Usage:
    python tools/anchor_check.py             # verify (CI gate)
    python tools/anchor_check.py --generate  # regenerate after an approved core change
    python tools/anchor_check.py --generate --bump-version   # anchor-logic change
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from datetime import date
from pathlib import Path

__all__ = ["ANCHOR_PATH", "core_merkle_root", "generate_anchor", "verify_anchor"]

ANCHOR_PATH = Path("docs") / "veredelung" / "core_anchor.json"
SPEC_PATH = Path("docs") / "veredelung" / "REFERENCE_ANCHOR.md"

LEAF_PREFIX = b"iholylac:core-leaf:"
NODE_PREFIX = b"iholylac:core-node:"

# Initial protected core (used only when no anchor exists yet).
DEFAULT_PROTECTED_PATHS = [
    "SYSTEM_CONSTITUTION.md",
    "SOP_DEEP_RESEARCH.md",
    "src/compliance/__init__.py",
    "src/compliance/compliance_alert.py",
    "src/compliance/compliance_engine.py",
    "src/compliance/eu_act_check.py",
    "src/mesh/__init__.py",
    "src/mesh/control_plane.py",
    "src/mesh/explainability_ledger.py",
    "src/mesh/identity.py",
    "src/mesh/policy_engine.py",
    "src/mesh/tool_registry.py",
    "tools/provenance.py",
]


def _leaf(path: str, payload: bytes) -> bytes:
    digest = hashlib.sha256()
    digest.update(LEAF_PREFIX)
    digest.update(path.encode("utf-8"))
    digest.update(b"\x00")
    digest.update(payload)
    return digest.digest()


def core_merkle_root(leaves: list[bytes]) -> str:
    """Binary Merkle root; odd nodes are promoted (same structure as
    ``tools/provenance.py``, own domain prefix)."""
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


def _load_anchor(root: Path) -> dict:
    anchor_file = root / ANCHOR_PATH
    if not anchor_file.exists():
        print(f"FAIL: anchor not found at {anchor_file}")
        print("      run: python tools/anchor_check.py --generate")
        return {}
    return json.loads(anchor_file.read_text(encoding="utf-8"))


def verify_anchor(root: Path) -> int:
    """Verify the core anchor. Returns 0 on PASS, 1 on FAIL."""
    root = Path(root).resolve()
    anchor = _load_anchor(root)
    if not anchor:
        return 1

    failures: list[str] = []
    files = anchor.get("files", [])
    protected = anchor.get("protected_paths", [])

    if sorted(f.get("path", "") for f in files) != sorted(protected):
        failures.append("protected_paths and files[] are inconsistent")

    leaves: list[bytes] = []
    for entry in sorted(files, key=lambda item: item["path"]):
        rel = entry["path"]
        path = root / rel
        if not path.is_file():
            failures.append(f"missing protected file: {rel}")
            continue
        payload = path.read_bytes()
        actual_sha = hashlib.sha256(payload).hexdigest()
        if actual_sha != entry.get("sha256"):
            failures.append(f"hash mismatch: {rel}")
        if len(payload) != entry.get("bytes"):
            failures.append(f"size mismatch: {rel}")
        leaves.append(_leaf(rel, payload))

    if not failures:
        actual_root = core_merkle_root(leaves)
        if actual_root != anchor.get("core_merkle_root"):
            failures.append(
                "core Merkle root mismatch:\n"
                f"  recorded: {anchor.get('core_merkle_root')}\n"
                f"  actual:   {actual_root}"
            )

    if failures:
        print("ANCHOR CHECK: FAIL")
        for failure in failures:
            print(f"  - {failure}")
        print(
            "A protected core path changed without an anchor update. "
            "Per REFERENCE_ANCHOR.md section 3.1 this requires explicit "
            "approval and: python tools/anchor_check.py --generate"
        )
        return 1

    print(
        "ANCHOR CHECK: PASS "
        f"(anchor_version {anchor.get('anchor_version')}, "
        f"{len(files)} protected files, "
        f"core root {anchor.get('core_merkle_root', '')[:16]}…)"
    )
    return 0


def generate_anchor(root: Path, bump_version: bool = False) -> int:
    """Regenerate the core anchor from the current protected paths."""
    root = Path(root).resolve()
    existing = _load_anchor(root) or {}
    protected = existing.get("protected_paths") or DEFAULT_PROTECTED_PATHS

    files: list[dict] = []
    leaves: list[bytes] = []
    for rel in sorted(protected):
        path = root / rel
        if not path.is_file():
            print(f"FAIL: protected path does not exist: {rel}")
            return 1
        payload = path.read_bytes()
        files.append(
            {
                "path": rel,
                "bytes": len(payload),
                "sha256": hashlib.sha256(payload).hexdigest(),
            }
        )
        leaves.append(_leaf(rel, payload))

    anchor = {
        "anchor_version": (existing.get("anchor_version", 0) + 1)
        if bump_version
        else existing.get("anchor_version", 1),
        "created_on": date.today().isoformat(),
        "created_by": "tools/anchor_check.py --generate (approved core change)",
        "algorithm": "sha256/domain-separated-binary-merkle (iholylac:core-leaf:/iholylac:core-node:)",
        "specification": SPEC_PATH.as_posix(),
        "protected_paths": sorted(protected),
        "core_merkle_root": core_merkle_root(leaves),
        "files": files,
    }
    anchor_file = root / ANCHOR_PATH
    anchor_file.parent.mkdir(parents=True, exist_ok=True)
    anchor_file.write_text(
        json.dumps(anchor, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(f"core anchor regenerated: {anchor_file}")
    print(f"  anchor_version: {anchor['anchor_version']}")
    print(f"  core_merkle_root: {anchor['core_merkle_root']}")
    print(f"  protected files: {len(files)}")
    print(
        "REMINDER: document this anchor change in logs/decision_log.md "
        "(timestamp + reason), per REFERENCE_ANCHOR.md section 3.4."
    )
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", default=".", help="repository root")
    parser.add_argument(
        "--generate",
        action="store_true",
        help="regenerate the core anchor (after an approved core change)",
    )
    parser.add_argument(
        "--bump-version",
        action="store_true",
        help="with --generate: increment anchor_version (anchor-logic change)",
    )
    args = parser.parse_args(argv)
    root = Path(args.root).resolve()
    if args.generate:
        return generate_anchor(root, bump_version=args.bump_version)
    return verify_anchor(root)


if __name__ == "__main__":
    sys.exit(main())
