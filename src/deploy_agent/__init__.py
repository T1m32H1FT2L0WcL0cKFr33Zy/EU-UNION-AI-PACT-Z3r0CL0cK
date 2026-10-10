# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Self-hosted PaaS deploy agent.

Concept from the FinanceDr.Strange structure document: a lightweight,
decentralised platform that watches a ``repositories.md`` manifest on a
large storage pool, keeps local clones in sync, builds and runs each
project in a container and exposes every deployment side-by-side behind a
Caddy reverse proxy using wildcard DNS (sslip.io / nip.io).
"""

from .agent import DeployAgent, DeployRunResult
from .build import BuildExecutor, BuildResult, detect_runtime
from .manifest import ManifestParser, RepositoryEntry
from .router import CaddyRouter, Route
from .workspace import SyncResult, WorkspaceManager

__all__ = [
    "BuildExecutor",
    "BuildResult",
    "CaddyRouter",
    "DeployAgent",
    "DeployRunResult",
    "ManifestParser",
    "RepositoryEntry",
    "Route",
    "SyncResult",
    "WorkspaceManager",
    "detect_runtime",
]
