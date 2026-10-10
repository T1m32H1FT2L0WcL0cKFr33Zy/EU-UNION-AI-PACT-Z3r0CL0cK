# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""CompleteBuild — aggregates all Finance Systems Compliance modules.

The build can be materialised into ``docs/build_complete_report.json`` and is
used to regenerate overview documents under ``docs/`` and ``logs/``.
"""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import asdict, dataclass, field, is_dataclass
from pathlib import Path
from typing import Any

from htktc import AssetResilience, PortalMesh, WonnetModel

from . import ai_fraternity_network as aifn
from . import eu_dashboard, ma_tis, premium_glob, zeptar_semantic_scanner
from .api_credentials import ApiCredentials
from .api_gateway import FinanceApiGateway
from .archive import ArchiveLibrary, SourceCorpus, UniversalAtlas
from .bridge import HnossComplianceBridge
from .concept import BuildComplete, FinanceConceptDocument
from .contract import ResonanceContract
from .credit_rotation import RotationSimulator
from .datapipe.pipe import FinanceDatapipe
from .finance_system_konzept import FinanceSystemKonzept
from .mappings import IPOAssetMapping, LuxuryAssetStablecoinMapping
from .matis import MaTisIntegration
from .nextcloud_index import NextcloudIndex
from .ui import EuPremiumGlob, EuTradingUi, LivewireWorkbenchApp
from .universe import AssetTokenUniverse, BankingUniverse, EuSovereignSettlement
from .webhooks import WebhookRegistry


def _data_for(instance: Any) -> dict[str, Any]:
    """Return a JSON-serialisable dict for a module instance.

    Dataclasses are exported with ``asdict``; other objects are expected to
    provide a ``to_dict`` method.
    """
    if is_dataclass(instance) and not isinstance(instance, type):
        return asdict(instance)
    if hasattr(instance, "to_dict") and callable(instance.to_dict):
        return instance.to_dict()
    return {}


def _default_factories() -> list[tuple[str, Callable[[], Any], Callable[[Any], str]]]:
    """Default module factories and summarisers for the complete build."""
    return [
        (
            "ai_fraternity_network",
            aifn.AIFraternityNetworkCorpus,
            lambda corpus: corpus.summary(),
        ),
        ("archive_library", ArchiveLibrary.default, lambda m: m.summary()),
        ("source_corpus", SourceCorpus.default, lambda m: m.summary()),
        ("universal_atlas", UniversalAtlas.default, lambda m: m.summary()),
        ("matis_integration", MaTisIntegration.default, lambda m: m.summary()),
        ("livewire_workbench_app", LivewireWorkbenchApp.default, lambda m: m.summary()),
        ("eu_trading_ui", EuTradingUi.default, lambda m: m.summary()),
        ("eu_premium_glob", EuPremiumGlob.default, lambda m: m.summary()),
        ("premium_glob_visual", premium_glob.EuPremiumGlob.default, lambda m: m.summary()),
        ("nautilus_ma_tis", ma_tis.MaTisIntegration.default, lambda m: m.summary()),
        ("eu_dashboard", eu_dashboard.EuDashboardScreen.default, lambda m: m.summary()),
        (
            "zeptar_scanner",
            zeptar_semantic_scanner.ZeptarSemanticScanner.default,
            lambda m: m.summary(),
        ),
        ("finance_concept_document", FinanceConceptDocument.default, lambda m: m.summary()),
        ("build_complete", BuildComplete.default, lambda m: m.summary()),
        ("asset_token_universe", AssetTokenUniverse.default, lambda m: m.summary()),
        ("banking_universe", BankingUniverse.default, lambda m: m.summary()),
        ("eu_sovereign_settlement", EuSovereignSettlement.default, lambda m: m.summary()),
        ("ipo_asset_mapping", IPOAssetMapping.default, lambda m: m.summary()),
        (
            "luxury_asset_stablecoin_mapping",
            LuxuryAssetStablecoinMapping.default,
            lambda m: m.summary(),
        ),
        ("hnoss_compliance_bridge", HnossComplianceBridge.default, lambda m: m.summary()),
        ("resonance_contract", ResonanceContract.default, lambda m: m.summary()),
        ("api_credentials", ApiCredentials.default, lambda m: m.summary()),
        ("api_gateway", FinanceApiGateway.default, lambda m: m.summary()),
        ("webhook_registry", WebhookRegistry.default, lambda m: m.summary()),
        ("nextcloud_index", NextcloudIndex.default, lambda m: m.summary()),
        ("finance_datapipe", FinanceDatapipe.default, lambda m: m.summary()),
        ("htktc_portal_mesh", PortalMesh.default, lambda m: m.summary()),
        ("htktc_asset_resilience", AssetResilience.default, lambda m: m.summary()),
        ("htktc_wonnet_model", WonnetModel.default, lambda m: m.summary()),
        (
            "credit_rotation_simulator",
            RotationSimulator.moneyfluss_default,
            lambda m: m.summary(),
        ),
        ("finance_system_konzept", FinanceSystemKonzept.default, lambda m: m.summary()),
    ]


@dataclass
class CompleteBuild:
    """Aggregate of all finance modules including API and connector summaries."""

    module_factories: list[tuple[str, Callable[[], Any], Callable[[Any], str]]] = field(
        default_factory=_default_factories
    )

    def summary(self) -> str:
        """Return a short human-readable summary of the complete build."""
        report = self.build_report()
        names = [m["name"] for m in report.get("modules", [])]
        return (
            f"{report.get('project', 'Finance Systems Compliance')} "
            f"v{report.get('version', '0.0.0')}: "
            f"{len(names)} modules ({', '.join(names)})"
        )

    def build_report(self) -> dict[str, Any]:
        """Return a JSON-serialisable report covering every module."""
        modules: list[dict[str, Any]] = []
        for name, factory, summarise in self.module_factories:
            instance = factory()
            modules.append(
                {
                    "name": name,
                    "summary": summarise(instance),
                    "data": _data_for(instance),
                }
            )
        return {
            "project": "Finance Systems Compliance",
            "version": "0.2.0",
            "modules": modules,
        }

    def build_and_save(self, project_root: Path | None = None) -> tuple[Path, dict[str, Any]]:
        """Build the report and persist it to ``docs/build_complete_report.json``.

        Returns the path to the generated report and the report dict.
        """
        root = project_root or Path(__file__).parent.parent.parent
        docs_dir = root / "docs"
        docs_dir.mkdir(parents=True, exist_ok=True)
        report = self.build_report()
        report_path = docs_dir / "build_complete_report.json"
        import json

        report_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
        return report_path, report

    def add_module(
        self,
        name: str,
        factory: Callable[[], Any],
        summarise: Callable[[Any], str],
    ) -> "CompleteBuild":
        """Register an additional module for the complete build."""
        self.module_factories.append((name, factory, summarise))
        return self


__all__ = ["CompleteBuild"]
