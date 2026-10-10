# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""BMC reachability diagnostics with an injectable command runner.

Mirrors the debug-bmc.sh script from the log: ping, IPMI/Redfish port
checks and an optional ``ipmitool power status`` test. Passwords are only
ever passed to the spawned process argv, never logged or stored in the
returned results.
"""

from __future__ import annotations

import shutil
import socket
import subprocess
from dataclasses import dataclass
from typing import Callable, Sequence

Runner = Callable[..., subprocess.CompletedProcess]


@dataclass
class DiagResult:
    check: str
    ok: bool
    detail: str
    skipped: bool = False


def _default_runner(argv: Sequence[str]) -> subprocess.CompletedProcess:
    return subprocess.run(argv, capture_output=True, text=True, timeout=10)


class BmcDiagnostics:
    def __init__(self, runner: Runner = _default_runner) -> None:
        self._runner = runner

    def ping(self, ip: str, runner: Runner | None = None) -> DiagResult:
        run = runner or self._runner
        argv = ["ping", "-c", "3", "-W", "2", ip]
        try:
            proc = run(argv)
        except Exception as exc:  # runner failure (missing ping, timeout)
            return DiagResult("ping", False, f"error: {exc}")
        ok = proc.returncode == 0
        return DiagResult(
            "ping", ok, "reachable" if ok else (proc.stderr or proc.stdout).strip() or "no reply"
        )

    def port_open(self, ip: str, port: int, timeout: float = 2.0) -> DiagResult:
        try:
            with socket.create_connection((ip, port), timeout=timeout):
                return DiagResult(f"port-{port}", True, "open")
        except OSError as exc:
            return DiagResult(f"port-{port}", False, f"closed: {exc}")

    def ipmi_power_status(
        self, ip: str, user: str, password: str, runner: Runner | None = None
    ) -> DiagResult:
        if shutil.which("ipmitool") is None:
            return DiagResult("ipmi-power-status", True, "ipmitool not installed", skipped=True)
        run = runner or self._runner
        argv = [
            "ipmitool",
            "-I",
            "lanplus",
            "-H",
            ip,
            "-U",
            user,
            "-P",
            password,
            "power",
            "status",
        ]
        try:
            proc = run(argv)
        except Exception as exc:
            return DiagResult("ipmi-power-status", False, f"error: {exc}")
        ok = proc.returncode == 0
        detail = proc.stdout.strip() if ok else (proc.stderr or proc.stdout).strip() or "failed"
        return DiagResult("ipmi-power-status", ok, detail)

    def run_all(
        self, ip: str, user: str | None = None, password: str | None = None
    ) -> list[DiagResult]:
        results = [self.ping(ip)]
        for port in (623, 443):
            results.append(self.port_open(ip, port))
        if user is not None and password is not None:
            results.append(self.ipmi_power_status(ip, user, password))
        else:
            results.append(
                DiagResult("ipmi-power-status", True, "no credentials supplied", skipped=True)
            )
        return results
