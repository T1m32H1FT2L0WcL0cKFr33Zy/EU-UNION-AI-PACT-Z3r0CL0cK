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


def health_check(project_root: Path) -> HealthReport:
    root = project_root.resolve()
    # sys.executable must not be resolved: .venv/bin/python is a symlink to
    # the base interpreter, and resolving it would lose the venv's packages.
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
