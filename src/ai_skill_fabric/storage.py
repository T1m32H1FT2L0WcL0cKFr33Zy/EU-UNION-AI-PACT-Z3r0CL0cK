# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Storage abstraction for local, NFS and object backends."""

from __future__ import annotations

import re
import subprocess
from pathlib import Path

_SAFE_NFS_FIELD_RE = re.compile(r"^[A-Za-z0-9._:/-]+$")


class StorageController:
    """Abstract local/NFS/object storage for skills, plans and artifacts."""

    def __init__(self, base: str, backend: str = "local"):
        self.base = Path(base).expanduser().resolve()
        self.backend = backend
        self.base.mkdir(parents=True, exist_ok=True)

    def path(self, *parts: str) -> Path:
        target = self.base.joinpath(*parts).resolve()
        if target != self.base and self.base not in target.parents:
            raise ValueError(f"Path traversal outside storage base blocked: {parts!r}")
        return target

    def write(self, rel_path: str, data: bytes) -> Path:
        target = self.path(rel_path)
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
        return target

    def read(self, rel_path: str) -> bytes:
        return self.path(rel_path).read_bytes()

    def exists(self, rel_path: str) -> bool:
        return self.path(rel_path).exists()

    def mount_nfs(self, server: str, export: str, mountpoint: str) -> None:
        """Append a validated NFS fstab entry and mount it safely (requires root)."""
        for label, value in (("server", server), ("export", export), ("mountpoint", mountpoint)):
            if not value or not _SAFE_NFS_FIELD_RE.match(value):
                raise ValueError(f"Invalid NFS {label}: {value!r}")
        if not export.startswith("/") or not mountpoint.startswith("/"):
            raise ValueError("NFS export and mountpoint must be absolute paths")
        entry = f"{server}:{export} {mountpoint} nfs defaults,_netdev,nofail 0 0"
        fstab = Path("/etc/fstab")
        current = fstab.read_text(encoding="utf-8") if fstab.exists() else ""
        if entry not in current:
            with fstab.open("a", encoding="utf-8") as f:
                f.write(f"\n{entry}\n")
        Path(mountpoint).mkdir(parents=True, exist_ok=True)
        subprocess.run(["mount", mountpoint], check=True)
