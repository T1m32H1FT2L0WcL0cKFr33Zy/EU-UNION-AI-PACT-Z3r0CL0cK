# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Partner-independent gateway assembled from the active provider registry."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

from finance.api_credentials import ApiCredentials
from finance.partners import active_partners

__all__ = ["FinanceApiGateway"]


@dataclass
class FinanceApiGateway:
    credentials: ApiCredentials = field(default_factory=ApiCredentials.default)
    endpoints: dict[str, dict[str, Any]] = field(default_factory=dict)

    @classmethod
    def default(cls) -> FinanceApiGateway:
        credentials = ApiCredentials.default()
        endpoints = {
            partner.id: {
                "configured": cls._configured(partner.env_vars, credentials),
                "category": partner.category,
                "capabilities": partner.capabilities,
            }
            for partner in active_partners()
        }
        return cls(credentials=credentials, endpoints=endpoints)

    @staticmethod
    def _configured(env_vars: tuple[str, ...], credentials: ApiCredentials) -> bool:
        return bool(env_vars) and all(credentials.services.get(name, False) for name in env_vars)

    def summary(self) -> str:
        """Return a status summary without revealing credential values."""

        configured = [name for name, meta in self.endpoints.items() if meta.get("configured")]
        return "Finance API gateway: {}/{} endpoints configured".format(
            len(configured), len(self.endpoints)
        )
