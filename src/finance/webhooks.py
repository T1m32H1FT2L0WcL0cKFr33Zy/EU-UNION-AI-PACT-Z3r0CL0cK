# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Webhook registry for Finance Systems Compliance integrations.

Registers webhook endpoints for SaltEdge, DFNS, Turnkey, Plaid, Swan and
Rapyd.  No secret tokens are stored; only configured flags and route paths.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

from .api_credentials import ApiCredentials

__all__ = ["WebhookRegistry"]


@dataclass
class WebhookRegistry:
    """Configured webhook endpoints."""

    endpoints: dict[str, dict[str, Any]] = field(default_factory=dict)

    @classmethod
    def default(cls) -> WebhookRegistry:
        """Return a webhook registry from the environment."""
        creds = ApiCredentials.default()
        omway = creds.omway_configured
        endpoints: dict[str, dict[str, Any]] = {
            "plaid": {"path": "/webhooks/plaid", "configured": omway},
            "swan": {"path": "/webhooks/swan", "configured": omway},
            "rapyd": {"path": "/webhooks/rapyd", "configured": omway},
            "turnkey": {"path": "/webhooks/turnkey", "configured": omway},
            "dfns": {"path": "/webhooks/dfns", "configured": omway},
            "saltedge": {"path": "/webhooks/saltedge", "configured": omway},
        }
        return cls(endpoints=endpoints)

    def summary(self) -> str:
        """Return a short status summary."""
        configured = [name for name, meta in self.endpoints.items() if meta.get("configured")]
        return "Webhook registry: {} active endpoints".format(len(configured))
