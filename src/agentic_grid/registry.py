# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tool registry: the single source of truth for every tool the grid manages."""

from __future__ import annotations

import json
from dataclasses import dataclass, field
from pathlib import Path

REGISTRY_PATH = Path(__file__).parent / "registry" / "tools.json"

CHECK_KINDS = ("repo", "pip", "npm", "docker", "compose", "script", "http")


@dataclass(frozen=True)
class Check:
    kind: str
    package: str | None = None
    image: str | None = None
    url: str | None = None
    file: str | None = None
    env_example: str | None = None
    extra_files: tuple[str, ...] = ()

    def target(self, tool: Tool) -> str:
        if self.kind == "repo":
            return tool.github or ""
        if self.kind == "pip" or self.kind == "npm":
            return self.package or ""
        if self.kind == "docker":
            return self.image or ""
        if self.kind == "compose":
            return f"{tool.github}#{self.file}"
        return self.url or ""

    def with_target(self, target: str) -> Check:
        if self.kind in ("pip", "npm"):
            return Check(kind=self.kind, package=target)
        if self.kind == "docker":
            return Check(kind=self.kind, image=target)
        if self.kind in ("script", "http"):
            return Check(kind=self.kind, url=target)
        return self


@dataclass(frozen=True)
class Tool:
    id: str
    name: str
    layer: str
    homepage: str
    github: str | None
    license: str
    open_source: bool
    self_hostable: bool
    deploy: str
    checks: tuple[Check, ...]
    ports: tuple[int, ...] = ()
    notes: str = ""
    fallbacks: dict[str, list[str]] = field(default_factory=dict)

    @property
    def slug(self) -> str:
        return self.id.replace("/", "-")


@dataclass(frozen=True)
class Registry:
    schema: str
    source: str
    check_kinds: dict[str, str]
    tools: tuple[Tool, ...]
    discovery_candidates: tuple[str, ...]

    def by_id(self, tool_id: str) -> Tool:
        for tool in self.tools:
            if tool.id == tool_id:
                return tool
        raise KeyError(tool_id)

    def layers(self) -> dict[str, list[Tool]]:
        out: dict[str, list[Tool]] = {}
        for tool in self.tools:
            out.setdefault(tool.layer, []).append(tool)
        return out


def _parse_check(raw: dict[str, object]) -> Check:
    kind = str(raw["kind"])
    if kind not in CHECK_KINDS:
        raise ValueError(f"unknown check kind {kind!r}")
    extra_raw = raw.get("extra_files", [])
    if not isinstance(extra_raw, list):
        raise ValueError("extra_files must be a list")
    return Check(
        kind=kind,
        package=str(raw["package"]) if "package" in raw else None,
        image=str(raw["image"]) if "image" in raw else None,
        url=str(raw["url"]) if "url" in raw else None,
        file=str(raw["file"]) if "file" in raw else None,
        env_example=str(raw["env_example"]) if "env_example" in raw else None,
        extra_files=tuple(str(f) for f in extra_raw),
    )


def _parse_tool(raw: dict[str, object]) -> Tool:
    checks_raw = raw.get("checks", [])
    ports_raw = raw.get("ports", [])
    fallbacks_raw = raw.get("fallbacks", {})
    assert isinstance(checks_raw, list) and isinstance(ports_raw, list)
    assert isinstance(fallbacks_raw, dict)
    github = raw.get("github")
    return Tool(
        id=str(raw["id"]),
        name=str(raw["name"]),
        layer=str(raw["layer"]),
        homepage=str(raw["homepage"]),
        github=str(github) if github else None,
        license=str(raw.get("license", "unknown")),
        open_source=bool(raw.get("open_source", False)),
        self_hostable=bool(raw.get("self_hostable", False)),
        deploy=str(raw.get("deploy", "")),
        checks=tuple(_parse_check(c) for c in checks_raw),
        ports=tuple(int(p) for p in ports_raw),
        notes=str(raw.get("notes", "")),
        fallbacks={str(k): [str(x) for x in v] for k, v in fallbacks_raw.items()},
    )


def load_registry(path: Path = REGISTRY_PATH) -> Registry:
    data = json.loads(path.read_text(encoding="utf-8"))
    tools = tuple(_parse_tool(t) for t in data["tools"])
    ids = [t.id for t in tools]
    if len(ids) != len(set(ids)):
        dupes = sorted({i for i in ids if ids.count(i) > 1})
        raise ValueError(f"duplicate tool ids: {dupes}")
    return Registry(
        schema=str(data["schema"]),
        source=str(data["source"]),
        check_kinds={str(k): str(v) for k, v in data["check_kinds"].items()},
        tools=tools,
        discovery_candidates=tuple(str(u) for u in data.get("discovery_candidates", [])),
    )
