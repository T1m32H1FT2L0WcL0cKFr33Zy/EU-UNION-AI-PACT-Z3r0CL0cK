# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Command-line client for the AI Skill Fabric API."""

import json
import os
import sys
import urllib.request

host = os.getenv("AI_SKILL_FABRIC_HOST", "127.0.0.1")
port = os.getenv("AI_SKILL_FABRIC_PORT", "8787")
base = f"http://{host}:{port}"

token = ""
env_path = "/etc/ai-skill-fabric/environment"
if os.path.exists(env_path):
    try:
        with open(env_path, encoding="utf-8") as f:
            for line in f:
                if line.startswith("AI_SKILL_FABRIC_API_TOKEN="):
                    token = line.strip().split("=", 1)[1]
    except OSError:
        pass


def call(method: str, path: str, payload: dict | None = None) -> str:
    headers = {"Authorization": f"Bearer {token}"}
    data = None
    if payload is not None:
        data = json.dumps(payload).encode()
        headers["Content-Type"] = "application/json"
    request = urllib.request.Request(base + path, headers=headers, data=data, method=method)
    with urllib.request.urlopen(request) as response:
        return response.read().decode()


def usage():
    print("Usage:")
    print("  skillctl health")
    print("  skillctl status")
    print("  skillctl skills")
    print("  skillctl masterplans")
    print("  skillctl pipelines")
    print("  skillctl create-skill '<json>'")
    print("  skillctl generate-masterplans [count]")


def main(argv=None):
    argv = argv or sys.argv
    if len(argv) < 2:
        usage()
        return 2
    command = argv[1]
    if command == "health":
        print(call("GET", "/health"))
    elif command == "status":
        print(call("GET", "/api/v1/status"))
    elif command == "skills":
        print(call("GET", "/api/v1/skills"))
    elif command == "masterplans":
        print(call("GET", "/api/v1/masterplans"))
    elif command == "pipelines":
        print(call("GET", "/api/v1/pipelines"))
    elif command == "create-skill":
        print(call("POST", "/api/v1/skills", json.loads(argv[2])))
    elif command == "generate-masterplans":
        count = int(argv[2]) if len(argv) > 2 else 6
        print(call("POST", "/api/v1/masterplans/generate", {"count": count}))
    else:
        print(f"Unknown command: {command}")
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
