# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Validated dataclasses describing a Tinkerbell provisioning target."""

from __future__ import annotations

import ipaddress
import re
from dataclasses import dataclass, field

MAC_RE = re.compile(r"^([0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}$")


def _check_mac(mac: str) -> None:
    if not MAC_RE.match(mac):
        raise ValueError(f"invalid MAC address: {mac!r}")


def _check_ip(ip: str) -> None:
    try:
        ipaddress.IPv4Address(ip)
    except ipaddress.AddressValueError as exc:
        raise ValueError(f"invalid IPv4 address: {ip!r}") from exc


@dataclass
class NetworkConfig:
    netmask: str = "255.255.255.0"
    gateway: str = "192.168.1.1"
    dns: tuple[str, ...] = ("1.1.1.1", "8.8.8.8")

    def __post_init__(self) -> None:
        _check_ip(self.netmask)
        _check_ip(self.gateway)
        for server in self.dns:
            _check_ip(server)


@dataclass
class BmcConfig:
    ip: str
    mac: str
    username: str
    password: str

    def __post_init__(self) -> None:
        _check_ip(self.ip)
        _check_mac(self.mac)


@dataclass
class HardwareSpec:
    mac: str
    ip: str
    facility_code: str = "onprem"
    tinkerbell_ip: str = "192.168.1.100"
    network: NetworkConfig = field(default_factory=NetworkConfig)
    bmc: BmcConfig | None = None

    def __post_init__(self) -> None:
        _check_mac(self.mac)
        _check_ip(self.ip)
        _check_ip(self.tinkerbell_ip)


@dataclass
class ImageSpec:
    url: str
    dest_disk: str = "/dev/sda"
    compressed: bool = True
