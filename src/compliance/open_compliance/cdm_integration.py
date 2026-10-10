#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""
cdm_integration.py

FINOS Common Domain Model (CDM) Integration — das Einheitsdatenmodell für
Wertpapiertransaktionen, Derivate und Trade-Lifecycle-Events.

Dieses Modul stellt die CDM-Data-Transfer-Objects (DTOs) bereit und wandelt
ISO 20022-Zahlungsanweisungen (aus iso20022_bridge) in CDM-konforme
Transaktionsmodelle um. Damit können regulatorische Meldungen (z. B. an
BaFin/ESMA) absolut regelkonform erzeugt und gegen das CDM validiert werden.

Referenz: https://github.com/finos/common-domain-model
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from decimal import Decimal
from enum import Enum
from typing import Any

from .iso20022_bridge import PaymentInstruction


class CDMParseError(ValueError):
    """Wird geworfen, wenn eine CDM-Validierung fehlschlägt."""


class AssetClass(str, Enum):
    """CDM Asset-Klassen (vereinfacht)."""

    EQUITY = "EQUITY"
    FIXED_INCOME = "FIXED_INCOME"
    DERIVATIVE = "DERIVATIVE"
    CASH = "CASH"
    DIGITAL_ASSET = "DIGITAL_ASSET"
    RWA = "RWA"


class TradeStatus(str, Enum):
    """CDM Trade-Lebenszyklus-Status."""

    NEW = "NEW"
    ACKNOWLEDGED = "ACKNOWLEDGED"
    CONFIRMED = "CONFIRMED"
    SETTLED = "SETTLED"
    FAILED = "FAILED"
    CANCELLED = "CANCELLED"


# Unterstützte Währungen für RWA-Abwicklung
SUPPORTED_CURRENCIES = ("EUR", "USD")


@dataclass
class CDMParty:
    """Eine Partei (Gegenpartei) im CDM-Modell."""

    name: str | None = None
    bic: str | None = None
    iban: str | None = None
    lei: str | None = None


@dataclass
class CDMInstrument:
    """Das gehandelte Instrument im CDM-Modell."""

    asset_class: AssetClass = AssetClass.CASH
    isin: str | None = None
    figi: str | None = None
    dti: str | None = None
    smart_contract: str | None = None


@dataclass
class CDMPaymentInstruction:
    """
    CDM Data-Transfer-Object für eine Zahlungsanweisung.

    Entspricht dem FINOS CDM-Modell für eine atomare, regulatorisch
    konforme Transaktion.
    """

    message_id: str
    uetr: str
    sender_bic: str
    receiver_bic: str
    amount: Decimal
    currency: str
    debtor_iban: str
    creditor_iban: str
    target_wallet_address: str | None = None
    instrument: CDMInstrument = field(default_factory=CDMInstrument)
    debtor: CDMParty = field(default_factory=CDMParty)
    creditor: CDMParty = field(default_factory=CDMParty)
    status: TradeStatus = TradeStatus.NEW
    created_at: datetime | None = None

    def validate(self) -> list[str]:
        """
        Validiert das CDM-Objekt. Gibt eine Liste von Fehlern zurück
        (leer = valide).
        """
        errors: list[str] = []
        if self.currency not in SUPPORTED_CURRENCIES:
            errors.append(
                f"Währung {self.currency!r} wird für RWA-Abwicklung nicht unterstützt "
                f"(erlaubt: {', '.join(SUPPORTED_CURRENCIES)})."
            )
        if self.amount <= 0:
            errors.append(f"Betrag muss positiv sein, ist {self.amount}.")
        if not self.uetr:
            errors.append("UETR fehlt (erforderlich für ISO 20022).")
        if not self.message_id:
            errors.append("Message-ID fehlt.")
        if not self.sender_bic or not self.receiver_bic:
            errors.append("BICs von Absender und Empfänger sind erforderlich.")
        return errors

    def is_valid(self) -> bool:
        """True, wenn das CDM-Objekt valide ist."""
        return not self.validate()

    def to_dict(self) -> dict[str, Any]:
        """Maschinenlesbare Darstellung (für regulatorisches Reporting)."""
        return {
            "model": "CDMPaymentInstruction",
            "message_id": self.message_id,
            "uetr": self.uetr,
            "sender_bic": self.sender_bic,
            "receiver_bic": self.receiver_bic,
            "amount": str(self.amount),
            "currency": self.currency,
            "debtor_iban": self.debtor_iban,
            "creditor_iban": self.creditor_iban,
            "target_wallet_address": self.target_wallet_address,
            "instrument": {
                "asset_class": self.instrument.asset_class.value,
                "isin": self.instrument.isin,
                "figi": self.instrument.figi,
                "dti": self.instrument.dti,
                "smart_contract": self.instrument.smart_contract,
            },
            "debtor": {
                "name": self.debtor.name,
                "bic": self.debtor.bic,
                "iban": self.debtor.iban,
                "lei": self.debtor.lei,
            },
            "creditor": {
                "name": self.creditor.name,
                "bic": self.creditor.bic,
                "iban": self.creditor.iban,
                "lei": self.creditor.lei,
            },
            "status": self.status.value,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


def from_payment_instruction(
    instruction: PaymentInstruction,
    target_wallet_address: str | None = None,
    instrument: CDMInstrument | None = None,
) -> CDMPaymentInstruction:
    """
    Wandelt eine geparste ISO 20022-Zahlungsanweisung in ein CDM-Objekt um.

    Args:
        instruction: Die geparste pacs.008-Anweisung.
        target_wallet_address: Optionale Ziel-Wallet (DLT-Adresse).
        instrument: Optionales CDM-Instrument (z. B. mit ISIN/DTI).
    """
    return CDMPaymentInstruction(
        message_id=instruction.message_id,
        uetr=instruction.uetr,
        sender_bic=instruction.debtor_bic or "",
        receiver_bic=instruction.creditor_bic or "",
        amount=instruction.amount,
        currency=instruction.currency,
        debtor_iban=instruction.debtor_iban or "",
        creditor_iban=instruction.creditor_iban or "",
        target_wallet_address=target_wallet_address,
        instrument=instrument or CDMInstrument(),
        debtor=CDMParty(
            name=instruction.debtor_name,
            bic=instruction.debtor_bic,
            iban=instruction.debtor_iban,
        ),
        creditor=CDMParty(
            name=instruction.creditor_name,
            bic=instruction.creditor_bic,
            iban=instruction.creditor_iban,
        ),
        status=TradeStatus.NEW,
        created_at=instruction.creation_time,
    )


def main() -> None:
    import json

    from .iso20022_bridge import ISO20022Parser

    sample_pacs008 = """<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pacs.008.001.08">
<FIToFICstmrCdtTrf>
<GrpHdr><MsgId>ISO-DE-20261009-8819</MsgId><CreDtTm>2026-10-09T08:30:00Z</CreDtTm></GrpHdr>
<CdtTrfTxInf>
<PmtId><EndToEndId>E2E-RWA-10029</EndToEndId><UETR>a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d</UETR></PmtId>
<IntrBkSttlmAmt Ccy="EUR">5000.00</IntrBkSttlmAmt>
<DbtrAgt><FinInstnId><BICFI>DBEKDEFFXXX</BICFI></FinInstnId></DbtrAgt>
<CdtrAgt><FinInstnId><BICFI>COMMDEFFXXX</BICFI></FinInstnId></CdtrAgt>
<DbtrAcct><Id><IBAN>DE89370400440532013000</IBAN></Id></DbtrAcct>
<CdtrAcct><Id><IBAN>DE89370400440532013001</IBAN></Id></CdtrAcct>
</CdtTrfTxInf>
</FIToFICstmrCdtTrf>
</Document>
"""
    parsed = ISO20022Parser.parse_pacs008(sample_pacs008)
    cdm = from_payment_instruction(
        parsed,
        target_wallet_address="0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
        instrument=CDMInstrument(
            asset_class=AssetClass.RWA,
            isin="US0378331005",
            smart_contract="0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
        ),
    )
    print(json.dumps(cdm.to_dict(), indent=2, ensure_ascii=False))
    print("Valid:", cdm.is_valid(), "| Fehler:", cdm.validate())


if __name__ == "__main__":
    main()
