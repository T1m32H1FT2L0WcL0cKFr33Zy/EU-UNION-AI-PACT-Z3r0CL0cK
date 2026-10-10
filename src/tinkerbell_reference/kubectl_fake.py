# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""A recording kubectl substitute for offline proof runs."""

from __future__ import annotations

import json
import os
import sys
import time
from pathlib import Path
from typing import Any

import yaml


def _state_dir() -> Path:
    value = os.environ.get("TINKERBELL_FAKE_STATE")
    if not value:
        raise RuntimeError("TINKERBELL_FAKE_STATE is required")
    path = Path(value)
    (path / "objects").mkdir(parents=True, exist_ok=True)
    return path


def _record(state: Path, args: list[str], mutating: bool) -> None:
    with (state / "calls.jsonl").open("a", encoding="utf-8") as handle:
        handle.write(
            json.dumps(
                {"ts": time.time(), "args": args, "mutating": mutating},
                sort_keys=True,
            )
            + "\n"
        )


def _object_path(state: Path, obj: dict[str, Any]) -> Path:
    metadata = obj.get("metadata", {})
    kind = str(obj.get("kind", "Unknown")).lower()
    namespace = str(metadata.get("namespace", "default"))
    name = str(metadata.get("name", "unnamed"))
    return state / "objects" / f"{kind}.{namespace}.{name}.yaml"


def _apply(state: Path, target: str) -> int:
    path = Path(target)
    files = sorted(path.glob("*.yaml")) if path.is_dir() else [path]
    for source in files:
        with source.open(encoding="utf-8") as handle:
            for obj in yaml.safe_load_all(handle):
                if isinstance(obj, dict) and obj.get("kind"):
                    _object_path(state, obj).write_text(
                        yaml.safe_dump(obj, sort_keys=False), encoding="utf-8"
                    )
    return 0


def _get(state: Path, args: list[str]) -> int:
    if len(args) < 2:
        return 2
    kind, name = args[0].lower(), args[1]
    namespace = "default"
    if "-n" in args:
        namespace = args[args.index("-n") + 1]
    path = state / "objects" / f"{kind}.{namespace}.{name}.yaml"
    if not path.exists():
        print(f"fake kubectl: {kind}/{name} not found", file=sys.stderr)
        return 1
    obj = yaml.safe_load(path.read_text(encoding="utf-8"))
    if isinstance(obj, dict) and kind in {"hardware", "template", "workflow"}:
        obj["status"] = {"state": "SUCCESS" if kind == "workflow" else "Provisioned"}
    print(yaml.safe_dump(obj, sort_keys=False), end="")
    return 0


def main(argv: list[str] | None = None) -> int:
    args = list(sys.argv[1:] if argv is None else argv)
    state = _state_dir()
    mutating = bool(
        args and args[0] == "apply" and not any(a.startswith("--dry-run") for a in args)
    )
    _record(state, args, mutating)
    if args[:1] == ["apply"]:
        if (
            any(a == "--dry-run=server" for a in args)
            and os.environ.get("TINKERBELL_FAKE_NO_SERVER") == "1"
        ):
            print("fake kubectl: server dry-run unavailable", file=sys.stderr)
            return 1
        if any(a in {"--dry-run=client", "--dry-run=server"} for a in args):
            return 0
        if "-f" in args:
            index = args.index("-f")
            if index + 1 < len(args):
                return _apply(state, args[index + 1])
        return 2
    if args[:1] == ["get"] and len(args) >= 2 and args[-1:] == ["yaml"]:
        return _get(state, args[1:])
    print("fake kubectl: unsupported", file=sys.stderr)
    return 2


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
