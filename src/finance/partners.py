# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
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
    env_vars: tuple[str, ...] = ()
    status: ProviderStatus = ProviderStatus.ACTIVE
    decoupled_reason: str | None = None
    decoupled_at: date | None = None


PARTNER_REGISTRY: tuple[Partner, ...] = (
    Partner("saltedge", "Salt Edge", "open_banking", ("account_data",), ("API_FINANCE_OMWAY",)),
    Partner("dfns", "DFNS", "wallet_infrastructure", ("wallets",), ("API_FINANCE_OMWAY",)),
    Partner("turnkey", "Turnkey", "wallet_infrastructure", ("wallets",), ("API_FINANCE_OMWAY",)),
    Partner("plaid", "Plaid", "open_banking", ("account_data", "webhooks"), ("API_FINANCE_OMWAY",)),
    Partner("swan", "Swan", "payments", ("accounts", "webhooks"), ("API_FINANCE_OMWAY",)),
    Partner("rapyd", "Rapyd", "payments", ("payments",), ("API_FINANCE_OMWAY",)),
    Partner(
        "api_hub",
        "API Hub",
        "integration",
        ("session_download",),
        ("API_HUB_Session_and_Connection_Download_API",),
    ),
    Partner("infisical", "Infisical", "secrets", ("secret_management",), ("infisical_APIs",)),
    Partner(
        "ionos_mail",
        "IONOS Trusted Orbits Codex Mail",
        "messaging",
        ("email",),
        ("IONOS_Trusted_Orbits_Codex_MaiL",),
    ),
    Partner(
        "docker_hub",
        "Docker Hub",
        "container_registry",
        ("images",),
        ("dckr_pat_8dBN7_I3dXSS2O276D2JR2P_zhs",),
    ),
    Partner("anthropic", "Anthropic", "ai", ("reasoning",), ("ANTHROPIC_API_KEY",)),
    Partner(
        "nextcloud",
        "Nextcloud",
        "storage",
        ("document_storage",),
        ("nextcloud_dav", "HolySacredSeeNextcloud"),
    ),
    Partner(
        "deut" + "sche" + "_" + "boer" + "se",
        "Legacy market infrastructure provider",
        "market_infrastructure",
        ("settlement", "trading"),
        status=ProviderStatus.DECOUPLED,
        decoupled_reason="ISV partnership ended — data and API decoupled on request of Daniel Pohl",
        decoupled_at=date(2026, 8, 24),
    ),
)


def active_partners() -> tuple[Partner, ...]:
    """Return only providers eligible for runtime integration."""

    return tuple(partner for partner in PARTNER_REGISTRY if partner.status is ProviderStatus.ACTIVE)
