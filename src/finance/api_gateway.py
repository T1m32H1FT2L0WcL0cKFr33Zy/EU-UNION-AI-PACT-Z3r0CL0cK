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
                "configured": cls._configured(partner.env_var, credentials),
                "category": partner.category,
                "capabilities": partner.capabilities,
            }
            for partner in active_partners()
        }
        return cls(credentials=credentials, endpoints=endpoints)

    @staticmethod
    def _configured(env_var: str | None, credentials: ApiCredentials) -> bool:
        if not env_var:
            return False
        return credentials.services.get(env_var, False)

    def summary(self) -> str:
        """Return a status summary without revealing credential values."""

        configured = [name for name, meta in self.endpoints.items() if meta.get("configured")]
        return "Finance API gateway: {}/{} endpoints configured".format(
            len(configured), len(self.endpoints)
        )
