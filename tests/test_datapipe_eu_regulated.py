# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests for the EU-regulated Finance Datapipe."""

from finance.datapipe.eu_regulated import (
    FinanceDatapipe,
    GateStatus,
    PipeSource,
    PipeStatus,
    make_record,
)


def _clean_record(record_id: str = "r-1"):
    return make_record(
        record_id,
        PipeSource.PAYMENT,
        {"purpose": "sepa_settlement", "amount": 100.0, "currency": "EUR"},
        trace_id="tr-1",
        region="EU",
        schema_version="1.0",
    )


def test_clean_record_accepted():
    pipe = FinanceDatapipe()
    result = pipe.ingest(_clean_record())
    assert result.status == PipeStatus.ACCEPTED
    assert result.seal_hash
    assert all(f.status == GateStatus.GREEN for f in result.findings)


def test_prohibited_pattern_rejected():
    pipe = FinanceDatapipe()
    record = _clean_record()
    record.payload["social_scoring"] = True
    result = pipe.ingest(record)
    assert result.status == PipeStatus.REJECTED
    assert not result.seal_hash
    assert any(f.status == GateStatus.RED for f in result.findings)


def test_missing_trace_id_rejected():
    pipe = FinanceDatapipe()
    record = _clean_record()
    record.trace_id = ""
    result = pipe.ingest(record)
    assert result.status == PipeStatus.REJECTED
    assert any(f.rule == "traceability" for f in result.findings)


def test_missing_purpose_quarantined():
    pipe = FinanceDatapipe()
    record = _clean_record()
    del record.payload["purpose"]
    result = pipe.ingest(record)
    assert result.status == PipeStatus.QUARANTINED
    assert any(f.rule == "purpose_limitation" for f in result.findings)


def test_pii_without_consent_rejected():
    pipe = FinanceDatapipe()
    record = _clean_record()
    record.payload["email"] = "user@example.eu"
    result = pipe.ingest(record)
    assert result.status == PipeStatus.REJECTED
    assert any(f.rule == "data_minimisation" for f in result.findings)


def test_pii_with_consent_accepted():
    pipe = FinanceDatapipe()
    record = _clean_record()
    record.payload.update({"email": "user@example.eu", "consent": True, "pseudonymised": True})
    result = pipe.ingest(record)
    assert result.status == PipeStatus.ACCEPTED


def test_ai_score_without_review_quarantined():
    pipe = FinanceDatapipe()
    record = _clean_record()
    record.payload["risk_score"] = 0.42
    result = pipe.ingest(record)
    assert result.status == PipeStatus.QUARANTINED
    assert any(f.rule == "human_oversight" for f in result.findings)


def test_ledger_requires_backup_ref():
    pipe = FinanceDatapipe()
    record = make_record(
        "led-1",
        PipeSource.LEDGER,
        {"purpose": "ledger_posting", "debit": "a", "credit": "b"},
        trace_id="tr-2",
        region="EU",
        schema_version="1.0",
    )
    result = pipe.ingest(record)
    assert result.status == PipeStatus.QUARANTINED
    assert any(f.rule == "restore_capability" for f in result.findings)


def test_invalid_incident_class_rejected():
    pipe = FinanceDatapipe()
    record = _clean_record()
    record.payload["incident"] = "alien_invasion"
    result = pipe.ingest(record)
    assert result.status == PipeStatus.REJECTED
    assert any(f.rule == "incident_classification" for f in result.findings)


def test_hash_chain_integrity():
    pipe = FinanceDatapipe()
    pipe.ingest(_clean_record("r-1"))
    pipe.ingest(_clean_record("r-2"))
    assert pipe.verify_chain()
    report = pipe.report()
    assert report.accepted == 2
    assert report.chain_root


def test_dense_export_roundtrip():
    pipe = FinanceDatapipe()
    pipe.ingest(_clean_record("r-1"))
    pipe.ingest(_clean_record("r-2"))
    encoded = pipe.export_dense()
    rows = FinanceDatapipe.read_dense(encoded)
    assert {row["record_id"] for row in rows} == {"r-1", "r-2"}
    assert all(row["seal_hash"] for row in rows)


def test_summary_and_to_dict():
    pipe = FinanceDatapipe.default()
    pipe.ingest(_clean_record())
    assert "Finance Datapipe" in pipe.summary()
    data = pipe.to_dict()
    assert data["accepted"] == 1
    assert data["total"] == 1
