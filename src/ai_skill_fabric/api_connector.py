# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Client connector for the AI Skill Fabric HTTP API."""

import json
import os
import urllib.request
from typing import Any


class AISkillFabricClient:
    """Lightweight API client for the AI Skill Fabric network pipeline."""

    def __init__(
        self,
        host: str | None = None,
        port: int | None = None,
        token: str | None = None,
    ):
        self.host = host or os.getenv("AI_SKILL_FABRIC_HOST", "127.0.0.1")
        self.port = port or int(os.getenv("AI_SKILL_FABRIC_PORT", "8787"))
        self.token = token or os.getenv("AI_SKILL_FABRIC_API_TOKEN", "")
        self.base = f"http://{self.host}:{self.port}"

    def _headers(self) -> dict[str, str]:
        headers = {"Authorization": f"Bearer {self.token}"}
        return headers

    def _call(
        self, method: str, path: str, payload: dict[str, Any] | None = None
    ) -> dict[str, Any]:
        data = None
        headers = self._headers()
        if payload is not None:
            data = json.dumps(payload).encode()
            headers["Content-Type"] = "application/json"
        request = urllib.request.Request(
            self.base + path, headers=headers, data=data, method=method
        )
        with urllib.request.urlopen(request) as response:
            return json.loads(response.read().decode())

    def health(self) -> dict[str, Any]:
        return self._call("GET", "/health")

    def status(self) -> dict[str, Any]:
        return self._call("GET", "/api/v1/status")

    def list_skills(self) -> dict[str, Any]:
        return self._call("GET", "/api/v1/skills")

    def create_skill(self, payload: dict[str, Any]) -> dict[str, Any]:
        return self._call("POST", "/api/v1/skills", payload)

    def generate_masterplans(self, count: int = 6) -> dict[str, Any]:
        return self._call("POST", "/api/v1/masterplans/generate", {"count": count})
