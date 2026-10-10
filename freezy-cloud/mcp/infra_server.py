#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""
FreeZy Cloud - Unified Infrastructure MCP Server (authark Connect Tools Hub).

Exposes Redfish BMC, Proxmox VE, and Database Telemetry tools to AI agents
(Agent Zero / Dify / CrewAI) via the MCP SDK (FastMCP, stdio transport).

All credentials come from environment variables only. Secrets must be
provided via .env / deployment environment - never hardcoded.
Adapted from the user's concept text (attachment pasted-1790126968007.txt).
"""

import json
import os

import requests
import urllib3

try:
    from mcp.server.fastmcp import FastMCP
except ImportError:  # mcp SDK optional for offline dev
    class FastMCP:  # minimal stub so the file stays importable
        def __init__(self, name): self.name = name
        def tool(self):
            return lambda fn: fn
        def run(self):
            raise SystemExit("mcp SDK not installed: pip install 'mcp[cli]'")

# TLS verification is on by default. Set TLS_VERIFY=false for dev
# self-signed endpoints, or TLS_VERIFY=/path/to/ca-bundle.crt for an
# internal CA. Never disable in production.
_tls = os.getenv("TLS_VERIFY", "true").strip().lower()
VERIFY: bool | str = True if _tls == "true" else (
    False if _tls == "false" else _tls)
if VERIFY is False:
    urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

mcp = FastMCP("freezy-infra-control")

PROXMOX_HOST = os.getenv("PROXMOX_HOST", "https://proxmox.home.internal:8006")
PROXMOX_TOKEN_ID = os.getenv("PROXMOX_TOKEN_ID", "")
PROXMOX_SECRET = os.getenv("PROXMOX_SECRET", "")
REDFISH_HOST = os.getenv("REDFISH_HOST", "https://bmc.home.internal")
REDFISH_USER = os.getenv("REDFISH_USER", "")
REDFISH_PASS = os.getenv("REDFISH_PASS", "")


@mcp.tool()
def control_bare_metal_power(action: str) -> str:
    """Control the physical Bare Metal server power state via Redfish API.

    Args:
        action: 'On', 'ForceOff', 'GracefulShutdown' or 'ForceRestart'.
    """
    allowed = ["On", "ForceOff", "GracefulShutdown", "ForceRestart"]
    if action not in allowed:
        return f"Error: Invalid action. Must be one of {allowed}"
    url = (f"{REDFISH_HOST}/redfish/v1/Systems/Self/Actions/"
           "ComputerSystem.Reset")
    try:
        r = requests.post(url, auth=(REDFISH_USER, REDFISH_PASS),
                          json={"ResetType": action}, verify=VERIFY,
                          timeout=10)
        if r.status_code in (200, 204):
            return f"Successfully executed power action '{action}'."
        return f"Redfish API Error ({r.status_code}): {r.text}"
    except Exception as e:
        return f"Execution failed: {e}"


@mcp.tool()
def get_vm_cluster_status() -> str:
    """Retrieve execution/health status of all VM nodes from Proxmox VE."""
    url = f"{PROXMOX_HOST}/api2/json/nodes"
    headers = {"Authorization":
               f"PVEAPIToken={PROXMOX_TOKEN_ID}={PROXMOX_SECRET}"}
    try:
        r = requests.get(url, headers=headers, verify=VERIFY, timeout=10)
        if r.status_code == 200:
            summary = [{
                "node": n.get("node"),
                "status": n.get("status"),
                "cpu_usage": f"{n.get('cpu', 0) * 100:.2f}%",
                "maxmem_gb": round(n.get("maxmem", 0) / (1024 ** 3), 2),
                "uptime_hours": round(n.get("uptime", 0) / 3600, 2),
            } for n in r.json().get("data", [])]
            return json.dumps(summary, indent=2)
        return f"Proxmox API Error ({r.status_code}): {r.text}"
    except Exception as e:
        return f"Proxmox query failed: {e}"


@mcp.tool()
def check_database_stack_health() -> str:
    """Health-check the data engines (ClickHouse, PostgreSQL, Redis, kdb+)."""
    endpoints = {
        "ClickHouse": os.getenv("CLICKHOUSE_URL",
                                "http://localhost:8123/ping"),
        "PostgreSQL": os.getenv("POSTGRES_CHECK_URL",
                                "http://localhost:5432"),
        "Redis": os.getenv("REDIS_URL", "http://localhost:6379"),
        "kdb-REST-Gateway": os.getenv("KDB_GATEWAY_URL",
                                      "http://localhost:8090/health"),
    }
    results = {}
    for name, url in endpoints.items():
        try:
            r = requests.get(url, timeout=5, verify=VERIFY)
            results[name] = {"ok": r.status_code < 400,
                             "status_code": r.status_code}
        except Exception as e:
            results[name] = {"ok": False, "error": str(e)}
    return json.dumps(results, indent=2)


if __name__ == "__main__":
    mcp.run()
