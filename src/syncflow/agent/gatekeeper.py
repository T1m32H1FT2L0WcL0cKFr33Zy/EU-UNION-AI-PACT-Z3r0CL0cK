# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
import hashlib
import json
import os
import secrets
import time
from pathlib import Path


class PinStore:
    def __init__(self, path: str | Path):
        self.path = Path(path)

    def set_pin(self, pin: str) -> None:
        salt = secrets.token_bytes(16)
        digest = hashlib.scrypt(pin.encode(), salt=salt, n=2**14, r=8, p=1)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.path.write_text(
            json.dumps({"salt": salt.hex(), "hash": digest.hex()}), encoding="utf-8"
        )
        os.chmod(self.path, 0o600)

    def verify(self, pin: str) -> bool:
        try:
            saved = json.loads(self.path.read_text(encoding="utf-8"))
            digest = hashlib.scrypt(
                pin.encode(), salt=bytes.fromhex(saved["salt"]), n=2**14, r=8, p=1
            )
            return secrets.compare_digest(digest.hex(), saved["hash"])
        except (FileNotFoundError, KeyError, ValueError):
            return False


class Gatekeeper:
    def __init__(self, pin_store: PinStore, max_attempts: int = 5, lockout_seconds: int = 300):
        self.pin_store = pin_store
        self.max_attempts = max_attempts
        self.lockout_seconds = lockout_seconds
        self.attempts = 0
        self.locked_until = 0.0

    @property
    def locked(self) -> bool:
        if self.locked_until and time.monotonic() >= self.locked_until:
            self.locked_until = 0.0
            self.attempts = 0
        return time.monotonic() < self.locked_until

    @property
    def retry_after(self) -> int:
        return max(0, int(self.locked_until - time.monotonic()))

    def authorize_stop(self, pin: str) -> bool:
        if self.locked:
            return False
        if self.pin_store.verify(pin):
            self.attempts = 0
            return True
        self.attempts += 1
        if self.attempts >= self.max_attempts:
            self.locked_until = time.monotonic() + self.lockout_seconds
        return False
