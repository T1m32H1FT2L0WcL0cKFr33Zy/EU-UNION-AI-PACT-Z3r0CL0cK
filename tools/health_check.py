#!/usr/bin/env python3
"""health_check.py

Run the full quality & compliance suite and return a compact report.

Usage:
    python3 tools/health_check.py [--json] [--project-root ROOT]

Checks:
    - pytest
    - ruff check
    - ruff format --check
    - mypy src
    - python src/compliance/eu_act_check.py .
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from dataclasses import asdict, dataclass, field
from pathlib import Path


@dataclass
class CheckResult:
    name: str
    passed: bool
    details: str = ""
    command: str = ""


@dataclass
class HealthReport:
    status: str
    checks: list[CheckResult] = field(default_factory=list)


def run_command(
    cmd: list[str], project_root: Path, timeout: int = 120
) -> tuple[bool, str, str]:
    try:
        result = subprocess.run(
            cmd,
            cwd=project_root,
            capture_output=True,
            text=True,
            timeout=timeout,
        )
    except subprocess.TimeoutExpired:
        return False, "", f"Command timed out after {timeout}s"
    except FileNotFoundError as exc:
        return False, "", str(exc)

    passed = result.returncode == 0
    output = result.stdout
    if result.stderr:
        output += "\n" + result.stderr
    return passed, output.strip(), ""


def health_check(project_root: Path) -> HealthReport:
    checks: list[CheckResult] = []
    python = sys.executable

    commands: list[tuple[str, list[str]]] = [
        ("pytest", [python, "-m", "pytest", "-v", "--tb=short"]),
        ("ruff check", [python, "-m", "ruff", "check", "src", "tests", "tools"]),
        (
            "ruff format",
            [python, "-m", "ruff", "format", "--check", "src", "tests", "tools"],
        ),
        ("mypy", [python, "-m", "mypy", "src"]),
        (
            "eu_act_check",
            [python, "src/compliance/eu_act_check.py", "."],
        ),
    ]

    for name, cmd in commands:
        passed, output, error = run_command(cmd, project_root)
        details = error if error else output
        checks.append(
            CheckResult(
                name=name,
                passed=passed,
                details=details,
                command=" ".join(cmd),
            )
        )

    overall = "GREEN" if all(c.passed for c in checks) else "RED"
    return HealthReport(status=overall, checks=checks)


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Health check for Finance Systems Compliance."
    )
    parser.add_argument(
        "--project-root",
        type=Path,
        default=Path(__file__).resolve().parent.parent,
        help="Project root directory.",
    )
    parser.add_argument(
        "--json",
        action="store_true",
        help="Output JSON instead of human-readable text.",
    )
    args = parser.parse_args()

    report = health_check(args.project_root)

    if args.json:
        print(json.dumps(asdict(report), indent=2, ensure_ascii=False))
        if report.status == "RED":
            sys.exit(1)
        return

    print(f"Status: {report.status}")
    for check in report.checks:
        status = "PASS" if check.passed else "FAIL"
        print(f"[{status}] {check.name}")
        if check.details:
            print(check.details)
        print()

    if report.status == "RED":
        sys.exit(1)


if __name__ == "__main__":
    main()
