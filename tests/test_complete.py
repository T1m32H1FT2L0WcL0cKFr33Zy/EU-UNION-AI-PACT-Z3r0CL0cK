# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests for the complete Finance Systems Compliance build."""

from __future__ import annotations

from finance import (
    ARCHIVE_MODULE_MAP,
    AIFraternityNetwork,
    AIFraternityNetworkCorpus,
    ArchiveLibrary,
    AssetTokenUniverse,
    BankingUniverse,
    BuildComplete,
    CompleteBuild,
    EuPremiumGlob,
    EuSovereignSettlement,
    EuTradingUi,
    FinanceConceptDocument,
    HnossComplianceBridge,
    IPOAssetMapping,
    LivewireWorkbenchApp,
    LongTermVision,
    LuxuryAssetStablecoinMapping,
    MaTisIntegration,
    ResonanceContract,
    SourceCorpus,
    UniversalAtlas,
    Vision,
)
from finance.complete_universe import CompleteBuild as CB


def test_complete_build_summary() -> None:
    """The complete build should produce a summary containing the project name."""
    summary = CB().summary()
    assert "Finance Systems Compliance" in summary
    assert "modules" in summary


def test_complete_build_report() -> None:
    """The complete build report should contain all registered modules."""
    report = CB().build_report()
    assert report["project"] == "Finance Systems Compliance"
    assert report["version"] == "0.2.0"
    assert len(report["modules"]) > 0
    for module in report["modules"]:
        assert "name" in module
        assert "summary" in module
        assert "data" in module


def test_all_public_classes_importable() -> None:
    """Every public class exported from ``finance`` should be importable."""
    classes = [
        AIFraternityNetwork,
        AIFraternityNetworkCorpus,
        ArchiveLibrary,
        AssetTokenUniverse,
        BankingUniverse,
        BuildComplete,
        CompleteBuild,
        EuPremiumGlob,
        EuSovereignSettlement,
        EuTradingUi,
        FinanceConceptDocument,
        HnossComplianceBridge,
        IPOAssetMapping,
        LivewireWorkbenchApp,
        LongTermVision,
        LuxuryAssetStablecoinMapping,
        MaTisIntegration,
        ResonanceContract,
        SourceCorpus,
        UniversalAtlas,
        Vision,
    ]
    for cls in classes:
        instance = cls()
        assert instance is not None


def test_archive_module_map() -> None:
    """The archive module map should list the archive classes."""
    assert "ArchiveLibrary" in ARCHIVE_MODULE_MAP
    assert "SourceCorpus" in ARCHIVE_MODULE_MAP
    assert "UniversalAtlas" in ARCHIVE_MODULE_MAP
