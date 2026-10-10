# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
from __future__ import annotations

import json
import os
import tempfile
from pathlib import Path

import yaml

from tinkerbell_reference.checks import run_all_checks
from tinkerbell_reference.kubectl_fake import main
from tinkerbell_reference.runner import run_script


def test_kubectl_fake_apply_get_roundtrip(capsys) -> None:
    with tempfile.TemporaryDirectory() as directory:
        state = Path(directory) / "state"
        manifest = Path(directory) / "hardware.yaml"
        manifest.write_text(
            yaml.safe_dump(
                {
                    "apiVersion": "tinkerbell.org/v1alpha1",
                    "kind": "Hardware",
                    "metadata": {"name": "node", "namespace": "tinkerbell"},
                }
            ),
            encoding="utf-8",
        )
        old = os.environ.get("TINKERBELL_FAKE_STATE")
        os.environ["TINKERBELL_FAKE_STATE"] = str(state)
        try:
            assert main(["apply", "-f", str(manifest)]) == 0
            assert main(["get", "hardware", "node", "-n", "tinkerbell", "-o", "yaml"]) == 0
            assert "state: Provisioned" in capsys.readouterr().out
            calls = (state / "calls.jsonl").read_text(encoding="utf-8").splitlines()
            assert json.loads(calls[0])["mutating"] is True
        finally:
            if old is None:
                os.environ.pop("TINKERBELL_FAKE_STATE", None)
            else:
                os.environ["TINKERBELL_FAKE_STATE"] = old


def test_kubectl_fake_rejects_unsupported(capsys) -> None:
    with tempfile.TemporaryDirectory() as directory:
        os.environ["TINKERBELL_FAKE_STATE"] = directory
        try:
            assert main(["version"]) == 2
            assert "fake kubectl: unsupported" in capsys.readouterr().err
        finally:
            os.environ.pop("TINKERBELL_FAKE_STATE", None)


def test_full_proof_passes() -> None:
    checks = run_all_checks(Path(__file__).resolve().parents[1])
    assert checks
    assert all(check.passed for check in checks), checks


def test_safety_stop() -> None:
    result = run_script("apply")
    assert result.returncode == 1
    assert "Sicherheitsstopp" in result.stderr
    assert not any(call["mutating"] for call in result.calls)
