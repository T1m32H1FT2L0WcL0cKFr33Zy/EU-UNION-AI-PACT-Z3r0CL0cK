""":mod:`finance.datapipe` — EU-compliant Finance Datapipe.

Implements a staged, compliance-first data pipeline for financial records
flowing through the EU ecosystem. Every record is classified against the
applicable European acts (AI Act, GDPR, DSA, Data Act, DORA, MiCA, PSD2,
AMLD, eIDAS), passes Maybe-style validation gates (PENDING → VALIDATED /
REJECTED), and is anchored in a SHA-256 hash chain for provenance —
mirroring the Spatial State Machine and the non-accountable ledger concepts
from the HTKTC source documents.
"""

from __future__ import annotations

import hashlib
import json
from dataclasses import asdict, dataclass, field
from enum import Enum
from typing import Any

__all__ = [
    "DataCategory",
    "Datapipe",
    "DatapipeAuditEntry",
    "DatapipeRecord",
    "DatapipeResult",
    "EuAct",
    "FinanceDatapipe",
    "PipeStage",
    "RecordStatus",
]


class PipeStage(str, Enum):
    """Stages a record traverses inside the datapipe."""

    INGEST = "INGEST"
    CLASSIFY = "CLASSIFY"
    VALIDATE = "VALIDATE"
    TRANSFORM = "TRANSFORM"
    SETTLE = "SETTLE"
    AUDIT = "AUDIT"


class RecordStatus(str, Enum):
    """Maybe-style gate state of a record."""

    PENDING = "PENDING"
    VALIDATED = "VALIDATED"
    REJECTED = "REJECTED"
    SETTLED = "SETTLED"


class EuAct(str, Enum):
    """European acts the datapipe enforces."""

    AI_ACT = "AI_ACT"
    GDPR = "GDPR"
    DSA = "DSA"
    DATA_ACT = "DATA_ACT"
    DORA = "DORA"
    MICA = "MICA"
    PSD2 = "PSD2"
    AMLD = "AMLD"
    EIDAS = "EIDAS"


class DataCategory(str, Enum):
    """Categories of records moving through the pipes."""

    PAYMENT = "PAYMENT"
    LEDGER = "LEDGER"
    IDENTITY = "IDENTITY"
    COMPLIANCE = "COMPLIANCE"
    ANALYTICS = "ANALYTICS"


# Which EU acts govern which record category inside the datapipe.
CATEGORY_ACTS: dict[DataCategory, tuple[EuAct, ...]] = {
    DataCategory.PAYMENT: (EuAct.PSD2, EuAct.AMLD, EuAct.GDPR, EuAct.DORA),
    DataCategory.LEDGER: (EuAct.MICA, EuAct.DORA, EuAct.DATA_ACT, EuAct.GDPR),
    DataCategory.IDENTITY: (EuAct.EIDAS, EuAct.GDPR, EuAct.AI_ACT),
    DataCategory.COMPLIANCE: (EuAct.AMLD, EuAct.AI_ACT, EuAct.GDPR),
    DataCategory.ANALYTICS: (EuAct.AI_ACT, EuAct.GDPR, EuAct.DSA, EuAct.DATA_ACT),
}


@dataclass
class Datapipe:
    """A single regulated channel between a source and a sink system."""

    pipe_id: str
    name: str
    source_system: str
    sink_system: str
    categories: tuple[DataCategory, ...]


@dataclass
class DatapipeRecord:
    """A record entering the datapipe. ``payload`` stays private; only its
    digest is anchored in the audit chain (non-accountable ledger)."""

    record_id: str
    pipe_id: str
    category: DataCategory
    source: str
    payload: dict[str, Any] = field(default_factory=dict)
    timestamp: str = ""

    def digest(self) -> str:
        """SHA-256 digest of the canonical payload."""
        raw = json.dumps(self.payload, sort_keys=True, ensure_ascii=False)
        return hashlib.sha256(raw.encode("utf-8")).hexdigest()


@dataclass
class DatapipeAuditEntry:
    """Immutable, hash-chained provenance entry for one gated record."""

    entry_id: str
    record_id: str
    pipe_id: str
    category: str
    status: str
    acts: list[str]
    payload_digest: str
    timestamp: str
    hash: str = ""
    previous_hash: str = ""


@dataclass
class DatapipeResult:
    """Outcome of processing one record through the pipeline."""

    status: RecordStatus
    record_id: str
    acts: list[str]
    stages: list[str]
    reasons: list[str]
    audit_entry: DatapipeAuditEntry | None = None


def _hash_audit(entry: DatapipeAuditEntry) -> str:
    """Compute the entry hash over all fields except ``hash`` itself."""
    payload = json.dumps(
        {k: v for k, v in asdict(entry).items() if k != "hash"},
        sort_keys=True,
        ensure_ascii=False,
    )
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


@dataclass
class FinanceDatapipe:
    """Registry and gate engine for the EU Finance Datapipe."""

    pipes: list[Datapipe] = field(default_factory=list)
    audit_entries: list[DatapipeAuditEntry] = field(default_factory=list)

    @classmethod
    def default(cls) -> "FinanceDatapipe":
        """Canonical EU pipe set for the Finance Systems Compliance project."""
        pipes = [
            Datapipe(
                pipe_id="pipe-payments",
                name="Payments Datapipe",
                source_system="wallet_pos",
                sink_system="settlement",
                categories=(DataCategory.PAYMENT,),
            ),
            Datapipe(
                pipe_id="pipe-ledger",
                name="Ledger Datapipe",
                source_system="settlement",
                sink_system="ledger_audit",
                categories=(DataCategory.LEDGER,),
            ),
            Datapipe(
                pipe_id="pipe-identity",
                name="Identity Datapipe",
                source_system="kyc_onboarding",
                sink_system="identity_service",
                categories=(DataCategory.IDENTITY,),
            ),
            Datapipe(
                pipe_id="pipe-compliance",
                name="Compliance Datapipe",
                source_system="compliance_alerts",
                sink_system="compliance_cases",
                categories=(DataCategory.COMPLIANCE,),
            ),
            Datapipe(
                pipe_id="pipe-analytics",
                name="Analytics Datapipe",
                source_system="ai_scoring",
                sink_system="explainability_ledger",
                categories=(DataCategory.ANALYTICS,),
            ),
        ]
        return cls(pipes=pipes)

    def pipe_for(self, record: DatapipeRecord) -> Datapipe | None:
        """Find the pipe that accepts this record's category and id."""
        for pipe in self.pipes:
            if pipe.pipe_id == record.pipe_id and record.category in pipe.categories:
                return pipe
        return None

    @staticmethod
    def classify(record: DatapipeRecord) -> list[EuAct]:
        """Return the EU acts applicable to the record's category."""
        return list(CATEGORY_ACTS[record.category])

    @staticmethod
    def _validate(record: DatapipeRecord, acts: list[EuAct]) -> list[str]:
        """Compliance gate: returns violation reasons (empty = pass)."""
        violations: list[str] = []
        payload = record.payload

        if EuAct.GDPR in acts and not payload.get("lawful_basis"):
            violations.append("GDPR: kein lawful_basis im Record — Datenminimierung nicht belegt.")

        if EuAct.PSD2 in acts or EuAct.AMLD in acts:
            if not payload.get("kyc_ok") or not payload.get("aml_ok"):
                violations.append("PSD2/AMLD: Zahlungs-Record ohne bestätigte KYC/AML-Prüfung.")

        if EuAct.AI_ACT in acts and not payload.get("human_oversight"):
            violations.append(
                "AI Act: KI-bezogener Record ohne human_oversight-Flag — "
                "menschliche Aufsicht nicht dokumentiert."
            )

        if EuAct.EIDAS in acts and not payload.get("qes_or_eidas_reference"):
            violations.append("eIDAS: Identitäts-Record ohne qualifizierte eIDAS/QES-Referenz.")

        return violations

    def process(
        self,
        record: DatapipeRecord,
        timestamp: str = "",
    ) -> DatapipeResult:
        """Run a record through all gate stages and anchor provenance."""
        stages: list[str] = [PipeStage.INGEST.value]
        reasons: list[str] = []

        pipe = self.pipe_for(record)
        if pipe is None:
            reasons.append(f"Keine registrierte Pipe für record '{record.record_id}'.")
            return DatapipeResult(
                status=RecordStatus.REJECTED,
                record_id=record.record_id,
                acts=[],
                stages=stages,
                reasons=reasons,
            )

        acts = self.classify(record)
        stages.append(PipeStage.CLASSIFY.value)
        stages.append(PipeStage.VALIDATE.value)

        violations = self._validate(record, acts)
        status = RecordStatus.REJECTED if violations else RecordStatus.VALIDATED
        reasons.extend(violations)

        if not violations:
            stages.append(PipeStage.TRANSFORM.value)
            stages.append(PipeStage.SETTLE.value)
            status = RecordStatus.SETTLED

        stages.append(PipeStage.AUDIT.value)
        entry = DatapipeAuditEntry(
            entry_id=f"{record.record_id}-audit",
            record_id=record.record_id,
            pipe_id=pipe.pipe_id,
            category=record.category.value,
            status=status.value,
            acts=[act.value for act in acts],
            payload_digest=record.digest(),
            timestamp=timestamp,
            previous_hash=self.audit_entries[-1].hash if self.audit_entries else "",
        )
        entry.hash = _hash_audit(entry)
        self.audit_entries.append(entry)

        if not reasons:
            reasons.append("Record konform: alle EU-Act-Gates durchlaufen.")

        return DatapipeResult(
            status=status,
            record_id=record.record_id,
            acts=[act.value for act in acts],
            stages=stages,
            reasons=reasons,
            audit_entry=entry,
        )

    def eu_act_coverage(self) -> dict[str, int]:
        """Count how many registered pipes cover each EU act."""
        coverage = {act.value: 0 for act in EuAct}
        for pipe in self.pipes:
            for category in pipe.categories:
                for act in CATEGORY_ACTS[category]:
                    coverage[act.value] += 1
        return coverage

    def summary(self) -> str:
        """Return a short human-readable summary."""
        return (
            f"Finance Datapipe: {len(self.pipes)} pipes, "
            f"{len(self.audit_entries)} audit entries, "
            f"{len(self.eu_act_coverage())} EU acts covered"
        )
