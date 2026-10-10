# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""CLI for the Tinkerbell function-proof tool."""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

from tinkerbell_proof.diagnostics import BmcDiagnostics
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
from tinkerbell_proof.notify import notifier_from_env
from tinkerbell_proof.proof import run_proof
from tinkerbell_proof.tink_cli import TinkClient


def _env_secret(var: str | None) -> str | None:
    if var is None:
        return None
    value = os.environ.get(var)
    if value is None:
        raise SystemExit(f"environment variable {var} is not set")
    return value


def _emit(obj: dict, fmt: str) -> None:
    print(to_json(obj) if fmt == "json" else to_yaml(obj), end="")


def _spec_from_args(a: argparse.Namespace) -> HardwareSpec:
    bmc = None
    if a.bmc_ip and a.bmc_mac:
        bmc = BmcConfig(
            ip=a.bmc_ip,
            mac=a.bmc_mac,
            username=a.bmc_user or "admin",
            password=_env_secret(a.bmc_password_env) or "",
        )
    return HardwareSpec(
        mac=a.mac,
        ip=a.ip,
        facility_code=a.facility,
        tinkerbell_ip=a.tinkerbell_ip,
        bmc=bmc,
    )


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(prog="tinkerbell_proof", description=__doc__)
    sub = p.add_subparsers(dest="cmd", required=True)

    hw = sub.add_parser("hardware")
    hw.add_argument("--mac", required=True)
    hw.add_argument("--ip", required=True)
    hw.add_argument("--facility", default="onprem")
    hw.add_argument("--tinkerbell-ip", default="192.168.1.100")
    hw.add_argument("--bmc-ip")
    hw.add_argument("--bmc-mac")
    hw.add_argument("--bmc-user")
    hw.add_argument("--bmc-password-env")
    hw.add_argument("--format", choices=["json", "yaml"], default="json")

    tpl = sub.add_parser("template")
    tpl.add_argument("kind", choices=["ipxe", "rufio"])
    tpl.add_argument("--mac", required=True)
    tpl.add_argument("--ip", required=True)
    tpl.add_argument("--img-url", required=True)
    tpl.add_argument("--dest-disk", default="/dev/sda")
    tpl.add_argument("--tinkerbell-ip", default="192.168.1.100")
    tpl.add_argument("--facility", default="onprem")
    tpl.add_argument("--bmc-ip")
    tpl.add_argument("--bmc-mac")
    tpl.add_argument("--bmc-user")
    tpl.add_argument("--bmc-password-env")
    tpl.add_argument("--format", choices=["json", "yaml"], default="yaml")

    comp = sub.add_parser("compose")
    comp.add_argument("--tinkerbell-ip", required=True)
    comp.add_argument("--db-password-env", required=True)
    comp.add_argument("--no-rufio", action="store_true")
    comp.add_argument("--format", choices=["json", "yaml"], default="yaml")

    mac = sub.add_parser("machine")
    mac.add_argument("--name", required=True)
    mac.add_argument("--bmc-ip", required=True)
    mac.add_argument("--bmc-mac", required=True)
    mac.add_argument("--secret-name", required=True)
    mac.add_argument("--cipher-suite", type=int)
    mac.add_argument("--format", choices=["json", "yaml"], default="yaml")

    diag = sub.add_parser("diagnose")
    diag.add_argument("bmc_ip")
    diag.add_argument("--user")
    diag.add_argument("--password-env")

    prf = sub.add_parser("proof")
    prf.add_argument("--out", type=Path, required=True)
    prf.add_argument("--mac", default="AA:BB:CC:DD:EE:FF")
    prf.add_argument("--ip", default="192.168.1.50")
    prf.add_argument("--img-url", default="http://192.168.1.100/ubuntu-autoinstall.raw.gz")
    prf.add_argument("--tinkerbell-ip", default="192.168.1.100")
    prf.add_argument("--db-password-env")

    reg = sub.add_parser("register")
    reg.add_argument("--hardware-json", type=Path, required=True)
    reg.add_argument("--template-yaml", type=Path, required=True)
    reg.add_argument("--dry-run", action="store_true")

    a = p.parse_args(argv)

    try:
        if a.cmd == "hardware":
            _emit(hardware_definition(_spec_from_args(a)), a.format)
            return 0

        if a.cmd == "template":
            spec = _spec_from_args(a)
            image = ImageSpec(url=a.img_url, dest_disk=a.dest_disk)
            obj = (
                ipxe_template(spec, image)
                if a.kind == "ipxe"
                else rufio_reboot_template(spec, image)
            )
            _emit(obj, a.format)
            return 0

        if a.cmd == "compose":
            password = _env_secret(a.db_password_env)
            assert password is not None  # _env_secret exits when unset
            _emit(
                docker_compose(a.tinkerbell_ip, password, with_rufio=not a.no_rufio),
                a.format,
            )
            return 0

        if a.cmd == "machine":
            bmc = BmcConfig(ip=a.bmc_ip, mac=a.bmc_mac, username="", password="")
            _emit(
                machine_manifest(a.name, bmc, a.secret_name, cipher_suite=a.cipher_suite),
                a.format,
            )
            return 0

        if a.cmd == "diagnose":
            results = BmcDiagnostics().run_all(
                a.bmc_ip, user=a.user, password=_env_secret(a.password_env)
            )
            rc = 0
            for r in results:
                status = "SKIP" if r.skipped else ("PASS" if r.ok else "FAIL")
                if not r.ok and not r.skipped:
                    rc = 1
                print(f"{status} {r.check}: {r.detail}")
            return rc

        if a.cmd == "proof":
            spec = HardwareSpec(mac=a.mac, ip=a.ip, tinkerbell_ip=a.tinkerbell_ip)
            image = ImageSpec(url=a.img_url)
            db_password = _env_secret(a.db_password_env) or "changeme-proof"
            report = run_proof(a.out, spec, image, db_password, notifier_from_env())
            print(f"proof {'OK' if report.ok else 'FAILED'} -> {a.out}")
            for s in report.steps:
                mark = "PASS" if s.ok else "FAIL"
                print(f"{mark} {s.name}: {s.detail}")
            return 0 if report.ok else 1

        if a.cmd == "register":
            client = TinkClient(dry_run=a.dry_run)
            rc = 0
            for result in (
                client.hardware_create(a.hardware_json),
                client.template_create(a.template_yaml),
            ):
                print(("DRY " if not result.executed else "") + " ".join(result.argv))
                rc |= result.returncode
            return rc
    except ValueError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
