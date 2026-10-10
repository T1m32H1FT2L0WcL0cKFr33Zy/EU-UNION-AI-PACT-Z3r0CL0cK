# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`finance.portal` — HNOSS Compliance Portal.

Reference implementation for the HNOSS hybrid compliance portal from the
*Crypto Graphie Inzstanz* source.
"""

from __future__ import annotations

import hashlib
import secrets
from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class AccessRequest:
    access_id: str
    email: str
    status: str = "PENDING"
    token_hash: str = ""
    admin_reviewed: bool = False
    questions: dict[str, str] = field(default_factory=dict)


class HnossPortal:
    """In-memory HNOSS compliance portal."""

    def __init__(self) -> None:
        self.requests: dict[str, AccessRequest] = {}
        self.audit_log: list[dict[str, object]] = []

    def _log(self, action: str, entity_id: str) -> None:
        self.audit_log.append(
            {
                "action": action,
                "entity_id": entity_id,
                "timestamp": datetime.now().isoformat(),
            }
        )

    def create_access_request(self, access_id: str, email: str) -> AccessRequest:
        request = AccessRequest(access_id=access_id, email=email)
        self.requests[access_id] = request
        self._log("ACCESS_REQUEST_CREATED", access_id)
        return request

    def generate_token(self, access_id: str) -> str:
        """Generate a 32-byte verify token and return the raw token."""
        raw = secrets.token_hex(32)
        request = self.requests[access_id]
        request.token_hash = hashlib.sha256(raw.encode("utf-8")).hexdigest()
        self._log("TOKEN_GENERATED", access_id)
        return raw

    def confirm_email(self, access_id: str, raw_token: str) -> bool:
        """Confirm the email via the raw token."""
        request = self.requests[access_id]
        expected = hashlib.sha256(raw_token.encode("utf-8")).hexdigest()
        if secrets.compare_digest(request.token_hash, expected):
            request.status = "CONFIRMED"
            self._log("EMAIL_CONFIRMED", access_id)
            return True
        return False

    def admin_review(self, access_id: str, reviewer_id: str) -> AccessRequest:
        request = self.requests[access_id]
        request.status = "APPROVED"
        request.admin_reviewed = True
        self._log("ADMIN_REVIEWED", access_id)
        return request

    def add_question_response(self, access_id: str, question: str, answer: str) -> AccessRequest:
        request = self.requests[access_id]
        request.questions[question] = answer
        self._log("QUESTION_ANSWERED", access_id)
        return request

    def export(self, access_id: str) -> dict[str, object]:
        request = self.requests[access_id]
        return {
            "access_id": request.access_id,
            "email": request.email,
            "status": request.status,
            "admin_reviewed": request.admin_reviewed,
            "questions": request.questions,
        }

    def delete(self, access_id: str) -> bool:
        if access_id not in self.requests:
            return False
        del self.requests[access_id]
        self._log("DELETED", access_id)
        return True

    def audit_export(self) -> list[dict[str, object]]:
        return list(self.audit_log)
