# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Finance Datapipe — the *Atomic Code Projector* pipeline.

Registry-driven ingestion, atomic code inspection, ping-resonance ledger,
twin assets with a simulated financial matrix and declarative edge routing.
"""

from .edge import (
    ContainerSlot,
    DeploymentPlan,
    EdgePlanner,
    EdgeRoute,
    deterministic_port,
    wildcard_hostname,
)
from .inspector import AtomicMetrics, InspectionResult, analyze_atoms, inspect_artefact
from .pipe import (
    DEMO_ARTEFACT_TEXT,
    DEMO_REGISTRY_MD,
    DatapipeReport,
    FinanceDatapipe,
    PipeStageResult,
    run_demo,
)
from .registry import (
    IngestionRegistry,
    PolicyVerdict,
    RepositoryRecord,
    SourceKind,
    SourcePolicy,
    parse_repositories_markdown,
    slugify,
)
from .resonance import PingResonanceLedger, ResonancePulse, hash_pulse
from .twin_asset import (
    EntityRegistration,
    FinancialMatrix,
    TwinAsset,
    TwinAssetRegistry,
    derive_wallet_address,
)

__all__ = [
    "AtomicMetrics",
    "ContainerSlot",
    "DEMO_ARTEFACT_TEXT",
    "DEMO_REGISTRY_MD",
    "DatapipeReport",
    "DeploymentPlan",
    "EdgePlanner",
    "EdgeRoute",
    "EntityRegistration",
    "FinanceDatapipe",
    "FinancialMatrix",
    "IngestionRegistry",
    "InspectionResult",
    "PingResonanceLedger",
    "PipeStageResult",
    "PolicyVerdict",
    "RepositoryRecord",
    "ResonancePulse",
    "SourceKind",
    "SourcePolicy",
    "TwinAsset",
    "TwinAssetRegistry",
    "analyze_atoms",
    "derive_wallet_address",
    "deterministic_port",
    "hash_pulse",
    "inspect_artefact",
    "parse_repositories_markdown",
    "run_demo",
    "slugify",
    "wildcard_hostname",
]
