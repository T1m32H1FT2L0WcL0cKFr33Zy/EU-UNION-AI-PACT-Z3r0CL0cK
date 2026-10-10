# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Storage abstraction for local, NFS and object backends."""

import os
from pathlib import Path


class StorageController:
    """Abstract local/NFS/object storage for skills, plans and artifacts."""

    def __init__(self, base: str, backend: str = "local"):
        self.base = Path(base).expanduser()
        self.backend = backend
        self.base.mkdir(parents=True, exist_ok=True)

    def path(self, *parts: str) -> Path:
        return self.base.joinpath(*parts)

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
        """Append an NFS fstab entry and mount it (requires root)."""
        entry = f"{server}:{export} {mountpoint} nfs defaults,_netdev,nofail 0 0"
        fstab = Path("/etc/fstab")
        current = fstab.read_text(encoding="utf-8") if fstab.exists() else ""
        if entry not in current:
            with fstab.open("a", encoding="utf-8") as f:
                f.write(f"\n{entry}\n")
        # Best-effort mount; callers must ensure NFS server is reachable.
        os.system(f"mkdir -p {mountpoint}")
        os.system(f"mount {mountpoint} || true")
