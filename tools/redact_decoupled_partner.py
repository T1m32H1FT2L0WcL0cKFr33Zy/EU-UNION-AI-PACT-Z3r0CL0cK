# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Redact retired-partner references from explicitly historical scopes."""

from __future__ import annotations

import re
import sys
from pathlib import Path

try:
    from tools.decouple_check import ALLOWLISTED_PATHS
except ModuleNotFoundError:
    from decouple_check import ALLOWLISTED_PATHS

MARKER = "[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]"
TEXT_SUFFIXES = {".html", ".htm", ".md", ".txt"}
BINARY_SUFFIXES = {".gif", ".jpeg", ".jpg", ".pdf", ".png", ".zip"}
PARTNER_PATTERN = re.compile(
    r"(?i)(?<![A-Za-z0-9_])"
    r"(?:Deutsche[ -](?:Börse|Boerse)(?:[ -](?:AG|Gruppe|ISV))?"
    r"|Eurex|Clearstream|Xetra)"
    r"(?![A-Za-z0-9_])"
)
SHORT_CODE_PATTERN = re.compile(r"(?<![A-Za-z0-9_])(?:T2S|T7|D7)(?![A-Za-z0-9_])")


def redact_text(text: str) -> str:
    """Replace only the retired-partner terms covered by the policy."""
    text = PARTNER_PATTERN.sub(MARKER, text)
    return SHORT_CODE_PATTERN.sub(MARKER, text)


def redactable(path: Path, root: Path) -> bool:
    """Return whether a path is in one of the approved text scopes."""
    relative = path.relative_to(root)
    if relative.as_posix() in ALLOWLISTED_PATHS:
        return False
    if path.suffix.lower() in {".json", ".py"}:
        return False
    if path.suffix.lower() in BINARY_SUFFIXES:
        return False
    if relative.parts[:2] == ("research", "concepts"):
        return True
    if relative.parts[:2] == ("archives", "sibling_zips"):
        return True
    if relative.parts[:1] == ("deploy_complete",):
        return path.suffix.lower() in {".html", ".htm"}
    if relative.parts[:1] == ("proof_tool",):
        return path.suffix.lower() in {".md", ".csv"}
    return relative.parent == Path("docs") and path.suffix.lower() in TEXT_SUFFIXES


def main() -> int:
    root = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
    changed: list[str] = []
    for path in sorted(root.rglob("*")):
        if not path.is_file() or not redactable(path, root):
            continue
        if ".git" in path.parts:
            continue
        try:
            original = path.read_text(encoding="utf-8")
            encoding = "utf-8"
        except UnicodeDecodeError:
            try:
                original = path.read_text(encoding="latin-1")
                encoding = "utf-8"
            except (OSError, UnicodeDecodeError):
                continue
        except OSError:
            continue
        redacted = redact_text(original)
        if redacted != original:
            path.write_text(redacted, encoding=encoding)
            changed.append(path.relative_to(root).as_posix())
    print(f"Redacted {len(changed)} files")
    for path in changed:
        print(path)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
