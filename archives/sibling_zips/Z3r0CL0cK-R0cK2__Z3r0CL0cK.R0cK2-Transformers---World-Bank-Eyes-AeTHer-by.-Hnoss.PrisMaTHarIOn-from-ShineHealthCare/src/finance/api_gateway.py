"""Finance API gateway configuration.

Aggregates connector configuration for all integrated financial services.
The gateway itself stores no secret values; it reports which services are
configured based on the environment.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

from .api_credentials import ApiCredentials

__all__ = ["FinanceApiGateway"]


@dataclass
class FinanceApiGateway:
    """High-level gateway for integrated finance APIs."""

    credentials: ApiCredentials = field(default_factory=ApiCredentials.default)
    endpoints: dict[str, dict[str, Any]] = field(default_factory=dict)

    @classmethod
    def default(cls) -> FinanceApiGateway:
        """Return a gateway populated from the environment."""
        creds = ApiCredentials.default()
        omway = creds.omway_configured
        endpoints: dict[str, dict[str, Any]] = {
            "deutsche_boerse": {
                "t2s": True,
                "t7": True,
                "d7": True,
                "configured": omway,
            },
            "saltedge": {"configured": omway},
            "dfns": {"configured": omway},
            "turnkey": {"configured": omway},
            "plaid": {"configured": omway},
            "swan": {"configured": omway},
            "rapyd": {"configured": omway},
            "api_hub": {
                "configured": creds.services.get(
                    "API_HUB_Session_and_Connection_Download_API", False
                )
            },
            "infisical": {"configured": creds.services.get("infisical_APIs", False)},
            "ionos_mail": {
                "configured": creds.services.get("IONOS_Trusted_Orbits_Codex_MaiL", False)
            },
            "docker_hub": {
                "configured": creds.services.get("dckr_pat_8dBN7_I3dXSS2O276D2JR2P_zhs", False)
            },
            "anthropic": {"configured": creds.services.get("ANTHROPIC_API_KEY", False)},
            "nextcloud": {
                "configured": (
                    creds.services.get("nextcloud_dav", False)
                    and creds.services.get("HolySacredSeeNextcloud", False)
                )
            },
        }
        return cls(credentials=creds, endpoints=endpoints)

    def summary(self) -> str:
        """Return a short status summary without revealing values."""
        configured = [name for name, meta in self.endpoints.items() if meta.get("configured")]
        return "Finance API gateway: {}/{} endpoints configured".format(
            len(configured), len(self.endpoints)
        )
