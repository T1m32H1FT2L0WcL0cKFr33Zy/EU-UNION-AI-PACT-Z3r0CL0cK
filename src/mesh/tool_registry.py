# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tool registry and governed capability access for the mesh."""

from collections.abc import Callable
from dataclasses import dataclass
from typing import Any


@dataclass
class Tool:
    name: str
    owner: str
    business_purpose: str
    allowed_roles: list[str]
    data_classification: str
    risk_tier: str
    requires_approval: bool
    handler: Callable[..., Any] | None = None


class ToolRegistry:
    """Zentraler Tool-Registry mit Metadaten und Berechtigungsprüfung."""

    def __init__(self) -> None:
        self._tools: dict[str, Tool] = {}

    def register(self, tool: Tool) -> None:
        if tool.risk_tier in ("critical", "high") and not tool.requires_approval:
            raise ValueError(
                f"Tool '{tool.name}' hat Risk-Tier '{tool.risk_tier}' und muss Freigabe erfordern."
            )
        self._tools[tool.name] = tool

    def get(self, name: str) -> Tool | None:
        return self._tools.get(name)

    def list_tools(self) -> list[str]:
        return list(self._tools.keys())

    def is_allowed(self, tool_name: str, role: str) -> bool:
        tool = self._tools.get(tool_name)
        if not tool:
            return False
        return role in tool.allowed_roles
