# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
import asyncio
import json
from collections.abc import AsyncGenerator

from .models import SyncFlowEvent, Task, User


class EventBus:
    def __init__(self):
        self.subscribers: set[asyncio.Queue[SyncFlowEvent]] = set()

    async def publish(self, event: SyncFlowEvent) -> None:
        for queue in tuple(self.subscribers):
            await queue.put(event)

    async def subscribe(self) -> asyncio.Queue[SyncFlowEvent]:
        queue: asyncio.Queue[SyncFlowEvent] = asyncio.Queue()
        self.subscribers.add(queue)
        return queue

    def unsubscribe(self, queue: asyncio.Queue[SyncFlowEvent]) -> None:
        self.subscribers.discard(queue)


async def sse_stream(bus: EventBus, tenant_id: str, user: User) -> AsyncGenerator[str, None]:
    queue = await bus.subscribe()
    try:
        while True:
            event = await queue.get()
            if event.tenant_id == tenant_id == user.tenant_id:
                yield f"data: {json.dumps(event.model_dump(by_alias=True))}\n\n"
    finally:
        bus.unsubscribe(queue)


def pip_projection(task: Task, short_text_max: int = 80) -> dict[str, str]:
    return {
        "task_id": task.id,
        "title": task.title,
        "status": task.status,
        "short_text": task.description[:short_text_max],
    }
