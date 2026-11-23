# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Discovery: verify candidate repositories really exist before they may join the catalogue."""

from __future__ import annotations

import time
from dataclasses import asdict, dataclass

from agentic_grid.checks import run_command

TARGET_NEW_TOOLS = 33


@dataclass
class DiscoveryResult:
    url: str
    exists: bool
    head_sha: str
    default_branch: str
    exit_code: int
    duration_s: float
    agent: str = ""
    stderr: str = ""

    def to_dict(self) -> dict[str, object]:
        return asdict(self)


async def verify_repo(url: str) -> DiscoveryResult:
    from urllib.parse import urlparse

    started = time.monotonic()
    parsed = urlparse(url.strip())
    if parsed.scheme not in ("https", "http") or not parsed.netloc or url.strip().startswith("-"):
        return DiscoveryResult(
            url=url,
            exists=False,
            head_sha="",
            default_branch="",
            exit_code=2,
            duration_s=0.0,
            stderr="Invalid repository URL: only http(s) URLs are permitted",
        )
    code, out, err, dur = await run_command(
        ["git", "ls-remote", "--exit-code", "--symref", "--", url.strip(), "HEAD"],
        timeout=90,
        env={"GIT_TERMINAL_PROMPT": "0"},
    )
    sha, branch = "", ""
    for line in out.splitlines():
        if line.startswith("ref:"):
            branch = line.split()[1].replace("refs/heads/", "")
        elif line.strip().endswith("HEAD"):
            sha = line.split()[0]
    return DiscoveryResult(
        url=url,
        exists=code == 0,
        head_sha=sha,
        default_branch=branch,
        exit_code=code,
        duration_s=round(time.monotonic() - started, 3),
        stderr=err.strip()[-300:],
    )
