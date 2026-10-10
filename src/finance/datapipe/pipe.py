# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`finance.datapipe.pipe` — Finance Datapipe orchestrator.

Wires the five modules of the *Finance Datapipe / Atomic Code Projector*
specification into one deterministic, auditable pipeline:

1. :class:`~finance.datapipe.registry.IngestionRegistry` — registry-driven
   ingestion of repositories from a Markdown file or explicit calls.
2. :func:`~finance.datapipe.inspector.inspect_artefact` — atomic code
   decomposition and ping-resonance score.
3. :class:`~finance.datapipe.resonance.PingResonanceLedger` — timestamped,
   hash-chained activity pulses.
4. :class:`~finance.datapipe.twin_asset.TwinAssetRegistry` — twin assets
   with the simulated financial matrix and entity anchoring.
5. :class:`~finance.datapipe.edge.EdgePlanner` — declarative container and
   wildcard-DNS routing plans.

The pipeline performs no network access and executes no containers: it
turns registered artefacts and their texts into a verifiable report — a
finance datapipeline, not a trading or scraping engine.
"""

from __future__ import annotations

from dataclasses import asdict, dataclass, field
from typing import Any

from .._base import SummarisableDataclass
from .edge import DeploymentPlan, EdgePlanner
from .inspector import InspectionResult, inspect_artefact
from .registry import IngestionRegistry, SourcePolicy
from .resonance import PingResonanceLedger
from .twin_asset import EntityRegistration, TwinAssetRegistry

DEMO_REGISTRY_MD = """\
# repositories.md — Finance Datapipe registry (demo)

- [Finance Concept](https://github.com/example/finance-concept)
- [Settlement Engine](https://gitlab.com/example/settlement-engine)
- [Model Registry](https://huggingface.co/example/model-registry)
- [Decentralised Node](https://radicle.xyz/example/node)
"""

DEMO_ARTEFACT_TEXT = '''\
def settle_payment(order):
    """Validate, clear and settle one payment order."""
    ledger = post_entry(order, previous_hash="")
    return ledger.hash
'''


@dataclass
class PipeStageResult:
    """One artefact's result after a full datapipe pass."""

    slug: str
    repo_url: str
    inspection: InspectionResult
    asset: dict[str, Any]
    deployment: DeploymentPlan | None


@dataclass
class DatapipeReport:
    """Aggregated report of one datapipe run."""

    registry: dict[str, Any]
    stages: list[PipeStageResult]
    ledger: dict[str, Any]
    twins: dict[str, Any]
    edge: dict[str, Any]

    def to_dict(self) -> dict[str, Any]:
        """Serialise the report into a plain dictionary."""
        return {
            "registry": self.registry,
            "stages": [
                {
                    "slug": stage.slug,
                    "repo_url": stage.repo_url,
                    "inspection": {
                        "artefact": stage.inspection.artefact,
                        "metrics": asdict(stage.inspection.metrics),
                        "resonance_score": stage.inspection.resonance_score,
                        "levels": stage.inspection.levels,
                    },
                    "asset": stage.asset,
                    "deployment": (
                        None
                        if stage.deployment is None
                        else {
                            "container": asdict(stage.deployment.container),
                            "route": asdict(stage.deployment.route),
                        }
                    ),
                }
                for stage in self.stages
            ],
            "ledger": self.ledger,
            "twins": self.twins,
            "edge": self.edge,
        }

    def summary(self) -> str:
        """Return a short human-readable summary."""
        return f"DatapipeReport: {len(self.stages)} stages"


@dataclass
class FinanceDatapipe(SummarisableDataclass):
    """End-to-end Finance Datapipe (Atomic Code Projector)."""

    name: str = "Finance Datapipe"
    description: str = (
        "Registry-driven pipeline turning repositories into inspected, "
        "resonating twin assets with declarative edge deployment plans."
    )
    policy: SourcePolicy = field(default_factory=SourcePolicy.default)
    entity: EntityRegistration = field(
        default_factory=lambda: EntityRegistration(entity_name="EU-UNION-AI-PACT")
    )
    public_ip: str = "127.0.0.1"
    dns_provider: str = "sslip.io"

    @classmethod
    def default(cls) -> FinanceDatapipe:
        """Return the default finance datapipe configuration."""
        return cls(
            entity=EntityRegistration(
                entity_name="EU-UNION-AI-PACT",
                lei="529900-EU-UNION-AI-PACT",
                duns="",
                pic="999999999",
            )
        )

    def run(
        self,
        registry_markdown: str,
        artefact_texts: dict[str, str] | None = None,
        timestamp: str = "",
        views: int = 0,
        benchmark: float = 1.0,
    ) -> DatapipeReport:
        """Run the full pipeline over a registry file and artefact texts.

        ``artefact_texts`` maps repository slugs to source text to inspect;
        slugs without a text still receive a twin asset and a deployment
        plan but no inspection stage result.
        """
        registry = IngestionRegistry(policy=self.policy)
        registry.ingest_markdown(registry_markdown, registered_at=timestamp)

        ledger = PingResonanceLedger()
        twins = TwinAssetRegistry(entity=self.entity)
        planner = EdgePlanner(public_ip=self.public_ip, dns_provider=self.dns_provider)
        texts = artefact_texts or {}
        stages: list[PipeStageResult] = []
        plans: list[DeploymentPlan] = []

        for record in registry.accepted():
            ledger.emit(record.slug, "ingested", timestamp)
            asset = twins.get_or_create(record.slug, created_at=timestamp)

            text = texts.get(record.slug, "")
            inspection = inspect_artefact(record.slug, text)
            asset.resonance_score = inspection.resonance_score
            matrix = asset.pulse_circulation(views_delta=views, benchmark_multiplier=benchmark)
            ledger.emit(
                record.slug,
                "circulation",
                timestamp,
                resonance_score=inspection.resonance_score,
            )

            plan = planner.plan(record.slug, record.url)
            plans.append(plan)
            ledger.emit(record.slug, "deployment_planned", timestamp)

            stages.append(
                PipeStageResult(
                    slug=record.slug,
                    repo_url=record.url,
                    inspection=inspection,
                    asset={
                        "wallet_address": asset.wallet_address,
                        "financial_matrix": asdict(matrix),
                    },
                    deployment=plan,
                )
            )

        return DatapipeReport(
            registry=registry.to_dict(),
            stages=stages,
            ledger=ledger.to_dict(),
            twins=twins.to_dict(),
            edge=planner.to_dict(plans),
        )

    def summary(self) -> str:
        """Return a short human-readable summary."""
        return f"{self.__class__.__name__}: {self.name}"


def run_demo() -> DatapipeReport:
    """Run the datapipe over the built-in demo registry and artefact."""
    pipe = FinanceDatapipe.default()
    return pipe.run(
        DEMO_REGISTRY_MD,
        artefact_texts={"finance-concept": DEMO_ARTEFACT_TEXT},
        timestamp="2026-01-01T00:00:00+00:00",
        views=10,
        benchmark=1.05,
    )


__all__ = [
    "DEMO_ARTEFACT_TEXT",
    "DEMO_REGISTRY_MD",
    "DatapipeReport",
    "FinanceDatapipe",
    "PipeStageResult",
    "run_demo",
]
