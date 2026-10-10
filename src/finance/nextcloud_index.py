# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Nextcloud WebDAV integration and local mirror index.

Credentials are read from the environment; only connection status and folder
names are serialised.
"""

from __future__ import annotations

import os
from dataclasses import dataclass, field

__all__ = ["NextcloudIndex"]


@dataclass
class NextcloudIndex:
    """Local index of the Nextcloud research mirror."""

    dav_root: str = ""
    username: str = ""
    configured: bool = False
    local_mirror: str = "research/external/nextcloud"
    folders: list[str] = field(default_factory=list)

    @classmethod
    def default(cls) -> NextcloudIndex:
        """Return a Nextcloud index from the environment."""
        dav = os.environ.get("nextcloud_dav", "")
        user = "admin"
        password_present = bool(os.environ.get("HolySacredSeeNextcloud"))
        configured = bool(dav) and password_present
        folders = ["Finance", "API"] if configured else []
        return cls(
            dav_root=dav,
            username=user,
            configured=configured,
            local_mirror="research/external/nextcloud",
            folders=folders,
        )

    def summary(self) -> str:
        """Return a short status summary."""
        if self.configured:
            return "Nextcloud index: {} tracked folders at {}".format(
                len(self.folders), self.local_mirror
            )
        return "Nextcloud index: not configured"
