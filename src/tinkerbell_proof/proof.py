# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""End-to-end function-proof: generate, write, re-parse and validate all
Tinkerbell artifacts, dry-run the tink CLI, probe local tool availability,
notify, and emit PROOF.md + proof.json evidence."""

from __future__ import annotations

import json
import shutil
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any

import yaml

from tinkerbell_proof.generators import (
    docker_compose,
    hardware_definition,
    ipxe_template,
    machine_manifest,
    rufio_reboot_template,
    to_json,
    to_yaml,
)
from tinkerbell_proof.models import BmcConfig, HardwareSpec, ImageSpec
from tinkerbell_proof.notify import LogNotifier, Notification, Notifier
from tinkerbell_proof.tink_cli import TinkClient

STACK_SERVICES = {"postgres", "tink-server", "tink-controller", "boots", "rufio"}


@dataclass
class ProofStep:
    name: str
    ok: bool
    detail: str
    artifact: str | None = None
    informational: bool = False


@dataclass
class ProofReport:
    steps: list[ProofStep] = field(default_factory=list)
    out_dir: str = ""

    @property
    def ok(self) -> bool:
        return all(s.ok for s in self.steps if not s.informational)

    def to_dict(self) -> dict:
        return {
            "ok": self.ok,
            "out_dir": self.out_dir,
            "steps": [asdict(s) for s in self.steps],
        }

    def to_markdown(self) -> str:
        lines = [
            "# Tinkerbell Function-Proof Report",
            "",
            f"Overall: **{'OK' if self.ok else 'FAILED'}**",
            "",
            "| Step | OK | Detail | Artifact |",
            "| --- | --- | --- | --- |",
        ]
        for s in self.steps:
            mark = "yes" if s.ok else "NO"
            detail = s.detail.replace("|", "\\|")
            lines.append(f"| {s.name} | {mark} | {detail} | {s.artifact or ''} |")
        lines.append("")
        return "\n".join(lines)


def _write_artifact(out_dir: Path, name: str, content: str) -> Path:
    path = out_dir / name
    path.write_text(content, encoding="utf-8")
    return path


def _validate(
    name: str,
    artifact: Path,
    loader: Any,
    text: str,
    checks: list[tuple[str, bool]],
) -> ProofStep:
    try:
        loader(text)
    except Exception as exc:
        return ProofStep(name, False, f"parse error: {exc}", artifact.name)
    failed = [label for label, ok in checks if not ok]
    if failed:
        return ProofStep(name, False, "invariants failed: " + ", ".join(failed), artifact.name)
    return ProofStep(name, True, "valid", artifact.name)


def _actions(template: dict) -> list:
    return template["tasks"][0]["actions"]


def run_proof(
    out_dir: Path,
    spec: HardwareSpec,
    image: ImageSpec,
    db_password: str,
    notifier: Notifier | None = None,
) -> ProofReport:
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    report = ProofReport(out_dir=str(out_dir))
    steps = report.steps

    hw = hardware_definition(spec)
    path = _write_artifact(out_dir, "hardware.json", to_json(hw))
    steps.append(
        _validate(
            "hardware.json",
            path,
            json.loads,
            path.read_text(),
            [
                ("mac present", spec.mac in json.dumps(hw)),
                ("ipxe url", hw["device"]["metadata"]["ipxe"]["url"].startswith("http://")),
            ],
        )
    )

    ipxe = ipxe_template(spec, image)
    path = _write_artifact(out_dir, "template-ipxe.yaml", to_yaml(ipxe))
    steps.append(
        _validate(
            "template-ipxe.yaml",
            path,
            yaml.safe_load,
            path.read_text(),
            [
                ("one action", len(_actions(ipxe)) == 1),
                ("worker mac", ipxe["tasks"][0]["worker"] == spec.mac),
            ],
        )
    )

    rufio = rufio_reboot_template(spec, image)
    path = _write_artifact(out_dir, "template-rufio.yaml", to_yaml(rufio))
    steps.append(
        _validate(
            "template-rufio.yaml",
            path,
            yaml.safe_load,
            path.read_text(),
            [("four actions", len(_actions(rufio)) == 4)],
        )
    )

    bmc = spec.bmc or BmcConfig(
        ip="192.168.1.200", mac="AA:BB:CC:DD:EE:FE", username="admin", password="unset"
    )
    machine = machine_manifest("proof-machine", bmc, "proof-machine-auth", cipher_suite=3)
    path = _write_artifact(out_dir, "machine.yaml", to_yaml(machine))
    steps.append(
        _validate(
            "machine.yaml",
            path,
            yaml.safe_load,
            path.read_text(),
            [
                ("kind Machine", machine["kind"] == "Machine"),
                (
                    "cipherSuite",
                    machine["spec"]["connection"]["providerOptions"]["ipmitool"]["cipherSuite"]
                    == 3,
                ),
            ],
        )
    )

    compose = docker_compose(spec.tinkerbell_ip, db_password)
    path = _write_artifact(out_dir, "docker-compose.yml", to_yaml(compose))
    steps.append(
        _validate(
            "docker-compose.yml",
            path,
            yaml.safe_load,
            path.read_text(),
            [
                ("service set", set(compose["services"]) == STACK_SERVICES),
                ("no default password", "password123" not in path.read_text()),
            ],
        )
    )

    client = TinkClient(dry_run=True)
    argv_steps = [
        client.hardware_create(out_dir / "hardware.json"),
        client.template_create(out_dir / "template-ipxe.yaml"),
        client.workflow_create("HARDWARE_ID", "TEMPLATE_ID"),
        client.workflow_list(),
        client.hardware_get(spec.mac),
    ]
    steps.append(
        ProofStep(
            "tink-cli-dry-run",
            True,
            "; ".join(" ".join(r.argv) for r in argv_steps),
        )
    )

    for tool in ("docker", "tink", "ipmitool", "kubectl"):
        found = shutil.which(tool)
        steps.append(
            ProofStep(
                f"tool-{tool}",
                True,
                found if found else "missing",
                informational=True,
            )
        )

    n = notifier or LogNotifier()
    sent = n.send(
        Notification(
            level="info" if report.ok else "error",
            title="tinkerbell-proof",
            message=f"proof {'passed' if report.ok else 'failed'}: {len(steps)} steps in {out_dir}",
            context={"ok": report.ok, "out_dir": str(out_dir)},
        )
    )
    steps.append(ProofStep("notify", sent, "notification sent" if sent else "notification failed"))

    (out_dir / "PROOF.md").write_text(report.to_markdown(), encoding="utf-8")
    (out_dir / "proof.json").write_text(json.dumps(report.to_dict(), indent=2), encoding="utf-8")
    return report
