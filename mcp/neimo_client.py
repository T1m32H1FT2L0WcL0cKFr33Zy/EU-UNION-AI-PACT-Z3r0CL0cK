# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Streamable-HTTP MCP client for the neimo. regulatory research server.

neimo. is k-ID's children's digital-safety regulatory research assistant
(200+ markets, 2,000+ regulatory sources). The remote MCP endpoint is
https://mcp.neimo.ai/api/mcp and authenticates with a Bearer API key
(``NEIMO_API_KEY`` environment variable — never hardcode the key).

Usage:
    export NEIMO_API_KEY=nmcp_...
    python mcp/neimo_client.py list-tools
    python mcp/neimo_client.py call discover_sections --args '{"market":"BR"}'
    python mcp/neimo_client.py call lookup_regulation market=BR domain=parental-consent
    python mcp/neimo_client.py call lookup_regulation market=BR domain=parental-consent --out research/neimo/br_parental_consent.json

Every call is logged to ``research/neimo/calls.jsonl`` (tool, args, status,
row counts) so the 100-request trial budget is auditable.
"""

from __future__ import annotations

import argparse
import json
import os
import time
import urllib.error
import urllib.request

ENDPOINT = os.getenv("NEIMO_MCP_ENDPOINT", "https://mcp.neimo.ai/api/mcp")
CALL_LOG = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "research",
    "neimo",
    "calls.jsonl",
)


class NeimoMCPError(RuntimeError):
    pass


def _post(payload: dict, api_key: str) -> dict:
    """POST one JSON-RPC message and decode the (possibly SSE) response."""
    request = urllib.request.Request(
        ENDPOINT,
        data=json.dumps(payload).encode(),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "Accept": "application/json, text/event-stream",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=120) as response:
            body = response.read().decode()
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode(errors="replace")[:500]
        raise NeimoMCPError(f"HTTP {exc.code}: {detail}") from exc

    # Streamable HTTP: responses may be plain JSON or an SSE stream.
    if not body.strip():
        return {}
    if "data:" in body:
        for line in body.splitlines():
            if line.startswith("data:"):
                return json.loads(line[len("data:") :].strip())
        raise NeimoMCPError(f"no data frame in SSE response: {body[:300]}")
    return json.loads(body)


class NeimoClient:
    def __init__(self, api_key: str | None = None):
        self.api_key = api_key or os.getenv("NEIMO_API_KEY", "")
        if not self.api_key:
            raise NeimoMCPError("NEIMO_API_KEY is not set. Export your neimo. API key first.")
        self._initialized = False

    def _rpc(self, method: str, params: dict | None = None, notify: bool = False):
        payload: dict = {"jsonrpc": "2.0", "method": method}
        if params is not None:
            payload["params"] = params
        if not notify:
            payload["id"] = int(time.time() * 1000) % 10**12
        response = _post(payload, self.api_key)
        if notify:
            return None
        if "error" in response:
            raise NeimoMCPError(f"{method} failed: {response['error']}")
        return response.get("result")

    def initialize(self) -> dict:
        result = self._rpc(
            "initialize",
            {
                "protocolVersion": "2025-03-26",
                "capabilities": {},
                "clientInfo": {"name": "eu-union-ai-pact-neimo-client", "version": "1.0.0"},
            },
        )
        self._rpc("notifications/initialized", notify=True)
        self._initialized = True
        return result

    def list_tools(self) -> list[dict]:
        if not self._initialized:
            self.initialize()
        return self._rpc("tools/list")["tools"]

    def call_tool(self, name: str, arguments: dict, out: str | None = None) -> dict:
        if not self._initialized:
            self.initialize()
        result = self._rpc("tools/call", {"name": name, "arguments": arguments})
        self._log_call(name, arguments, result)
        if out:
            os.makedirs(os.path.dirname(out), exist_ok=True)
            with open(out, "w", encoding="utf-8") as handle:
                json.dump(result, handle, indent=2, ensure_ascii=False)
        return result

    @staticmethod
    def _log_call(name: str, arguments: dict, result: dict) -> None:
        entry = {
            "ts": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
            "tool": name,
            "args": arguments,
            "isError": bool(result.get("isError")),
        }
        try:
            os.makedirs(os.path.dirname(CALL_LOG), exist_ok=True)
            with open(CALL_LOG, "a", encoding="utf-8") as handle:
                handle.write(json.dumps(entry, ensure_ascii=False) + "\n")
        except OSError:
            pass  # logging must never break a research call


def _parse_args(pairs: list[str]) -> dict:
    arguments: dict = {}
    for pair in pairs:
        if "=" not in pair:
            raise SystemExit(f"expected key=value, got {pair!r}")
        key, value = pair.split("=", 1)
        try:
            arguments[key] = json.loads(value)
        except json.JSONDecodeError:
            arguments[key] = value
    return arguments


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)

    sub.add_parser("list-tools", help="list all neimo. tools with schemas")

    call = sub.add_parser("call", help="call a neimo. tool")
    call.add_argument("tool", help="tool name, e.g. lookup_regulation")
    call.add_argument("--args", help="JSON object with tool arguments")
    call.add_argument("kv", nargs="*", help="key=value arguments (JSON values ok)")
    call.add_argument("--out", help="write the raw result JSON to this path")

    args = parser.parse_args()
    client = NeimoClient()

    if args.command == "list-tools":
        tools = client.list_tools()
        print(json.dumps(tools, indent=2, ensure_ascii=False))
        return

    arguments = _parse_args(args.kv)
    if args.args:
        arguments.update(json.loads(args.args))
    result = client.call_tool(args.tool, arguments, out=args.out)
    print(json.dumps(result, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
