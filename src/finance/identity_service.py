# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`finance.identity_service` — Identity & Access functions.

Functions 26.1 from the *Finance System Gesamtkonzept*: register user, verify
KYC, authenticate, authorize, reset password.
"""

from __future__ import annotations

import secrets
from dataclasses import replace
from datetime import datetime

from finance.models import KycLevel, User


def register_user(
    user_id: str,
    email: str,
    phone: str,
    password_hash: str,
    *,
    tenant_id: str = "",
) -> User:
    """Create a new user with LEVEL_1 KYC."""
    return User(
        user_id=user_id,
        email=email,
        phone=phone,
        password_hash=password_hash,
        created_at=datetime.now().isoformat(),
        tenant_id=tenant_id,
    )


def verify_kyc(user: User, kyc_level: KycLevel) -> User:
    """Upgrade the user's KYC level."""
    return replace(user, kyc_level=kyc_level)


def authenticate(user: User, password_hash: str) -> bool:
    """Verify the user's password hash without any plaintext handling."""
    if user.status != "ACTIVE" or not user.password_hash:
        return False
    return secrets.compare_digest(user.password_hash, password_hash)


def authorize(user: User, required_level: KycLevel) -> bool:
    """Check whether the user meets the required KYC level."""
    if user.status != "ACTIVE":
        return False
    user_level = int(user.kyc_level.name[-1])
    required = int(required_level.name[-1])
    return user_level >= required


def reset_password(user: User, new_hash: str) -> User:
    """Replace the password hash with a new one."""
    return replace(user, password_hash=new_hash)
