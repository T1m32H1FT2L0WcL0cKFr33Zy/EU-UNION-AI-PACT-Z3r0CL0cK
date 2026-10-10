# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""End-to-end checks for the Tinkerbell reference implementation."""

from __future__ import annotations

import hashlib
import os
import shutil
import subprocess
from dataclasses import dataclass
from pathlib import Path
from typing import Any, cast

import yaml

from .runner import run_script


@dataclass
class Check:
    id: str
    title: str
    passed: bool
    evidence: str
    command: str


def _check(identifier: str, title: str, result: bool, evidence: str, command: str) -> Check:
    return Check(identifier, title, result, evidence, command)


def _call_args(call: dict[str, object]) -> list[str]:
    return cast(list[str], call.get("args", []))


def run_all_checks(repo_root: Path) -> list[Check]:
    script = repo_root / "deploy/tinkerbell/scripts/tinkerbell-provision.sh"
    checks: list[Check] = []
    syntax = subprocess.run(["bash", "-n", str(script)], capture_output=True, text=True)
    checks.append(
        _check("C01", "Bash-Syntax", syntax.returncode == 0, syntax.stderr or "OK", "bash -n")
    )
    shellcheck = shutil.which("shellcheck")
    if shellcheck:
        shell_result = subprocess.run([shellcheck, str(script)], capture_output=True, text=True)
        checks.append(
            _check(
                "C02",
                "Shellcheck",
                shell_result.returncode == 0,
                shell_result.stdout + shell_result.stderr,
                "shellcheck",
            )
        )
    else:
        checks.append(
            _check(
                "C02",
                "Shellcheck (skipped)",
                True,
                "shellcheck not installed - skipped",
                "shellcheck",
            )
        )

    valid = run_script("validate")
    manifest_dir = valid.work_dir / "deploy/tinkerbell/manifests"
    checks.append(
        _check(
            "C03",
            "Validierung mit Dry-Runs",
            valid.returncode == 0
            and all(
                (manifest_dir / name).exists()
                for name in ("hardware.yaml", "template.yaml", "workflow.yaml")
            )
            and "Client- und Server-Dry-Run erfolgreich" in valid.stdout
            and "Keine Änderung am Cluster" in valid.stdout
            and all(not call["mutating"] for call in valid.calls),
            valid.stdout + valid.stderr,
            "validate",
        )
    )
    no_server = run_script("validate", fake_env={"TINKERBELL_FAKE_NO_SERVER": "1"})
    checks.append(
        _check(
            "C04",
            "Server-Dry-Run-Fallback",
            no_server.returncode == 0 and "Server-Dry-Run nicht verfügbar" in no_server.stdout,
            no_server.stdout + no_server.stderr,
            "TINKERBELL_FAKE_NO_SERVER=1 validate",
        )
    )

    env = _read_env(repo_root / "deploy/tinkerbell/.env.example")
    docs: dict[str, Any] = {
        name: yaml.safe_load((manifest_dir / name).read_text())
        for name in ("hardware.yaml", "template.yaml", "workflow.yaml")
    }
    hardware = cast(dict[str, Any], docs["hardware.yaml"])
    spec = hardware.get("spec", {})
    interfaces = spec.get("interfaces", [{}])
    disks = spec.get("disks", [{}])
    interface_data = interfaces[0].get("dhcp", interfaces[0])
    hardware_mac = interface_data.get("mac", interfaces[0].get("mac"))
    checks.append(
        _check(
            "C05",
            "Hardware-Schema",
            hardware.get("apiVersion") == "tinkerbell.org/v1alpha1"
            and hardware.get("kind") == "Hardware"
            and spec.get("agentID") == env["AGENT_ID"]
            and hardware_mac == env["TARGET_MAC"]
            and interface_data.get("ip", {}).get("address") == env["TARGET_IP"]
            and disks[0].get("device") == env["DISK_DEVICE"]
            and interfaces[0].get("netboot", {}).get("allowPXE") is True,
            str(hardware),
            "validate; inspect hardware.yaml",
        )
    )
    template = cast(dict[str, Any], docs["template.yaml"])
    data = cast(dict[str, Any], yaml.safe_load(template.get("spec", {}).get("data", "")))
    tasks = cast(list[dict[str, Any]], data.get("spec", data).get("tasks", [{}]))
    actions = tasks[0].get("actions", [{}])
    checks.append(
        _check(
            "C06",
            "Template-Schema",
            template.get("kind") == "Template"
            and data.get("version") == "0.1"
            and tasks[0].get("worker") == "{{.device_1}}"
            and actions[0].get("image") == env["IMAGE_ACTION"]
            and not str(actions[0].get("image", "")).endswith(":latest")
            and actions[0].get("environment", {}).get("DEST_DISK") == env["DISK_DEVICE"]
            and actions[0].get("environment", {}).get("IMG_URL") == env["ARTIFACT_URL"],
            str(data),
            "validate; inspect template.yaml",
        )
    )
    workflow = cast(dict[str, Any], docs["workflow.yaml"])
    workflow_spec = workflow.get("spec", {})
    checks.append(
        _check(
            "C07",
            "Workflow-Schema",
            workflow.get("kind") == "Workflow"
            and workflow_spec.get("templateRef") == env["TEMPLATE_NAME"]
            and workflow_spec.get("hardwareRef") == env["HARDWARE_NAME"]
            and workflow_spec.get("hardwareMap", {}).get("device_1") == env["TARGET_MAC"],
            str(workflow),
            "validate; inspect workflow.yaml",
        )
    )
    hashes = manifest_dir.parent / "audit/manifest-sha256.txt"
    actual_hashes = {}
    if hashes.exists():
        for line in hashes.read_text(encoding="utf-8").splitlines():
            parts = line.split()
            if len(parts) >= 2:
                actual_hashes[Path(parts[-1]).name] = parts[0]
    expected_hashes = {
        name: hashlib.sha256((manifest_dir / name).read_bytes()).hexdigest()
        for name in ("hardware.yaml", "template.yaml", "workflow.yaml")
    }
    checks.append(
        _check(
            "C08",
            "Manifest-Hashes",
            actual_hashes == expected_hashes,
            hashes.read_text() if hashes.exists() else "missing",
            "sha256sum manifests/*.yaml",
        )
    )
    second = run_script("validate")
    first_bytes = {
        name: (manifest_dir / name).read_bytes()
        for name in ("hardware.yaml", "template.yaml", "workflow.yaml")
    }
    second_dir = second.work_dir / "deploy/tinkerbell/manifests"
    deterministic = all(
        first_bytes[name] == (second_dir / name).read_bytes() for name in first_bytes
    )
    checks.append(
        _check("C09", "Determinismus", deterministic, "byte-identical manifests", "validate twice")
    )

    stopped = run_script("apply")
    checks.append(
        _check(
            "C10",
            "Sicherheitsstopp",
            stopped.returncode == 1
            and "Sicherheitsstopp" in stopped.stderr
            and not any(call["mutating"] for call in stopped.calls),
            stopped.stdout + stopped.stderr,
            "apply",
        )
    )
    applied = run_script("apply", apply_flag="1")
    applied_objects = list((applied.work_dir / "state/objects").glob("*.yaml"))
    mutating = [call for call in applied.calls if call["mutating"]]
    order = [Path(_call_args(call)[-1]).name for call in mutating]
    checks.append(
        _check(
            "C11",
            "Apply",
            applied.returncode == 0
            and len(mutating) == 3
            and order == ["hardware.yaml", "template.yaml", "workflow.yaml"]
            and (applied.work_dir / "deploy/tinkerbell/audit/applied-at.txt").exists()
            and len(applied_objects) == 3,
            applied.stdout + applied.stderr,
            "APPLY=1 apply",
        )
    )
    verified = run_script(
        "verify",
        work_dir=applied.work_dir,
        fake_env={"TINKERBELL_FAKE_STATE": str(applied.work_dir / "state")},
    )
    gets = [
        call for call in verified.calls if not call["mutating"] and _call_args(call)[0] == "get"
    ]
    checks.append(
        _check(
            "C12",
            "Verify",
            verified.returncode == 0
            and all(
                text in verified.stdout
                for text in ("kind: Hardware", "kind: Template", "kind: Workflow", "state: SUCCESS")
            )
            and len(gets) == 3,
            verified.stdout + verified.stderr,
            "verify",
        )
    )

    negatives: list[tuple[str, str, dict[str, str | None], str]] = [
        ("C13a", "TARGET_MAC=keine MAC-Adresse", {"TARGET_MAC": "nope"}, "keine MAC-Adresse"),
        ("C13b", "TARGET_IP=keine IPv4", {"TARGET_IP": "abc"}, "keine IPv4"),
        ("C13c", "DISK_DEVICE=muss unter /dev", {"DISK_DEVICE": "sda"}, "muss unter /dev"),
        ("C13d", "ARTIFACT_URL=http(s)", {"ARTIFACT_URL": "ftp://x"}, "http(s)"),
        ("C13e", "HARDWARE_NAME fehlt", {"HARDWARE_NAME": None}, "HARDWARE_NAME fehlt"),
    ]
    for identifier, title, overrides, message in negatives:
        negative_result = run_script("validate", env_overrides=overrides)
        checks.append(
            _check(
                identifier,
                title,
                negative_result.returncode != 0
                and message in negative_result.stderr
                and not negative_result.calls,
                negative_result.stdout + negative_result.stderr,
                f"validate with {title}",
            )
        )
    system_kubectl = shutil.which("kubectl", path="/usr/bin:/bin")
    if system_kubectl:
        checks.append(
            _check(
                "C14",
                "Fehlendes kubectl (skipped)",
                True,
                f"kubectl found at {system_kubectl} - skipped",
                "validate without kubectl",
            )
        )
    else:
        missing = run_script("validate", fake_env={"PATH": "/usr/bin:/bin"})
        checks.append(
            _check(
                "C14",
                "Fehlendes kubectl",
                missing.returncode != 0 and "Benötigtes Programm fehlt: kubectl" in missing.stderr,
                missing.stdout + missing.stderr,
                "validate without kubectl",
            )
        )
    bogus = run_script("bogus")
    checks.append(
        _check(
            "C15",
            "Unbekannte Aktion",
            bogus.returncode == 1 and "Verwendung" in bogus.stderr,
            bogus.stdout + bogus.stderr,
            "bogus",
        )
    )
    missing_env = run_script("validate")
    (missing_env.work_dir / "deploy/tinkerbell/.env").unlink()
    raw = subprocess.run(
        ["bash", "scripts/tinkerbell-provision.sh", "validate"],
        cwd=missing_env.work_dir / "deploy/tinkerbell",
        capture_output=True,
        text=True,
        env={**os.environ, "PATH": f"{missing_env.work_dir}/bin:/usr/bin:/bin"},
    )
    checks.append(
        _check(
            "C16",
            "Fehlende Konfiguration",
            raw.returncode == 1 and "Konfiguration fehlt" in raw.stderr,
            raw.stdout + raw.stderr,
            "validate without .env",
        )
    )
    sensitive = ["password123", "secretpassword", ":latest", "insecureTLS: true"]
    files = [script, repo_root / "deploy/tinkerbell/.env.example", *manifest_dir.glob("*.yaml")]
    leaked = [
        needle
        for needle in sensitive
        if any(needle in path.read_text(encoding="utf-8") for path in files)
    ]
    checks.append(
        _check(
            "C17",
            "Secret-Hygiene",
            not leaked,
            f"found: {leaked}" if leaked else "no forbidden values",
            "scan script, env, manifests",
        )
    )
    return checks


def _read_env(path: Path) -> dict[str, str]:
    values: dict[str, str] = {}
    for line in path.read_text(encoding="utf-8").splitlines():
        if line and not line.startswith("#") and "=" in line:
            key, value = line.split("=", 1)
            values[key] = value
    return values
