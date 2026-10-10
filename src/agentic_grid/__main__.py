# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""CLI: ``python -m agentic_grid <command>``.

run        full masterplan (stubs -> tests -> fix -> flow -> discovery -> index), writes evidence
generate   only write deploy scripts / bundle / compose
tools      list registry tools
verify     run the checks of one or more tools and print the results
chat       assistant REPL (Anthropic tool-use if ANTHROPIC_API_KEY is set, rule router otherwise)
serve      assistant HTTP API
"""

from __future__ import annotations

import argparse
import asyncio
import json
import sys
from pathlib import Path

from agentic_grid.deploygen import generate
from agentic_grid.orchestrator import DEFAULT_DEPLOY_DIR, DEFAULT_EVIDENCE_DIR, Orchestrator
from agentic_grid.registry import load_registry
from agentic_grid.server import repl, serve
from agentic_grid.stubs import StubAgent


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(
        prog="agentic_grid",
        description=__doc__,
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    sub = p.add_subparsers(dest="cmd", required=True)

    run = sub.add_parser("run")
    run.add_argument("--concurrency", type=int, default=12)
    run.add_argument("--fix-rounds", type=int, default=3)
    run.add_argument("--flow-sample", type=int, default=40)
    run.add_argument("--phases", default="stubs,tests,fix,flow,discovery,index")
    run.add_argument("--deploy-dir", type=Path, default=DEFAULT_DEPLOY_DIR)
    run.add_argument("--evidence-dir", type=Path, default=DEFAULT_EVIDENCE_DIR)

    gen = sub.add_parser("generate")
    gen.add_argument("--deploy-dir", type=Path, default=DEFAULT_DEPLOY_DIR)

    sub.add_parser("tools")

    ver = sub.add_parser("verify")
    ver.add_argument("tool_ids", nargs="+")

    sub.add_parser("chat")
    srv = sub.add_parser("serve")
    srv.add_argument("--host", default="127.0.0.1")
    srv.add_argument("--port", type=int, default=8090)

    a = p.parse_args(argv)
    if a.cmd == "chat":
        return repl()
    if a.cmd == "serve":
        return serve(a.host, a.port)
    registry = load_registry()

    if a.cmd == "tools":
        for t in registry.tools:
            print(
                f"{t.id:28} {t.layer:14} oss={'y' if t.open_source else 'n'} selfhost={'y' if t.self_hostable else 'n'}  {t.name}"
            )
        return 0

    if a.cmd == "generate":
        print(json.dumps(generate(registry, a.deploy_dir), indent=2, default=str))
        return 0

    if a.cmd == "verify":

        async def _verify() -> int:
            rc = 0
            for tid in a.tool_ids:
                for r in await StubAgent(registry.by_id(tid)).test():
                    rc |= 0 if r.ok else 1
                    print(
                        f"{'PASS' if r.ok else 'FAIL'} {r.tool_id} {r.kind} {r.target} ({r.duration_s}s) {r.note}"
                    )
            return rc

        return asyncio.run(_verify())

    orch = Orchestrator(
        registry,
        deploy_dir=a.deploy_dir,
        evidence_dir=a.evidence_dir,
        concurrency=a.concurrency,
        max_fix_rounds=a.fix_rounds,
        flow_sample=a.flow_sample,
    )
    report = asyncio.run(orch.run(phases=tuple(a.phases.split(","))))
    paths = orch.write_evidence()
    summary = report.to_dict()["summary"]
    print(json.dumps(summary, indent=2))
    for name, path in paths.items():
        print(f"wrote {name}: {path}")
    failing = report.failing_tools()
    return 1 if failing else 0


if __name__ == "__main__":
    sys.exit(main())
