# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Assistant framework: a chat front-end whose every capability is a stub agent action.

Two routers, same tool surface:

* ``LLMRouter``   – Anthropic Messages API (tool-use) via httpx; needs ``ANTHROPIC_API_KEY``.
* ``RuleRouter``  – deterministic intent parser; works offline, no model required.

Neither router fabricates results: every reply is built from registry data or from a command
that was actually executed (``CheckResult``), and the reply carries that evidence.
"""

from __future__ import annotations

import json
import os
import re
from dataclasses import dataclass, field
from typing import Protocol

import httpx

from agentic_grid.checks import CheckResult
from agentic_grid.discovery import verify_repo
from agentic_grid.registry import Registry, load_registry
from agentic_grid.stubs import StubAgent

ANTHROPIC_URL = "https://api.anthropic.com/v1/messages"
ANTHROPIC_VERSION = "2023-06-01"
DEFAULT_MODEL = os.environ.get("AGENTIC_GRID_MODEL", "claude-sonnet-4-20250514")

TOOL_SCHEMAS: list[dict[str, object]] = [
    {
        "name": "list_tools",
        "description": "List all tools in the grid, optionally filtered by layer.",
        "input_schema": {
            "type": "object",
            "properties": {"layer": {"type": "string"}},
        },
    },
    {
        "name": "describe_tool",
        "description": "Metadata of one tool (license, OSS/self-host flags, deploy command, ports, checks).",
        "input_schema": {
            "type": "object",
            "properties": {"tool_id": {"type": "string"}},
            "required": ["tool_id"],
        },
    },
    {
        "name": "deploy_script",
        "description": "Return the generated bash deployment script of a tool.",
        "input_schema": {
            "type": "object",
            "properties": {"tool_id": {"type": "string"}},
            "required": ["tool_id"],
        },
    },
    {
        "name": "verify_tool",
        "description": "Execute the tool's real evidence checks (git/pip/npm/docker/http) now and return results.",
        "input_schema": {
            "type": "object",
            "properties": {"tool_id": {"type": "string"}},
            "required": ["tool_id"],
        },
    },
    {
        "name": "verify_repo",
        "description": "Check whether a git repository URL really exists (git ls-remote).",
        "input_schema": {
            "type": "object",
            "properties": {"url": {"type": "string"}},
            "required": ["url"],
        },
    },
]


@dataclass
class Turn:
    role: str
    content: str
    evidence: list[dict[str, object]] = field(default_factory=list)


class Router(Protocol):
    async def reply(self, history: list[Turn], message: str) -> Turn: ...


class GridTools:
    """The single tool surface shared by both routers. Everything dispatches to stub agents."""

    def __init__(self, registry: Registry | None = None) -> None:
        self.registry = registry or load_registry()
        self.stubs = {t.id: StubAgent(t) for t in self.registry.tools}

    def resolve(self, text: str) -> str | None:
        """Find a tool id mentioned in free text (id, slug or name, longest match wins)."""
        low = text.lower()
        best: tuple[int, str] | None = None
        for t in self.registry.tools:
            for alias in {t.id, t.name.lower(), t.name.lower().split(" (")[0]}:
                if alias and re.search(rf"(?<![\w-]){re.escape(alias)}(?![\w-])", low):
                    if best is None or len(alias) > best[0]:
                        best = (len(alias), t.id)
        return best[1] if best else None

    async def call(self, name: str, args: dict[str, object]) -> dict[str, object]:
        if name == "list_tools":
            layer = str(args.get("layer", "") or "")
            tools = [t for t in self.registry.tools if not layer or t.layer == layer]
            return {"count": len(tools), "tools": [self.stubs[t.id].describe() for t in tools]}
        if name == "describe_tool":
            return self.stubs[str(args["tool_id"])].describe()
        if name == "deploy_script":
            return {"script": self.stubs[str(args["tool_id"])].deploy_script()}
        if name == "verify_tool":
            results = await self.stubs[str(args["tool_id"])].test()
            return {"ok": all(r.ok for r in results), "results": [r.to_dict() for r in results]}
        if name == "verify_repo":
            return (await verify_repo(str(args["url"]))).to_dict()
        raise KeyError(name)


class RuleRouter:
    """Deterministic intent router: verb + tool mention -> tool call. No model, no guessing."""

    VERBS = {
        "verify_tool": ("verify", "test", "check", "prüf", "teste", "evidence"),
        "deploy_script": ("deploy", "install", "script", "starte", "run "),
        "describe_tool": ("describe", "what is", "was ist", "info", "license", "lizenz", "about"),
    }

    def __init__(self, tools: GridTools) -> None:
        self.tools = tools

    async def reply(self, history: list[Turn], message: str) -> Turn:
        low = message.lower()
        m = re.search(r"https?://\S+", message)
        if m and any(v in low for v in ("exist", "repo", "verify", "check")):
            res = await self.tools.call("verify_repo", {"url": m.group(0).rstrip(".,)")})
            text = (
                f"{res['url']} exists (HEAD {str(res['head_sha'])[:12]}, branch {res['default_branch']})."
                if res["exists"]
                else f"{res['url']} does NOT exist (git ls-remote exit {res['exit_code']})."
            )
            return Turn("assistant", text, [res])
        if any(k in low for k in ("list", "liste", "which tools", "welche tools", "alle tools")):
            layer = next((lay for lay in self.tools.registry.layers() if lay in low), "")
            res = await self.tools.call("list_tools", {"layer": layer})
            tools = res["tools"]
            assert isinstance(tools, list)
            names = ", ".join(f"{d['id']}" for d in tools)
            return Turn(
                "assistant",
                f"{res['count']} tools{' in ' + layer if layer else ''}: {names}",
                [res],
            )
        tool_id = self.tools.resolve(message)
        if tool_id is None:
            return Turn(
                "assistant",
                "I can list tools, describe a tool, show its deploy script, verify it, or verify a repo URL. "
                "Name a tool id (e.g. `openhands`) or paste a repository URL.",
            )
        for name, verbs in self.VERBS.items():
            if any(v in low for v in verbs):
                res = await self.tools.call(name, {"tool_id": tool_id})
                return Turn("assistant", self._format(name, tool_id, res), [res])
        res = await self.tools.call("describe_tool", {"tool_id": tool_id})
        return Turn("assistant", self._format("describe_tool", tool_id, res), [res])

    @staticmethod
    def _format(name: str, tool_id: str, res: dict[str, object]) -> str:
        if name == "verify_tool":
            results = res["results"]
            assert isinstance(results, list)
            rows = "\n".join(
                f"- {'PASS' if r['ok'] else 'FAIL'} {r['kind']} `{r['target']}` ({r['duration_s']}s) — `{r['command']}`"
                for r in results
            )
            return f"{tool_id}: {'all checks passed' if res['ok'] else 'checks FAILED'}\n{rows}"
        if name == "deploy_script":
            return f"Deployment script for {tool_id}:\n```bash\n{res['script']}```"
        return (
            f"{res['name']} ({tool_id}) — layer {res['layer']}, license {res['license']}, "
            f"open source: {res['open_source']}, self-hostable: {res['self_hostable']}.\n"
            f"Deploy: `{res['deploy']}`\nRepo: {res['github'] or '—'}\nNotes: {res['notes'] or '—'}"
        )


class LLMRouter:
    """Anthropic tool-use loop. The model may only answer through the GridTools surface."""

    SYSTEM = (
        "You are the Agentic Execution Grid assistant. You manage a catalogue of agent, browser, "
        "computer-use, workspace, deployment and observability tools. Never state facts about a tool "
        "that you did not obtain from a tool call in this conversation. When asked whether something "
        "works, call verify_tool and report the exact commands and exit codes."
    )

    def __init__(self, tools: GridTools, api_key: str, model: str = DEFAULT_MODEL) -> None:
        self.tools = tools
        self.api_key = api_key
        self.model = model

    async def reply(self, history: list[Turn], message: str) -> Turn:
        messages: list[dict[str, object]] = [
            {"role": t.role, "content": t.content} for t in history
        ]
        messages.append({"role": "user", "content": message})
        evidence: list[dict[str, object]] = []
        async with httpx.AsyncClient(timeout=120) as client:
            for _ in range(8):
                resp = await client.post(
                    ANTHROPIC_URL,
                    headers={
                        "x-api-key": self.api_key,
                        "anthropic-version": ANTHROPIC_VERSION,
                        "content-type": "application/json",
                    },
                    json={
                        "model": self.model,
                        "max_tokens": 2048,
                        "system": self.SYSTEM,
                        "tools": TOOL_SCHEMAS,
                        "messages": messages,
                    },
                )
                resp.raise_for_status()
                body = resp.json()
                content = body.get("content", [])
                messages.append({"role": "assistant", "content": content})
                if body.get("stop_reason") != "tool_use":
                    text = "".join(b.get("text", "") for b in content if b.get("type") == "text")
                    return Turn("assistant", text, evidence)
                results = []
                for block in content:
                    if block.get("type") != "tool_use":
                        continue
                    try:
                        out = await self.tools.call(
                            str(block["name"]), dict(block.get("input", {}))
                        )
                    except KeyError as exc:
                        out = {"error": f"unknown tool/id: {exc}"}
                    evidence.append(
                        {"tool": block["name"], "input": block.get("input"), "output": out}
                    )
                    results.append(
                        {
                            "type": "tool_result",
                            "tool_use_id": block["id"],
                            "content": json.dumps(out)[:20000],
                        }
                    )
                messages.append({"role": "user", "content": results})
        return Turn("assistant", "Stopped: tool-use loop exceeded 8 rounds.", evidence)


class Assistant:
    def __init__(self, registry: Registry | None = None, *, api_key: str | None = None) -> None:
        self.tools = GridTools(registry)
        key = api_key if api_key is not None else os.environ.get("ANTHROPIC_API_KEY", "")
        self.router: Router = LLMRouter(self.tools, key) if key else RuleRouter(self.tools)
        self.mode = "llm" if key else "rules"
        self.history: list[Turn] = []

    async def ask(self, message: str) -> Turn:
        turn = await self.router.reply(self.history, message)
        self.history.append(Turn("user", message))
        self.history.append(Turn("assistant", turn.content))
        return turn


def results_ok(results: list[CheckResult]) -> bool:
    return all(r.ok for r in results)
