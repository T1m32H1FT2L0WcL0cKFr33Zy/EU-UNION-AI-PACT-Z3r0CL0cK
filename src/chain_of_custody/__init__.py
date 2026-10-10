# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Six-Layer Chain of Custody (L0 Bare-Metal → L6 Governance & Policy).

Integritätskette mit Hash-Kette über alle Schichten, Verifikationsprotokollen
und Compliance-Referenzen (EU AI Act, DORA, GDPR, eIDAS 2.0, MiCA, PSD2/3).
"""

from .custody import (
    CUSTODY_MATRIX,
    CustodyChain,
    CustodyLayer,
    LayerSpec,
    LayerVerification,
    VerificationStatus,
)

__all__ = [
    "CUSTODY_MATRIX",
    "CustodyChain",
    "CustodyLayer",
    "LayerSpec",
    "LayerVerification",
    "VerificationStatus",
]
