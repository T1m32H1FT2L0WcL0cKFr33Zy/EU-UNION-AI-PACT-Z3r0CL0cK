# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Agent pools: 111 agents per role, dispatched over asyncio with bounded concurrency.

Roles
-----
stub       one adapter agent per tool: knows how to deploy / test / heal it
test       runs the registry checks and records evidence
fix        remediates failed checks (fallback targets, retries) and re-verifies
flow       continuous cross-verification: re-runs a random second opinion on passes
discovery  verifies candidate repositories that extend the catalogue
index      indexes every source file (hash, line count, definitions)
"""

from __future__ import annotations

import asyncio
import time
from collections.abc import Awaitable, Callable, Iterable
from dataclasses import dataclass, field
from typing import Generic, TypeVar

from agentic_grid import GRID_SIZE

ROLES = ("stub", "test", "fix", "flow", "discovery", "index")

T = TypeVar("T")
R = TypeVar("R")


@dataclass
class Agent:
    role: str
    index: int
    tasks_done: int = 0
    failures: int = 0
    busy_s: float = 0.0
    log: list[str] = field(default_factory=list)

    @property
    def id(self) -> str:
        return f"{self.role}-{self.index:03d}"

    def record(self, message: str, *, failed: bool = False) -> None:
        self.tasks_done += 1
        if failed:
            self.failures += 1
        self.log.append(message)


@dataclass
class AgentPool(Generic[T, R]):
    role: str
    size: int = GRID_SIZE
    concurrency: int = 12
    agents: list[Agent] = field(default_factory=list)

    def __post_init__(self) -> None:
        if not self.agents:
            self.agents = [Agent(self.role, i + 1) for i in range(self.size)]

    async def map(self, items: Iterable[T], fn: Callable[[Agent, T], Awaitable[R]]) -> list[R]:
        """Distribute *items* round-robin over the pool and run them concurrently."""
        sem = asyncio.Semaphore(self.concurrency)
        work = list(items)

        async def one(agent: Agent, item: T) -> R:
            async with sem:
                started = time.monotonic()
                try:
                    return await fn(agent, item)
                finally:
                    agent.busy_s += time.monotonic() - started

        coros = [one(self.agents[i % self.size], item) for i, item in enumerate(work)]
        return await asyncio.gather(*coros)

    def summary(self) -> dict[str, object]:
        active = [a for a in self.agents if a.tasks_done]
        return {
            "role": self.role,
            "size": self.size,
            "agents_active": len(active),
            "agents_reserve": self.size - len(active),
            "tasks_done": sum(a.tasks_done for a in self.agents),
            "failures": sum(a.failures for a in self.agents),
            "busy_seconds": round(sum(a.busy_s for a in self.agents), 2),
        }

    def roster(self) -> list[dict[str, object]]:
        return [
            {
                "id": a.id,
                "tasks_done": a.tasks_done,
                "failures": a.failures,
                "busy_s": round(a.busy_s, 3),
                "log": a.log,
            }
            for a in self.agents
        ]


def build_grid(concurrency: int = 12) -> dict[str, AgentPool[object, object]]:
    return {role: AgentPool(role, concurrency=concurrency) for role in ROLES}
