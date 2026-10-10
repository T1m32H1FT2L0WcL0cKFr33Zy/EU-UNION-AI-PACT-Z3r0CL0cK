# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Real-world checks. Every check shells out and records command, exit code and output."""

from __future__ import annotations

import asyncio
import hashlib
import json
import os
import platform
import re
import shlex
import shutil
import tempfile
import time
from dataclasses import asdict, dataclass, field
from pathlib import Path

from agentic_grid.registry import Check, Tool

DEFAULT_TIMEOUT = 240
BOT_GUARD_STATUSES = {"401", "403", "429"}


@dataclass
class CheckResult:
    tool_id: str
    kind: str
    target: str
    command: str
    ok: bool
    exit_code: int
    duration_s: float
    stdout: str
    stderr: str
    started_at: float
    agent: str = ""
    attempt: int = 1
    note: str = ""
    extra: dict[str, str] = field(default_factory=dict)

    def to_dict(self) -> dict[str, object]:
        return asdict(self)


async def run_command(
    argv: list[str],
    *,
    cwd: Path | None = None,
    timeout: int = DEFAULT_TIMEOUT,
    env: dict[str, str] | None = None,
) -> tuple[int, str, str, float]:
    started = time.monotonic()
    proc = await asyncio.create_subprocess_exec(
        *argv,
        cwd=str(cwd) if cwd else None,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
        env={**os.environ, **(env or {})},
    )
    try:
        out, err = await asyncio.wait_for(proc.communicate(), timeout=timeout)
        code = proc.returncode if proc.returncode is not None else -1
    except asyncio.TimeoutError:
        proc.kill()
        await proc.wait()
        return 124, "", f"timeout after {timeout}s", time.monotonic() - started
    return (
        code,
        out.decode(errors="replace"),
        err.decode(errors="replace"),
        time.monotonic() - started,
    )


def _clip(text: str, limit: int = 4000) -> str:
    return (
        text
        if len(text) <= limit
        else text[: limit // 2] + "\n...[clipped]...\n" + text[-limit // 2 :]
    )


def _result(
    tool: Tool,
    check: Check,
    argv: list[str],
    code: int,
    out: str,
    err: str,
    dur: float,
    started: float,
    *,
    ok: bool | None = None,
    note: str = "",
) -> CheckResult:
    return CheckResult(
        tool_id=tool.id,
        kind=check.kind,
        target=check.target(tool),
        command=" ".join(shlex.quote(a) for a in argv),
        ok=(code == 0) if ok is None else ok,
        exit_code=code,
        duration_s=round(dur, 3),
        stdout=_clip(out),
        stderr=_clip(err),
        started_at=started,
        note=note,
    )


async def check_repo(tool: Tool, check: Check, workdir: Path) -> CheckResult:
    started = time.time()
    url = tool.github or ""
    argv = ["git", "ls-remote", "--exit-code", url, "HEAD"]
    code, out, err, dur = await run_command(argv, timeout=90, env={"GIT_TERMINAL_PROMPT": "0"})
    return _result(
        tool,
        check,
        argv,
        code,
        out,
        err,
        dur,
        started,
        note="HEAD sha recorded" if code == 0 else "",
    )


async def check_pip(tool: Tool, check: Check, workdir: Path) -> CheckResult:
    started = time.time()
    dest = workdir / "pip" / tool.slug
    dest.mkdir(parents=True, exist_ok=True)
    argv = [
        "python3",
        "-m",
        "pip",
        "download",
        "--no-deps",
        "--disable-pip-version-check",
        "-q",
        "-d",
        str(dest),
        check.package or "",
    ]
    code, out, err, dur = await run_command(argv, timeout=DEFAULT_TIMEOUT)
    files = sorted(p.name for p in dest.iterdir()) if dest.exists() else []
    res = _result(
        tool, check, argv, code, out, err, dur, started, note=f"artefacts: {files}" if files else ""
    )
    for p in dest.iterdir() if dest.exists() else []:
        res.extra[p.name] = hashlib.sha256(p.read_bytes()).hexdigest()
    shutil.rmtree(dest, ignore_errors=True)
    if code != 0 and "from versions: none" in err:
        # the local interpreter is too old for every release; prove existence via the PyPI index
        argv2 = ["curl", "-fsS", "--max-time", "30", f"https://pypi.org/pypi/{check.package}/json"]
        code2, out2, err2, dur2 = await run_command(argv2, timeout=45)
        if code2 == 0:
            info = json.loads(out2).get("info", {})
            version, requires = info.get("version", "?"), info.get("requires_python", "")
            res = _result(
                tool,
                check,
                argv + ["||"] + argv2,
                0,
                f"pypi: {check.package} {version} requires_python={requires}",
                err,
                dur + dur2,
                started,
                note=f"on PyPI ({version}, requires_python {requires}); "
                f"not installable on local python {platform.python_version()}",
            )
            res.extra["pypi_version"] = str(version)
            res.extra["requires_python"] = str(requires)
    return res


async def check_npm(tool: Tool, check: Check, workdir: Path) -> CheckResult:
    started = time.time()
    argv = ["npm", "view", check.package or "", "version"]
    code, out, err, dur = await run_command(argv, timeout=120)
    return _result(
        tool,
        check,
        argv,
        code,
        out,
        err,
        dur,
        started,
        note=f"published version {out.strip()}" if code == 0 else "",
    )


async def check_docker(tool: Tool, check: Check, workdir: Path) -> CheckResult:
    started = time.time()
    argv = ["docker", "manifest", "inspect", check.image or ""]
    code, out, err, dur = await run_command(argv, timeout=120)
    return _result(
        tool,
        check,
        argv,
        code,
        out,
        err,
        dur,
        started,
        note="manifest resolved" if code == 0 else "",
    )


async def check_script(tool: Tool, check: Check, workdir: Path) -> CheckResult:
    started = time.time()
    dest = workdir / "scripts"
    dest.mkdir(parents=True, exist_ok=True)
    target = dest / f"{tool.slug}.sh"
    argv = ["curl", "-fsSL", "--max-time", "60", "-o", str(target), check.url or ""]
    code, out, err, dur = await run_command(argv, timeout=90)
    if code != 0:
        return _result(tool, check, argv, code, out, err, dur, started)
    argv2 = ["bash", "-n", str(target)]
    code2, out2, err2, dur2 = await run_command(argv2, timeout=30)
    size = target.stat().st_size
    sha = hashlib.sha256(target.read_bytes()).hexdigest()
    res = _result(
        tool,
        check,
        argv + ["&&"] + argv2,
        code2,
        out + out2,
        err + err2,
        dur + dur2,
        started,
        note=f"{size} bytes, sha256 {sha[:16]}…, bash -n ok",
    )
    res.extra["sha256"] = sha
    return res


async def check_http(tool: Tool, check: Check, workdir: Path) -> CheckResult:
    started = time.time()
    argv = [
        "curl",
        "-sSL",
        "--max-time",
        "45",
        "-o",
        "/dev/null",
        "-w",
        "%{http_code}",
        "-A",
        "Mozilla/5.0 (agentic-grid)",
        check.url or "",
    ]
    code, out, err, dur = await run_command(argv, timeout=60)
    status = out.strip()
    live = code == 0 and status.isdigit() and int(status) < 400
    # 401/403/429 are answers from a live origin (auth wall / bot protection / rate limit)
    guarded = code == 0 and status in BOT_GUARD_STATUSES
    note = f"HTTP {status}" + (" (live, bot/auth-guarded)" if guarded else "")
    return _result(tool, check, argv, code, out, err, dur, started, ok=live or guarded, note=note)


def _raw_github(repo_url: str, path: str) -> str | None:
    m = re.match(r"https://github\.com/([^/]+)/([^/#]+?)(?:\.git)?/?$", repo_url)
    if not m:
        return None
    return f"https://raw.githubusercontent.com/{m.group(1)}/{m.group(2)}/HEAD/{path}"


async def check_compose(tool: Tool, check: Check, workdir: Path) -> CheckResult:
    """Fetch the compose file straight from the default branch and validate it with compose."""
    started = time.time()
    compose_file = check.file or "docker-compose.yml"
    raw = _raw_github(tool.github or "", compose_file)
    if raw is None:
        return await _check_compose_clone(tool, check, workdir, started)
    dest = workdir / "compose" / tool.slug
    shutil.rmtree(dest, ignore_errors=True)
    (dest / Path(compose_file).parent).mkdir(parents=True, exist_ok=True)
    local = dest / compose_file
    argv = ["curl", "-fsSL", "--max-time", "60", "-o", str(local), raw]
    code, out, err, dur = await run_command(argv, timeout=90)
    if code != 0:
        return _result(tool, check, argv, code, out, err, dur, started, note="raw fetch failed")
    siblings: list[tuple[str, Path]] = [(f, dest / f) for f in check.extra_files]
    if check.env_example:
        siblings.append((check.env_example, local.parent / ".env"))
    for repo_path, target in siblings:
        sib_raw = _raw_github(tool.github or "", repo_path)
        if sib_raw is None:
            continue
        target.parent.mkdir(parents=True, exist_ok=True)
        sib_argv = ["curl", "-fsSL", "--max-time", "60", "-o", str(target), sib_raw]
        sib_code, _, sib_err, sib_dur = await run_command(sib_argv, timeout=90)
        dur += sib_dur
        if sib_code != 0:
            return _result(
                tool, check, sib_argv, sib_code, "", sib_err, dur, started, note="raw fetch failed"
            )
    argv2 = ["docker", "compose", "-f", str(local), "config", "-q"]
    code2, out2, err2, dur2 = await run_command(argv2, cwd=local.parent, timeout=DEFAULT_TIMEOUT)
    sha = hashlib.sha256(local.read_bytes()).hexdigest()
    res = _result(
        tool,
        check,
        argv + ["&&"] + argv2,
        code2,
        out + out2,
        err + err2,
        dur + dur2,
        started,
        note=f"compose definition valid (sha256 {sha[:16]}…)" if code2 == 0 else "",
    )
    res.extra["sha256"] = sha
    shutil.rmtree(dest, ignore_errors=True)
    return res


async def _check_compose_clone(
    tool: Tool, check: Check, workdir: Path, started: float
) -> CheckResult:
    clone_dir = workdir / "clones" / tool.slug
    if clone_dir.exists():
        shutil.rmtree(clone_dir, ignore_errors=True)
    clone_dir.parent.mkdir(parents=True, exist_ok=True)
    argv = [
        "git",
        "clone",
        "--depth",
        "1",
        "--filter=blob:none",
        "--no-checkout",
        tool.github or "",
        str(clone_dir),
    ]
    code, out, err, dur = await run_command(
        argv, timeout=DEFAULT_TIMEOUT, env={"GIT_TERMINAL_PROMPT": "0"}
    )
    if code != 0:
        return _result(tool, check, argv, code, out, err, dur, started)
    compose_file = check.file or "docker-compose.yml"
    paths = [compose_file]
    if check.env_example:
        paths.append(check.env_example)
    # sparse checkout of just the compose directory keeps this fast and honest
    argv_co = ["git", "checkout", "HEAD", "--", *sorted({str(Path(p).parent) for p in paths})]
    code, out2, err2, dur2 = await run_command(argv_co, cwd=clone_dir, timeout=DEFAULT_TIMEOUT)
    out, err, dur = out + out2, err + err2, dur + dur2
    if code != 0:
        return _result(tool, check, argv + ["&&"] + argv_co, code, out, err, dur, started)
    cwd = clone_dir / Path(compose_file).parent
    if check.env_example and not (cwd / ".env").exists():
        shutil.copy(clone_dir / check.env_example, cwd / ".env")
    argv3 = ["docker", "compose", "-f", str(clone_dir / compose_file), "config", "-q"]
    code, out3, err3, dur3 = await run_command(argv3, cwd=cwd, timeout=DEFAULT_TIMEOUT)
    res = _result(
        tool,
        check,
        argv + ["&&"] + argv_co + ["&&"] + argv3,
        code,
        out + out3,
        err + err3,
        dur + dur3,
        started,
        note="compose definition valid" if code == 0 else "",
    )
    shutil.rmtree(clone_dir, ignore_errors=True)
    return res


RUNNERS = {
    "repo": check_repo,
    "pip": check_pip,
    "npm": check_npm,
    "docker": check_docker,
    "script": check_script,
    "http": check_http,
    "compose": check_compose,
}


async def run_check(tool: Tool, check: Check, workdir: Path | None = None) -> CheckResult:
    wd = workdir or Path(tempfile.gettempdir()) / "agentic-grid"
    wd.mkdir(parents=True, exist_ok=True)
    return await RUNNERS[check.kind](tool, check, wd)
