# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Mesh control plane coordinating identity, tools, policy, and audit."""

from dataclasses import dataclass
from typing import Any

from .explainability_ledger import ExplainabilityLedger
from .identity import AgentIdentity
from .policy_engine import PolicyEngine, RiskTier
from .tool_registry import ToolRegistry


@dataclass
class ControlPlane:
    """Zentrale Steuerungsebene des Enterprise Agent Mesh Fabric."""

    identity: AgentIdentity
    tools: ToolRegistry
    policy: PolicyEngine
    ledger: ExplainabilityLedger

    def execute(
        self,
        tool_name: str,
        action: str,
        input_summary: str,
        context: dict[str, Any],
        source_url: str = "",
        source_timestamp: str = "",
    ) -> dict[str, Any]:
        if not self.identity.approved:
            raise PermissionError(f"Agent {self.identity.agent_id} ist nicht freigegeben.")

        if not self.identity.can_use_tool(tool_name):
            raise PermissionError(
                f"Agent {self.identity.agent_id} darf Tool {tool_name} nicht nutzen."
            )

        tool = self.tools.get(tool_name)
        if not tool:
            raise ValueError(f"Tool {tool_name} nicht im Registry.")

        policy_result = self.policy.evaluate(context)
        if not policy_result.allowed:
            raise RuntimeError(
                f"Policy blockiert Aktion '{action}' für Tool {tool_name}: {policy_result.reasons}"
            )

        human_approval = policy_result.requires_human_approval
        if human_approval:
            output_summary = "PENDING_HUMAN_APPROVAL"
        else:
            if tool.handler:
                output_summary = str(tool.handler(**context))
            else:
                output_summary = "NO_HANDLER"

        entry = self.ledger.entry(
            agent_id=self.identity.agent_id,
            action=action,
            tool=tool_name,
            input_summary=input_summary,
            output_summary=output_summary,
            policy_result={
                "allowed": policy_result.allowed,
                "risk_tier": policy_result.risk_tier.value,
                "requires_human_approval": policy_result.requires_human_approval,
                "reasons": policy_result.reasons,
            },
            human_approval=human_approval,
            source_url=source_url,
            source_timestamp=source_timestamp,
        )
        self.ledger.record(entry)

        return {
            "status": "pending_approval" if human_approval else "completed",
            "output_summary": output_summary,
            "policy": policy_result,
            "ledger_entry": entry.timestamp,
        }

    def kill_switch(self, reason: str) -> None:
        """Aktiviert den Sicherheits-Kill-Switch für diesen Agenten."""
        self.identity.approved = False
        entry = self.ledger.entry(
            agent_id=self.identity.agent_id,
            action="KILL_SWITCH",
            tool="control_plane",
            input_summary=reason,
            output_summary="Agent disabled",
            policy_result={
                "allowed": True,
                "risk_tier": RiskTier.CRITICAL.value,
                "requires_human_approval": True,
                "reasons": ["Kill-Switch ausgelöst."],
            },
            human_approval=False,
        )
        self.ledger.record(entry)
