# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`chain_of_custody.custody` — Six-Layer Chain of Custody.

Sechs (plus Governance) Schichten der Integritätskette, von Bare-Metal bis
Governance & Policy — jede Schicht mit eigenem Verifikationsprotokoll:

* L0 Bare-Metal & Pre-OS — TPM-Validierung, BIOS Redfish (bootctl/TPM Quote)
* L1 Kernel & Hypervisor — KVM-Checks, QEMU/OVMF-Integrität (Memory Hash Inspection)
* L2 Container & Runtime — sealed Docker/Podman (Image SHA-256 Pinning)
* L3 Transport & Messaging — WireGuard/Tailscale, OAuth2 Proxy (mTLS/TOTP)
* L4 Service & Orchestration — agentic grid 6x111 Mesh (MCP Protocol State Check)
* L5 Data & Ethics Pipeline — Partner-ID-Entkopplung, PII-Scrub, DORA/GDPR-Gates
  (Atomic Code Inspector)
* L6 Governance & Policy — EU AI Act Evaluation (Resonance Ledger Audit)
"""

from __future__ import annotations

import hashlib
import json
from dataclasses import dataclass
from datetime import datetime, timezone
from enum import Enum
from typing import Any


class CustodyLayer(str, Enum):
    """Die Schichten der Chain of Custody."""

    L0_BARE_METAL = "L0_bare_metal"
    L1_KERNEL_HYPERVISOR = "L1_kernel_hypervisor"
    L2_CONTAINER_RUNTIME = "L2_container_runtime"
    L3_TRANSPORT_MESSAGING = "L3_transport_messaging"
    L4_SERVICE_ORCHESTRATION = "L4_service_orchestration"
    L5_DATA_ETHICS = "L5_data_ethics"
    L6_GOVERNANCE_POLICY = "L6_governance_policy"


class VerificationStatus(str, Enum):
    """Status einer Schicht-Verifikation."""

    PENDING = "pending"
    VERIFIED = "verified"
    FAILED = "failed"


@dataclass(frozen=True)
class LayerSpec:
    """Spezifikation einer Custody-Schicht (Protokoll + Werkzeuge)."""

    layer: CustodyLayer
    name: str
    verification_protocol: str
    tools: tuple[str, ...]
    compliance_refs: tuple[str, ...] = ()


# Die vollständige Matrix (GitHub-Design-Dokument, 2026).
CUSTODY_MATRIX: tuple[LayerSpec, ...] = (
    LayerSpec(
        layer=CustodyLayer.L0_BARE_METAL,
        name="Bare-Metal & Pre-OS",
        verification_protocol="TPM-Validierung, BIOS Redfish (bootctl/TPM Quote)",
        tools=("bootctl", "tpm2-tools", "redfish"),
        compliance_refs=("eIDAS 2.0",),
    ),
    LayerSpec(
        layer=CustodyLayer.L1_KERNEL_HYPERVISOR,
        name="Kernel & Hypervisor",
        verification_protocol="KVM-Checks, QEMU/OVMF-Integrität (Memory Hash Inspection)",
        tools=("kvm-check", "ovmf-hash", "memory-hash-inspection"),
        compliance_refs=("ISO 27001",),
    ),
    LayerSpec(
        layer=CustodyLayer.L2_CONTAINER_RUNTIME,
        name="Container & Runtime",
        verification_protocol="Sealed Docker/Podman (Image SHA-256 Pinning)",
        tools=("docker-trust", "podman-sign", "sha256-pin"),
        compliance_refs=("ISO 27001",),
    ),
    LayerSpec(
        layer=CustodyLayer.L3_TRANSPORT_MESSAGING,
        name="Transport & Messaging",
        verification_protocol="WireGuard/Tailscale, OAuth2 Proxy (mTLS/TOTP)",
        tools=("wireguard", "tailscale", "oauth2-proxy", "mtls"),
        compliance_refs=("GDPR", "eIDAS 2.0"),
    ),
    LayerSpec(
        layer=CustodyLayer.L4_SERVICE_ORCHESTRATION,
        name="Service & Orchestration",
        verification_protocol="Agentic Grid 6x111 Mesh (MCP Protocol State Check)",
        tools=("mcp-hub", "grid-state-check"),
        compliance_refs=("DORA",),
    ),
    LayerSpec(
        layer=CustodyLayer.L5_DATA_ETHICS,
        name="Data & Ethics Pipeline",
        verification_protocol="Partner-ID-Entkopplung, PII-Scrub, DORA/GDPR-Gates "
        "(Atomic Code Inspector)",
        tools=("pii-scrub", "partner-redaction", "atomic-code-inspector"),
        compliance_refs=("GDPR", "DORA", "MiCA"),
    ),
    LayerSpec(
        layer=CustodyLayer.L6_GOVERNANCE_POLICY,
        name="Governance & Policy",
        verification_protocol="EU AI Act Evaluation (Resonance Ledger Audit)",
        tools=("ai-act-evaluator", "resonance-ledger"),
        compliance_refs=("EU AI Act 2024/1689", "eIDAS 2.0", "PSD2/3"),
    ),
)


@dataclass
class LayerVerification:
    """Verifikationsergebnis einer Schicht."""

    layer: CustodyLayer
    status: VerificationStatus = VerificationStatus.PENDING
    evidence: str = ""
    verified_at: str = ""

    def fingerprint(self) -> str:
        """Stabiler Hash über die Verifikation (Ketten-Element)."""
        canonical = json.dumps(
            {
                "layer": self.layer.value,
                "status": self.status.value,
                "evidence": self.evidence,
                "at": self.verified_at,
            },
            sort_keys=True,
            ensure_ascii=False,
        )
        return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


class CustodyChain:
    """Die vollständige Chain of Custody über alle Schichten.

    Jede Schicht wird sequenziell verifiziert; die Fingerprints bilden eine
    Hash-Kette (jedes Element referenziert den Vorgänger), sodass eine
    unbefugte Änderung an beliebiger Stelle die Kette bricht.
    """

    def __init__(self, subject: str) -> None:
        self.subject = subject
        self._verifications: dict[CustodyLayer, LayerVerification] = {}
        for spec in CUSTODY_MATRIX:
            self._verifications[spec.layer] = LayerVerification(layer=spec.layer)

    def verify_layer(self, layer: CustodyLayer, evidence: str) -> LayerVerification:
        """Eine Schicht als verifiziert markieren (mit Nachweis)."""
        v = self._verifications[layer]
        v.status = VerificationStatus.VERIFIED
        v.evidence = evidence
        v.verified_at = datetime.now(timezone.utc).isoformat()
        return v

    def fail_layer(self, layer: CustodyLayer, reason: str) -> LayerVerification:
        """Eine Schicht als fehlgeschlagen markieren (Kette bricht)."""
        v = self._verifications[layer]
        v.status = VerificationStatus.FAILED
        v.evidence = reason
        v.verified_at = datetime.now(timezone.utc).isoformat()
        return v

    def chain_hash(self) -> str:
        """Hash-Kette über alle Schichten in L0→L6-Reihenfolge.

        Jedes Element = SHA-256(vorgänger_hash + eigener_fingerprint).
        """
        chain = ""
        for spec in CUSTODY_MATRIX:
            v = self._verifications[spec.layer]
            chain = hashlib.sha256((chain + v.fingerprint()).encode("utf-8")).hexdigest()
        return chain

    def is_complete(self) -> bool:
        """True, wenn alle Schichten verifiziert sind."""
        return all(v.status == VerificationStatus.VERIFIED for v in self._verifications.values())

    def report(self) -> dict[str, Any]:
        """Vollständiger Custody-Bericht."""
        return {
            "subject": self.subject,
            "complete": self.is_complete(),
            "chain_hash": self.chain_hash(),
            "layers": [
                {
                    "layer": spec.layer.value,
                    "name": spec.name,
                    "protocol": spec.verification_protocol,
                    "status": self._verifications[spec.layer].status.value,
                    "evidence": self._verifications[spec.layer].evidence,
                    "fingerprint": self._verifications[spec.layer].fingerprint(),
                }
                for spec in CUSTODY_MATRIX
            ],
        }


def main() -> None:
    """CLI: Beispiel-Custody-Chain über alle 7 Schichten verifizieren."""
    import json as _json

    chain = CustodyChain("eu-union-ai-pact/finance-pipeline")
    chain.verify_layer(CustodyLayer.L0_BARE_METAL, "TPM Quote OK, bootctl verified")
    chain.verify_layer(CustodyLayer.L1_KERNEL_HYPERVISOR, "OVMF-Hash match, KVM checks passed")
    chain.verify_layer(CustodyLayer.L2_CONTAINER_RUNTIME, "Image SHA-256 pinned: 3f9a...")
    chain.verify_layer(CustodyLayer.L3_TRANSPORT_MESSAGING, "WireGuard + mTLS active")
    chain.verify_layer(CustodyLayer.L4_SERVICE_ORCHESTRATION, "MCP hub state: 6x111 mesh healthy")
    chain.verify_layer(CustodyLayer.L5_DATA_ETHICS, "PII scrub 0 hits, partner IDs decoupled")
    chain.verify_layer(CustodyLayer.L6_GOVERNANCE_POLICY, "AI Act eval: limited risk, attested")

    print(_json.dumps(chain.report(), indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
