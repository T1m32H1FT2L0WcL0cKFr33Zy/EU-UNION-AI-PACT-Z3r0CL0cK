# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Pure generators producing the Tinkerbell artifacts as dicts/strings.

All shapes mirror the Gemini chat log source material:
hardware.json, template.yaml (iPXE), rufio reboot template, docker-compose
stack (postgres/tink-server/tink-controller/boots/rufio) and the Rufio
Machine CR with ipmitool providerOptions.
"""

from __future__ import annotations

import json
from typing import Any

import yaml

from tinkerbell_proof.models import BmcConfig, HardwareSpec, ImageSpec

IMAGE2DISK = "quay.io/tinkerbell-actions/image2disk:v1.0.0"
RUFIO_ACTION = "quay.io/tinkerbell-actions/rufio:v1.0.0"


def hardware_definition(spec: HardwareSpec) -> dict:
    """hardware.json as in the log; bmc block only when spec.bmc is set."""
    net = spec.network
    interface = {
        "netmask": net.netmask,
        "dns": list(net.dns),
        "gateway": net.gateway,
        "ip": {
            "address": spec.ip,
            "netmask": net.netmask,
            "gateway": net.gateway,
        },
        "dhcp": {"mac": spec.mac, "ip": spec.ip},
    }
    metadata: dict[str, Any] = {
        "facility": {"facility_code": spec.facility_code},
        "ipxe": {"url": f"http://{spec.tinkerbell_ip}/boot.ipxe", "uuid": ""},
        "interfaces": [interface],
    }
    if spec.bmc is not None:
        metadata["bmc"] = {
            "ip": spec.bmc.ip,
            "mac": spec.bmc.mac,
            "username": spec.bmc.username,
            "password": spec.bmc.password,
        }
    return {
        "device": {
            "metadata": metadata,
            "network": {"interfaces": [{"dhcp": {"mac": spec.mac}}]},
        }
    }


def ipxe_template(
    spec: HardwareSpec,
    image: ImageSpec,
    name: str = "ubuntu-autoinstall",
    global_timeout: int = 3600,
) -> dict:
    return {
        "version": "0.1",
        "name": name,
        "global_timeout": global_timeout,
        "tasks": [
            {
                "name": "OS Installation via iPXE Kernel Boot",
                "worker": spec.mac,
                "actions": [
                    {
                        "name": "stream-kernel",
                        "image": IMAGE2DISK,
                        "timeout": 600,
                        "environment": {
                            "DEST_DISK": image.dest_disk,
                            "IMG_URL": image.url,
                            "COMPRESSED": "true" if image.compressed else "false",
                        },
                    }
                ],
            }
        ],
    }


def rufio_reboot_template(
    spec: HardwareSpec,
    image: ImageSpec,
    name: str = "rufio-reboot-provision",
    global_timeout: int = 3600,
) -> dict:
    def rufio(action_name: str, action: str) -> dict:
        return {
            "name": action_name,
            "image": RUFIO_ACTION,
            "timeout": 60,
            "environment": {"ACTION": action},
        }

    return {
        "version": "0.1",
        "name": name,
        "global_timeout": global_timeout,
        "tasks": [
            {
                "name": "BMC Power Control und Betriebssystem-Bereitstellung",
                "worker": spec.mac,
                "actions": [
                    rufio("power-off", "poweroff"),
                    rufio("set-boot-device", "pxe"),
                    rufio("power-on", "poweron"),
                    {
                        "name": "stream-os-image",
                        "image": IMAGE2DISK,
                        "timeout": 600,
                        "environment": {
                            "DEST_DISK": image.dest_disk,
                            "IMG_URL": image.url,
                            "COMPRESSED": "true" if image.compressed else "false",
                        },
                    },
                ],
            }
        ],
    }


def machine_manifest(
    name: str,
    bmc: BmcConfig,
    secret_name: str,
    cipher_suite: int | None = None,
    insecure_tls: bool = True,
    namespace: str = "default",
) -> dict:
    connection: dict[str, Any] = {
        "host": bmc.ip,
        "insecureTLS": insecure_tls,
        "authSecretRef": {"name": secret_name, "namespace": namespace},
    }
    if cipher_suite is not None:
        connection["providerOptions"] = {"ipmitool": {"port": 623, "cipherSuite": cipher_suite}}
    return {
        "apiVersion": "bmc.tinkerbell.org/v1alpha1",
        "kind": "Machine",
        "metadata": {"name": name, "namespace": namespace},
        "spec": {"connection": connection},
    }


def docker_compose(
    tinkerbell_ip: str,
    db_password: str,
    with_rufio: bool = True,
    subnet: str = "192.168.1.0/24",
) -> dict:
    services: dict[str, Any] = {
        "postgres": {
            "image": "postgres:15-alpine",
            "container_name": "tinkerbell-postgres",
            "environment": {
                "POSTGRES_DB": "tink",
                "POSTGRES_USER": "tink",
                "POSTGRES_PASSWORD": db_password,
            },
            "ports": ["5432:5432"],
            "volumes": ["pgdata:/var/lib/postgresql/data"],
            "networks": ["tink-net"],
            "healthcheck": {
                "test": ["CMD-SHELL", "pg_isready -U tink -d tink"],
                "interval": "5s",
                "timeout": "5s",
                "retries": 5,
            },
        },
        "tink-server": {
            "image": "quay.io/tinkerbell/tink-server:latest",
            "container_name": "tinkerbell-server",
            "command": ["--log-level=debug"],
            "environment": [
                f"TINKERBELL_IP={tinkerbell_ip}",
                "DB_HOST=postgres",
                "DB_PORT=5432",
                "DB_NAME=tink",
                "DB_USER=tink",
                f"DB_PASSWORD={db_password}",
                "DB_SSL_MODE=disable",
            ],
            "ports": ["42113:42113", "42114:42114"],
            "depends_on": {"postgres": {"condition": "service_healthy"}},
            "networks": ["tink-net"],
        },
        "tink-controller": {
            "image": "quay.io/tinkerbell/tink-controller:latest",
            "container_name": "tinkerbell-controller",
            "environment": [
                f"TINKERBELL_IP={tinkerbell_ip}",
                "TINK_SERVER=tink-server:42113",
            ],
            "depends_on": ["tink-server"],
            "networks": ["tink-net"],
        },
        "boots": {
            "image": "quay.io/tinkerbell/boots:latest",
            "container_name": "tinkerbell-boots",
            "environment": [
                f"TINKERBELL_IP={tinkerbell_ip}",
                "DATA_MODEL_VERSION=v2",
                "TINK_SERVER=tink-server:42113",
                "BOOTS_LOG_LEVEL=debug",
                "SYSLOG_ADDR=0.0.0.0:514",
            ],
            "ports": ["67:67/udp", "69:69/udp", "80:80", "514:514/udp"],
            "depends_on": ["tink-server"],
            "networks": ["tink-net"],
            "cap_add": ["NET_ADMIN", "NET_RAW"],
        },
    }
    if with_rufio:
        services["rufio"] = {
            "image": "quay.io/tinkerbell/rufio:latest",
            "container_name": "tinkerbell-rufio",
            "environment": [
                "TINK_SERVER=tink-server:42113",
                "RUFIO_LOG_LEVEL=debug",
            ],
            "depends_on": ["tink-server"],
            "networks": ["tink-net"],
        }
    return {
        "services": services,
        "volumes": {"pgdata": None},
        "networks": {
            "tink-net": {
                "driver": "bridge",
                "ipam": {"config": [{"subnet": subnet}]},
            }
        },
    }


def to_yaml(obj: Any) -> str:
    return yaml.safe_dump(obj, sort_keys=False)


def to_json(obj: Any) -> str:
    return json.dumps(obj, indent=2)
