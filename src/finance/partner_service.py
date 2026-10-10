# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`finance.partner_service` — Partner & Contract functions.

Functions 26.4 from the *Finance System Gesamtkonzept*: submit partner, approve
partner, create contract, rotate API key, generate partner report.
"""

from __future__ import annotations

import hashlib
from dataclasses import replace
from datetime import datetime

from finance.models import Contract, FeeSchedule, Partner, PartnerType


def submit_partner(
    partner_id: str,
    legal_name: str,
    tax_id: str,
    type: PartnerType,
    *,
    risk_class: str = "LOW",
) -> Partner:
    """Submit a partner for approval."""
    return Partner(
        partner_id=partner_id,
        legal_name=legal_name,
        tax_id=tax_id,
        type=type,
        status="PENDING",
        risk_class=risk_class,
    )


def approve_partner(partner: Partner) -> Partner:
    """Approve a pending partner."""
    return replace(partner, status="ACTIVE")


def create_contract(
    contract_id: str,
    partner_id: str,
    contract_type: str,
    start_date: str,
    end_date: str,
    *,
    fee_schedule: FeeSchedule | None = None,
) -> Contract:
    """Create a contract for an approved partner."""
    return Contract(
        contract_id=contract_id,
        partner_id=partner_id,
        type=contract_type,
        start_date=start_date,
        end_date=end_date,
        fee_schedule=fee_schedule or FeeSchedule(),
    )


def rotate_api_key(partner: Partner, new_key: str) -> Partner:
    """Rotate the partner API key and store a SHA-256 hash."""
    new_hash = hashlib.sha256(new_key.encode("utf-8")).hexdigest()
    return replace(partner, api_key_hash=new_hash)


def generate_partner_report(partner: Partner) -> dict[str, object]:
    """Generate a basic partner report."""
    return {
        "partner_id": partner.partner_id,
        "legal_name": partner.legal_name,
        "type": partner.type.value,
        "status": partner.status,
        "risk_class": partner.risk_class,
        "generated_at": datetime.now().isoformat(),
    }
