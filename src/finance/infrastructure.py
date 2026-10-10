# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`finance.infrastructure` — PNIA infrastructure reference.

Reference implementation for the 1000-ID Production Network ID Architecture from
the *Protokol Infrastructur Implementation* source.
"""

from __future__ import annotations

import hashlib
import secrets
from dataclasses import dataclass


@dataclass
class PniaDatabase:
    pnia_id: str
    db_type: str
    port: int
    db_name: str


class PniaRegistry:
    """In-memory registry for 1000 PNIA database IDs."""

    def __init__(self) -> None:
        self.databases: dict[str, PniaDatabase] = {}

    def register(self, pnia_id: str, db_type: str, port: int, db_name: str) -> PniaDatabase:
        db = PniaDatabase(pnia_id=pnia_id, db_type=db_type, port=port, db_name=db_name)
        self.databases[pnia_id] = db
        return db

    def get_route(self, pnia_id: str) -> str:
        """Cloudflare Worker-style route to the internal PNIA service."""
        return f"http://{pnia_id}.internal-network:8080"

    def generate_credentials(self, pnia_id: str) -> dict[str, str]:
        """Generate an API key for a PNIA ID."""
        raw = secrets.token_hex(32)
        api_key = hashlib.sha256(raw.encode("utf-8")).hexdigest()
        return {"pnia_id": pnia_id, "api_key": api_key}
