# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Konzept 13 — System Access Points (Federated Sovereign Intelligence Registry).

Implements the Official-Endpoint principle (no account credentials stored) and
the 6-step pipeline: Find -> Classify -> Validate -> Cross-Connect -> Evidence ->
Direct Official Endpoint.
"""

from __future__ import annotations

import hashlib
import json
from dataclasses import dataclass, field
from typing import Any
from urllib.parse import urlparse


@dataclass(frozen=True)
class OfficialAccessPoint:
    """Verified institutional endpoint without local account storage."""

    point_id: str
    institution: str
    domain_category: str
    official_url: str
    jurisdiction: str
    related_concepts: tuple[str, ...] = field(default_factory=tuple)
    evidence_hash: str = ""

    def __post_init__(self) -> None:
        parsed = urlparse(self.official_url.strip())
        if parsed.scheme != "https":
            raise ValueError(f"Official endpoint must use HTTPS: {self.official_url}")
        if not parsed.netloc or "@" in parsed.netloc:
            raise ValueError(f"Invalid or credential-bearing endpoint host: {self.official_url}")
        if parsed.username or parsed.password:
            raise ValueError("Official-Endpoint principle forbids embedded credentials")
        computed = self.compute_evidence_hash()
        if self.evidence_hash and self.evidence_hash != computed:
            raise ValueError("evidence_hash mismatch")
        object.__setattr__(self, "evidence_hash", computed)

    def compute_evidence_hash(self) -> str:
        payload = {
            "point_id": self.point_id.strip(),
            "institution": self.institution.strip(),
            "domain_category": self.domain_category.strip(),
            "official_url": self.official_url.strip(),
            "jurisdiction": self.jurisdiction.strip(),
            "related_concepts": list(self.related_concepts),
        }
        raw = json.dumps(payload, sort_keys=True, separators=(",", ":")).encode("utf-8")
        return hashlib.sha256(raw).hexdigest()

    def to_dict(self) -> dict[str, Any]:
        return {
            "point_id": self.point_id,
            "institution": self.institution,
            "domain_category": self.domain_category,
            "official_url": self.official_url,
            "jurisdiction": self.jurisdiction,
            "related_concepts": list(self.related_concepts),
            "evidence_hash": self.evidence_hash,
            "account_storage": "NONE_OFFICIAL_ENDPOINT_ONLY",
        }


DEFAULT_OFFICIAL_ENDPOINTS: tuple[dict[str, Any], ...] = (
    {
        "point_id": "SAP-EU-DFP",
        "institution": "EU Digital Finance Platform",
        "domain_category": "regulatory_sandbox",
        "official_url": "https://digital-finance-platform.ec.europa.eu",
        "jurisdiction": "EU",
        "related_concepts": ("Konzept 01", "Konzept 02", "Konzept 05"),
    },
    {
        "point_id": "SAP-EU-EBSI",
        "institution": "European Blockchain Services Infrastructure (EBSI)",
        "domain_category": "blockchain_identity",
        "official_url": "https://digital-strategy.ec.europa.eu/en/policies/european-blockchain-services-infrastructure",
        "jurisdiction": "EU",
        "related_concepts": ("Konzept 01", "Konzept 05"),
    },
    {
        "point_id": "SAP-EU-AI-OFFICE",
        "institution": "EU AI Office & AI Pact",
        "domain_category": "ai_governance",
        "official_url": "https://digital-strategy.ec.europa.eu/en/policies/ai-office",
        "jurisdiction": "EU",
        "related_concepts": ("Konzept 01", "Konzept 10", "Konzept 25"),
    },
    {
        "point_id": "SAP-EU-EUIPO",
        "institution": "European Union Intellectual Property Office (EUIPO)",
        "domain_category": "intellectual_property",
        "official_url": "https://www.euipo.europa.eu",
        "jurisdiction": "EU",
        "related_concepts": ("Konzept 14", "Konzept 15", "Konzept 16"),
    },
    {
        "point_id": "SAP-EP-EPO",
        "institution": "European Patent Office (EPO)",
        "domain_category": "intellectual_property",
        "official_url": "https://www.epo.org",
        "jurisdiction": "EP",
        "related_concepts": ("Konzept 14", "Konzept 15"),
    },
    {
        "point_id": "SAP-INT-WIPO",
        "institution": "World Intellectual Property Organization (WIPO)",
        "domain_category": "intellectual_property",
        "official_url": "https://www.wipo.int",
        "jurisdiction": "INT",
        "related_concepts": ("Konzept 14", "N03 CODEX_LAW"),
    },
    {
        "point_id": "SAP-US-DTCC",
        "institution": "Depository Trust & Clearing Corporation (DTCC)",
        "domain_category": "clearing_settlement",
        "official_url": "https://www.dtcc.com",
        "jurisdiction": "US",
        "related_concepts": ("Konzept 02", "Konzept 09"),
    },
    {
        "point_id": "SAP-DE-BAFIN",
        "institution": "Bundesanstalt fuer Finanzdienstleistungsaufsicht (BaFin)",
        "domain_category": "financial_supervision",
        "official_url": "https://www.bafin.de",
        "jurisdiction": "DE",
        "related_concepts": ("Konzept 02", "Konzept 03", "Konzept 05", "Konzept 07"),
    },
)


class SystemAccessPointRegistry:
    """Federated official-endpoint registry implementing the 6-step SAP pipeline."""

    PIPELINE_STEPS: tuple[str, ...] = (
        "FIND",
        "CLASSIFY",
        "VALIDATE",
        "CROSS_CONNECT",
        "EVIDENCE",
        "DIRECT_OFFICIAL_ENDPOINT",
    )

    def __init__(self, endpoints: list[OfficialAccessPoint] | None = None) -> None:
        self._points: dict[str, OfficialAccessPoint] = {}
        for item in endpoints or []:
            self.register(item)

    @classmethod
    def default(cls) -> SystemAccessPointRegistry:
        registry = cls()
        for entry in DEFAULT_OFFICIAL_ENDPOINTS:
            registry.register(OfficialAccessPoint(**entry))
        return registry

    def register(self, point: OfficialAccessPoint) -> OfficialAccessPoint:
        self._points[point.point_id] = point
        return point

    def find(
        self, *, query: str = "", category: str = "", jurisdiction: str = ""
    ) -> list[OfficialAccessPoint]:
        q = query.strip().lower()
        cat = category.strip().lower()
        jur = jurisdiction.strip().upper()
        results: list[OfficialAccessPoint] = []
        for pt in self._points.values():
            if cat and pt.domain_category.lower() != cat:
                continue
            if jur and pt.jurisdiction.upper() != jur:
                continue
            if q and q not in pt.institution.lower() and q not in pt.point_id.lower():
                continue
            results.append(pt)
        return sorted(results, key=lambda p: p.point_id)

    def cross_connect(self, concept_ref: str) -> list[OfficialAccessPoint]:
        needle = concept_ref.strip().lower()
        return [
            pt
            for pt in sorted(self._points.values(), key=lambda p: p.point_id)
            if any(needle in c.lower() for c in pt.related_concepts)
        ]

    def to_dict(self) -> dict[str, Any]:
        return {
            "concept_ref": "Konzept 13 (System Access Points)",
            "pipeline_steps": list(self.PIPELINE_STEPS),
            "account_storage_policy": "NONE_OFFICIAL_ENDPOINT_ONLY",
            "endpoint_count": len(self._points),
            "endpoints": [
                pt.to_dict() for pt in sorted(self._points.values(), key=lambda p: p.point_id)
            ],
        }
