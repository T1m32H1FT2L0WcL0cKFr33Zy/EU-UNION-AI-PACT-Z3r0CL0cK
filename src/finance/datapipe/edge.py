# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`finance.datapipe.edge` — Dynamic edge routing & provisioning.

Implements module 5 of the *Finance Datapipe / Atomic Code Projector*
specification as a **declarative plan**.  The module does not start
containers or reconfigure proxies itself; it produces a deterministic,
reviewable deployment plan — one container slot plus one wildcard-DNS
reverse-proxy route per registered repository — that a Caddy/Docker agent
(or a human operator) can execute afterwards.  Plans are data, which keeps
provisioning auditable and reproducible.
"""

from __future__ import annotations

import hashlib
from dataclasses import asdict, dataclass

BASE_PORT = 18000
PORT_SPAN = 10000
WILDCARD_DNS_PROVIDERS = ("sslip.io", "nip.io")


def deterministic_port(slug: str, base: int = BASE_PORT) -> int:
    """Assign a deterministic host port for a deployment slug."""
    digest = int(hashlib.sha256(slug.encode()).hexdigest()[:8], 16)
    return base + digest % PORT_SPAN


def wildcard_hostname(slug: str, public_ip: str, provider: str = "sslip.io") -> str:
    """Build the wildcard-DNS hostname for a deployment."""
    ip_token = public_ip.replace(".", "-")
    return f"{slug}.{ip_token}.{provider}"


@dataclass(frozen=True)
class ContainerSlot:
    """Planned container for one repository artefact."""

    name: str
    image: str
    repo_url: str
    host_port: int
    uses_repo_dockerfile: bool


@dataclass(frozen=True)
class EdgeRoute:
    """Planned reverse-proxy route for one deployment."""

    hostname: str
    upstream: str
    tls: bool = True


@dataclass(frozen=True)
class DeploymentPlan:
    """Container slot plus edge route for one repository."""

    slug: str
    container: ContainerSlot
    route: EdgeRoute

    def summary(self) -> str:
        """Return a short human-readable summary."""
        return f"DeploymentPlan: {self.slug} -> {self.route.hostname} ({self.route.upstream})"


@dataclass
class EdgePlanner:
    """Builds deterministic deployment plans for registered repositories."""

    public_ip: str = "127.0.0.1"
    dns_provider: str = "sslip.io"
    base_port: int = BASE_PORT
    tls: bool = True

    def plan(self, slug: str, repo_url: str, has_dockerfile: bool = True) -> DeploymentPlan:
        """Produce a container slot and edge route for one repository."""
        port = deterministic_port(slug, self.base_port)
        container = ContainerSlot(
            name=f"agent-app-{slug}",
            image=(f"datapipe-{slug}:latest" if has_dockerfile else "nginx:alpine"),
            repo_url=repo_url,
            host_port=port,
            uses_repo_dockerfile=has_dockerfile,
        )
        route = EdgeRoute(
            hostname=wildcard_hostname(slug, self.public_ip, self.dns_provider),
            upstream=f"localhost:{port}",
            tls=self.tls,
        )
        return DeploymentPlan(slug=slug, container=container, route=route)

    def plan_all(self, slugs_urls: list[tuple[str, str]]) -> list[DeploymentPlan]:
        """Plan deployments for a list of ``(slug, repo_url)`` pairs."""
        return [self.plan(slug, url) for slug, url in slugs_urls]

    def caddy_route_config(self, plans: list[DeploymentPlan]) -> dict[str, object]:
        """Render the planned routes as a Caddy-style JSON route table."""
        routes = [
            {
                "match": [{"host": [plan.route.hostname]}],
                "handle": [
                    {
                        "handler": "reverse_proxy",
                        "upstreams": [{"dial": plan.route.upstream}],
                    }
                ],
                "terminal": True,
            }
            for plan in plans
        ]
        return {"apps": {"http": {"servers": {"datapipe": {"routes": routes}}}}}

    def to_dict(self, plans: list[DeploymentPlan]) -> dict[str, object]:
        """Serialise the planner configuration and plans."""
        return {
            "public_ip": self.public_ip,
            "dns_provider": self.dns_provider,
            "plans": [asdict(plan) for plan in plans],
            "caddy": self.caddy_route_config(plans),
        }


__all__ = [
    "ContainerSlot",
    "DeploymentPlan",
    "EdgePlanner",
    "EdgeRoute",
    "deterministic_port",
    "wildcard_hostname",
]
