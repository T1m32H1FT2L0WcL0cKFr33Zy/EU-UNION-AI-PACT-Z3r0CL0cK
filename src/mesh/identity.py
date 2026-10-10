# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Zero-trust agent identity for the Enterprise Agent Mesh Fabric."""

import uuid
from dataclasses import dataclass, field
from datetime import datetime, timezone
from enum import Enum


class AgentRole(str, Enum):
    READ_ONLY = "read_only"
    ANALYST = "analyst"
    OPERATOR = "operator"
    ADMIN = "admin"


@dataclass
class AgentIdentity:
    """Verifizierbare Agenten-Identität mit Least-Privilege-Rollen."""

    agent_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    name: str = "unnamed_agent"
    role: AgentRole = AgentRole.READ_ONLY
    owner: str = "unknown"
    approved: bool = False
    created_at: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    allowed_tool_patterns: list[str] = field(default_factory=list)

    def can_use_tool(self, tool_name: str) -> bool:
        if not self.approved:
            return False
        if not self.allowed_tool_patterns:
            return False
        return any(pattern in tool_name for pattern in self.allowed_tool_patterns)

    def to_dict(self) -> dict[str, str | bool | list[str]]:
        return {
            "agent_id": self.agent_id,
            "name": self.name,
            "role": self.role.value,
            "owner": self.owner,
            "approved": self.approved,
            "created_at": self.created_at,
            "allowed_tool_patterns": self.allowed_tool_patterns,
        }
