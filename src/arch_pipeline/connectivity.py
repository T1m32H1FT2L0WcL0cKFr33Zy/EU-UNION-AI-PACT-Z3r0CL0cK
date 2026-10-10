# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Schicht 2: Connectivity — Transport und Zero-Trust-Authentifizierung.

Fuer regulierte Sektoren erzwingt der Katalog Mutual TLS (mTLS) mit
hinterlegten eIDAS-Zertifikaten (QWAC) oder institutionellen API-Schluesseln.
Jede Verbindung wird nach dem Zero-Trust-Prinzip kryptografisch
authentifiziert; DORA-konforme Ausfallsicherungen (Circuit Breaker,
Failover-Routen) werden auf Netzwerkebene verankert.

Diese Schicht erzeugt das Transport-Profil und prueft die regulatorische
Erforderlichkeit der gewaehlten Sicherungsklasse. Secrets werden nur als
Referenzen (``env:NAME``) gehalten — die Schicht verifiziert lediglich,
ob die referenzierten Umgebungsvariablen gesetzt sind, und serialisiert
niemals Werte.
"""

from __future__ import annotations

import os
from dataclasses import dataclass, field

from .catalog import DataStream

__all__ = ["TransportProfile", "establish_transport"]

_CLASSIFICATION_RANK = {
    "public": 0,
    "internal": 1,
    "confidential": 2,
    "strictly_confidential": 3,
}
_TRANSPORT_RANK = {"none": 0, "tls": 1, "mtls": 2}
_STRONG_CERTS = frozenset({"qwac", "eidas_seal"})
_STRONG_PROOFS = frozenset({"qwac", "eidas_seal", "eudi_wallet", "iso20022_clearing_id"})


@dataclass
class TransportProfile:
    """Erzeugtes Zero-Trust-Transportprofil eines Datenstroms."""

    stream_id: str
    transport: str
    certificate: str
    zero_trust: bool
    mtls_required: bool
    isolation_zone: str
    resilience: dict[str, object]
    credential_refs: list[str] = field(default_factory=list)
    credentials_present: bool = True
    violations: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)

    @property
    def compliant(self) -> bool:
        return not self.violations


def _credential_ref_present(ref: str) -> bool:
    """Praesenz-Check einer Credential-Referenz (env:NAME), nie der Wert."""
    if not ref.startswith("env:"):
        return False
    return bool(os.environ.get(ref[4:]))


def establish_transport(stream: DataStream) -> TransportProfile:
    """Erzeuge das Transport-Profil und fuehre den regulatorischen Check aus."""
    conn = stream.connectivity
    ident = stream.identity_mapping
    res = conn.resilience
    profile = TransportProfile(
        stream_id=stream.id,
        transport=conn.transport,
        certificate=conn.certificate,
        zero_trust=True,
        mtls_required=conn.transport == "mtls",
        isolation_zone=stream.connection.isolation_zone,
        resilience={
            "circuit_breaker": {
                "failure_threshold": res.failure_threshold,
                "reset_timeout_s": res.reset_timeout_s,
            },
            "failover_routes": list(res.failover_routes),
        },
    )

    # Credential-Referenzen sammeln (Quelle + Identity-Mapping).
    for ref in (stream.connection.source.credential_ref, ident.credential_ref):
        if ref and ref not in profile.credential_refs:
            profile.credential_refs.append(ref)
    profile.credentials_present = all(_credential_ref_present(r) for r in profile.credential_refs)
    for ref in profile.credential_refs:
        if not _credential_ref_present(ref):
            profile.warnings.append(
                f"Credential-Referenz '{ref}' ist in der Umgebung nicht gesetzt."
            )

    level = _CLASSIFICATION_RANK.get(stream.data_classification, 0)

    # Regulatorische Mindestanforderungen an die Sicherungsklasse.
    if level >= 3 and conn.transport != "mtls":
        profile.violations.append("streng_vertraulich erfordert mTLS (Zero-Trust-Gegenseitigkeit).")
    if level >= 2 and _TRANSPORT_RANK.get(conn.transport, 0) < 1:
        profile.violations.append(
            "vertraulich erfordert mindestens TLS-verschluesselten Transport."
        )
    if level >= 3 and conn.certificate not in _STRONG_CERTS:
        profile.violations.append(
            "streng_vertraulich erfordert ein qualifiziertes Zertifikat (QWAC/eIDAS-Siegel)."
        )
    if level >= 2 and ident.proof not in _STRONG_PROOFS:
        profile.violations.append(
            f"Klassifizierung '{stream.data_classification}' erfordert qualifiziertes "
            f"Beweismittel (gefunden: '{ident.proof}')."
        )
    if "DORA" in stream.regulatory_framework and not res.failover_routes:
        profile.violations.append(
            "DORA erfordert mindestens eine Failover-Route fuer den Datenstrom."
        )
    if "GDPR" in stream.regulatory_framework and stream.archive.retention_years <= 0:
        profile.violations.append(
            "GDPR erfordert eine definierte Aufbewahrungsfrist im Archiv-Profil."
        )
    if set(stream.regulatory_framework) & {"PSD2", "MiCA"} and ident.proof not in {
        "qwac",
        "iso20022_clearing_id",
    }:
        profile.violations.append("PSD2/MiCA erfordern QWAC- oder ISO-20022-Clearing-Identitaet.")
    if ident.proof == "qwac" and conn.certificate != "qwac":
        profile.violations.append(
            "Identity-Beweis 'qwac' erfordert connectivity.certificate 'qwac'."
        )
    return profile
