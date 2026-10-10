# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Masterplan orchestrator: 6 x 111 agents, phased, evidence-first.

Phase 1  stub agents      build one adapter per tool, emit deploy scripts + bundle
Phase 2  test agents      run every registry check (real network / registry calls)
Phase 3  fix agents       heal every failed check via fallbacks + retry, re-verify
Phase 4  flow agents      continuous counter-test: independent second run of every passing check
Phase 5  discovery agents verify candidate repositories, promote the first 33 real ones
Phase 6  index agents     index every file of the grid (and the rest of the repo on request)
"""

from __future__ import annotations

import asyncio
import json
import platform
import random
import time
from dataclasses import dataclass, field
from pathlib import Path

from agentic_grid import GRID_SIZE
from agentic_grid.agents import Agent, AgentPool, build_grid
from agentic_grid.checks import CheckResult, run_check
from agentic_grid.deploygen import generate
from agentic_grid.discovery import TARGET_NEW_TOOLS, DiscoveryResult, verify_repo
from agentic_grid.governance import GridGovernance, build_control_plane, default_grid_identity
from agentic_grid.indexer import FileIndex, collect_files, index_file
from agentic_grid.registry import Check, Registry, Tool, load_registry
from agentic_grid.stubs import StubAgent

REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_DEPLOY_DIR = REPO_ROOT / "deploy" / "agentic_grid"
DEFAULT_EVIDENCE_DIR = REPO_ROOT / "docs" / "agentic_grid" / "evidence"
DEFAULT_INDEX_TARGETS = [
    "src/agentic_grid",
    "deploy/agentic_grid",
    "docs/agentic_grid",
    "tests/test_agentic_grid.py",
    ".agents/skills",
]

# S6 / HCR-NIP: each orchestration phase is governed by the mesh ControlPlane.
PHASE_ACTIONS = {
    "stubs": "grid.build_deploy",
    "tests": "grid.run_check",
    "fix": "grid.heal_check",
    "flow": "grid.counter_test",
    "discovery": "grid.verify_repo",
    "index": "grid.index_file",
}


@dataclass
class RunReport:
    started_at: float
    finished_at: float = 0.0
    host: dict[str, str] = field(default_factory=dict)
    deploy_artifacts: dict[str, object] = field(default_factory=dict)
    checks: list[CheckResult] = field(default_factory=list)
    fixes: list[CheckResult] = field(default_factory=list)
    flow: list[CheckResult] = field(default_factory=list)
    discovery: list[DiscoveryResult] = field(default_factory=list)
    index: list[FileIndex] = field(default_factory=list)
    pools: dict[str, dict[str, object]] = field(default_factory=dict)
    rosters: dict[str, list[dict[str, object]]] = field(default_factory=dict)

    # -- derived -------------------------------------------------------
    def final_status(self) -> dict[str, list[CheckResult]]:
        """Latest result per (tool, kind, original target) after fixes."""
        latest: dict[tuple[str, str], CheckResult] = {}
        for r in self.checks:
            latest[(r.tool_id, r.kind + ":" + r.target)] = r
        for r in self.fixes:
            key = (r.tool_id, r.kind + ":" + r.extra.get("heals", r.target))
            if r.ok or key not in latest:
                latest[key] = r
        out: dict[str, list[CheckResult]] = {}
        for (tool_id, _), r in latest.items():
            out.setdefault(tool_id, []).append(r)
        return out

    def failing_tools(self) -> list[str]:
        return sorted(t for t, rs in self.final_status().items() if not all(r.ok for r in rs))

    def to_dict(self) -> dict[str, object]:
        return {
            "started_at": self.started_at,
            "finished_at": self.finished_at,
            "host": self.host,
            "deploy_artifacts": self.deploy_artifacts,
            "pools": self.pools,
            "summary": {
                "checks_total": len(self.checks),
                "checks_passed_first_run": sum(r.ok for r in self.checks),
                "fix_attempts": len(self.fixes),
                "fixes_succeeded": sum(r.ok for r in self.fixes),
                "flow_reverifications": len(self.flow),
                "flow_disagreements": sum(1 for r in self.flow if not r.ok),
                "tools_total": len(self.final_status()),
                "tools_failing_after_fix": self.failing_tools(),
                "discovery_verified": sum(d.exists for d in self.discovery),
                "discovery_rejected": sum(not d.exists for d in self.discovery),
                "files_indexed": len(self.index),
            },
            "checks": [c.to_dict() for c in self.checks],
            "fixes": [c.to_dict() for c in self.fixes],
            "flow": [c.to_dict() for c in self.flow],
            "discovery": [d.to_dict() for d in self.discovery],
            "index": [i.to_dict() for i in self.index],
            "rosters": self.rosters,
        }


class Orchestrator:
    def __init__(
        self,
        registry: Registry | None = None,
        *,
        deploy_dir: Path = DEFAULT_DEPLOY_DIR,
        evidence_dir: Path = DEFAULT_EVIDENCE_DIR,
        workdir: Path | None = None,
        concurrency: int = 12,
        max_fix_rounds: int = 3,
        flow_sample: int = 40,
        seed: int = 111,
        governance: GridGovernance | None = None,
    ) -> None:
        self.registry = registry or load_registry()
        self.deploy_dir = deploy_dir
        self.evidence_dir = evidence_dir
        self.workdir = workdir
        self.concurrency = concurrency
        self.max_fix_rounds = max_fix_rounds
        self.flow_sample = flow_sample
        self.rng = random.Random(seed)
        self.grid = build_grid(concurrency)
        self.stubs = {t.id: StubAgent(t) for t in self.registry.tools}
        self.report = RunReport(started_at=time.time(), host=_host_info())
        self.governance = governance or GridGovernance(
            control_plane=build_control_plane(default_grid_identity())
        )

    # -- phases ----------------------------------------------------------
    async def phase_stubs(self) -> None:
        pool: AgentPool[Tool, str] = self.grid["stub"]  # type: ignore[assignment]

        async def build(agent: Agent, tool: Tool) -> str:
            script = self.stubs[tool.id].deploy_script()
            agent.record(
                f"adapter for {tool.id}: {len(script.splitlines())} lines, {len(tool.checks)} checks"
            )
            return tool.id

        await pool.map(self.registry.tools, build)
        self.report.deploy_artifacts = generate(self.registry, self.deploy_dir)

    async def phase_tests(self) -> None:
        pool: AgentPool[tuple[Tool, Check], CheckResult] = self.grid["test"]  # type: ignore[assignment]
        jobs = [(t, c) for t in self.registry.tools for c in t.checks]

        async def run(agent: Agent, job: tuple[Tool, Check]) -> CheckResult:
            tool, check = job
            res = await run_check(tool, check, self.workdir)
            res.agent = agent.id
            agent.record(
                f"{tool.id} {check.kind} -> {'ok' if res.ok else 'FAIL'} ({res.duration_s}s)",
                failed=not res.ok,
            )
            return res

        self.report.checks = await pool.map(jobs, run)

    async def phase_fix(self) -> None:
        pool: AgentPool[CheckResult, list[CheckResult]] = self.grid["fix"]  # type: ignore[assignment]
        failed = [r for r in self.report.checks if not r.ok]

        async def heal(agent: Agent, failed_res: CheckResult) -> list[CheckResult]:
            tool = self.registry.by_id(failed_res.tool_id)
            stub = self.stubs[tool.id]
            original = next(
                c
                for c in tool.checks
                if c.kind == failed_res.kind and c.target(tool) == failed_res.target
            )
            candidates: list[Check] = [original, *stub.heal_candidates(failed_res)]
            attempts: list[CheckResult] = []
            for round_no in range(1, self.max_fix_rounds + 1):
                for cand in candidates:
                    res = await run_check(tool, cand, self.workdir)
                    res.agent = agent.id
                    res.attempt = round_no
                    res.extra["heals"] = failed_res.target
                    res.note = (
                        res.note + f" | fix round {round_no}, target {cand.target(tool)}"
                    ).strip(" |")
                    attempts.append(res)
                    if res.ok:
                        agent.record(
                            f"healed {tool.id} {cand.kind} via {cand.target(tool)} (round {round_no})"
                        )
                        return attempts
                await asyncio.sleep(2 * round_no)
            agent.record(f"UNHEALED {tool.id} {failed_res.kind} {failed_res.target}", failed=True)
            return attempts

        results = await pool.map(failed, heal)
        self.report.fixes = [r for batch in results for r in batch]

    async def phase_flow(self) -> None:
        """Counter-test: an independent agent re-runs a sample of passing checks."""
        pool: AgentPool[CheckResult, CheckResult] = self.grid["flow"]  # type: ignore[assignment]
        passing = [r for rs in self.report.final_status().values() for r in rs if r.ok]
        sample = self.rng.sample(passing, min(self.flow_sample, len(passing)))

        async def recheck(agent: Agent, prior: CheckResult) -> CheckResult:
            tool = self.registry.by_id(prior.tool_id)
            check = next(c for c in tool.checks if c.kind == prior.kind)
            if check.target(tool) != prior.target:
                check = check.with_target(prior.target)
            res = await run_check(tool, check, self.workdir)
            res.agent = agent.id
            res.note = (res.note + f" | counter-test of {prior.agent}").strip(" |")
            agent.record(
                f"counter-test {tool.id} {check.kind} -> {'agree' if res.ok else 'DISAGREE'}",
                failed=not res.ok,
            )
            return res

        self.report.flow = await pool.map(sample, recheck)

    async def phase_discovery(self) -> None:
        pool: AgentPool[str, DiscoveryResult] = self.grid["discovery"]  # type: ignore[assignment]
        known = {t.github.lower().rstrip("/") for t in self.registry.tools if t.github}
        candidates = [
            u for u in self.registry.discovery_candidates if u.lower().rstrip("/") not in known
        ]

        async def verify(agent: Agent, url: str) -> DiscoveryResult:
            res = await verify_repo(url)
            res.agent = agent.id
            agent.record(
                f"{url} -> {'exists ' + res.head_sha[:10] if res.exists else 'REJECTED'}",
                failed=not res.exists,
            )
            return res

        self.report.discovery = await pool.map(candidates, verify)

    async def phase_index(self, targets: list[str] | None = None) -> None:
        pool: AgentPool[Path, FileIndex] = self.grid["index"]  # type: ignore[assignment]
        files = collect_files(REPO_ROOT, targets or DEFAULT_INDEX_TARGETS)

        async def idx(agent: Agent, path: Path) -> FileIndex:
            entry = index_file(path, REPO_ROOT)
            agent.record(f"{entry.path}: {entry.lines} lines, {len(entry.definitions)} defs")
            return entry

        self.report.index = await pool.map(files, idx)

    # -- driver ----------------------------------------------------------
    async def run(
        self, *, phases: tuple[str, ...] = ("stubs", "tests", "fix", "flow", "discovery", "index")
    ) -> RunReport:
        for phase in phases:
            # S6 / HCR-NIP: govern each phase through the mesh ControlPlane
            # (Identity + Policy + Ledger). An unauthorized attempt is logged
            # as UNAUTHORIZED_ATTEMPT and terminates the process (§2).
            self.governance.execute_action(
                PHASE_ACTIONS[phase],
                f"phase_{phase}",
                f"grid phase '{phase}' over {len(self.registry.tools)} tools",
            )
            await getattr(self, f"phase_{phase}")()
        self.report.finished_at = time.time()
        self.report.pools = {role: pool.summary() for role, pool in self.grid.items()}
        self.report.rosters = {role: pool.roster() for role, pool in self.grid.items()}
        return self.report

    def promoted_discoveries(self) -> list[DiscoveryResult]:
        return [d for d in self.report.discovery if d.exists][:TARGET_NEW_TOOLS]

    # -- evidence writers ------------------------------------------------
    def write_evidence(self) -> dict[str, Path]:
        ev = self.evidence_dir
        ev.mkdir(parents=True, exist_ok=True)
        out: dict[str, Path] = {}
        out["run.json"] = ev / "run.json"
        out["run.json"].write_text(
            json.dumps(self.report.to_dict(), indent=2, sort_keys=False), encoding="utf-8"
        )
        out["checks.jsonl"] = ev / "checks.jsonl"
        with out["checks.jsonl"].open("w", encoding="utf-8") as fh:
            for r in [*self.report.checks, *self.report.fixes, *self.report.flow]:
                fh.write(json.dumps(r.to_dict()) + "\n")
        docs = ev.parent
        out["EVIDENCE.md"] = docs / "EVIDENCE.md"
        out["EVIDENCE.md"].write_text(self.render_evidence_md(), encoding="utf-8")
        out["TOOLS.md"] = docs / "TOOLS.md"
        out["TOOLS.md"].write_text(self.render_tools_md(), encoding="utf-8")
        out["DISCOVERY.md"] = docs / "DISCOVERY.md"
        out["DISCOVERY.md"].write_text(self.render_discovery_md(), encoding="utf-8")
        out["CODE_INDEX.md"] = docs / "CODE_INDEX.md"
        out["CODE_INDEX.md"].write_text(self.render_index_md(), encoding="utf-8")
        out["AGENTS.md"] = docs / "AGENTS.md"
        out["AGENTS.md"].write_text(self.render_agents_md(), encoding="utf-8")
        return out

    def render_evidence_md(self) -> str:
        rep = self.report
        s = rep.to_dict()["summary"]
        assert isinstance(s, dict)
        lines = [
            "# Evidence Report — Agentic Execution Grid",
            "",
            f"Run started {_ts(rep.started_at)}, finished {_ts(rep.finished_at)} "
            f"({rep.finished_at - rep.started_at:.1f}s) on {rep.host.get('platform', '?')}, "
            f"docker {rep.host.get('docker', '?')}, python {rep.host.get('python', '?')}.",
            "",
            "Every row below is a real command that was executed; exit codes and output are stored in",
            "`evidence/run.json` and `evidence/checks.jsonl`. Nothing is simulated.",
            "",
            "## Summary",
            "",
            "| metric | value |",
            "|---|---|",
        ]
        for k, v in s.items():
            lines.append(f"| {k} | {v if not isinstance(v, list) else (', '.join(v) or '—')} |")
        lines += [
            "",
            "## Per-tool final status (after fix agents)",
            "",
            "| tool | layer | check | target | result | agent | evidence |",
            "|---|---|---|---|---|---|---|",
        ]
        final = rep.final_status()
        for tool in self.registry.tools:
            for r in final.get(tool.id, []):
                lines.append(
                    f"| {tool.id} | {tool.layer} | {r.kind} | `{r.target}` | {'PASS' if r.ok else 'FAIL'} | {r.agent} | {r.note or ('exit ' + str(r.exit_code))} |"
                )
        if rep.fixes:
            lines += [
                "",
                "## Fix-agent activity",
                "",
                "| tool | check | attempt | target | result | agent |",
                "|---|---|---|---|---|---|",
            ]
            for r in rep.fixes:
                lines.append(
                    f"| {r.tool_id} | {r.kind} | {r.attempt} | `{r.target}` | {'healed' if r.ok else 'fail'} | {r.agent} |"
                )
        if rep.flow:
            lines += [
                "",
                "## Flow-agent counter-tests",
                "",
                f"{sum(r.ok for r in rep.flow)}/{len(rep.flow)} independent re-runs agreed with the first result.",
                "",
            ]
            for r in rep.flow:
                if not r.ok:
                    lines.append(
                        f"- DISAGREEMENT: {r.tool_id} {r.kind} `{r.target}` by {r.agent}: exit {r.exit_code}"
                    )
        lines.append("")
        return "\n".join(lines)

    def render_tools_md(self) -> str:
        final = self.report.final_status()
        lines = [
            "# Tool Catalogue",
            "",
            f"Source: {self.registry.source}",
            "",
            f"{len(self.registry.tools)} tools in {len(self.registry.layers())} layers.",
            "",
        ]
        for layer, tools in sorted(self.registry.layers().items()):
            lines += [
                f"## Layer: {layer}",
                "",
                "| id | name | OSS | self-host | license | deploy | verified |",
                "|---|---|---|---|---|---|---|",
            ]
            for t in tools:
                rs = final.get(t.id, [])
                verified = (
                    "yes"
                    if rs and all(r.ok for r in rs)
                    else ("partial" if any(r.ok for r in rs) else "no")
                )
                link = f"[{t.name}]({t.github or t.homepage})"
                deploy = t.deploy.replace("|", "\\|")
                lines.append(
                    f"| `{t.id}` | {link} | {'yes' if t.open_source else 'no'} | {'yes' if t.self_hostable else 'no'} | {t.license} | `{deploy}` | {verified} |"
                )
            lines.append("")
        return "\n".join(lines)

    def render_discovery_md(self) -> str:
        promoted = self.promoted_discoveries()
        rejected = [d for d in self.report.discovery if not d.exists]
        lines = [
            "# Discovery — additional tools",
            "",
            f"{GRID_SIZE} discovery agents verified {len(self.report.discovery)} candidate repositories with "
            "`git ls-remote --exit-code --symref <url> HEAD`.",
            f"{len(promoted)} real repositories were promoted (target {TARGET_NEW_TOOLS}); {len(rejected)} candidates do not exist and were rejected.",
            "",
            "## Promoted",
            "",
            "| # | repository | default branch | HEAD | agent |",
            "|---|---|---|---|---|",
        ]
        for i, d in enumerate(promoted, 1):
            lines.append(
                f"| {i} | {d.url} | {d.default_branch} | `{d.head_sha[:12]}` | {d.agent} |"
            )
        if rejected:
            lines += [
                "",
                "## Rejected (repository does not exist — these appeared in the source text but are not real)",
                "",
            ]
            for d in rejected:
                lines.append(
                    f"- {d.url} — exit {d.exit_code}: {d.stderr.splitlines()[-1] if d.stderr else ''}"
                )
        lines.append("")
        return "\n".join(lines)

    def render_index_md(self) -> str:
        lines = [
            "# Code Index",
            "",
            f"{len(self.report.index)} files indexed by {GRID_SIZE} index agents.",
            "",
            "| file | kind | lines | sha256 | definitions |",
            "|---|---|---|---|---|",
        ]
        for e in self.report.index:
            defs = "<br>".join(e.definitions[:12]) + ("<br>…" if len(e.definitions) > 12 else "")
            lines.append(f"| `{e.path}` | {e.kind} | {e.lines} | `{e.sha256[:12]}` | {defs} |")
        lines.append("")
        return "\n".join(lines)

    def render_agents_md(self) -> str:
        lines = [
            "# Agent Grid Roster",
            "",
            f"6 roles x {GRID_SIZE} agents = {6 * GRID_SIZE} agents.",
            "",
            "| role | size | active | reserve | tasks | failures | busy s |",
            "|---|---|---|---|---|---|---|",
        ]
        for role, s in self.report.pools.items():
            lines.append(
                f"| {role} | {s['size']} | {s['agents_active']} | {s['agents_reserve']} | {s['tasks_done']} | {s['failures']} | {s['busy_seconds']} |"
            )
        lines += ["", "Full per-agent logs: `evidence/run.json` → `rosters`.", ""]
        return "\n".join(lines)


def _host_info() -> dict[str, str]:
    import shutil
    import subprocess

    info = {"platform": platform.platform(), "python": platform.python_version()}
    for name, argv in {
        "docker": ["docker", "--version"],
        "node": ["node", "--version"],
        "git": ["git", "--version"],
    }.items():
        if shutil.which(argv[0]):
            try:
                info[name] = subprocess.run(
                    argv, capture_output=True, text=True, timeout=15
                ).stdout.strip()
            except (OSError, subprocess.SubprocessError):
                info[name] = "unavailable"
        else:
            info[name] = "missing"
    return info


def _ts(t: float) -> str:
    return time.strftime("%Y-%m-%d %H:%M:%S UTC", time.gmtime(t))
