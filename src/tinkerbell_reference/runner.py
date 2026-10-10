# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Isolated execution helper for the reference script."""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import tempfile
from dataclasses import dataclass
from pathlib import Path
from typing import Mapping


@dataclass
class RunResult:
    returncode: int
    stdout: str
    stderr: str
    calls: list[dict[str, object]]
    work_dir: Path


def run_script(
    action: str,
    env_overrides: Mapping[str, str | None] | None = None,
    work_dir: Path | None = None,
    apply_flag: str | None = None,
    fake_env: Mapping[str, str] | None = None,
) -> RunResult:
    repo_root = Path(__file__).resolve().parents[2]
    source = repo_root / "deploy" / "tinkerbell"
    owned_work_dir = work_dir is None
    root = Path(tempfile.mkdtemp(prefix="tinkerbell-proof-")) if owned_work_dir else work_dir
    assert root is not None
    deployment = root / "deploy" / "tinkerbell"
    deployment.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(source, deployment, dirs_exist_ok=True)
    (deployment / "manifests").mkdir(exist_ok=True)
    (deployment / "audit").mkdir(exist_ok=True)
    state = Path((fake_env or {}).get("TINKERBELL_FAKE_STATE", str(root / "state")))
    state.mkdir(parents=True, exist_ok=True)
    bin_dir = root / "bin"
    bin_dir.mkdir(exist_ok=True)
    shim = bin_dir / "kubectl"
    shim.write_text(
        '#!/usr/bin/env bash\nexec python3 -m tinkerbell_reference.kubectl_fake "$@"\n',
        encoding="utf-8",
    )
    shim.chmod(0o755)
    env = os.environ.copy()
    env["PATH"] = f"{bin_dir}:{env.get('PATH', '/usr/bin:/bin')}"
    env["PYTHONPATH"] = str(repo_root / "src")
    env["TINKERBELL_FAKE_STATE"] = str(state)
    env.update(fake_env or {})
    env_file = deployment / ".env"
    lines = (deployment / ".env.example").read_text(encoding="utf-8").splitlines()
    overrides = dict(env_overrides or {})
    rendered: list[str] = []
    for line in lines:
        if not line or line.startswith("#") or "=" not in line:
            rendered.append(line)
            continue
        key = line.split("=", 1)[0]
        if key in overrides:
            value = overrides.pop(key)
            if value is not None:
                rendered.append(f"{key}={value}")
        else:
            rendered.append(line)
    rendered.extend(f"{key}={value}" for key, value in overrides.items() if value is not None)
    env_file.write_text("\n".join(rendered) + "\n", encoding="utf-8")
    if apply_flag is not None:
        env["APPLY"] = apply_flag
    command = ["bash", "scripts/tinkerbell-provision.sh", action]
    result = subprocess.run(
        command,
        cwd=deployment,
        env=env,
        text=True,
        capture_output=True,
        check=False,
    )
    calls_file = state / "calls.jsonl"
    calls: list[dict[str, object]] = []
    if calls_file.exists():
        calls = [json.loads(line) for line in calls_file.read_text(encoding="utf-8").splitlines()]
    return RunResult(result.returncode, result.stdout, result.stderr, calls, root)
