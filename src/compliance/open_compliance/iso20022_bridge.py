#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""
iso20022_bridge.py

ISO 20022 Multi-Format Bridge — parst eingehende XML-Nachrichten
(pacs.008.001.08, camt.050.001.05) und wandelt sie in interne,
maschinenlesbare Dataclasses um. Damit können Zahlungsanweisungen und
Liquiditätsübertragungen aus dem Zentralbank-/Bankenumfeld (EZB TARGET,
BIS Nexus, SWIFT) in den Open Compliance Tech Stack eingespeist und als
atomares Settlement auf der DLT-Ebene ausgeführt werden.

Unterstützte Nachrichten:
    - pacs.008.001.08  (FIToFICstmrCdtTrf)  — Interbank-Kundenüberweisung
    - camt.050.001.05  (LqdtyTrf)           — Liquiditätsübertragung (T2 <-> TARGET2-Securities)

Nur die Python-Standardbibliothek (xml.etree.ElementTree) wird verwendet.
"""

from __future__ import annotations

import xml.etree.ElementTree as ET
from dataclasses import dataclass, field
from datetime import datetime
from decimal import Decimal
from typing import Any

# ---------------------------------------------------------------------------
# Namespace-Konstanten
# ---------------------------------------------------------------------------

PACS_008_NS = "urn:iso:std:iso:20022:tech:xsd:pacs.008.001.08"
CAMT_050_NS = "urn:iso:std:iso:20022:tech:xsd:camt.050.001.05"


class ISO20022ParseError(ValueError):
    """Wird geworfen, wenn eine ISO 20022-Nachricht nicht geparst werden kann."""


# ---------------------------------------------------------------------------
# Interne Dataclasses
# ---------------------------------------------------------------------------


@dataclass
class PaymentInstruction:
    """Interne Darstellung einer pacs.008-Zahlungsanweisung."""

    message_id: str
    creation_time: datetime | None
    end_to_end_id: str
    uetr: str
    amount: Decimal
    currency: str
    settlement_date: datetime | None
    debtor_name: str | None
    debtor_iban: str | None
    debtor_bic: str | None
    creditor_name: str | None
    creditor_iban: str | None
    creditor_bic: str | None
    raw: dict[str, Any] = field(default_factory=dict, repr=False)

    def to_dict(self) -> dict[str, Any]:
        """Maschinenlesbare Darstellung."""
        return {
            "message_type": "pacs.008.001.08",
            "message_id": self.message_id,
            "creation_time": self.creation_time.isoformat() if self.creation_time else None,
            "end_to_end_id": self.end_to_end_id,
            "uetr": self.uetr,
            "amount": str(self.amount),
            "currency": self.currency,
            "settlement_date": self.settlement_date.isoformat() if self.settlement_date else None,
            "debtor": {
                "name": self.debtor_name,
                "iban": self.debtor_iban,
                "bic": self.debtor_bic,
            },
            "creditor": {
                "name": self.creditor_name,
                "iban": self.creditor_iban,
                "bic": self.creditor_bic,
            },
        }


@dataclass
class LiquidityTransfer:
    """Interne Darstellung einer camt.050-Liquiditätsübertragung."""

    message_id: str
    creation_time: datetime | None
    end_to_end_id: str
    amount: Decimal
    currency: str
    debtor_account: str | None
    creditor_account: str | None
    raw: dict[str, Any] = field(default_factory=dict, repr=False)

    def to_dict(self) -> dict[str, Any]:
        """Maschinenlesbare Darstellung."""
        return {
            "message_type": "camt.050.001.05",
            "message_id": self.message_id,
            "creation_time": self.creation_time.isoformat() if self.creation_time else None,
            "end_to_end_id": self.end_to_end_id,
            "amount": str(self.amount),
            "currency": self.currency,
            "debitor_account": self.debtor_account,
            "creditor_account": self.creditor_account,
        }


# ---------------------------------------------------------------------------
# Hilfsfunktionen
# ---------------------------------------------------------------------------


def _localname(tag: str) -> str:
    """Entfernt den Namespace aus einem Element-Tag."""
    return tag.rsplit("}", 1)[-1]


def _find_text(element: ET.Element, path: str) -> str | None:
    """
    Sucht ein Kind-Element über einen namespace-agnostischen Pfad und
    gibt dessen Text zurück (oder None).

    path: z. B. "PmtId/UETR" oder "DbtrAgt/FinInstnId/BICFI"
    """
    current: ET.Element | None = element
    for part in path.split("/"):
        if current is None:
            return None
        current = next((child for child in current if _localname(child.tag) == part), None)
    if current is None or current.text is None:
        return None
    return current.text.strip()


def _parse_datetime(value: str | None) -> datetime | None:
    """Parst ein ISO-8601-Datum/Datetime (tolerant gegenüber 'Z')."""
    if not value:
        return None
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return None


def _parse_date(value: str | None) -> datetime | None:
    """Parst ein reines ISO-Datum (YYYY-MM-DD)."""
    if not value:
        return None
    try:
        return datetime.fromisoformat(value)
    except ValueError:
        return None


# ---------------------------------------------------------------------------
# Parser
# ---------------------------------------------------------------------------


class ISO20022Parser:
    """Namespace-agnostischer Parser für ISO 20022 XML-Nachrichten."""

    @staticmethod
    def _root(xml: str) -> ET.Element:
        try:
            return ET.fromstring(xml)
        except ET.ParseError as exc:
            raise ISO20022ParseError(f"Ungültiges XML: {exc}") from exc

    @classmethod
    def parse_pacs008(cls, xml: str) -> PaymentInstruction:
        """Parst eine pacs.008.001.08-Nachricht (FIToFICstmrCdtTrf)."""
        root = cls._root(xml)
        cdt = next((el for el in root.iter() if _localname(el.tag) == "CdtTrfTxInf"), None)
        if cdt is None:
            raise ISO20022ParseError("pacs.008: <CdtTrfTxInf> fehlt.")
        # GrpHdr ist Kind von FIToFICstmrCdtTrf (nicht von Document)
        grp_parent = next(
            (el for el in root.iter() if _localname(el.tag) == "FIToFICstmrCdtTrf"),
            root,
        )

        amount_node = next(
            (el for el in cdt.iter() if _localname(el.tag) == "IntrBkSttlmAmt"), None
        )
        if amount_node is None:
            raise ISO20022ParseError("pacs.008: <IntrBkSttlmAmt> fehlt.")

        amount_text = (amount_node.text or "").strip()
        if not amount_text:
            raise ISO20022ParseError("pacs.008: <IntrBkSttlmAmt> ist leer.")
        amount = Decimal(amount_text)
        currency = amount_node.get("Ccy", "")

        return PaymentInstruction(
            message_id=_find_text(grp_parent, "GrpHdr/MsgId") or "",
            creation_time=_parse_datetime(_find_text(grp_parent, "GrpHdr/CreDtTm")),
            end_to_end_id=_find_text(cdt, "PmtId/EndToEndId") or "",
            uetr=_find_text(cdt, "PmtId/UETR") or "",
            amount=amount,
            currency=currency,
            settlement_date=_parse_date(_find_text(cdt, "IntrBkSttlmDt")),
            debtor_name=_find_text(cdt, "Dbtr/Nm"),
            debtor_iban=_find_text(cdt, "DbtrAcct/Id/IBAN"),
            debtor_bic=_find_text(cdt, "DbtrAgt/FinInstnId/BICFI"),
            creditor_name=_find_text(cdt, "Cdtr/Nm"),
            creditor_iban=_find_text(cdt, "CdtrAcct/Id/IBAN"),
            creditor_bic=_find_text(cdt, "CdtrAgt/FinInstnId/BICFI"),
        )

    @classmethod
    def parse_camt050(cls, xml: str) -> LiquidityTransfer:
        """Parst eine camt.050.001.05-Nachricht (LqdtyTrf)."""
        root = cls._root(xml)
        lqd = next((el for el in root.iter() if _localname(el.tag) == "LqdtyTrf"), None)
        if lqd is None:
            raise ISO20022ParseError("camt.050: <LqdtyTrf> fehlt.")

        amt_node = next((el for el in lqd.iter() if _localname(el.tag) == "Amt"), None)
        if amt_node is None:
            raise ISO20022ParseError("camt.050: <Amt> fehlt.")

        amount_text = (amt_node.text or "").strip()
        if not amount_text:
            raise ISO20022ParseError("camt.050: <Amt> ist leer.")
        amount = Decimal(amount_text)
        currency = amt_node.get("WthCcy", "")

        return LiquidityTransfer(
            message_id=_find_text(lqd, "MsgHdr/MsgId") or "",
            creation_time=_parse_datetime(_find_text(lqd, "MsgHdr/CreDtTm")),
            end_to_end_id=_find_text(lqd, "LqdtyTrfId/EndToEndId") or "",
            amount=amount,
            currency=currency,
            debtor_account=_find_text(lqd, "DbtrAcct/Id/Othr/Id"),
            creditor_account=_find_text(lqd, "CdtrAcct/Id/Othr/Id"),
        )

    @classmethod
    def detect_and_parse(cls, xml: str) -> PaymentInstruction | LiquidityTransfer:
        """
        Erkennt den Nachrichtentyp anhand des Namespace und parst die
        Nachricht entsprechend.
        """
        root = cls._root(xml)
        doc_tag = _localname(root.tag)
        ns = root.tag.split("}")[0].lstrip("{") if "}" in root.tag else ""
        if ns == PACS_008_NS or doc_tag == "FIToFICstmrCdtTrf":
            return cls.parse_pacs008(xml)
        if ns == CAMT_050_NS or doc_tag == "LqdtyTrf":
            return cls.parse_camt050(xml)
        raise ISO20022ParseError(f"Unbekannter ISO 20022-Nachrichtentyp: {ns or doc_tag}")


def main() -> None:
    import json

    sample_pacs008 = """<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pacs.008.001.08">
<FIToFICstmrCdtTrf>
<GrpHdr>
<MsgId>ISO-DE-20261009-8819</MsgId>
<CreDtTm>2026-10-09T08:30:00Z</CreDtTm>
</GrpHdr>
<CdtTrfTxInf>
<PmtId>
<EndToEndId>E2E-RWA-10029</EndToEndId>
<UETR>a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d</UETR>
</PmtId>
<IntrBkSttlmAmt Ccy="EUR">5000.00</IntrBkSttlmAmt>
<DbtrAgt><FinInstnId><BICFI>DBEKDEFFXXX</BICFI></FinInstnId></DbtrAgt>
<CdtrAgt><FinInstnId><BICFI>COMMDEFFXXX</BICFI></FinInstnId></CdtrAgt>
<DbtrAcct><Id><IBAN>DE89370400440532013000</IBAN></Id></DbtrAcct>
<CdtrAcct><Id><IBAN>DE89370400440532013001</IBAN></Id></CdtrAcct>
</CdtTrfTxInf>
</FIToFICstmrCdtTrf>
</Document>
"""
    parsed = ISO20022Parser.detect_and_parse(sample_pacs008)
    print(json.dumps(parsed.to_dict(), indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
