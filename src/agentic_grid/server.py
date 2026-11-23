# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""HTTP + REPL front-ends for the assistant.

python -m agentic_grid chat                 # REPL
python -m agentic_grid serve --port 8090    # FastAPI: POST /chat, GET /tools, GET /tools/{id}, POST /verify/{id}
"""

from __future__ import annotations

import asyncio
import hmac
import os
import sys

from fastapi import FastAPI, HTTPException, Request
from pydantic import BaseModel

from agentic_grid.assistant import Assistant


class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    mode: str
    reply: str
    evidence: list[dict[str, object]]


def create_app(assistant: Assistant | None = None) -> FastAPI:
    bot = assistant or Assistant()
    app = FastAPI(title="Agentic Execution Grid Assistant", version="1.0.0")

    @app.get("/health")
    async def health() -> dict[str, object]:
        return {"status": "ok", "mode": bot.mode, "tools": len(bot.tools.registry.tools)}

    @app.get("/tools")
    async def tools(layer: str = "") -> dict[str, object]:
        return await bot.tools.call("list_tools", {"layer": layer})

    @app.get("/tools/{tool_id}")
    async def tool(tool_id: str) -> dict[str, object]:
        try:
            return await bot.tools.call("describe_tool", {"tool_id": tool_id})
        except KeyError as exc:
            raise HTTPException(404, f"unknown tool {tool_id}") from exc

    @app.get("/tools/{tool_id}/script")
    async def script(tool_id: str) -> dict[str, object]:
        try:
            return await bot.tools.call("deploy_script", {"tool_id": tool_id})
        except KeyError as exc:
            raise HTTPException(404, f"unknown tool {tool_id}") from exc

    def _require_grid_auth(request: Request) -> None:
        expected = os.getenv("AGENTIC_GRID_API_TOKEN", "").strip()
        if not expected:
            return
        auth = request.headers.get("Authorization", "").strip()
        if not auth.startswith("Bearer ") or not hmac.compare_digest(auth[7:].strip(), expected):
            raise HTTPException(401, "Bearer token required")

    @app.post("/verify/{tool_id}")
    async def verify(tool_id: str, request: Request) -> dict[str, object]:
        _require_grid_auth(request)
        try:
            return await bot.tools.call("verify_tool", {"tool_id": tool_id})
        except KeyError as exc:
            raise HTTPException(404, f"unknown tool {tool_id}") from exc

    @app.post("/chat", response_model=ChatResponse)
    async def chat(req: ChatRequest, request: Request) -> ChatResponse:
        _require_grid_auth(request)
        turn = await bot.router.reply([], req.message)
        return ChatResponse(mode=bot.mode, reply=turn.content, evidence=turn.evidence)

    return app


def repl() -> int:
    bot = Assistant()
    print(
        f"agentic_grid assistant — mode: {bot.mode} ({len(bot.tools.registry.tools)} tools). Ctrl-D to quit."
    )

    async def loop() -> None:
        while True:
            try:
                line = input("you> ").strip()
            except EOFError:
                print()
                return
            if not line:
                continue
            turn = await bot.ask(line)
            print(f"grid> {turn.content}")

    asyncio.run(loop())
    return 0


def serve(host: str, port: int) -> int:
    try:
        import uvicorn
    except ImportError:
        print("uvicorn is required: pip install uvicorn", file=sys.stderr)
        return 1
    uvicorn.run(create_app(), host=host, port=port)
    return 0
