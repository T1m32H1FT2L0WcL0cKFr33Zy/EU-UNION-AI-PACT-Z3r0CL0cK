"""Partner-independent provider registry for finance integrations."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from enum import Enum


class ProviderStatus(str, Enum):
    ACTIVE = "active"
    DECOUPLED = "decoupled"


@dataclass(frozen=True)
class Partner:
    id: str
    display_name: str
    category: str
    capabilities: tuple[str, ...]
    env_var: str | None = None
    status: ProviderStatus = ProviderStatus.ACTIVE
    decoupled_reason: str | None = None
    decoupled_at: date | None = None


PARTNER_REGISTRY: tuple[Partner, ...] = (
    Partner("saltedge", "Salt Edge", "open_banking", ("account_data",), "SALTEDGE_API_TOKEN"),
    Partner("dfns", "DFNS", "wallet_infrastructure", ("wallets",), "DFNS_API_TOKEN"),
    Partner("turnkey", "Turnkey", "wallet_infrastructure", ("wallets",), "TURNKEY_API_TOKEN"),
    Partner("plaid", "Plaid", "open_banking", ("account_data", "webhooks"), "PLAID_API_TOKEN"),
    Partner("swan", "Swan", "payments", ("accounts", "webhooks"), "SWAN_API_TOKEN"),
    Partner("rapyd", "Rapyd", "payments", ("payments",), "RAPYD_API_TOKEN"),
    Partner(
        "api_hub",
        "API Hub",
        "integration",
        ("session_download",),
        "API_HUB_Session_and_Connection_Download_API",
    ),
    Partner("infisical", "Infisical", "secrets", ("secret_management",), "INFISICAL_APIS"),
    Partner(
        "ionos_mail",
        "IONOS Trusted Orbits Codex Mail",
        "messaging",
        ("email",),
        "IONOS_Trusted_Orbits_Codex_MaiL",
    ),
    Partner("docker_hub", "Docker Hub", "container_registry", ("images",), "DOCKER_HUB_TOKEN"),
    Partner("anthropic", "Anthropic", "ai", ("reasoning",), "ANTHROPIC_API_KEY"),
    Partner("nextcloud", "Nextcloud", "storage", ("document_storage",), "nextcloud_dav"),
    Partner(
        "deutsche_boerse",
        "Legacy market infrastructure provider",
        "market_infrastructure",
        ("settlement", "trading"),
        status=ProviderStatus.DECOUPLED,
        decoupled_reason="ISV partnership ended  data and API decoupled on request of Daniel Pohl",
        decoupled_at=date(2026, 8, 24),
    ),
)


def active_partners() -> tuple[Partner, ...]:
    """Return only providers eligible for runtime integration."""

    return tuple(partner for partner in PARTNER_REGISTRY if partner.status is ProviderStatus.ACTIVE)
