# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""
open_compliance

Universal Open Compliance Tech Stack — das modulare 5-Schichten-Modell für
regulierte digitale Vermögenswerte (RWA, CBDC, Stablecoins, tokenisierte
Marktwerte) über alle Ebenen: nationale Zentralbanken, globale Post-Trade-
Infrastrukturen (DTCC, Euroclear) bis hin zu tokenisierten Real-World Assets.

Module:
    - tech_stack:            Das 5-Schichten-Modell (Core Ledger bis API Gateway)
    - product_id_mapping:    Production ID Stack (ISIN/CFI/FIGI/LEI/DTI/UETR/vLEI)
    - iso20022_bridge:       ISO 20022 Multi-Format Bridge (pacs.008, camt.050)
    - cdm_integration:       FINOS Common Domain Model (CDM)
    - compliance_gate:       Compliance Gate Pattern (KYC/AML, MiCA, DORA, Sanktionen)
    - jurisdiction_pipeline: Multi-Jurisdiction Compliance Pipeline + Proof-Hash
"""

from .cdm_integration import (
    AssetClass,
    CDMInstrument,
    CDMParseError,
    CDMParty,
    CDMPaymentInstruction,
    TradeStatus,
    from_payment_instruction,
)
from .compliance_gate import (
    ComplianceGate,
    GateCheck,
    GateContext,
    GateDecision,
    GateResult,
    IdentityRegistry,
)
from .iso20022_bridge import (
    ISO20022ParseError,
    ISO20022Parser,
    LiquidityTransfer,
    PaymentInstruction,
)
from .jurisdiction_pipeline import (
    AssetType,
    ComplianceValidationResult,
    JurisdictionRule,
    TransactionContext,
    UniversalComplianceTrustEngine,
)
from .product_id_mapping import (
    IDStandard,
    ProductID,
    ProductIDChain,
    build_chain,
)
from .tech_stack import (
    UNIVERSAL_TECH_STACK,
    StackComponent,
    StackLayer,
    StackLayerSpec,
    UniversalOpenComplianceStack,
)

__all__ = [
    # tech_stack
    "StackComponent",
    "StackLayer",
    "StackLayerSpec",
    "UniversalOpenComplianceStack",
    "UNIVERSAL_TECH_STACK",
    # product_id_mapping
    "IDStandard",
    "ProductID",
    "ProductIDChain",
    "build_chain",
    # iso20022_bridge
    "ISO20022ParseError",
    "ISO20022Parser",
    "LiquidityTransfer",
    "PaymentInstruction",
    # cdm_integration
    "AssetClass",
    "CDMParty",
    "CDMParseError",
    "CDMPaymentInstruction",
    "CDMInstrument",
    "TradeStatus",
    "from_payment_instruction",
    # compliance_gate
    "ComplianceGate",
    "GateCheck",
    "GateContext",
    "GateDecision",
    "GateResult",
    "IdentityRegistry",
    # jurisdiction_pipeline
    "AssetType",
    "ComplianceValidationResult",
    "JurisdictionRule",
    "TransactionContext",
    "UniversalComplianceTrustEngine",
]
