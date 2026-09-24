"""Tests for the EU-compliant Finance Datapipe."""

from finance.datapipe import (
    CATEGORY_ACTS,
    DataCategory,
    DatapipeRecord,
    EuAct,
    FinanceDatapipe,
    PipeStage,
    RecordStatus,
)


def _payment_record(record_id: str = "pay-1", **payload):
    return DatapipeRecord(
        record_id=record_id,
        pipe_id="pipe-payments",
        category=DataCategory.PAYMENT,
        source="wallet_pos",
        payload=payload,
    )


def test_default_pipes_cover_all_categories():
    pipe = FinanceDatapipe.default()
    covered = {cat for p in pipe.pipes for cat in p.categories}
    assert covered == set(DataCategory)


def test_classification_maps_category_to_acts():
    pipe = FinanceDatapipe.default()
    acts = pipe.classify(_payment_record())
    assert EuAct.PSD2 in acts
    assert EuAct.AMLD in acts
    assert EuAct.GDPR in acts


def test_compliant_payment_record_settles_and_is_audited():
    pipe = FinanceDatapipe.default()
    result = pipe.process(
        _payment_record(lawful_basis="contract", kyc_ok=True, aml_ok=True),
        timestamp="2026-09-24T00:00:00Z",
    )
    assert result.status == RecordStatus.SETTLED
    assert PipeStage.AUDIT.value in result.stages
    assert result.audit_entry is not None
    assert result.audit_entry.hash
    assert len(pipe.audit_entries) == 1


def test_missing_lawful_basis_rejected_under_gdpr():
    pipe = FinanceDatapipe.default()
    result = pipe.process(_payment_record(kyc_ok=True, aml_ok=True))
    assert result.status == RecordStatus.REJECTED
    assert any("GDPR" in r for r in result.reasons)


def test_missing_kyc_rejected_under_psd2_amld():
    pipe = FinanceDatapipe.default()
    result = pipe.process(_payment_record(lawful_basis="contract", aml_ok=True))
    assert result.status == RecordStatus.REJECTED
    assert any("PSD2/AMLD" in r for r in result.reasons)


def test_analytics_record_requires_human_oversight():
    pipe = FinanceDatapipe.default()
    record = DatapipeRecord(
        record_id="ana-1",
        pipe_id="pipe-analytics",
        category=DataCategory.ANALYTICS,
        source="ai_scoring",
        payload={"lawful_basis": "legitimate_interest"},
    )
    result = pipe.process(record)
    assert result.status == RecordStatus.REJECTED
    assert any("AI Act" in r for r in result.reasons)


def test_identity_record_requires_eidas_reference():
    pipe = FinanceDatapipe.default()
    record = DatapipeRecord(
        record_id="id-1",
        pipe_id="pipe-identity",
        category=DataCategory.IDENTITY,
        source="kyc_onboarding",
        payload={"lawful_basis": "legal_obligation", "human_oversight": True},
    )
    result = pipe.process(record)
    assert result.status == RecordStatus.REJECTED
    assert any("eIDAS" in r for r in result.reasons)


def test_unregistered_pipe_rejected():
    pipe = FinanceDatapipe.default()
    record = DatapipeRecord(
        record_id="x-1",
        pipe_id="pipe-unknown",
        category=DataCategory.PAYMENT,
        source="nowhere",
    )
    result = pipe.process(record)
    assert result.status == RecordStatus.REJECTED
    assert result.audit_entry is None


def test_audit_chain_links_previous_hash():
    pipe = FinanceDatapipe.default()
    pipe.process(_payment_record("pay-1", lawful_basis="contract", kyc_ok=True, aml_ok=True))
    pipe.process(_payment_record("pay-2", lawful_basis="contract", kyc_ok=True, aml_ok=True))
    first, second = pipe.audit_entries
    assert first.previous_hash == ""
    assert second.previous_hash == first.hash
    assert second.hash != first.hash


def test_eu_act_coverage_counts_pipes():
    pipe = FinanceDatapipe.default()
    coverage = pipe.eu_act_coverage()
    assert set(coverage) == {act.value for act in EuAct}
    assert coverage["GDPR"] == sum(1 for cats in CATEGORY_ACTS.values() if EuAct.GDPR in cats)
    assert coverage["AI_ACT"] >= 1


def test_summary_mentions_pipes():
    summary = FinanceDatapipe.default().summary()
    assert "Finance Datapipe" in summary
    assert "5 pipes" in summary
