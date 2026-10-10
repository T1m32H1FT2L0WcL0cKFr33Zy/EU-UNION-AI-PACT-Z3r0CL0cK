# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Architektur-Katalog: Parser und Validierung des Compliance-Manifests.

Der Katalog ist die Single Source of Truth. Jeder Datenstrom traegt sein
vollstaendiges regulatorisches Profil; der Orchestrierer darf keinerlei
Konfiguration aus anderen Quellen beziehen.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import yaml

__all__ = [
    "ALLOWED_CLASSIFICATIONS",
    "ALLOWED_FRAMEWORKS",
    "ALLOWED_PROOFS",
    "ALLOWED_PROTOCOLS",
    "ALLOWED_TRANSPORTS",
    "ArchitectureCatalog",
    "ArchiveSpec",
    "CatalogError",
    "ConnectionSpec",
    "ConnectivitySpec",
    "DataStream",
    "IdentityMapping",
    "McpSpec",
    "PidSpec",
    "ResilienceSpec",
    "SchemaField",
    "ValidationSpec",
    "load_catalog",
]

ALLOWED_CLASSIFICATIONS = frozenset({"public", "internal", "confidential", "strictly_confidential"})
ALLOWED_FRAMEWORKS = frozenset({"PSD2", "MiCA", "eIDAS2", "AI_ACT", "DORA", "GDPR", "DSA"})
ALLOWED_PROOFS = frozenset(
    {
        "eudi_wallet",
        "qwac",
        "eidas_seal",
        "iso20022_clearing_id",
        "api_key",
        "public_unsigned",
    }
)
ALLOWED_PROTOCOLS = frozenset(
    {"file", "xlsx", "rest", "graphql", "grpc", "iso20022", "event_stream", "sftp"}
)
ALLOWED_TRANSPORTS = frozenset({"none", "tls", "mtls"})
ALLOWED_ROLES = frozenset({"read_only", "analyst", "operator", "admin"})
LOCAL_PROTOCOLS = frozenset({"file", "xlsx"})


class CatalogError(ValueError):
    """Fehler im Compliance-Manifest (fehlende oder ungueltige Angaben)."""


@dataclass(frozen=True)
class SourceSpec:
    """Bindung an ein Quellsystem."""

    protocol: str
    location: str = ""
    endpoint: str = ""
    format: str = "jsonl"
    sheet: str = ""
    credential_ref: str = ""


@dataclass(frozen=True)
class ConnectionSpec:
    """Schicht 1: Quell-/Zielbindung und Isolierungszone."""

    source: SourceSpec
    isolation_zone: str = "z1_public"


@dataclass(frozen=True)
class ResilienceSpec:
    """DORA-Resilienzprofil auf Netzwerkebene."""

    failure_threshold: int = 3
    reset_timeout_s: int = 30
    failover_routes: tuple[str, ...] = ()


@dataclass(frozen=True)
class ConnectivitySpec:
    """Schicht 2: Zero-Trust-Transport und Zertifikatsklasse."""

    transport: str = "tls"
    certificate: str = "none"
    resilience: ResilienceSpec = field(default_factory=ResilienceSpec)


@dataclass(frozen=True)
class SchemaField:
    """Ein Feld des Eingangs-Schemas."""

    field: str
    type: str = "string"
    required: bool = False


@dataclass(frozen=True)
class ValidationSpec:
    """Schicht 3: Schema- und Policy-Pruefung."""

    schema: tuple[SchemaField, ...] = ()
    policies: tuple[str, ...] = ()


@dataclass(frozen=True)
class IdentityMapping:
    """Akteur und Beweismittel des Datenflusses."""

    actor: str = "machine"
    proof: str = "public_unsigned"
    credential_ref: str = ""


@dataclass(frozen=True)
class PidSpec:
    """Schicht 4: Vergabe unveraenderlicher Production IDs."""

    prefix: str = "GEN"
    key_fields: tuple[str, ...] = ()


@dataclass(frozen=True)
class ArchiveSpec:
    """Schicht 5: Write-Once-Speicherung und Registry-Anmeldung."""

    write_once: bool = True
    retention_years: int = 5
    registry_directory: bool = True


@dataclass(frozen=True)
class McpSpec:
    """Schicht 6: Agenten-Zugriff unter Audit-Traceability."""

    expose: bool = False
    tool_name: str = ""
    allowed_roles: tuple[str, ...] = ("read_only",)


@dataclass(frozen=True)
class DataStream:
    """Ein Datenstrom des Architektur-Katalogs."""

    id: str
    title: str
    connection: ConnectionSpec
    data_classification: str
    regulatory_framework: tuple[str, ...]
    identity_mapping: IdentityMapping
    connectivity: ConnectivitySpec
    validation: ValidationSpec
    production_id: PidSpec
    archive: ArchiveSpec
    mcp: McpSpec

    @property
    def is_local(self) -> bool:
        return self.connection.source.protocol in LOCAL_PROTOCOLS


@dataclass(frozen=True)
class ArchitectureCatalog:
    """Das Compliance-Manifest als validiertes Gesamtobjekt."""

    catalog_id: str
    catalog_version: str
    issued_by: str
    streams: tuple[DataStream, ...]
    path: str = ""

    def stream(self, stream_id: str) -> DataStream:
        for s in self.streams:
            if s.id == stream_id:
                return s
        raise CatalogError(f"Datenstrom '{stream_id}' nicht im Katalog.")


def _expect(condition: bool, where: str, message: str) -> None:
    if not condition:
        raise CatalogError(f"{where}: {message}")


def _str(value: Any, where: str, name: str, default: str = "") -> str:
    if value is None:
        return default
    _expect(isinstance(value, (str, int, float)), where, f"{name} muss Text sein")
    return str(value)


def _resilience(raw: Any, where: str) -> ResilienceSpec:
    raw = raw or {}
    cb = raw.get("circuit_breaker", {}) or {}
    return ResilienceSpec(
        failure_threshold=int(cb.get("failure_threshold", 3)),
        reset_timeout_s=int(cb.get("reset_timeout_s", 30)),
        failover_routes=tuple(str(r) for r in (raw.get("failover_routes") or [])),
    )


def _parse_stream(raw: dict[str, Any], defaults: dict[str, Any]) -> DataStream:
    where = f"stream '{raw.get('id', '?')}'"
    _expect(isinstance(raw.get("id"), str) and bool(raw.get("id")), where, "id fehlt")

    conn_raw = raw.get("connection", {}) or {}
    src_raw = conn_raw.get("source", {}) or {}
    protocol = _str(src_raw.get("protocol"), where, "source.protocol")
    _expect(
        protocol in ALLOWED_PROTOCOLS,
        where,
        f"unbekanntes Protokoll '{protocol}' (erlaubt: {sorted(ALLOWED_PROTOCOLS)})",
    )
    if protocol in LOCAL_PROTOCOLS:
        _expect(
            bool(src_raw.get("location")),
            where,
            f"lokales Protokoll '{protocol}' benoetigt source.location",
        )
    else:
        _expect(
            bool(src_raw.get("endpoint")),
            where,
            f"externes Protokoll '{protocol}' benoetigt source.endpoint",
        )
    source = SourceSpec(
        protocol=protocol,
        location=_str(src_raw.get("location"), where, "source.location"),
        endpoint=_str(src_raw.get("endpoint"), where, "source.endpoint"),
        format=_str(src_raw.get("format"), where, "source.format", "jsonl"),
        sheet=_str(src_raw.get("sheet"), where, "source.sheet"),
        credential_ref=_str(src_raw.get("credential_ref"), where, "source.credential_ref"),
    )
    connection = ConnectionSpec(
        source=source,
        isolation_zone=_str(
            conn_raw.get("isolation_zone"),
            where,
            "connection.isolation_zone",
            str(defaults.get("isolation_zone", "z1_public")),
        ),
    )

    classification = _str(raw.get("data_classification"), where, "data_classification")
    _expect(
        classification in ALLOWED_CLASSIFICATIONS,
        where,
        f"unbekannte Klassifizierung '{classification}'",
    )

    frameworks = tuple(str(f) for f in (raw.get("regulatory_framework") or []))
    unknown = set(frameworks) - ALLOWED_FRAMEWORKS
    _expect(not unknown, where, f"unbekannte Regulierungsrahmen {sorted(unknown)}")

    ident_raw = raw.get("identity_mapping", {}) or {}
    proof = _str(ident_raw.get("proof"), where, "identity_mapping.proof", "public_unsigned")
    _expect(proof in ALLOWED_PROOFS, where, f"unbekanntes Beweismittel '{proof}'")
    identity = IdentityMapping(
        actor=_str(ident_raw.get("actor"), where, "identity_mapping.actor", "machine"),
        proof=proof,
        credential_ref=_str(
            ident_raw.get("credential_ref"), where, "identity_mapping.credential_ref"
        ),
    )

    conn_defaults = defaults.get("connectivity", {}) or {}
    conn2 = raw.get("connectivity", {}) or {}
    transport = _str(
        conn2.get("transport"),
        where,
        "connectivity.transport",
        str(conn_defaults.get("transport", "tls")),
    )
    _expect(transport in ALLOWED_TRANSPORTS, where, f"unbekannter Transport '{transport}'")
    connectivity = ConnectivitySpec(
        transport=transport,
        certificate=_str(
            conn2.get("certificate"),
            where,
            "connectivity.certificate",
            str(conn_defaults.get("certificate", "none")),
        ),
        resilience=_resilience(conn2.get("resilience", conn_defaults.get("resilience")), where),
    )

    val_raw = raw.get("validation", {}) or {}
    schema = tuple(
        SchemaField(
            field=_str(f.get("field"), where, "schema.field"),
            type=_str(f.get("type"), where, "schema.type", "string"),
            required=bool(f.get("required", False)),
        )
        for f in (val_raw.get("schema") or [])
    )
    validation = ValidationSpec(
        schema=schema,
        policies=tuple(str(p) for p in (val_raw.get("policies") or [])),
    )

    pid_raw = raw.get("production_id", {}) or {}
    production_id = PidSpec(
        prefix=_str(pid_raw.get("prefix"), where, "production_id.prefix", "GEN"),
        key_fields=tuple(str(k) for k in (pid_raw.get("key_fields") or [])),
    )

    arch_defaults = defaults.get("archive", {}) or {}
    arch_raw = raw.get("archive", {}) or {}
    archive = ArchiveSpec(
        write_once=bool(arch_raw.get("write_once", arch_defaults.get("write_once", True))),
        retention_years=int(
            arch_raw.get("retention_years", arch_defaults.get("retention_years", 5))
        ),
        registry_directory=bool(
            arch_raw.get("registry_directory", arch_defaults.get("registry_directory", True))
        ),
    )

    mcp_defaults = defaults.get("mcp", {}) or {}
    mcp_raw = raw.get("mcp", {}) or {}
    roles = tuple(
        str(r)
        for r in (
            mcp_raw.get("allowed_roles") or mcp_defaults.get("allowed_roles") or ["read_only"]
        )
    )
    unknown_roles = set(roles) - ALLOWED_ROLES
    _expect(not unknown_roles, where, f"unbekannte MCP-Rollen {sorted(unknown_roles)}")
    mcp = McpSpec(
        expose=bool(mcp_raw.get("expose", mcp_defaults.get("expose", False))),
        tool_name=_str(mcp_raw.get("tool_name"), where, "mcp.tool_name"),
        allowed_roles=roles,
    )
    _expect(
        not mcp.expose or bool(mcp.tool_name),
        where,
        "mcp.expose erfordert mcp.tool_name",
    )

    return DataStream(
        id=str(raw["id"]),
        title=_str(raw.get("title"), where, "title", str(raw["id"])),
        connection=connection,
        data_classification=classification,
        regulatory_framework=frameworks,
        identity_mapping=identity,
        connectivity=connectivity,
        validation=validation,
        production_id=production_id,
        archive=archive,
        mcp=mcp,
    )


def load_catalog(path: str | Path) -> ArchitectureCatalog:
    """Lade und validiere das Compliance-Manifest."""
    path = Path(path)
    if not path.is_file():
        raise CatalogError(f"Katalog nicht gefunden: {path}")
    raw = yaml.safe_load(path.read_text(encoding="utf-8"))
    _expect(isinstance(raw, dict), str(path), "Katalog ist kein YAML-Mapping")
    defaults = raw.get("defaults", {}) or {}
    streams_raw = raw.get("streams") or []
    _expect(bool(streams_raw), str(path), "Katalog enthaelt keine Datenstroeme")
    streams = tuple(_parse_stream(s, defaults) for s in streams_raw)
    ids = [s.id for s in streams]
    _expect(len(ids) == len(set(ids)), str(path), "doppelte Datenstrom-IDs im Katalog")
    return ArchitectureCatalog(
        catalog_id=_str(raw.get("catalog_id"), str(path), "catalog_id", "catalog"),
        catalog_version=_str(raw.get("catalog_version"), str(path), "catalog_version", "0"),
        issued_by=_str(raw.get("issued_by"), str(path), "issued_by", ""),
        streams=streams,
        path=str(path),
    )
