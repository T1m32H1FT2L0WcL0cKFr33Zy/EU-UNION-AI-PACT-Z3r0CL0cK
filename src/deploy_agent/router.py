# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Caddy reverse-proxy routing for side-by-side deployments.

Each deployment gets a public wildcard hostname of the form
``<slug>.<ip-dashed>.sslip.io`` (nip.io is also supported) pointing at its
container port on localhost.  The router can render a classic Caddyfile or
the JSON document consumed by Caddy's admin API, so environments can pick
either configuration channel without reloading nginx-style configs.
"""

from __future__ import annotations

from dataclasses import dataclass, field

from .manifest import RepositoryEntry, slugify

BASE_PORT = 9000
PORT_SPAN = 1000  # allocate ports in [9000, 10000)


def dashed_ip(ip: str) -> str:
    """Convert ``192.168.1.50`` into the sslip.io host form ``192-168-1-50``."""
    return ip.replace(".", "-")


@dataclass(frozen=True)
class Route:
    """A single hostname → upstream mapping."""

    hostname: str
    upstream: str
    static_root: str = ""


@dataclass
class CaddyRouter:
    """Allocates ports and produces Caddy routes for manifest entries."""

    public_ip: str = "127.0.0.1"
    dns_provider: str = "sslip.io"  # sslip.io | nip.io
    base_port: int = BASE_PORT
    routes: dict[str, Route] = field(default_factory=dict)

    def hostname_for(self, entry: RepositoryEntry) -> str:
        return f"{entry.slug}.{dashed_ip(self.public_ip)}.{self.dns_provider}"

    def port_for(self, entry: RepositoryEntry, index: int) -> int:
        """Manifest-declared port, or a deterministic allocation by index."""
        if entry.port is not None:
            return entry.port
        return self.base_port + (index % PORT_SPAN)

    def plan(
        self,
        entries: list[RepositoryEntry],
        static_roots: dict[str, str] | None = None,
    ) -> dict[str, Route]:
        """Compute the route table for all manifest entries."""
        static_roots = static_roots or {}
        self.routes = {}
        for index, entry in enumerate(entries):
            upstream = f"localhost:{self.port_for(entry, index)}"
            self.routes[entry.slug] = Route(
                hostname=self.hostname_for(entry),
                upstream=upstream,
                static_root=static_roots.get(entry.slug, ""),
            )
        return self.routes

    def render_caddyfile(self) -> str:
        """Render the route table as a Caddyfile."""
        blocks: list[str] = []
        for route in self.routes.values():
            lines = [f"{route.hostname} {{"]
            if route.static_root:
                lines.append(f"    root * {route.static_root}")
                lines.append("    file_server")
            else:
                lines.append(f"    reverse_proxy {route.upstream}")
            lines.append("}")
            blocks.append("\n".join(lines))
        return "\n\n".join(blocks) + ("\n" if blocks else "")

    def render_admin_json(self) -> dict:
        """Render routes for Caddy's ``/config/apps/http`` admin API."""
        servers: dict[str, object] = {}
        routes = []
        for route in self.routes.values():
            if route.static_root:
                handle = {
                    "handler": "file_server",
                    "root": route.static_root,
                }
                match = [{"host": [route.hostname]}]
                routes.append({"match": match, "handle": [handle]})
            else:
                host, _, port = route.upstream.partition(":")
                routes.append(
                    {
                        "match": [{"host": [route.hostname]}],
                        "handle": [
                            {
                                "handler": "reverse_proxy",
                                "upstreams": [{"dial": f"{host}:{port or '80'}"}],
                            }
                        ],
                    }
                )
        servers["paas"] = {"listen": [":80"], "routes": routes}
        return {"apps": {"http": {"servers": servers}}}


def slug_hostnames(entries: list[RepositoryEntry]) -> list[str]:
    """Convenience helper: slugs for each entry, in order."""
    return [slugify(e.name) for e in entries]
