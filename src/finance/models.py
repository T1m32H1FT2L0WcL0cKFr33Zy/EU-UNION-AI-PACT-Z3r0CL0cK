# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Finance system domain models.

These dataclasses are derived directly from the *Finance System Gesamtkonzept*
(2026-06-26) and the *TWIN TAXI Asset* concept. They model users, partners,
wallets, payments, ledger entries, compliance cases and products.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum


class KycLevel(str, Enum):
    LEVEL_1 = "LEVEL_1"
    LEVEL_2 = "LEVEL_2"
    LEVEL_3 = "LEVEL_3"


class PartnerType(str, Enum):
    BANK = "BANK"
    MERCHANT = "MERCHANT"
    FUND = "FUND"
    PSP = "PSP"
    EXCHANGE = "EXCHANGE"


class WalletStatus(str, Enum):
    ACTIVE = "ACTIVE"
    FROZEN = "FROZEN"
    CLOSED = "CLOSED"


class PaymentStatus(str, Enum):
    CREATED = "CREATED"
    VALIDATED = "VALIDATED"
    CLEARED = "CLEARED"
    SETTLED = "SETTLED"
    REVERSED = "REVERSED"


class PaymentType(str, Enum):
    SEPA = "SEPA"
    SEPA_INSTANT = "SEPA_INSTANT"
    INTERNAL = "INTERNAL"
    CRYPTO = "CRYPTO"
    POS = "POS"


@dataclass
class User:
    user_id: str
    email: str
    phone: str
    password_hash: str
    kyc_level: KycLevel = KycLevel.LEVEL_1
    status: str = "ACTIVE"
    created_at: str = ""
    tenant_id: str = ""


@dataclass
class Partner:
    partner_id: str
    legal_name: str
    tax_id: str
    type: PartnerType
    status: str = "ACTIVE"
    risk_class: str = "LOW"
    api_key_hash: str = ""
    contract_id: str = ""


@dataclass
class FeeSchedule:
    product_id: str = ""
    name: str = ""
    type: str = ""
    fee_fixed: float = 0.0
    fee_variable: float = 0.0
    min_fee: float = 0.0
    max_fee: float = 0.0
    valid_from: str = ""


@dataclass
class Contract:
    contract_id: str
    partner_id: str
    type: str
    start_date: str
    end_date: str
    fee_schedule: FeeSchedule = field(default_factory=FeeSchedule)
    terms_hash: str = ""


@dataclass
class Wallet:
    wallet_id: str
    owner_id: str
    currency: str
    balance: float = 0.0
    reserved_balance: float = 0.0
    status: WalletStatus = WalletStatus.ACTIVE
    type: str = "USER"


@dataclass
class Payment:
    payment_id: str
    type: PaymentType
    amount: float
    currency: str
    source: str
    target: str
    status: PaymentStatus = PaymentStatus.CREATED
    reference: str = ""
    settled_at: str = ""


@dataclass
class LedgerAccount:
    account_id: str
    code: str
    name: str
    type: str
    currency: str
    parent_id: str = ""


@dataclass
class LedgerEntry:
    entry_id: str
    payment_id: str
    account_code: str
    debit: float
    credit: float
    currency: str
    hash: str = ""
    previous_hash: str = ""


@dataclass
class ComplianceCase:
    case_id: str
    type: str
    payment_id: str
    user_id: str
    status: str = "OPEN"
    risk_score: float = 0.0
    alert_reason: str = ""
    reviewer_id: str = ""


@dataclass
class AuditLog:
    log_id: str
    entity_type: str
    entity_id: str
    action: str
    actor_id: str
    payload_hash: str
    timestamp: str
    signature: str = ""


@dataclass
class Product:
    product_id: str
    name: str
    type: str
    fee_fixed: float = 0.0
    fee_variable: float = 0.0
    min_fee: float = 0.0
    max_fee: float = 0.0
    valid_from: str = ""
