# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests for the Universal Open Compliance Tech Stack (E2E lifecycle)."""

from __future__ import annotations

from decimal import Decimal

import pytest

from compliance.open_compliance import (
    AssetClass,
    AssetType,
    ComplianceGate,
    GateContext,
    GateDecision,
    IdentityRegistry,
    ISO20022Parser,
    TransactionContext,
    UniversalComplianceTrustEngine,
    UniversalOpenComplianceStack,
    build_chain,
    from_payment_instruction,
)
from compliance.open_compliance.cdm_integration import CDMInstrument
from compliance.open_compliance.iso20022_bridge import ISO20022ParseError

# ---------------------------------------------------------------------------
# Fixtures
# ---------------------------------------------------------------------------

PACS_008_XML = """<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pacs.008.001.08">
<FIToFICstmrCdtTrf>
<GrpHdr><MsgId>ISO-DE-20261009-8819</MsgId><CreDtTm>2026-10-09T08:30:00Z</CreDtTm></GrpHdr>
<CdtTrfTxInf>
<PmtId><EndToEndId>E2E-RWA-10029</EndToEndId><UETR>a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d</UETR></PmtId>
<IntrBkSttlmAmt Ccy="EUR">5000.00</IntrBkSttlmAmt>
<IntrBkSttlmDt>2026-10-09</IntrBkSttlmDt>
<Dbtr><Nm>Bundeskasse Deutschland</Nm></Dbtr>
<DbtrAgt><FinInstnId><BICFI>DBEKDEFFXXX</BICFI></FinInstnId></DbtrAgt>
<CdtrAgt><FinInstnId><BICFI>COMMDEFFXXX</BICFI></FinInstnId></CdtrAgt>
<DbtrAcct><Id><IBAN>DE89370400440532013000</IBAN></Id></DbtrAcct>
<CdtrAcct><Id><IBAN>DE89370400440532013001</IBAN></Id></CdtrAcct>
</CdtTrfTxInf>
</FIToFICstmrCdtTrf>
</Document>
"""

CAMT_050_XML = """<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.050.001.05">
<LqdtyTrf>
<MsgHdr><MsgId>BANKDEFFXXX-20261009-000123</MsgId><CreDtTm>2026-10-09T08:00:00Z</CreDtTm></MsgHdr>
<LqdtyTrfId><EndToEndId>E2E-REF-99887766</EndToEndId></LqdtyTrfId>
<TrfAmt><Amt WthCcy="EUR">50000000.00</Amt></TrfAmt>
<DbtrAcct><Id><Othr><Id>RTGSDebitAccount01</Id></Othr></Id></DbtrAcct>
<CdtrAcct><Id><Othr><Id>T2SDCA-CreditAccount02</Id></Othr></Id></CdtrAcct>
</LqdtyTrf>
</Document>
"""


@pytest.fixture
def kyc_registry() -> IdentityRegistry:
    registry = IdentityRegistry()
    registry.add_kyc_verified("INVESTOR-001")
    registry.add_kyc_verified("INVESTOR-002")
    registry.add_sanctioned("SANCTIONED-ENTITY")
    return registry


# ---------------------------------------------------------------------------
# 1. Tech Stack
# ---------------------------------------------------------------------------


def test_tech_stack_has_five_layers():
    stack = UniversalOpenComplianceStack()
    layers = stack.all_layers()
    assert len(layers) == 5
    assert [layer.layer.value for layer in layers] == [1, 2, 3, 4, 5]


def test_tech_stack_find_component():
    stack = UniversalOpenComplianceStack()
    comp = stack.find_component("ERC-3643")
    assert comp is not None
    assert comp.framework == "T-REX Protocol"


# ---------------------------------------------------------------------------
# 2. Product ID Mapping
# ---------------------------------------------------------------------------


def test_product_id_chain_valid():
    chain = build_chain(
        isin="US0378331005",
        issuer_lei="5493001KJTIIGC801960",
        smart_contract="0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
    )
    assert chain.is_complete()
    assert chain.validate() == []


def test_product_id_chain_missing_isin():
    chain = build_chain(smart_contract="0x71C7656EC7ab88b098defB751B7401B5f6d8976F")
    assert not chain.is_complete()
    assert any("ISIN" in e for e in chain.validate())


def test_product_id_invalid_isin():
    chain = build_chain(isin="US0000000000")  # falsche Checkziffer
    assert not chain.isin.is_valid()


# ---------------------------------------------------------------------------
# 3. ISO 20022 Bridge
# ---------------------------------------------------------------------------


def test_parse_pacs008():
    parsed = ISO20022Parser.parse_pacs008(PACS_008_XML)
    assert parsed.message_id == "ISO-DE-20261009-8819"
    assert parsed.uetr == "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d"
    assert parsed.amount == Decimal("5000.00")
    assert parsed.currency == "EUR"
    assert parsed.debtor_bic == "DBEKDEFFXXX"
    assert parsed.creditor_bic == "COMMDEFFXXX"
    assert parsed.debtor_iban == "DE89370400440532013000"


def test_parse_camt050():
    parsed = ISO20022Parser.parse_camt050(CAMT_050_XML)
    assert parsed.message_id == "BANKDEFFXXX-20261009-000123"
    assert parsed.amount == Decimal("50000000.00")
    assert parsed.currency == "EUR"
    assert parsed.debtor_account == "RTGSDebitAccount01"
    assert parsed.creditor_account == "T2SDCA-CreditAccount02"


def test_detect_and_parse():
    assert type(ISO20022Parser.detect_and_parse(PACS_008_XML)).__name__ == "PaymentInstruction"
    assert type(ISO20022Parser.detect_and_parse(CAMT_050_XML)).__name__ == "LiquidityTransfer"


def test_parse_invalid_xml():
    with pytest.raises(ISO20022ParseError):
        ISO20022Parser.parse_pacs008("<not-valid-xml")


# ---------------------------------------------------------------------------
# 4. CDM Integration
# ---------------------------------------------------------------------------


def test_cdm_from_payment_instruction():
    parsed = ISO20022Parser.parse_pacs008(PACS_008_XML)
    cdm = from_payment_instruction(
        parsed,
        target_wallet_address="0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
        instrument=CDMInstrument(
            asset_class=AssetClass.RWA,
            isin="US0378331005",
            smart_contract="0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
        ),
    )
    assert cdm.is_valid()
    assert cdm.currency == "EUR"
    assert cdm.instrument.asset_class == AssetClass.RWA
    assert cdm.target_wallet_address == "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"


def test_cdm_rejects_unsupported_currency():
    parsed = ISO20022Parser.parse_pacs008(PACS_008_XML)
    cdm = from_payment_instruction(parsed)
    cdm.currency = "GBP"
    assert not cdm.is_valid()
    assert any("Währung" in e for e in cdm.validate())


# ---------------------------------------------------------------------------
# 5. Compliance Gate
# ---------------------------------------------------------------------------


def test_compliance_gate_allows_valid(kyc_registry):
    gate = ComplianceGate(identity_registry=kyc_registry)
    result = gate.check(
        GateContext(
            sender_id="INVESTOR-001",
            receiver_id="INVESTOR-002",
            amount=Decimal("500000"),
            currency="EUR",
        )
    )
    assert result.is_allowed
    assert result.decision == GateDecision.ALLOWED


def test_compliance_gate_rejects_unverified_receiver(kyc_registry):
    gate = ComplianceGate(identity_registry=kyc_registry)
    result = gate.check(
        GateContext(
            sender_id="INVESTOR-001",
            receiver_id="UNKNOWN-999",
            amount=Decimal("1000"),
            currency="EUR",
        )
    )
    assert not result.is_allowed
    assert result.failed_check is not None
    assert "KYC" in result.rejection_reason


def test_compliance_gate_rejects_sanctioned(kyc_registry):
    # Sanktionierte Partei ist auch KYC-verifiziert, um die Sanktionsprüfung zu testen
    kyc_registry.add_kyc_verified("SANCTIONED-ENTITY")
    gate = ComplianceGate(identity_registry=kyc_registry)
    result = gate.check(
        GateContext(
            sender_id="INVESTOR-001",
            receiver_id="SANCTIONED-ENTITY",
            amount=Decimal("1000"),
            currency="EUR",
        )
    )
    assert not result.is_allowed
    assert "Sanktion" in result.rejection_reason


def test_compliance_gate_rejects_mica_violation(kyc_registry):
    gate = ComplianceGate(identity_registry=kyc_registry)
    result = gate.check(
        GateContext(
            sender_id="INVESTOR-001",
            receiver_id="INVESTOR-002",
            amount=Decimal("2000000"),
            currency="EUR",
            source_jurisdiction="EU_DE",
            target_jurisdiction="US_NY",
            asset_type="COMMERCIAL_TOKEN",
        )
    )
    assert not result.is_allowed
    assert "MiCA" in result.rejection_reason


# ---------------------------------------------------------------------------
# 6. Jurisdiction Pipeline
# ---------------------------------------------------------------------------


def test_jurisdiction_pipeline_allows_valid():
    engine = UniversalComplianceTrustEngine()
    result = engine.validate_transaction(
        TransactionContext(
            transaction_id="TX-2026-0001",
            source_jurisdiction="EU_DE",
            target_jurisdiction="EU_FR",
            asset_type=AssetType.RWA_BOND,
            amount_eur=Decimal("500000"),
            sender_vc_hash="zk-proof-hash-abc123",
            receiver_vc_hash="0xreceiver-vc-hash",
        )
    )
    assert result.is_allowed
    assert result.proof_hash is not None
    assert result.attestation is not None
    assert result.attestation["signature"] is not None


def test_jurisdiction_pipeline_rejects_mica():
    engine = UniversalComplianceTrustEngine()
    result = engine.validate_transaction(
        TransactionContext(
            transaction_id="TX-2026-0002",
            source_jurisdiction="EU_DE",
            target_jurisdiction="US_NY",
            asset_type=AssetType.COMMERCIAL_TOKEN,
            amount_eur=Decimal("2000000"),
            sender_vc_hash="zk-proof-hash-abc123",
            receiver_vc_hash="0xreceiver-vc-hash",
        )
    )
    assert not result.is_allowed
    assert "MiCA" in result.rejection_reason
    assert result.proof_hash is None


def test_jurisdiction_pipeline_rejects_missing_kyc():
    engine = UniversalComplianceTrustEngine()
    result = engine.validate_transaction(
        TransactionContext(
            transaction_id="TX-2026-0003",
            source_jurisdiction="EU_DE",
            target_jurisdiction="EU_FR",
            asset_type=AssetType.RWA_BOND,
            amount_eur=Decimal("1000"),
            sender_vc_hash="",  # kein ZK-Proof
            receiver_vc_hash="0xreceiver-vc-hash",
        )
    )
    assert not result.is_allowed
    assert "KYC" in result.rejection_reason


# ---------------------------------------------------------------------------
# 7. E2E Lifecycle: Product-ID -> ISO 20022 -> CDM -> Gate -> Jurisdiction
# ---------------------------------------------------------------------------


def test_e2e_lifecycle_full():
    """
    Vollständiger E2E-Lebenszyklus:
    Product-ID -> ISO 20022 -> CDM -> Compliance Gate -> Jurisdiction Pipeline
    """
    # Schritt 1: Product-ID-Kette aufbauen und validieren
    chain = build_chain(
        isin="US0378331005",
        issuer_lei="5493001KJTIIGC801960",
        smart_contract="0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
    )
    assert chain.is_complete()

    # Schritt 2: ISO 20022 pacs.008 parsen
    parsed = ISO20022Parser.parse_pacs008(PACS_008_XML)
    assert parsed.uetr

    # Schritt 3: In CDM-Objekt umwandeln
    cdm = from_payment_instruction(
        parsed,
        target_wallet_address="0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
        instrument=CDMInstrument(
            asset_class=AssetClass.RWA,
            isin=chain.isin.value,
            smart_contract=chain.smart_contract.value,
        ),
    )
    assert cdm.is_valid()

    # Schritt 4: Compliance Gate prüfen
    registry = IdentityRegistry()
    registry.add_kyc_verified("DBEKDEFFXXX")
    registry.add_kyc_verified("COMMDEFFXXX")
    gate = ComplianceGate(identity_registry=registry)
    gate_result = gate.check(
        GateContext(
            sender_id="DBEKDEFFXXX",
            receiver_id="COMMDEFFXXX",
            amount=cdm.amount,
            currency=cdm.currency,
        )
    )
    assert gate_result.is_allowed

    # Schritt 5: Jurisdiction Pipeline validieren
    engine = UniversalComplianceTrustEngine()
    jur_result = engine.validate_transaction(
        TransactionContext(
            transaction_id=cdm.message_id,
            source_jurisdiction="EU_DE",
            target_jurisdiction="EU_DE",
            asset_type=AssetType.RWA_BOND,
            amount_eur=cdm.amount,
            sender_vc_hash="zk-proof-sender",
            receiver_vc_hash="0xzk-proof-receiver",
        )
    )
    assert jur_result.is_allowed
    assert jur_result.proof_hash is not None

    # Settlement freigegeben
    assert gate_result.is_allowed and jur_result.is_allowed


def test_e2e_lifecycle_rejected_at_gate():
    """E2E: Transaktion wird am Compliance Gate abgebrochen (atomar)."""
    parsed = ISO20022Parser.parse_pacs008(PACS_008_XML)
    cdm = from_payment_instruction(parsed)

    # Leere Registry -> niemand ist KYC-verifiziert
    gate = ComplianceGate(identity_registry=IdentityRegistry())
    gate_result = gate.check(
        GateContext(
            sender_id="DBEKDEFFXXX",
            receiver_id="COMMDEFFXXX",
            amount=cdm.amount,
            currency=cdm.currency,
        )
    )
    assert not gate_result.is_allowed
    # Settlement wird atomar abgebrochen
    assert gate_result.failed_check is not None
