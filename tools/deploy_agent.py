#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""CLI for the self-hosted PaaS deploy agent.

Examples:
    python tools/deploy_agent.py --storage /mnt/storage --once
    python tools/deploy_agent.py --storage /mnt/storage --daemon --interval 30
    python tools/deploy_agent.py --storage /mnt/storage --print-caddyfile
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from deploy_agent import DeployAgent  # noqa: E402


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Watch repositories.md, sync clones, build containers, route via Caddy.",
    )
    parser.add_argument("--storage", required=True, help="Storage pool root directory")
    parser.add_argument("--manifest", default=None, help="Path to repositories.md manifest")
    parser.add_argument("--public-ip", default="127.0.0.1", help="IP for sslip/nip hostnames")
    parser.add_argument("--dns", default="sslip.io", choices=["sslip.io", "nip.io"])
    parser.add_argument("--once", action="store_true", help="Run a single reconcile pass")
    parser.add_argument("--daemon", action="store_true", help="Run the reconcile loop")
    parser.add_argument("--interval", type=int, default=30, help="Daemon poll interval (s)")
    parser.add_argument(
        "--print-caddyfile",
        action="store_true",
        help="Print the generated Caddyfile and exit",
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    agent = DeployAgent(
        storage_root=args.storage,
        manifest_path=args.manifest,
        public_ip=args.public_ip,
        dns_provider=args.dns,
        poll_seconds=args.interval,
    )
    if args.print_caddyfile:
        agent.run_once()
        assert agent.router is not None
        print(agent.router.render_caddyfile())
        return 0
    if args.daemon:
        agent.run_daemon()
        return 0
    result = agent.run_once()
    print(json.dumps(result.to_dict(), indent=2, sort_keys=True))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
