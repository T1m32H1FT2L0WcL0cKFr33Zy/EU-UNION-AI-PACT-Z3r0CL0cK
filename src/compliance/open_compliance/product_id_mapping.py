#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""
product_id_mapping.py

Production ID Stack — die lückenlose, regulatorisch anerkannte
Kennzeichnungskette für digitale Vermögenswerte. Damit ein Token (Krypto,
RWA wie Gold, tokenisierte Staatsanleihe) auf Zentralbankebene regulatorisch
konform abgewickelt werden kann, muss er über eine eindeutige Produkt-ID-Kette
verfügen:

    [1. ISIN / CFI]  ->  [2. FIGI / LEI]  ->  [3. Smart Contract ID]

ID-Standards:
    - ISIN (ISO 6166):  International Securities Identification Number
    - CFI  (ISO 10962): Conditional Form Indicator
    - FIGI:             Financial Instrument Global Identifier (Bloomberg)
    - LEI  (ISO 17442): Legal Entity Identifier
    - DTI  (ISO 24165): Digital Token Identifier
    - UETR (ISO 20022): Unique End-to-End Transaction Reference
    - vLEI:             Verifiable Legal Entity Identifier (W3C VC)
"""

from __future__ import annotations

import re
import uuid
from dataclasses import dataclass, field
from enum import Enum


class IDStandard(str, Enum):
    """Die unterstützten ID-Standards des Production ID Stack."""

    ISIN = "ISIN"
    CFI = "CFI"
    FIGI = "FIGI"
    LEI = "LEI"
    DTI = "DTI"
    UETR = "UETR"
    VLEI = "vLEI"
    SMART_CONTRACT = "SMART_CONTRACT"


# ---------------------------------------------------------------------------
# Validierungs-Regeln je ID-Standard
# ---------------------------------------------------------------------------

_ISIN_RE = re.compile(r"^[A-Z]{2}[A-Z0-9]{9}[0-9]$")  # 12 Zeichen, Checkziffer
_LEI_RE = re.compile(r"^[A-Z0-9]{18}[0-9]{2}$")  # 20 Zeichen
_FIGI_RE = re.compile(r"^BBG[0-9A-Z]{9}$")  # Standard 12-char OpenFIGI (BBG + 9 chars)
_ERC_ADDRESS_RE = re.compile(r"^0x[0-9a-fA-F]{40}$")
_UETR_RE = re.compile(r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$")


def _is_valid_isin(value: str) -> bool:
    """Prüft ISIN-Format (ISO 6166) inkl. Luhn-Checkziffer (ISO 7064, Mod 10-3)."""
    if not _ISIN_RE.match(value):
        return False
    # Luhn-Check über alle 12 Zeichen (inkl. Checkziffer)
    digits = [int(d) for d in "".join(str(ord(c) - 55) if c.isalpha() else c for c in value)]
    total = 0
    for i, d in enumerate(reversed(digits)):
        if i % 2 == 1:
            d *= 2
            if d > 9:
                d -= 9
        total += d
    return total % 10 == 0


def _is_valid_lei(value: str) -> bool:
    """Prüft LEI-Format (ISO 17442) inkl. mod-97-Checkziffer."""
    if not _LEI_RE.match(value):
        return False
    # LEI-Checkziffer: ISO 7064, Mod 97-10
    base = value[:-2]
    check = int(value[-2:])
    # Buchstaben -> Zahlen (A=10 ... Z=35)
    converted = "".join(str(ord(c) - 55) if c.isalpha() else c for c in base)
    number = int(converted)
    return (number * 100 + check) % 97 == 1


def _is_valid_figis(value: str) -> bool:
    """Prüft FIGI-Format (Bloomberg)."""
    return bool(_FIGI_RE.match(value))


def _is_valid_uetr(value: str) -> bool:
    """Prüft UETR-Format (UUID v4, ISO 20022)."""
    if not _UETR_RE.match(value):
        return False
    try:
        uuid.UUID(value)
    except ValueError:
        return False
    return True


def _is_valid_smart_contract(value: str) -> bool:
    """Prüft eine EVM-Smart-Contract-Adresse."""
    return bool(_ERC_ADDRESS_RE.match(value))


_VALIDATORS = {
    IDStandard.ISIN: _is_valid_isin,
    IDStandard.LEI: _is_valid_lei,
    IDStandard.FIGI: _is_valid_figis,
    IDStandard.UETR: _is_valid_uetr,
    IDStandard.SMART_CONTRACT: _is_valid_smart_contract,
}


@dataclass
class ProductID:
    """Eine einzelne Produkt-ID mit Standard und Wert."""

    standard: IDStandard
    value: str

    def is_valid(self) -> bool:
        """Prüft die ID gegen die Regeln ihres Standards."""
        validator = _VALIDATORS.get(self.standard)
        if validator is None:
            # CFI, DTI, vLEI: Format-Prüfung nur auf Nicht-Leere
            return bool(self.value.strip())
        return validator(self.value)

    def __str__(self) -> str:  # pragma: no cover - repr helper
        return f"{self.standard.value}={self.value}"


@dataclass
class ProductIDChain:
    """
    Die vollständige Produkt-ID-Kette eines digitalen Vermögenswerts.

    Kette:  [1. ISIN / CFI]  ->  [2. FIGI / LEI]  ->  [3. Smart Contract ID]
    """

    isin: ProductID | None = None
    cfi: ProductID | None = None
    figi: ProductID | None = None
    issuer_lei: ProductID | None = None
    dti: ProductID | None = None
    uetr: ProductID | None = None
    smart_contract: ProductID | None = None
    extra: dict[str, ProductID] = field(default_factory=dict)

    def add(self, standard: IDStandard, value: str) -> "ProductIDChain":
        """Fügt eine ID zur Kette hinzu (flüssige API)."""
        pid = ProductID(standard=standard, value=value)
        if standard == IDStandard.ISIN:
            self.isin = pid
        elif standard == IDStandard.CFI:
            self.cfi = pid
        elif standard == IDStandard.FIGI:
            self.figi = pid
        elif standard == IDStandard.LEI:
            self.issuer_lei = pid
        elif standard == IDStandard.DTI:
            self.dti = pid
        elif standard == IDStandard.UETR:
            self.uetr = pid
        elif standard == IDStandard.SMART_CONTRACT:
            self.smart_contract = pid
        else:
            self.extra[standard.value] = pid
        return self

    def all_ids(self) -> list[ProductID]:
        """Alle gesetzten IDs der Kette."""
        ids: list[ProductID] = []
        for pid in (
            self.isin,
            self.cfi,
            self.figi,
            self.issuer_lei,
            self.dti,
            self.uetr,
            self.smart_contract,
        ):
            if pid is not None:
                ids.append(pid)
        ids.extend(self.extra.values())
        return ids

    def validate(self) -> list[str]:
        """
        Validiert die Kette. Gibt eine Liste von Fehlern zurück (leer = valide).

        Regeln:
            - ISIN ist für regulierte RWAs erforderlich.
            - Alle gesetzten IDs müssen format-gültig sein.
        """
        errors: list[str] = []
        if self.isin is None:
            errors.append("ISIN fehlt (erforderlich für regulierte RWAs).")
        for pid in self.all_ids():
            if not pid.is_valid():
                errors.append(f"{pid.standard.value} ungültig: {pid.value!r}")
        return errors

    def is_complete(self) -> bool:
        """True, wenn die Kette vollständig und valide ist."""
        return not self.validate()

    def to_dict(self) -> dict[str, str]:
        """Maschinenlesbare Darstellung der Kette."""
        result: dict[str, str] = {}
        for pid in self.all_ids():
            result[pid.standard.value] = pid.value
        return result


def build_chain(
    isin: str | None = None,
    cfi: str | None = None,
    figi: str | None = None,
    issuer_lei: str | None = None,
    dti: str | None = None,
    uetr: str | None = None,
    smart_contract: str | None = None,
) -> ProductIDChain:
    """Hilfsfunktion zum Aufbauen einer Produkt-ID-Kette."""
    chain = ProductIDChain()
    if isin:
        chain.add(IDStandard.ISIN, isin)
    if cfi:
        chain.add(IDStandard.CFI, cfi)
    if figi:
        chain.add(IDStandard.FIGI, figi)
    if issuer_lei:
        chain.add(IDStandard.LEI, issuer_lei)
    if dti:
        chain.add(IDStandard.DTI, dti)
    if uetr:
        chain.add(IDStandard.UETR, uetr)
    if smart_contract:
        chain.add(IDStandard.SMART_CONTRACT, smart_contract)
    return chain


def main() -> None:
    import json

    chain = build_chain(
        isin="US0378331005",
        issuer_lei="5493001KJTIIGC801960",
        smart_contract="0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
    )
    print(json.dumps({"chain": chain.to_dict(), "errors": chain.validate()}, indent=2))


if __name__ == "__main__":
    main()
