# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Minimal stdio MCP server for the AI Skill Fabric API.

Reads JSON-RPC requests from stdin, writes responses to stdout.
Implements two tools:
- create_skill
- generate_masterplans
"""

import json
import os
import sys
import urllib.request
from urllib.error import HTTPError

API_HOST = os.getenv("AI_SKILL_FABRIC_HOST", "127.0.0.1")
API_PORT = os.getenv("AI_SKILL_FABRIC_PORT", "8787")
API_TOKEN = os.getenv("AI_SKILL_FABRIC_API_TOKEN", "")
BASE = f"http://{API_HOST}:{API_PORT}"


def send(method: str, path: str, payload: dict | None = None) -> dict:
    headers = {"Authorization": f"Bearer {API_TOKEN}"}
    data = None
    if payload is not None:
        data = json.dumps(payload).encode()
        headers["Content-Type"] = "application/json"
    request = urllib.request.Request(BASE + path, headers=headers, data=data, method=method)
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            body = json.loads(response.read().decode())
            return {"status": response.status, "body": body}
    except HTTPError as exc:
        raw = exc.read().decode(errors="replace")
        try:
            err_body = json.loads(raw)
        except json.JSONDecodeError:
            err_body = {"error": raw}
        return {"status": exc.code, "body": err_body}


def handle(req: dict) -> dict | None:
    if not isinstance(req, dict):
        return {
            "jsonrpc": "2.0",
            "id": None,
            "error": {"code": -32600, "message": "Invalid Request"},
        }
    is_notification = "id" not in req
    method = req.get("method", "")
    params = req.get("params") or {}
    if is_notification and str(method).startswith("notifications/"):
        return None
    if method == "initialize":
        return {
            "jsonrpc": "2.0",
            "id": req.get("id"),
            "result": {
                "protocolVersion": "2024-11-05",
                "capabilities": {},
                "serverInfo": {"name": "ai-skill-fabric-mcp", "version": "1.0.0"},
            },
        }
    if method == "tools/list":
        return {
            "jsonrpc": "2.0",
            "id": req.get("id"),
            "result": {
                "tools": [
                    {
                        "name": "create_skill",
                        "description": ("Create a candidate skill in the AI Skill Fabric."),
                        "inputSchema": {
                            "type": "object",
                            "properties": {
                                "name": {"type": "string"},
                                "category": {"type": "string"},
                                "capability": {"type": "string"},
                                "score": {"type": "number"},
                                "licence": {"type": "string"},
                            },
                            "required": ["name", "category", "capability"],
                        },
                    },
                    {
                        "name": "generate_masterplans",
                        "description": ("Generate master plans from the best candidate skills."),
                        "inputSchema": {
                            "type": "object",
                            "properties": {
                                "count": {"type": "integer", "default": 6},
                            },
                        },
                    },
                ]
            },
        }
    if method == "tools/call":
        name = params.get("name")
        args = params.get("arguments", {})
        if name == "create_skill":
            result = send("POST", "/api/v1/skills", args)
        elif name == "generate_masterplans":
            count = args.get("count", 6)
            result = send("POST", "/api/v1/masterplans/generate", {"count": count})
        else:
            result = {"status": 404, "body": {"error": "unknown tool"}}
        return {
            "jsonrpc": "2.0",
            "id": req.get("id"),
            "result": {"content": [{"type": "text", "text": json.dumps(result, indent=2)}]},
        }
    return {
        "jsonrpc": "2.0",
        "id": req.get("id"),
        "error": {"code": -32601, "message": "Method not found"},
    }


def main():
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            req = json.loads(line)
            resp = handle(req)
        except Exception as exc:
            resp = {
                "jsonrpc": "2.0",
                "id": None,
                "error": {"code": -32700, "message": str(exc)},
            }
        if resp is not None:
            print(json.dumps(resp), flush=True)


if __name__ == "__main__":
    main()
