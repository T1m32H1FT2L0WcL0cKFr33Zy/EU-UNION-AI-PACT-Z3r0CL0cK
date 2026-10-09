"""API credential loader for Finance Systems Compliance.

Loads credentials from environment variables or a project-level ``.env`` file.
The ``API_FINANCE_OMWAY`` bundle can be base64-decoded into the ``.secrets/``
directory.  Secret values are never serialised; only configured flags and
decoded file names are exposed.
"""

from __future__ import annotations

import base64
import io
import json
import os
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


_KNOWN_SERVICES = [
    "API_FINANCE_OMWAY",
    "API_HUB_Session_and_Connection_Download_API",
    "ANTHROPIC_API_KEY",
    "HolySacredSeeNextcloud",
    "Nextcloud_URL",
    "nextcloud_dav",
    "Nexcloud_HolyThreeKings",
    "dckr_pat_8dBN7_I3dXSS2O276D2JR2P_zhs",
    "infisical_APIs",
    "IONOS_Trusted_Orbits_Codex_MaiL",
    "SNAPSHOT_SCRIPT",
    "SNAPSHOT_SYNC_SCRIPT",
]


def _project_root() -> Path:
    return Path(__file__).resolve().parent.parent.parent


def _load_dotenv(path: Path) -> None:
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        key = key.strip()
        if key and key not in os.environ:
            os.environ.setdefault(key, value.strip().strip('"').strip("'"))


def load_credentials() -> ApiCredentials:
    """Return a credential summary populated from the environment.

    The project-level ``.env`` file is parsed, but existing environment
    variables always take precedence.
    """
    return ApiCredentials.default()


def get_credential(name: str) -> str | None:
    """Return a single credential by environment variable name."""
    load_credentials()
    return os.environ.get(name)


@dataclass
class ApiCredentials:
    """Summary of configured API credentials; no secret values are stored."""

    omway_configured: bool = False
    services: dict[str, bool] = field(default_factory=dict)
    omway_files: list[str] = field(default_factory=list)

    @classmethod
    def from_environment(cls) -> ApiCredentials:
        """Return a credential summary from the current environment variables."""
        omway = os.environ.get("API_FINANCE_OMWAY")
        services = {name: bool(os.environ.get(name)) for name in _KNOWN_SERVICES}
        creds = cls(
            omway_configured=bool(omway),
            services=services,
        )
        if omway:
            try:
                decoded = decode_omway_bundle(omway, output_dir=_project_root() / ".secrets")
                creds.omway_files = decoded.get("files", [])
            except Exception:
                pass
        return creds

    @classmethod
    def default(cls) -> ApiCredentials:
        """Return a credential summary, loading ``.env`` first."""
        env_path = _project_root() / ".env"
        _load_dotenv(env_path)
        return cls.from_environment()

    def summary(self) -> str:
        """Return a short status summary without revealing values."""
        configured = [name for name, status in self.services.items() if status]
        return "API credentials configured for {} services".format(len(configured))


def configured_services() -> dict[str, bool]:
    """Return a map of known service names to configured status."""
    return load_credentials().services


def decode_omway_bundle(
    bundle_b64: str | None = None,
    output_dir: Path | None = None,
) -> dict[str, Any]:
    """Decode the ``API_FINANCE_OMWAY`` base64 bundle into ``output_dir``.

    The bundle may be a zip archive, a JSON map of filenames to contents, or
    an opaque text blob.  In all cases only file names are returned; values
    are written to disk under ``output_dir`` and are not returned.
    """
    if bundle_b64 is None:
        bundle_b64 = os.environ.get("API_FINANCE_OMWAY") or ""
    output_dir = output_dir or (_project_root() / ".secrets")
    output_dir.mkdir(parents=True, exist_ok=True)

    result: dict[str, Any] = {"files": [], "errors": []}
    if not bundle_b64:
        result["errors"].append("API_FINANCE_OMWAY not set")
        return result

    try:
        data = base64.b64decode(bundle_b64, validate=True)
    except Exception as exc:
        result["errors"].append("base64 decode failed: {}".format(exc))
        return result

    if data.startswith(b"PK"):
        try:
            z = zipfile.ZipFile(io.BytesIO(data))
            for name in z.namelist():
                if name.endswith("/"):
                    continue
                target = output_dir / name
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(z.read(name))
                result["files"].append(str(target.relative_to(output_dir.parent)))
            return result
        except Exception as exc:
            result["errors"].append("zip extraction failed: {}".format(exc))

    try:
        parsed = json.loads(data)
        if isinstance(parsed, dict):
            for key, value in parsed.items():
                if isinstance(value, str):
                    target = output_dir / "{}.txt".format(key)
                    target.write_text(value, encoding="utf-8")
                    result["files"].append(str(target.relative_to(output_dir.parent)))
            return result
    except Exception:
        pass

    target = output_dir / "API_FINANCE_OMWAY.txt"
    target.write_bytes(data)
    result["files"].append(str(target.relative_to(output_dir.parent)))
    return result
