# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Decode SNAPSHOT_SCRIPT and SNAPSHOT_SYNC_SCRIPT env vars into tools/."""

from __future__ import annotations

import base64
import os
import stat
from pathlib import Path


def decode_to_file(env_name: str, target: Path, executable: bool = False) -> bool:
    """Base64-decode an environment variable and write it to ``target``.

    If ``executable`` is true, the written file is made executable.
    """
    value = os.environ.get(env_name, "")
    if not value:
        print("{} is not set; skipping".format(env_name))
        return False
    try:
        data = base64.b64decode(value, validate=True)
    except Exception as exc:
        print("Failed to decode {}: {}".format(env_name, exc))
        return False
    target.write_bytes(data)
    if executable:
        mode = target.stat().st_mode | stat.S_IXUSR | stat.S_IXGRP | stat.S_IXOTH
        target.chmod(mode)
    print("Decoded {} -> {}".format(env_name, target))
    return True


def main() -> None:
    """Decode both snapshot scripts into the ``tools/`` directory."""
    tools_dir = Path(__file__).resolve().parent
    decode_to_file("SNAPSHOT_SCRIPT", tools_dir / "snapshot.py")
    decode_to_file("SNAPSHOT_SYNC_SCRIPT", tools_dir / "snapshot_sync.sh", executable=True)


if __name__ == "__main__":
    main()
