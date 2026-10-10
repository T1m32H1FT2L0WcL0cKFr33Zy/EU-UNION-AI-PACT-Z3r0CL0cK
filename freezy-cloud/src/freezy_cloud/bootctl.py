# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""bootctl — set the BIOS/UEFI connect-layer settings remotely via Redfish.

Works vendor-agnostically: discovers the vendor from the Redfish
ServiceRoot and resolves the correct Bios/Settings paths for Dell iDRAC,
HPE iLO, Lenovo XClarity, Supermicro/OpenBMC.

Credentials from env only: REDFISH_HOST, REDFISH_USER, REDFISH_PASS,
optional TLS_VERIFY=true|false|/path/to/ca.

Usage:
    PYTHONPATH=src python3 -m freezy_cloud bootctl --check
    PYTHONPATH=src python3 -m freezy_cloud bootctl --apply
"""

from __future__ import annotations

import argparse
import json
import os

try:
    import requests
    import urllib3
except ImportError:
    requests = None

# Common vendor hints detected from the ServiceRoot/OEM data.
VENDORS = {
    "dell":    {"systems_path": "/redfish/v1/Systems/System.Embedded.1",
                "attr_patch": "/redfish/v1/Systems/System.Embedded.1/Bios/Settings"},
    "hpe":     {"systems_path": "/redfish/v1/Systems/1",
                "attr_patch": "/redfish/v1/Systems/1/Bios/Settings"},
    "lenovo":  {"systems_path": "/redfish/v1/Systems/1",
                "attr_patch": "/redfish/v1/Systems/1/Bios/Settings"},
    "supermicro": {"systems_path": "/redfish/v1/Systems/1",
                   "attr_patch": "/redfish/v1/Systems/1/Bios/Settings"},
    "openbmc": {"systems_path": "/redfish/v1/Systems/system",
                "attr_patch": "/redfish/v1/Systems/system/Bios/Settings"},
}

# Redfish Bios attributes for the connect layer; names are the widely
# used DMTF/vendor spellings — unknown attributes are ignored server-side.
UEFI_BOOT_ATTRIBUTES = {
    "NetworkStack": "Enabled",
    "Ipv4PxeSupport": "Enabled",
    "Ipv6PxeSupport": "Enabled",
    "Ipv4HttpSupport": "Enabled",
    "Ipv6HttpSupport": "Enabled",
    "PxeDev1EnDis": "Enabled",
    "TpmSecurity": "On",
}

# Vendor-specific attribute spellings: first alias wins per vendor.
ATTR_ALIASES = {
    "dell": {"NetworkStack": "UEFINetworkStack", "PxeDev1EnDis": "PxeDev1EnDis"},
    "hpe": {"NetworkStack": "NetworkBootRetry", "TpmSecurity": "TpmState"},
    "lenovo": {"NetworkStack": "UEFI_PxeBoot"},
    "supermicro": {},
    "openbmc": {},
}


def _session():
    if requests is None:
        raise SystemExit("requests required: pip install requests")
    host = os.environ["REDFISH_HOST"].rstrip("/")
    auth = (os.environ["REDFISH_USER"], os.environ["REDFISH_PASS"])
    tls = os.getenv("TLS_VERIFY", "true").lower()
    verify = {"true": True, "false": False}.get(tls, tls)
    if verify is False:
        urllib3.disable_warnings()
    return host, auth, verify


def _detect_vendor(host, auth, verify) -> str:
    """Identify the BMC vendor from ServiceRoot + Manager data."""
    try:
        r = requests.get(f"{host}/redfish/v1", auth=auth, verify=verify,
                         timeout=10)
        r.raise_for_status()
        root = r.json()
        blob = json.dumps(root).lower()
        for name in VENDORS:
            if name in blob:
                return name
        # fallback: look at Manager member OEM/Vendor fields
        mgr = root.get("Managers", {}).get("@odata.id", "")
        if mgr:
            m = requests.get(f"{host}{mgr}", auth=auth, verify=verify,
                             timeout=10)
            blob = json.dumps(m.json()).lower()
            for name in VENDORS:
                if name in blob:
                    return name
    except Exception:
        pass
    return "generic"


def _system_uri(host, auth, verify, vendor) -> str:
    """Resolve the first ComputerSystem URI for the vendor."""
    if vendor in VENDORS:
        return VENDORS[vendor]["systems_path"]
    try:
        r = requests.get(f"{host}/redfish/v1/Systems", auth=auth,
                         verify=verify, timeout=10)
        members = r.json().get("Members", [])
        if members:
            return members[0]["@odata.id"]
    except Exception:
        pass
    return "/redfish/v1/Systems/System.Embedded.1"


def check() -> dict:
    """Read current BIOS attributes relevant to the connect layer."""
    host, auth, verify = _session()
    vendor = _detect_vendor(host, auth, verify)
    sys_uri = _system_uri(host, auth, verify, vendor)
    r = requests.get(f"{host}{sys_uri}/Bios", auth=auth, verify=verify,
                     timeout=10)
    r.raise_for_status()
    attrs = r.json().get("Attributes", {})
    return {"vendor": vendor, "system": sys_uri,
            "attributes": {k: attrs.get(k, "n/a")
                           for k in UEFI_BOOT_ATTRIBUTES}}


def apply() -> dict:
    """Queue the freezy connect-layer BIOS settings via Redfish."""
    host, auth, verify = _session()
    vendor = _detect_vendor(host, auth, verify)
    sys_uri = _system_uri(host, auth, verify, vendor)
    url = f"{host}{sys_uri}/Bios/Settings"
    aliases = ATTR_ALIASES.get(vendor, {})
    attrs = dict(UEFI_BOOT_ATTRIBUTES)
    for canonical, alias in aliases.items():
        if canonical in attrs:
            attrs[alias] = attrs.pop(canonical)
    body = {"Attributes": attrs,
            "@Redfish.SettingsApplyTime": {"ApplyTime": "OnReset"}}
    r = requests.patch(url, json=body, auth=auth, verify=verify,
                       timeout=15)
    return {"vendor": vendor, "system": sys_uri, "status": r.status_code,
            "applied": UEFI_BOOT_ATTRIBUTES,
            "note": "takes effect on next reset/reboot"}


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(prog="freezy_cloud.bootctl")
    ap.add_argument("--check", action="store_true",
                    help="read current values")
    ap.add_argument("--apply", action="store_true",
                    help="apply connect layer")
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
