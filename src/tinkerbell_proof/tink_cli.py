# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Thin wrapper around the ``tink`` CLI.

Builds the exact argv used in the Gemini chat log scripts. With
``dry_run=True`` the argv is returned without executing anything.
"""

from __future__ import annotations

import subprocess
from dataclasses import dataclass
from pathlib import Path
from typing import Callable


@dataclass
class CommandResult:
    argv: list[str]
    returncode: int
    stdout: str
    stderr: str
    executed: bool


Runner = Callable[..., subprocess.CompletedProcess]


class TinkClient:
    def __init__(self, runner: Runner = subprocess.run, dry_run: bool = False) -> None:
        self._runner = runner
        self.dry_run = dry_run

    def _run(self, argv: list[str]) -> CommandResult:
        if self.dry_run:
            return CommandResult(argv, 0, "", "", executed=False)
        proc = self._runner(argv, capture_output=True, text=True)
        return CommandResult(argv, proc.returncode, proc.stdout, proc.stderr, executed=True)

    def hardware_create(self, path: str | Path) -> CommandResult:
        return self._run(["tink", "hardware", "create", "-f", str(path)])

    def template_create(self, path: str | Path) -> CommandResult:
        return self._run(["tink", "template", "create", "-P", "-t", str(path)])

    def workflow_create(self, hardware_id: str, template_id: str) -> CommandResult:
        return self._run(
            [
                "tink",
                "workflow",
                "create",
                "--hardware",
                hardware_id,
                "--template-id",
                template_id,
            ]
        )

    def workflow_list(self) -> CommandResult:
        return self._run(["tink", "workflow", "list"])

    def hardware_get(self, mac: str) -> CommandResult:
        return self._run(["tink", "hardware", "get", "--mac", mac])
