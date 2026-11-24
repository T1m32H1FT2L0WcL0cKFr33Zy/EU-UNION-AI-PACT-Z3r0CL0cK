# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Schicht 3: Validation — Schema- und Policy-Pruefung.

Eingehende Payloads werden am Eingangspunkt gegen das im Katalog definierte
Schema und die benannten Policies geprueft. Verstoesse fuehren nicht zum
Abbruch des Stroms, sondern zur Quarantaene des einzelnen Datensatzes —
die Chain of Custody protokolliert jede Entscheidung.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Any

from .catalog import DataStream
from .connectivity import TransportProfile

__all__ = ["RecordVerdict", "ValidationReport", "validate_records"]

_EMAIL_RE = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
_DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
_DATETIME_RE = re.compile(r"^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}")
_IPV4_RE = re.compile(r"^(\d{1,3}\.){3}\d{1,3}$")
_URL_KEYS = ("source_url", "apply_url", "url")


@dataclass
class RecordVerdict:
    """Pruefverdict eines einzelnen Datensatzes."""

    index: int
    status: str  # passed | quarantined
    reasons: list[str] = field(default_factory=list)


@dataclass
class ValidationReport:
    """Gesamtergebnis der Validierung eines Datenstroms."""

    stream_id: str
    verdicts: list[RecordVerdict] = field(default_factory=list)
    stream_violations: list[str] = field(default_factory=list)

    @property
    def passed(self) -> list[int]:
        return [v.index for v in self.verdicts if v.status == "passed"]

    @property
    def quarantined(self) -> list[int]:
        return [v.index for v in self.verdicts if v.status == "quarantined"]


def _check_type(value: Any, type_name: str) -> bool:
    if isinstance(value, bool):
        return type_name == "boolean"
    if not isinstance(value, str):
        if type_name == "number":
            import math

            return isinstance(value, (int, float)) and math.isfinite(float(value))
        return False
    text = value.strip()
    if type_name == "string":
        return True
    if type_name == "number":
        try:
            float(text)
            return True
        except ValueError:
            return False
    if type_name == "date":
        return bool(_DATE_RE.match(text))
    if type_name == "datetime":
        return bool(_DATE_RE.match(text) or _DATETIME_RE.match(text))
    if type_name == "url":
        return text.startswith(("https://", "http://"))
    if type_name == "ipv4":
        return bool(_IPV4_RE.match(text))
    if type_name == "boolean":
        return text.lower() in ("true", "false", "0", "1", "yes", "no")
    return True


def _first_nonempty(record: dict[str, Any], keys: tuple[str, ...]) -> str:
    for key in keys:
        value = record.get(key)
        if value not in (None, ""):
            return str(value)
    return ""


def _policy_failures(
    policy: str, stream: DataStream, record: dict[str, Any], profile: TransportProfile | None
) -> list[str]:
    if policy == "require_source_url":
        if not _first_nonempty(record, _URL_KEYS):
            return ["Policy 'require_source_url': keine Quell-URL im Datensatz."]
        return []
    if policy == "require_https_url":
        for key in _URL_KEYS:
            value = record.get(key)
            if value and not str(value).startswith("https://"):
                return [f"Policy 'require_https_url': '{key}' ist kein HTTPS-URL."]
        return []
    if policy == "require_license":
        if not str(record.get("license") or "").strip():
            return ["Policy 'require_license': Lizenzangabe fehlt."]
        return []
    if policy == "require_region":
        if not _first_nonempty(record, ("region", "country", "location", "geography")):
            return ["Policy 'require_region': keine Regionsangabe im Datensatz."]
        return []
    if policy == "pii_minimization":
        hits = [
            key
            for key, value in record.items()
            if isinstance(value, str) and _EMAIL_RE.search(value)
        ]
        if hits:
            return [f"Policy 'pii_minimization': E-Mail-artige Werte in {hits}."]
        return []
    if policy == "dora_resilience_required":
        # Stream-Ebene: Verletzung wurde bereits in Schicht 2 festgestellt.
        if profile is not None and not profile.compliant:
            return []  # Stromverletzung, kein Datensatzverstoss
        return []
    return [f"Unbekannte Policy '{policy}' im Katalog."]


def validate_records(
    stream: DataStream,
    records: list[dict[str, Any]],
    profile: TransportProfile | None = None,
) -> ValidationReport:
    """Pruefe alle Datensaetze eines Stroms gegen Schema und Policies."""
    report = ValidationReport(stream_id=stream.id)

    # Stromweite Regulatory-Pruefung (Transport-Profil aus Schicht 2).
    if profile is not None:
        report.stream_violations.extend(profile.violations)

    for index, record in enumerate(records):
        reasons: list[str] = []
        for field_spec in stream.validation.schema:
            value = record.get(field_spec.field)
            empty = value is None or (isinstance(value, str) and not value.strip())
            if field_spec.required and empty:
                reasons.append(f"Pflichtfeld '{field_spec.field}' fehlt oder ist leer.")
            elif not empty and not _check_type(value, field_spec.type):
                reasons.append(
                    f"Feld '{field_spec.field}' ist kein gueltiger Typ '{field_spec.type}'."
                )
        for policy in stream.validation.policies:
            reasons.extend(_policy_failures(policy, stream, record, profile))

        report.verdicts.append(
            RecordVerdict(
                index=index,
                status="quarantined" if reasons else "passed",
                reasons=reasons,
            )
        )
    return report
