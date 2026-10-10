# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests for the compliance write guard (HCR-OT).

The key negative test: in the emergency read-only mode, a guarded write is
blocked (risk R2 — the read-only mode was previously advisory-only).
"""

from __future__ import annotations

import json

import pytest

from compliance.guard import WriteBlockedError, guarded_write, is_write_allowed


def _read_audit(tmp_path) -> list[dict]:
    audit = tmp_path / "logs" / "write_guard_audit.jsonl"
    if not audit.exists():
        return []
    return [json.loads(line) for line in audit.read_text(encoding="utf-8").splitlines() if line]


def test_guarded_write_succeeds_when_writable(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    target = tmp_path / "out.txt"
    guarded_write(target, "hello", "test:write", "test-identity")
    assert target.read_text(encoding="utf-8") == "hello"
    entries = _read_audit(tmp_path)
    assert any(e["allowed"] and e["path"] == str(target) for e in entries)


def test_guarded_write_blocked_in_read_only_mode(tmp_path, monkeypatch):
    """Negative test: read-only mode blocks the write (R2 enforcement)."""
    monkeypatch.chdir(tmp_path)
    (tmp_path / ".read_only_mode").write_text("read-only active\n", encoding="utf-8")
    target = tmp_path / "out.txt"
    with pytest.raises(WriteBlockedError):
        guarded_write(target, "data", "test:write", "test-identity")
    assert not target.exists()
    entries = _read_audit(tmp_path)
    assert any(not e["allowed"] and e["reason"] == "read-only mode active" for e in entries)


def test_guarded_write_blocks_protected_core_path(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    target = tmp_path / "src" / "compliance" / "guard.py"
    with pytest.raises(WriteBlockedError):
        guarded_write(
            target,
            "x",
            "test:write",
            "test-identity",
            protected_paths=["src/compliance/guard.py"],
        )
    assert not target.exists()


def test_is_write_allowed_reflects_read_only_mode(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    allowed, _ = is_write_allowed(tmp_path / "out.txt", "test-identity")
    assert allowed
    (tmp_path / ".read_only_mode").write_text("read-only active\n", encoding="utf-8")
    allowed, reason = is_write_allowed(tmp_path / "out.txt", "test-identity")
    assert not allowed
    assert reason == "read-only mode active"
