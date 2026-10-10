# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Run the unified repository quality gate."""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from dataclasses import asdict, dataclass
from pathlib import Path


@dataclass(frozen=True)
class CheckResult:
    name: str
    passed: bool
    details: str
    command: str


@dataclass(frozen=True)
class HealthReport:
    status: str
    checks: list[CheckResult]


def run_command(command: list[str], root: Path) -> tuple[bool, str]:
    result = subprocess.run(
        command,
        cwd=root,
        capture_output=True,
        text=True,
        check=False,
    )
    output = "\n".join(part for part in (result.stdout, result.stderr) if part).strip()
    no_python_files = "No Python files found under the given path(s)" in output
    return result.returncode == 0 and not no_python_files, output


def _remove_untracked_runtime_logs(root: Path) -> None:
    """Remove untracked runtime log artifacts before the integrity checks.

    The compliance write guard (``src/compliance/guard.py``) appends to
    ``logs/write_guard_audit.jsonl`` — a path relative to the working
    directory — whenever a guarded write happens. Test runs therefore create
    this file in the working tree. It is a runtime artifact, not part of the
    committed tree, but the full-tree index and provenance snapshot hash every
    file on disk, so a stray runtime log would make the integrity checks fail
    (the file is present on disk but absent from the manifest).

    Remove the log only when it is untracked (a runtime artifact). A tracked
    file is committed data and is left untouched.
    """
    audit_log = root / "logs" / "write_guard_audit.jsonl"
    if not audit_log.exists():
        return
    tracked = subprocess.run(
        ["git", "ls-files", "--error-unmatch", str(audit_log)],
        cwd=root,
        capture_output=True,
        check=False,
    )
    if tracked.returncode != 0:
        audit_log.unlink()


def health_check(project_root: Path) -> HealthReport:
    root = project_root.resolve()
    # Use the interpreter running this script as-is. Do NOT resolve the
    # symlink: a venv's python is a symlink to the base interpreter, and
    # resolving it would point the sub-commands at the base interpreter's
    # site-packages (which lacks ruff/mypy/pytest) instead of the venv's.
    python = sys.executable
    commands = [
        ("pytest", [python, "-m", "pytest", "-q"]),
        (
            "ruff check",
            [
                python,
                "-m",
                "ruff",
                "check",
                *(str(root / part) for part in ("src", "tests", "tools")),
            ],
        ),
        (
            "ruff format",
            [
                python,
                "-m",
                "ruff",
                "format",
                "--check",
                *(str(root / part) for part in ("src", "tests", "tools")),
            ],
        ),
        ("mypy", [python, "-m", "mypy", str(root / "src")]),
        (
            "eu_act_check",
            [python, str(root / "src/compliance/eu_act_check.py"), str(root)],
        ),
        ("decouple_check", [python, str(root / "tools/decouple_check.py"), str(root)]),
        ("index_builder", [python, str(root / "tools/index_builder.py"), "--check"]),
        ("provenance", [python, str(root / "tools/provenance.py"), "--verify"]),
    ]
    checks: list[CheckResult] = []
    for name, command in commands:
        # The integrity checks hash every file on disk. Earlier checks (notably
        # pytest) may have created the untracked runtime audit log, which would
        # make them fail. Clean it up first (tracked files are left untouched).
        if name in ("index_builder", "provenance"):
            _remove_untracked_runtime_logs(root)
        passed, details = run_command(command, root)
        checks.append(
            CheckResult(
                name=name,
                passed=passed,
                details=details,
                command=" ".join(command),
            )
        )
    status = "GREEN" if all(check.passed for check in checks) else "RED"
    return HealthReport(status=status, checks=checks)


def main() -> int:
    parser = argparse.ArgumentParser(description="Run the unified repository health gate.")
    parser.add_argument("--project-root", type=Path, default=Path(__file__).resolve().parent.parent)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()
    report = health_check(args.project_root)
    payload = asdict(report)
    if args.json:
        print(json.dumps(payload, indent=2, ensure_ascii=False))
    else:
        print(f"Health check: {report.status}")
        for check in report.checks:
            print(f"{'PASS' if check.passed else 'FAIL'} {check.name}")
            if check.details:
                print(check.details)
    return 0 if report.status == "GREEN" else 1


if __name__ == "__main__":
    raise SystemExit(main())
