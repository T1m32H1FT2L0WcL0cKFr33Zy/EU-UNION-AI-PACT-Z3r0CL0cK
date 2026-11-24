# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Safe API credential summary and decoupled-bundle extraction."""

from __future__ import annotations

import base64
import io
import json
import os
import re
import zipfile
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

__all__ = [
    "ApiCredentials",
    "configured_services",
    "decode_omway_bundle",
    "get_credential",
    "load_credentials",
]

_KNOWN_SERVICES = (
    "API_FINANCE_OMWAY",
    "API_HUB_Session_and_Connection_Download_API",
    "ANTHROPIC_API_KEY",
    "HolySacredSeeNextcloud",
    "Nextcloud_URL",
    "IONOS_Trusted_Orbits_Codex_MaiL",
    "nextcloud_dav",
    "Nexcloud_HolyThreeKings",
    "DOCKER_HUB_TOKEN",
    "infisical_APIs",
    "SNAPSHOT_SCRIPT",
    "SNAPSHOT_SYNC_SCRIPT",
)
_DECOUPLED_NAME_MARKERS = (
    "deutsche boerse",
    "deutsche-boerse",
    "deutsche börse",
    "eurex",
    "clearstream",
    "xetra",
)
_DECOUPLED_SHORT_CODES = re.compile(r"(?<![A-Za-z0-9_])(?:T2S|T7|D7)(?![A-Za-z0-9_])")


def _project_root() -> Path:
    return Path(__file__).resolve().parents[2]


def _load_dotenv(path: Path) -> None:
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip("\"'"))


def _is_decoupled(name: str) -> bool:
    lowered = name.casefold()
    normalized = re.sub(r"[_-]+", " ", lowered)
    if any(marker in lowered or marker in normalized for marker in _DECOUPLED_NAME_MARKERS):
        return True
    return bool(_DECOUPLED_SHORT_CODES.search(name))


@dataclass
class ApiCredentials:
    """Summary of configured services; secret values are never stored."""

    omway_configured: bool = False
    services: dict[str, bool] = field(default_factory=dict)
    omway_files: list[str] = field(default_factory=list)
    skipped_count: int = 0

    @classmethod
    def from_environment(cls) -> ApiCredentials:
        omway = os.environ.get("API_FINANCE_OMWAY", "")
        services = {name: bool(os.environ.get(name)) for name in _KNOWN_SERVICES}
        result = cls(bool(omway), services)
        if omway:
            decoded = decode_omway_bundle(omway, _project_root() / ".secrets")
            result.omway_files = decoded["files"]
            result.skipped_count = int(decoded["skipped_count"])
        return result

    @classmethod
    def default(cls) -> ApiCredentials:
        _load_dotenv(_project_root() / ".env")
        return cls.from_environment()

    def summary(self) -> str:
        configured = sum(self.services.values())
        return (
            f"API credentials: {configured} services configured, "
            f"{self.skipped_count} decoupled entries skipped"
        )


def load_credentials() -> ApiCredentials:
    return ApiCredentials.default()


def get_credential(name: str) -> str | None:
    load_credentials()
    return os.environ.get(name)


def configured_services() -> dict[str, bool]:
    return ApiCredentials.default().services


def decode_omway_bundle(
    bundle_b64: str | None = None, output_dir: Path | None = None
) -> dict[str, Any]:
    """Decode a bundle while skipping decoupled entries without naming them."""

    output_dir = output_dir or (_project_root() / ".secrets")
    result: dict[str, Any] = {"files": [], "errors": [], "skipped_count": 0}
    bundle_b64 = bundle_b64 if bundle_b64 is not None else os.environ.get("API_FINANCE_OMWAY", "")
    if not bundle_b64:
        result["errors"].append("API_FINANCE_OMWAY not set")
        return result
    try:
        data = base64.b64decode(bundle_b64, validate=True)
    except Exception as exc:
        result["errors"].append(f"base64 decode failed: {exc}")
        return result
    if data.startswith(b"PK"):
        try:
            with zipfile.ZipFile(io.BytesIO(data)) as archive:
                for info in archive.infolist():
                    if info.is_dir():
                        continue
                    if _is_decoupled(Path(info.filename).name):
                        result["skipped_count"] += 1
                        continue
                    target = output_dir / Path(info.filename).name
                    target.parent.mkdir(parents=True, exist_ok=True)
                    target.write_bytes(archive.read(info))
                    result["files"].append(str(target.relative_to(output_dir.parent)))
            return result
        except Exception as exc:
            result["errors"].append(f"zip extraction failed: {exc}")
            return result
    try:
        parsed = json.loads(data)
    except Exception:
        parsed = None
    if isinstance(parsed, dict):
        for key, value in parsed.items():
            if not isinstance(value, str):
                continue
            if _is_decoupled(key):
                result["skipped_count"] += 1
                continue
            safe_key = re.sub(r"[^A-Za-z0-9._-]", "_", Path(key).name).strip(".")
            if not safe_key:
                result["errors"].append(f"invalid bundle key skipped: {key!r}")
                continue
            resolved_out = output_dir.resolve()
            target = (resolved_out / f"{safe_key}.txt").resolve()
            if resolved_out not in target.parents:
                result["errors"].append(f"path traversal blocked for key: {key!r}")
                continue
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(value, encoding="utf-8")
            result["files"].append(str(target.relative_to(resolved_out.parent)))
        return result
    target = output_dir / "API_FINANCE_OMWAY.txt"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)
    result["files"].append(str(target.relative_to(output_dir.parent)))
    return result
