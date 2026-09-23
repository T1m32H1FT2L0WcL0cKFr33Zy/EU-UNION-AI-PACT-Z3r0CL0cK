"""bootctl — set the BIOS/UEFI connect-layer settings remotely via Redfish.

The BIOS connect layer (UEFI Network Stack, IPv4+IPv6 PXE/HTTP, boot
order, TPM) can be configured without the BIOS GUI on any machine with a
BMC exposing Redfish — Dell iDRAC, HPE iLO, Lenovo XClarity, Supermicro.
This tool posts the freezy boot contract to /redfish/v1/Systems and
/CompositionService endpoints.

Credentials come from env only: REDFISH_HOST, REDFISH_USER, REDFISH_PASS,
optional TLS_VERIFY=true|false|/path/to/ca.

Usage:
    PYTHONPATH=src python3 -m freezy_cloud bootctl --check
    PYTHONPATH=src python3 -m freezy_cloud bootctl --apply
"""

from __future__ import annotations

import argparse
import json
import os
import sys

try:
    import requests
    import urllib3
except ImportError:
    requests = None

UEFI_BOOT_ATTRIBUTES = {
    # Redfish Bios attribute names vary per vendor; these are the common
    # Dell/iDRAC and generic names for the connect layer.
    "NetworkStack": "Enabled",
    "Ipv4PxeSupport": "Enabled",
    "Ipv6PxeSupport": "Enabled",
    "Ipv4HttpSupport": "Enabled",
    "Ipv6HttpSupport": "Enabled",
    "PxeDev1EnDis": "Enabled",
    "TpmSecurity": "On",
}


def _client():
    if requests is None:
        raise SystemExit("requests required: pip install requests")
    host = os.environ["REDFISH_HOST"].rstrip("/")
    auth = (os.environ["REDFISH_USER"], os.environ["REDFISH_PASS"])
    tls = os.getenv("TLS_VERIFY", "true").lower()
    verify = {"true": True, "false": False}.get(tls, tls)
    if verify is False:
        urllib3.disable_warnings()
    return host, auth, verify


def check() -> dict:
    """Read current BIOS attributes relevant to the connect layer."""
    host, auth, verify = _client()
    r = requests.get(f"{host}/redfish/v1/Systems/System.Embedded.1/Bios",
                     auth=auth, verify=verify, timeout=10)
    r.raise_for_status()
    attrs = r.json().get("Attributes", {})
    return {k: attrs.get(k, "n/a") for k in UEFI_BOOT_ATTRIBUTES}


def apply() -> dict:
    """Queue the freezy connect-layer BIOS settings via Redfish."""
    host, auth, verify = _client()
    url = (f"{host}/redfish/v1/Systems/System.Embedded.1/Bios/Settings")
    body = {"Attributes": UEFI_BOOT_ATTRIBUTES,
            "@Redfish.SettingsApplyTime": {"ApplyTime": "OnReset"}}
    r = requests.patch(url, json=body, auth=auth, verify=verify,
                       timeout=15)
    return {"status": r.status_code, "applied": UEFI_BOOT_ATTRIBUTES,
            "note": "takes effect on next reset/reboot"}


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(prog="freezy_cloud.bootctl")
    ap.add_argument("--check", action="store_true", help="read current values")
    ap.add_argument("--apply", action="store_true", help="apply connect layer")
    args = ap.parse_args(argv)
    if args.check:
        out = check()
    elif args.apply:
        out = apply()
    else:
        ap.error("pass --check or --apply")
    print(json.dumps(out, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
