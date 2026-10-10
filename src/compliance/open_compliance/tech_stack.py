#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""
tech_stack.py

Universal Open Compliance Tech Stack — das modulare 5-Schichten-Modell für
regulierte digitale Vermögenswerte (RWA, CBDC, Stablecoins, tokenisierte
Marktwerte) über alle Ebenen: nationale Zentralbanken, globale Post-Trade-
Infrastrukturen (DTCC, Euroclear) bis hin zu tokenisierten Real-World Assets.

Die Schichten (von unten nach oben):
    1. Core Ledger & Settlement Rails
    2. Identification, Product-IDs & Oracles
    3. Multi-Asset & Tokenization Standards
    4. Open Compliance & Automated Regulatory Engine
    5. API & Governance Gateway
"""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum
from typing import ClassVar


class StackLayer(int, Enum):
    """Die fünf Schichten des Universal Open Compliance Tech Stack."""

    CORE_LEDGER = 1
    PRODUCT_IDS_ORACLES = 2
    TOKENIZATION = 3
    COMPLIANCE_ENGINE = 4
    API_GATEWAY = 5


@dataclass(frozen=True)
class StackComponent:
    """Eine einzelne Technologie/Framework-Komponente innerhalb einer Schicht."""

    name: str
    framework: str
    function: str
    open_source: bool = True
    url: str = ""


@dataclass(frozen=True)
class StackLayerSpec:
    """Spezifikation einer Schicht des Tech Stack."""

    layer: StackLayer
    title: str
    description: str
    components: tuple[StackComponent, ...] = field(default_factory=tuple)


# ---------------------------------------------------------------------------
# Die fünf Schichten (Inhalt aus dem Universal Open Compliance Tech Stack)
# ---------------------------------------------------------------------------

_CORE_LEDGER = StackLayerSpec(
    layer=StackLayer.CORE_LEDGER,
    title="Core Ledger & Settlement Rails",
    description=(
        "Abwicklungsebene: Zentralbankgeld-Abwicklung (DvP) und Enterprise "
        "Distributed Ledger für private, regulatorisch kontrollierbare "
        "Konsortial-Chains."
    ),
    components=(
        StackComponent(
            name="EZB Pontes",
            framework="EZB Pontes (seit Sept. 2026)",
            function="Kopplung von DLT mit TARGET2/TARGET2-Securities für atomares DvP",
            url="https://www.ecb.europa.eu/",
        ),
        StackComponent(
            name="BIS Project Aurum",
            framework="BIS Innovation Hub",
            function="Multi-CBDC Brücke für grenzüberschreitende Abwicklung",
            url="https://www.bis.org/",
        ),
        StackComponent(
            name="Hyperledger Besu",
            framework="Hyperledger Besu",
            function="EVM-kompatibler Enterprise-Node, Privacy via ZK/Private State",
            url="https://www.hyperledger.org/besu",
        ),
        StackComponent(
            name="Canton Network",
            framework="Digital Asset Canton",
            function="Datenschutzkonforme Konsortial-Chain (Zero-Knowledge)",
            url="https://www.canton.network/",
        ),
        StackComponent(
            name="TARGET2-Securities",
            framework="TARGET2-Securities (EZB)",
            function="Wertpapierabwicklung in Zentralbankgeld (europäisches DTC)",
            url="https://www.ecb.europa.eu/paym/target/html/",
        ),
    ),
)

_PRODUCT_IDS = StackLayerSpec(
    layer=StackLayer.PRODUCT_IDS_ORACLES,
    title="Identification, Product-IDs & Oracles",
    description=(
        "Lückenlose, regulatorisch anerkannte Kennzeichnungskette (Production "
        "ID Stack) plus Real-Time-Valuation via Oracles."
    ),
    components=(
        StackComponent(
            name="ISIN / CFI",
            framework="ISO 6166",
            function="Identiﬁkation des traditionellen Wertpapiers / RWA-Konstrukts",
        ),
        StackComponent(
            name="DTI",
            framework="ISO 24165",
            function="Digital Token Identiﬁer für Crypto, Stablecoins & CBDC",
        ),
        StackComponent(
            name="LEI",
            framework="ISO 17442",
            function="Legal Entity Identiﬁer von Emittenten & Gegenparteien",
        ),
        StackComponent(
            name="UETR",
            framework="ISO 20022",
            function="Unique End-to-End Transaction Reference für Zahlungen",
        ),
        StackComponent(
            name="vLEI / EUDI Wallet",
            framework="eIDAS 2.0 / W3C VC",
            function="Veriﬁzierbare Credentials & Zero-Knowledge Proofs",
        ),
        StackComponent(
            name="Chainlink CCIP",
            framework="Chainlink",
            function="Cross-Chain Interoperability & Proof of Reserve (PoR)",
            url="https://chain.link/",
        ),
    ),
)

_TOKENIZATION = StackLayerSpec(
    layer=StackLayer.TOKENIZATION,
    title="Multi-Asset & Tokenization Standards",
    description=(
        "Asset-Engine: Token-Standards, die Compliance-Regeln (KYC/AML, "
        "Sperrfristen, Länder-Restriktionen) direkt im Smart Contract erzwingen."
    ),
    components=(
        StackComponent(
            name="ERC-3643",
            framework="T-REX Protocol",
            function="Industriestandard für Permissioned Tokens (RWA, Aktien, Anleihen)",
            url="https://www.erc3643.com/",
        ),
        StackComponent(
            name="ERC-1400",
            framework="ERC-1400",
            function="Security Token Standard mit Compliance-Regeln",
        ),
        StackComponent(
            name="FINOS CDM",
            framework="FINOS Common Domain Model",
            function="Einheitsdatenmodell für Derivate & Trade-Lifecycle-Events",
            url="https://www.finos.org/",
        ),
    ),
)

_COMPLIANCE_ENGINE = StackLayerSpec(
    layer=StackLayer.COMPLIANCE_ENGINE,
    title="Open Compliance & Automated Regulatory Engine",
    description=(
        "Regelwerke von Aufsichtsbehörden (BaFin, SEC, ESMA) als ausführbarer "
        "Code (Compliance as Code) plus Compliance Gate Pattern vor jeder Abwicklung."
    ),
    components=(
        StackComponent(
            name="FINOS DRR",
            framework="Digital Regulatory Reporting",
            function="Regulatorische Melderegeln als Open-Source-Code",
            url="https://www.finos.org/open-regtech",
        ),
        StackComponent(
            name="eIDAS 2.0",
            framework="EUDI Wallet ARF",
            function="Automatisierte Identität & Zero-Knowledge Proofs",
        ),
        StackComponent(
            name="Open Policy Agent",
            framework="OPA / Rego",
            function="Multi-Jurisdiction-Regelengine (200+ Jurisdiktionen)",
            url="https://www.openpolicyagent.org/",
        ),
        StackComponent(
            name="Open Bank Project",
            framework="OBP",
            function="Open-Source Banking-APIs & Regulatory Sandbox",
            url="https://github.com/OpenBankProject",
        ),
    ),
)

_API_GATEWAY = StackLayerSpec(
    layer=StackLayer.API_GATEWAY,
    title="API & Governance Gateway",
    description=(
        "Oberste Schicht: einheitliche Schnittstellen (REST, GraphQL, gRPC, "
        "ISO 20022 XML, BIZ Nexus) für den Zugriff auf den gesamten Stack."
    ),
    components=(
        StackComponent(
            name="REST / GraphQL / gRPC",
            framework="Standard-Protokolle",
            function="Programmierbare Schnittstellen für alle Module",
        ),
        StackComponent(
            name="ISO 20022 XML",
            framework="ISO 20022",
            function="pacs/camt/sese-Nachrichten für Zahlungen & Wertpapiere",
        ),
        StackComponent(
            name="BIS Nexus",
            framework="BIS Project Nexus",
            function="Grenzüberschreitende Echtzeit-Zahlungs-Gateways",
            url="https://www.bis.org/",
        ),
    ),
)

# ---------------------------------------------------------------------------
# Der vollständige Stack
# ---------------------------------------------------------------------------

UNIVERSAL_TECH_STACK: tuple[StackLayerSpec, ...] = (
    _CORE_LEDGER,
    _PRODUCT_IDS,
    _TOKENIZATION,
    _COMPLIANCE_ENGINE,
    _API_GATEWAY,
)


class UniversalOpenComplianceStack:
    """Zugriff auf das 5-Schichten-Modell des Universal Open Compliance Tech Stack."""

    LAYERS: ClassVar[tuple[StackLayerSpec, ...]] = UNIVERSAL_TECH_STACK

    def __init__(self) -> None:
        self._layers = {spec.layer: spec for spec in self.LAYERS}

    def layer(self, layer: StackLayer | int) -> StackLayerSpec:
        """Gibt die Spezifikation einer Schicht zurück."""
        key = StackLayer(layer)
        try:
            return self._layers[key]
        except KeyError as exc:  # pragma: no cover - defensive
            raise ValueError(f"Unbekannte Schicht: {layer}") from exc

    def all_layers(self) -> list[StackLayerSpec]:
        """Alle Schichten in der Reihenfolge von unten (1) nach oben (5)."""
        return [self._layers[layer_key] for layer_key in sorted(self._layers)]

    def components(self, layer: StackLayer | int) -> list[StackComponent]:
        """Alle Komponenten einer Schicht."""
        return list(self.layer(layer).components)

    def find_component(self, name: str) -> StackComponent | None:
        """Sucht eine Komponente über alle Schichten hinweg (case-insensitive)."""
        needle = name.lower()
        for spec in self.all_layers():
            for comp in spec.components:
                if needle in comp.name.lower() or needle in comp.framework.lower():
                    return comp
        return None

    def summary(self) -> dict[str, object]:
        """Erzeugt eine maschinenlesbare Zusammenfassung des Stacks."""
        return {
            "stack": "Universal Open Compliance Tech Stack",
            "layer_count": len(self.LAYERS),
            "layers": [
                {
                    "layer": int(spec.layer),
                    "title": spec.title,
                    "component_count": len(spec.components),
                    "components": [c.name for c in spec.components],
                }
                for spec in self.all_layers()
            ],
        }


def main() -> None:
    import json

    stack = UniversalOpenComplianceStack()
    print(json.dumps(stack.summary(), indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
