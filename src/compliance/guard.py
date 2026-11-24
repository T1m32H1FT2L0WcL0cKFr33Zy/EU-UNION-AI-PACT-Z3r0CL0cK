# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Compliance write guard (HCR-OT).

Enforcement layer for the emergency read-only mode.

``compliance_alert.py`` provides ``is_read_only()`` / ``assert_writable()``,
but those checks were advisory-only: no write path actually called them
(risk R2 in ``docs/veredelung/01_BESTANDSBERICHT.md``). This module closes
that gap. Write paths call :func:`guarded_write` instead of writing
directly, so the read-only mode is genuinely enforced and every write is
audited.

Order of enforcement in :func:`guarded_write`:

1. **Read-only mode** — if the emergency marker is active, the write is
   blocked (and the block is audited).
2. **Protected core paths** — if the target is a protected core path
   (see ``docs/veredelung/REFERENCE_ANCHOR.md``), the write is blocked.
   Core changes go through the anchor process, never a runtime write.
3. **Audit** — the write (allowed or blocked) is appended to the audit log.
4. **Write** — the content is written.

The audit log itself is always appendable, even in read-only mode: the
enforcement trail must survive the very state it enforces.
"""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Iterable

from .compliance_alert import is_read_only

__all__ = [
    "AUDIT_LOG",
    "WriteBlockedError",
    "guarded_write",
    "guarded_write_bytes",
    "is_write_allowed",
]

AUDIT_LOG = Path("logs") / "write_guard_audit.jsonl"


class WriteBlockedError(RuntimeError):
    """Raised when the compliance guard blocks a write operation."""


def _audit(action: str, path: str, identity: str, allowed: bool, reason: str = "") -> None:
    """Append an audit entry. Always allowed, even in read-only mode."""
    entry = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "action": action,
        "path": path,
        "identity": identity,
        "allowed": allowed,
        "reason": reason,
    }
    AUDIT_LOG.parent.mkdir(parents=True, exist_ok=True)
    with AUDIT_LOG.open("a", encoding="utf-8") as handle:
        handle.write(json.dumps(entry, ensure_ascii=False) + "\n")


def _normalize(path: str | Path) -> Path:
    return Path(path).resolve(strict=False)


def _is_protected(path: Path, protected_paths: Iterable[str] | None) -> bool:
    """True if ``path`` is (or lives under) a protected core path.

    Canonicalizes symlinks and ``..`` segments before checking exact or
    parent-directory containment for both absolute and repo-relative paths.
    """
    if not protected_paths:
        return False
    resolved = path.resolve(strict=False)
    resolved_parts = resolved.parts
    for raw_protected in protected_paths:
        cleaned = raw_protected.rstrip("/")
        if not cleaned:
            continue
        prot_path = Path(cleaned)
        prot_resolved = prot_path.resolve(strict=False)
        if resolved == prot_resolved or prot_resolved in resolved.parents:
            return True
        prot_parts = prot_path.parts
        if len(prot_parts) <= len(resolved_parts):
            for idx in range(len(resolved_parts) - len(prot_parts) + 1):
                if resolved_parts[idx : idx + len(prot_parts)] == prot_parts:
                    return True
    return False


def is_write_allowed(
    path: str | Path,
    identity: str,
    *,
    protected_paths: Iterable[str] | None = None,
) -> tuple[bool, str]:
    """Check whether a write to ``path`` is allowed, without writing.

    Returns ``(allowed, reason)``.
    """
    if is_read_only():
        return False, "read-only mode active"
    if _is_protected(_normalize(path), protected_paths):
        return False, "protected core path"
    return True, ""


def guarded_write(
    path: str | Path,
    content: str,
    action: str,
    identity: str,
    *,
    protected_paths: Iterable[str] | None = None,
) -> None:
    """Write ``content`` to ``path`` under the compliance guard.

    Raises :class:`WriteBlockedError` if the write is blocked by the
    read-only mode or a protected core path.
    """
    target = _normalize(path)
    allowed, reason = is_write_allowed(target, identity, protected_paths=protected_paths)
    if not allowed:
        _audit(action, target.as_posix(), identity, allowed=False, reason=reason)
        raise WriteBlockedError(f"Write blocked ({reason}): {action} -> {target} by {identity}")
    _audit(action, target.as_posix(), identity, allowed=True)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content, encoding="utf-8")


def guarded_write_bytes(
    path: str | Path,
    data: bytes,
    action: str,
    identity: str,
    *,
    protected_paths: Iterable[str] | None = None,
) -> None:
    """Binary variant of :func:`guarded_write`."""
    target = _normalize(path)
    allowed, reason = is_write_allowed(target, identity, protected_paths=protected_paths)
    if not allowed:
        _audit(action, target.as_posix(), identity, allowed=False, reason=reason)
        raise WriteBlockedError(f"Write blocked ({reason}): {action} -> {target} by {identity}")
    _audit(action, target.as_posix(), identity, allowed=True)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)
