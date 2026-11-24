# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Agent reasoning and workflow orchestration layer."""

from dataclasses import dataclass, field
from enum import Enum
from typing import Any

from .control_plane import ControlPlane


class WorkflowState(str, Enum):
    PENDING = "pending"
    RUNNING = "running"
    CHECKPOINT = "checkpoint"
    APPROVAL_REQUIRED = "approval_required"
    COMPLETED = "completed"
    FAILED = "failed"
    ROLLED_BACK = "rolled_back"


@dataclass
class WorkflowStep:
    name: str
    tool: str
    input_summary: str
    context: dict[str, Any] = field(default_factory=dict)
    state: WorkflowState = WorkflowState.PENDING
    result: dict[str, Any] = field(default_factory=dict)


class AgentOrchestrator:
    """Strukturierte Ablaufsteuerung für Agenten-Workflows."""

    def __init__(self, control_plane: ControlPlane):
        self.control_plane = control_plane
        self.steps: list[WorkflowStep] = []

    def add_step(self, step: WorkflowStep) -> None:
        self.steps.append(step)

    def run(self) -> dict[str, Any]:
        results = []
        for step in self.steps:
            step.state = WorkflowState.RUNNING
            try:
                result = self.control_plane.execute(
                    tool_name=step.tool,
                    action=step.name,
                    input_summary=step.input_summary,
                    context=step.context,
                )
                step.result = result
                if result["status"] == "pending_approval":
                    step.state = WorkflowState.APPROVAL_REQUIRED
                    results.append(
                        {"step": step.name, "status": step.state.value, "result": result}
                    )
                    return {"workflow": "awaiting_approval", "steps": results}
                step.state = WorkflowState.COMPLETED
                results.append({"step": step.name, "status": step.state.value, "result": result})
            except Exception as exc:
                step.state = WorkflowState.FAILED
                results.append({"step": step.name, "status": "failed", "error": str(exc)})
                break
        return {"workflow": "finished", "steps": results}

    def rollback(self) -> None:
        """Markiert alle noch laufenden Schritte als zurückgesetzt."""
        for step in self.steps:
            if step.state in (
                WorkflowState.PENDING,
                WorkflowState.RUNNING,
                WorkflowState.CHECKPOINT,
            ):
                step.state = WorkflowState.ROLLED_BACK
