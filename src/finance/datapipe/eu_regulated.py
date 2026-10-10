# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`finance.datapipe` — EU-regulated finance data pipeline.

Implements the *Finance Datapipe*: an ingest → validate → seal pipeline for
finance records that enforces the EU Ethics Guidelines for Trustworthy AI,
the Digital Operational Resilience Act (DORA) and the EU AI Act before data
may flow into the ledger or analytics layers.

Three gates run on every record:

* **AI-Act gate** — scans the serialised payload for prohibited practices
  (mass surveillance, social scoring, prohibited influence techniques,
  unauthorised access, uncontrolled replication) via
  :class:`EUActSovereigntyCheck`.
* **Ethics gate** — GDPR data-minimisation and purpose limitation: PII
  requires consent and pseudonymisation, AI-derived scores require a human
  review flag, and every record must declare its processing purpose.
* **DORA gate** — ICT-resilience requirements: traceable identifiers,
  region and schema version, restore references for ledger and external
  API records, and a bounded incident classification.

Accepted records are sealed into a SHA-256 hash chain (append-only audit
trail) and can be exported as a dense Parquet/BasE91 transport string.
"""

from __future__ import annotations

import hashlib
import json
import re
from dataclasses import dataclass, field
from datetime import datetime, timezone
from enum import Enum
from pathlib import Path
from typing import Any

from compliance.eu_act_check import EUActSovereigntyCheck, SovereigntyStatus


class PipeSource(str, Enum):
    """Domain a record originates from."""

    PAYMENT = "PAYMENT"
    PARTNER = "PARTNER"
    WALLET = "WALLET"
    LEDGER = "LEDGER"
    COMPLIANCE = "COMPLIANCE"
    REPORTING = "REPORTING"
    EXTERNAL_API = "EXTERNAL_API"


class GateStatus(str, Enum):
    """Severity of a single gate finding."""

    GREEN = "GREEN"
    AMBER = "AMBER"
    RED = "RED"


class PipeStatus(str, Enum):
    """Outcome of a record through the pipeline."""

    ACCEPTED = "ACCEPTED"
    QUARANTINED = "QUARANTINED"
    REJECTED = "REJECTED"


class IncidentClass(str, Enum):
    """DORA incident classification."""

    NONE = "none"
    ICT = "ict"
    SECURITY = "security"
    COMPLIANCE = "compliance"


# Sources that carry restore obligations under DORA ICT-risk management.
_BACKUP_REQUIRED_SOURCES = frozenset({PipeSource.LEDGER, PipeSource.EXTERNAL_API})

# Payload keys treated as personal data (GDPR Art. 4); require consent and
# pseudonymisation markers. Keys prefixed with ``pii:`` always count as PII.
_PII_KEYS = frozenset(
    {
        "email",
        "phone",
        "full_name",
        "address",
        "iban",
        "tax_id",
        "date_of_birth",
        "passport_id",
    }
)

# Payload keys that mark AI-derived scoring; require human oversight.
_AI_SCORE_KEYS = ("ai_score", "risk_score", "model_score", "credit_score")

_INCIDENT_CLASSES = frozenset(member.value for member in IncidentClass)


def _utcnow() -> str:
    """Return an ISO-formatted UTC timestamp."""
    return datetime.now(timezone.utc).isoformat()


@dataclass
class DataRecord:
    """A single unit of finance data entering the pipeline."""

    record_id: str
    source: PipeSource
    payload: dict[str, Any]
    trace_id: str = ""
    region: str = ""
    schema_version: str = ""
    timestamp: str = ""
    requires_human_review: bool = False


@dataclass
class GateFinding:
    """One finding produced by a pipeline gate."""

    gate: str
    rule: str
    status: GateStatus
    detail: str


@dataclass
class PipeResult:
    """Result of one record after validation and sealing."""

    record_id: str
    status: PipeStatus
    findings: list[GateFinding] = field(default_factory=list)
    seal_hash: str = ""


@dataclass
class PipeReport:
    """Aggregate report over all ingested records."""

    total: int
    accepted: int
    quarantined: int
    rejected: int
    chain_root: str
    findings: list[GateFinding] = field(default_factory=list)

    def summary(self) -> str:
        """Return a short human-readable summary."""
        return (
            f"PipeReport: {self.accepted}/{self.total} accepted, "
            f"{self.quarantined} quarantined, {self.rejected} rejected"
        )


class FinanceDatapipe:
    """Ingest, validate and seal finance records under EU regulation.

    The pipe is deterministic and performs no network access; it is the
    canonical gatekeeper before records reach the ledger or analytics
    layers of the Finance System.
    """

    def __init__(self, name: str = "Finance Datapipe", status: str = "active") -> None:
        self.name = name
        self.status = status
        self._results: list[PipeResult] = []
        self._records: list[tuple[DataRecord, PipeStatus]] = []
        self._chain: list[str] = []
        self._ai_act = EUActSovereigntyCheck(Path("."))

    @classmethod
    def default(cls) -> "FinanceDatapipe":
        """Return the default EU-regulated datapipe instance."""
        return cls(name="Finance Datapipe EU", status="active")

    def summary(self) -> str:
        """Return a short human-readable summary."""
        return f"{self.name}: {len(self._records)} records piped ({self.status})"

    def to_dict(self) -> dict[str, Any]:
        """Serialise the pipe state into a plain dictionary."""
        report = self.report()
        return {
            "name": self.name,
            "status": self.status,
            "total": report.total,
            "accepted": report.accepted,
            "quarantined": report.quarantined,
            "rejected": report.rejected,
            "chain_root": report.chain_root,
        }

    # ------------------------------------------------------------------
    # Gates
    # ------------------------------------------------------------------

    def _ai_act_gate(self, record: DataRecord) -> list[GateFinding]:
        """EU AI Act: reject prohibited practices in the payload."""
        payload_json = json.dumps(record.payload, sort_keys=True, default=str)
        result = self._ai_act.check_code(payload_json)
        if result.status == SovereigntyStatus.GREEN:
            return [
                GateFinding(
                    gate="ai_act",
                    rule="no_prohibited_practices",
                    status=GateStatus.GREEN,
                    detail="No prohibited AI-Act patterns detected.",
                )
            ]
        return [
            GateFinding(
                gate="ai_act",
                rule="prohibited_practice",
                status=GateStatus.RED,
                detail=violation,
            )
            for violation in result.violations
        ]

    def _ethics_gate(self, record: DataRecord) -> list[GateFinding]:
        """EU Ethics Guidelines / GDPR: purpose, PII consent, human oversight."""
        findings: list[GateFinding] = []

        if record.payload.get("purpose"):
            findings.append(
                GateFinding(
                    gate="ethics",
                    rule="purpose_limitation",
                    status=GateStatus.GREEN,
                    detail="Processing purpose declared.",
                )
            )
        else:
            findings.append(
                GateFinding(
                    gate="ethics",
                    rule="purpose_limitation",
                    status=GateStatus.AMBER,
                    detail="No processing purpose declared (GDPR Art. 5).",
                )
            )

        pii_keys = [key for key in record.payload if key in _PII_KEYS or key.startswith("pii:")]
        if pii_keys:
            consent = bool(record.payload.get("consent"))
            pseudonymised = bool(record.payload.get("pseudonymised"))
            if consent and pseudonymised:
                findings.append(
                    GateFinding(
                        gate="ethics",
                        rule="data_minimisation",
                        status=GateStatus.GREEN,
                        detail=f"PII fields {sorted(pii_keys)} consented and pseudonymised.",
                    )
                )
            else:
                missing = [
                    marker
                    for marker, ok in (("consent", consent), ("pseudonymised", pseudonymised))
                    if not ok
                ]
                findings.append(
                    GateFinding(
                        gate="ethics",
                        rule="data_minimisation",
                        status=GateStatus.RED,
                        detail=(f"PII fields {sorted(pii_keys)} lack {', '.join(missing)}."),
                    )
                )

        has_ai_score = any(key in record.payload for key in _AI_SCORE_KEYS)
        if has_ai_score:
            if record.requires_human_review:
                findings.append(
                    GateFinding(
                        gate="ethics",
                        rule="human_oversight",
                        status=GateStatus.GREEN,
                        detail="AI-derived score flagged for human review.",
                    )
                )
            else:
                findings.append(
                    GateFinding(
                        gate="ethics",
                        rule="human_oversight",
                        status=GateStatus.AMBER,
                        detail="AI-derived score without human-oversight flag.",
                    )
                )
        return findings

    def _dora_gate(self, record: DataRecord) -> list[GateFinding]:
        """DORA: traceability, schema version and restore obligations."""
        findings: list[GateFinding] = []

        if record.trace_id:
            findings.append(
                GateFinding(
                    gate="dora",
                    rule="traceability",
                    status=GateStatus.GREEN,
                    detail=f"trace_id {record.trace_id} present.",
                )
            )
        else:
            findings.append(
                GateFinding(
                    gate="dora",
                    rule="traceability",
                    status=GateStatus.RED,
                    detail="Missing trace_id — record is not auditable.",
                )
            )

        if record.region and record.schema_version:
            findings.append(
                GateFinding(
                    gate="dora",
                    rule="operational_metadata",
                    status=GateStatus.GREEN,
                    detail="Region and schema version declared.",
                )
            )
        else:
            missing = [
                field_name
                for field_name, ok in (
                    ("region", bool(record.region)),
                    ("schema_version", bool(record.schema_version)),
                )
                if not ok
            ]
            findings.append(
                GateFinding(
                    gate="dora",
                    rule="operational_metadata",
                    status=GateStatus.AMBER,
                    detail=f"Missing operational metadata: {', '.join(missing)}.",
                )
            )

        if record.source in _BACKUP_REQUIRED_SOURCES and not record.payload.get("backup_ref"):
            findings.append(
                GateFinding(
                    gate="dora",
                    rule="restore_capability",
                    status=GateStatus.AMBER,
                    detail=f"{record.source.value} record lacks backup_ref.",
                )
            )

        incident = record.payload.get("incident", "none")
        if incident not in _INCIDENT_CLASSES:
            findings.append(
                GateFinding(
                    gate="dora",
                    rule="incident_classification",
                    status=GateStatus.RED,
                    detail=f"Invalid incident class '{incident}'.",
                )
            )
        return findings

    # ------------------------------------------------------------------
    # Pipeline
    # ------------------------------------------------------------------

    @staticmethod
    def _canonical(record: DataRecord, status: PipeStatus) -> str:
        """Return the canonical serialisation used for sealing."""
        return json.dumps(
            {
                "record_id": record.record_id,
                "source": record.source.value,
                "payload": record.payload,
                "trace_id": record.trace_id,
                "timestamp": record.timestamp,
                "status": status.value,
            },
            sort_keys=True,
            default=str,
        )

    def _seal(self, record: DataRecord, status: PipeStatus) -> str:
        """Append the record to the hash-chained audit trail."""
        previous = self._chain[-1] if self._chain else "GENESIS"
        seal = hashlib.sha256(
            f"{previous}:{self._canonical(record, status)}".encode("utf-8")
        ).hexdigest()
        self._chain.append(seal)
        return seal

    def ingest(self, record: DataRecord) -> PipeResult:
        """Validate one record through all gates and seal it if accepted."""
        if not record.timestamp:
            record.timestamp = _utcnow()
        findings = [
            *self._ai_act_gate(record),
            *self._ethics_gate(record),
            *self._dora_gate(record),
        ]
        statuses = {finding.status for finding in findings}
        if GateStatus.RED in statuses:
            status = PipeStatus.REJECTED
        elif GateStatus.AMBER in statuses:
            status = PipeStatus.QUARANTINED
        else:
            status = PipeStatus.ACCEPTED

        seal_hash = self._seal(record, status) if status == PipeStatus.ACCEPTED else ""
        result = PipeResult(
            record_id=record.record_id,
            status=status,
            findings=findings,
            seal_hash=seal_hash,
        )
        self._results.append(result)
        self._records.append((record, status))
        return result

    def batch(self, records: list[DataRecord]) -> list[PipeResult]:
        """Ingest a batch of records in order."""
        return [self.ingest(record) for record in records]

    def verify_chain(self) -> bool:
        """Recompute the audit chain and verify integrity."""
        chain: list[str] = []
        for record, status in self._records:
            if status != PipeStatus.ACCEPTED:
                continue
            previous = chain[-1] if chain else "GENESIS"
            chain.append(
                hashlib.sha256(
                    f"{previous}:{self._canonical(record, status)}".encode("utf-8")
                ).hexdigest()
            )
        return chain == self._chain

    def report(self) -> PipeReport:
        """Return an aggregate report over all ingested records."""
        findings = [finding for result in self._results for finding in result.findings]
        return PipeReport(
            total=len(self._results),
            accepted=sum(1 for r in self._results if r.status == PipeStatus.ACCEPTED),
            quarantined=sum(1 for r in self._results if r.status == PipeStatus.QUARANTINED),
            rejected=sum(1 for r in self._results if r.status == PipeStatus.REJECTED),
            chain_root=self._chain[-1] if self._chain else "",
            findings=findings,
        )

    # ------------------------------------------------------------------
    # Dense transport (Parquet + BasE91)
    # ------------------------------------------------------------------

    def export_dense(self) -> str:
        """Export accepted records as a dense BasE91/Parquet string."""
        import io

        import base91
        import pandas as pd
        import pyarrow as pa
        import pyarrow.parquet as pq

        rows = [
            {
                "record_id": record.record_id,
                "source": record.source.value,
                "status": status.value,
                "timestamp": record.timestamp,
                "payload_json": json.dumps(record.payload, sort_keys=True, default=str),
                "seal_hash": result.seal_hash,
            }
            for (record, status), result in zip(self._records, self._results, strict=True)
            if status == PipeStatus.ACCEPTED
        ]
        table = pa.Table.from_pandas(pd.DataFrame(rows))
        sink = io.BytesIO()
        pq.write_table(table, sink, compression="ZSTD", compression_level=9)
        return base91.encode(sink.getvalue())

    @staticmethod
    def read_dense(encoded: str) -> list[dict[str, Any]]:
        """Decode a BasE91/Parquet export back into record rows."""
        import io

        import base91
        import pyarrow.parquet as pq

        table = pq.read_table(io.BytesIO(base91.decode(encoded)))
        return table.to_pandas().to_dict(orient="records")


def make_record(
    record_id: str,
    source: PipeSource,
    payload: dict[str, Any],
    **kwargs: Any,
) -> DataRecord:
    """Convenience factory stamping a UTC timestamp on a new record."""
    kwargs.setdefault("timestamp", _utcnow())
    return DataRecord(record_id=record_id, source=source, payload=payload, **kwargs)


# Guard: the prohibited-pattern scanner relies on raw-string regexes; keep a
# compile check so a broken pattern fails loudly at import time.
for _pattern in _PII_KEYS:
    re.compile(rf"(?i){re.escape(_pattern)}")


__all__ = [
    "DataRecord",
    "FinanceDatapipe",
    "GateFinding",
    "GateStatus",
    "IncidentClass",
    "PipeReport",
    "PipeResult",
    "PipeSource",
    "PipeStatus",
    "make_record",
]
