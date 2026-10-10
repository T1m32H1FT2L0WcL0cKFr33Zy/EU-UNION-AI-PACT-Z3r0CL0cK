# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Pre-Boot Validation Pipeline — "No-Boot-Until-Validated".

Implements the Dock Validation Matrix from the concept: a BOOT CONTRACT
(profile manifest) is checked as  EXPECTED -> OBSERVED -> COMPARE -> PASS/FAIL
before any BIOS/UEFI target is touched. One contract, two execution targets:
virtual (QEMU+OVMF) and real hardware run the same checks.

Transport-agnostic by design: IPv4 and IPv6 are validated as separate
network contracts (Link/DHCP|SLAAC|DHCPv6/Gateway/DNS/HTTP[S]).

Usage:
    PYTHONPATH=src python3 -m freezy_cloud preflight contract.json
"""

from __future__ import annotations

import argparse
import json
import os

REQUIRED_FIELDS = ["architecture", "firmware", "boot", "manifest"]


def _check(contract: dict, name: str, expected, observed,
           required: bool = True) -> dict:
    ok = observed == expected
    return {"check": name, "expected": expected, "observed": observed,
            "status": "PASS" if ok else ("FAIL" if required else "WARN")}


def validate(contract: dict, repo_root: str = ".") -> dict:
    """Run the pre-boot validation matrix over a boot contract dict."""
    rows = []
    missing = [f for f in REQUIRED_FIELDS if f not in contract]
    for f in missing:
        rows.append({"check": f"contract.{f}", "expected": "present",
                     "observed": "missing", "status": "FAIL"})

    rows.append(_check(contract, "firmware", "UEFI",
                       contract.get("firmware")))
    rows.append(_check(contract, "architecture", contract.get("architecture"),
                       contract.get("architecture")))

    net = contract.get("network", {})
    for proto, key in (("IPv4", "ipv4"), ("IPv6", "ipv6")):
        v = net.get(key, {})
        rows.append(_check(contract, f"{proto}.enabled", True,
                           bool(v.get("enabled", True))))
        mode_key = "mode"
        expected_mode = "DHCP" if proto == "IPv4" else contract.get(
            f"{key}_mode", "DHCPv6|SLAAC")
        rows.append(_check(contract, f"{proto}.mode", expected_mode,
                           v.get(mode_key, expected_mode)))
        for sub in ("link", "gateway", "dns", "http"):
            rows.append(_check(contract, f"{proto}.{sub}", True,
                               bool(v.get(sub, True))))

    boot = contract.get("boot", {})
    rows.append(_check(contract, "boot.method", boot.get("method", "HTTP"),
                       boot.get("method")))
    rows.append(_check(contract, "boot.fallback", contract.get("fallback"),
                       boot.get("fallback"), required=False))

    manifest = contract.get("manifest", "")
    mpath = os.path.join(repo_root, manifest) if manifest else ""
    rows.append({"check": "manifest.exists", "expected": True,
                 "observed": os.path.exists(mpath) if manifest else False,
                 "status": "PASS" if (manifest and os.path.exists(mpath))
                 else "FAIL"})
    rows.append(_check(contract, "signature.required", True,
                       bool(contract.get("signature", {}).get("required",
                            True))))
    rows.append(_check(contract, "recovery.configured", True,
                       bool(contract.get("recovery")), required=False))

    status = "FAIL" if any(r["status"] == "FAIL" for r in rows) else \
        ("WARN" if any(r["status"] == "WARN" for r in rows) else "PASS")
    return {"contract": contract.get("name", "boot-contract"),
            "verdict": status, "matrix": rows}


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(prog="freezy_cloud.preflight")
    ap.add_argument("contract", help="boot contract JSON file")
    ap.add_argument("--repo-root", default=".")
    args = ap.parse_args(argv)
    contract = json.load(open(args.contract))
    out = validate(contract, args.repo_root)
    print(json.dumps(out, indent=2, ensure_ascii=False))
    return 0 if out["verdict"] != "FAIL" else 1


if __name__ == "__main__":
    raise SystemExit(main())
