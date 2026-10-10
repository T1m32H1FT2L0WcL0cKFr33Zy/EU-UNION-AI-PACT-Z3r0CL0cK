# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests for the Finance Datapipe (Atomic Code Projector) modules."""

from __future__ import annotations

import pytest

from finance.datapipe import (
    DEMO_REGISTRY_MD,
    EdgePlanner,
    EntityRegistration,
    FinanceDatapipe,
    IngestionRegistry,
    PingResonanceLedger,
    PolicyVerdict,
    SourceKind,
    SourcePolicy,
    TwinAsset,
    TwinAssetRegistry,
    analyze_atoms,
    derive_wallet_address,
    deterministic_port,
    inspect_artefact,
    parse_repositories_markdown,
    run_demo,
    slugify,
    wildcard_hostname,
)

TS = "2026-09-24T00:00:00+00:00"

# ---------------------------------------------------------------------------
# Registry & ingestion
# ---------------------------------------------------------------------------


def test_parse_repositories_markdown() -> None:
    entries = parse_repositories_markdown(DEMO_REGISTRY_MD)
    assert len(entries) == 4
    assert entries[0] == (
        "Finance Concept",
        "https://github.com/example/finance-concept",
    )


def test_slugify() -> None:
    assert slugify("Finance Concept") == "finance-concept"
    assert slugify("  Weird_Name!! ") == "weird-name"


def test_registry_accepts_allowed_hosts() -> None:
    registry = IngestionRegistry()
    record = registry.register("Finance Concept", "https://github.com/example/finance-concept", TS)
    assert record.verdict is PolicyVerdict.ACCEPTED
    assert record.source is SourceKind.GITHUB
    assert record.slug == "finance-concept"
    assert record in registry.accepted()


def test_registry_rejects_unknown_host_and_http() -> None:
    registry = IngestionRegistry()
    bad_host = registry.register("x", "https://evil.example.org/repo", TS)
    assert bad_host.verdict is PolicyVerdict.REJECTED
    bad_http = registry.register("y", "http://github.com/example/y", TS)
    assert bad_http.verdict is PolicyVerdict.REJECTED
    assert len(registry.rejected) == 2
    assert registry.accepted() == []


def test_registry_self_hosted_http_allowed() -> None:
    registry = IngestionRegistry()
    record = registry.register("internal", "http://git.corp/repo", TS)
    assert record.verdict is PolicyVerdict.ACCEPTED
    assert record.source is SourceKind.SELF_HOSTED


def test_registry_deduplicates_by_slug() -> None:
    registry = IngestionRegistry()
    registry.register("Same", "https://github.com/a/x", TS)
    registry.register("same", "https://github.com/a/y", TS)
    assert len(registry.accepted()) == 1


def test_custom_policy_restricts_sources() -> None:
    policy = SourcePolicy(allowed_hosts={SourceKind.GITHUB: ("github.com",)})
    registry = IngestionRegistry(policy=policy)
    rejected = registry.register("gl", "https://gitlab.com/a/b", TS)
    assert rejected.verdict is PolicyVerdict.REJECTED


# ---------------------------------------------------------------------------
# Atomic Code Inspector
# ---------------------------------------------------------------------------


def test_analyze_atoms_counts() -> None:
    code = "def f():\n    return 1\n"
    metrics = analyze_atoms(code)
    assert metrics.characters == len(code)
    assert metrics.newlines == 2
    assert metrics.blocks == 1
    assert metrics.words > 0
    assert metrics.punctuation > 0


def test_resonance_score_is_deterministic_and_bounded() -> None:
    code = "def f():\n    return 1\n"
    first = inspect_artefact("a", code).resonance_score
    second = inspect_artefact("a", code).resonance_score
    assert first == second
    assert first >= 1.0


def test_inspection_levels_split() -> None:
    result = inspect_artefact("a", "def f():\n    pass  # done.\n")
    assert set(result.levels) == {"micro", "syntax", "macro"}
    assert result.levels["micro"]["characters"] == len("def f():\n    pass  # done.\n")
    assert result.levels["macro"]["blocks"] == 1


# ---------------------------------------------------------------------------
# Ping-resonance ledger
# ---------------------------------------------------------------------------


def test_pulse_chain_is_hash_linked_and_verifies() -> None:
    ledger = PingResonanceLedger()
    p1 = ledger.emit("repo-a", "ingested", TS)
    p2 = ledger.emit("repo-a", "circulation", TS, resonance_score=2.5)
    assert p2.previous_hash == p1.hash
    assert p1.hash != "" and p2.hash != ""
    assert ledger.verify() is True


def test_pulse_chain_detects_tampering() -> None:
    ledger = PingResonanceLedger()
    ledger.emit("repo-a", "ingested", TS)
    forged = ledger.pulses[0]
    object.__setattr__(forged, "event", "tampered")
    assert ledger.verify() is False


def test_for_asset_filter() -> None:
    ledger = PingResonanceLedger()
    ledger.emit("repo-a", "ingested", TS)
    ledger.emit("repo-b", "ingested", TS)
    assert [p.asset for p in ledger.for_asset("repo-a")] == ["repo-a"]


# ---------------------------------------------------------------------------
# Twin asset & financial matrix
# ---------------------------------------------------------------------------


def test_wallet_address_deterministic() -> None:
    assert derive_wallet_address("repo-a") == derive_wallet_address("repo-a")
    assert derive_wallet_address("repo-a").startswith("0x")
    assert len(derive_wallet_address("repo-a")) == 42


def test_financial_matrix_projection() -> None:
    asset = TwinAsset(name="repo-a", base_valuation=100.0)
    asset.view_count = 10
    asset.benchmark_score = 2.0
    matrix = asset.financial_matrix()
    multiplier = 1.0 + 10 * 0.05 + 2.0 * 0.1 + 1.0 * 0.1
    assert matrix.valuation == pytest.approx(100.0 * multiplier, abs=0.01)
    assert matrix.tagesumsatz == pytest.approx(matrix.valuation * 0.03)
    assert matrix.jahresumsatz == pytest.approx(matrix.valuation * 10.8)
    assert matrix.simulated is True


def test_pulse_circulation_updates_views() -> None:
    asset = TwinAsset(name="repo-a")
    asset.pulse_circulation(views_delta=5, benchmark_multiplier=1.5)
    assert asset.view_count == 5
    assert asset.benchmark_score == pytest.approx(1.5)


def test_multiplier_is_capped() -> None:
    asset = TwinAsset(name="repo-a")
    asset.view_count = 10_000_000
    assert asset.multiplier() <= 100.0


def test_entity_registration() -> None:
    entity = EntityRegistration(entity_name="Org", lei="529900-X")
    assert entity.is_registered() is True
    assert EntityRegistration(entity_name="Org").is_registered() is False


def test_twin_asset_registry_reuses_assets() -> None:
    registry = TwinAssetRegistry()
    first = registry.get_or_create("repo-a", created_at=TS)
    second = registry.get_or_create("repo-a")
    assert first is second
    assert first.entity_id == registry.entity.entity_name


# ---------------------------------------------------------------------------
# Edge routing & provisioning
# ---------------------------------------------------------------------------


def test_deterministic_port() -> None:
    assert deterministic_port("repo-a") == deterministic_port("repo-a")
    assert 18000 <= deterministic_port("repo-a") < 28000


def test_wildcard_hostname() -> None:
    assert wildcard_hostname("repo-a", "192.168.1.5") == "repo-a.192-168-1-5.sslip.io"


def test_edge_planner_produces_route_and_slot() -> None:
    planner = EdgePlanner(public_ip="192.168.1.5")
    plan = planner.plan("repo-a", "https://github.com/a/repo-a")
    assert plan.container.name == "agent-app-repo-a"
    assert plan.route.hostname == "repo-a.192-168-1-5.sslip.io"
    assert plan.route.upstream == f"localhost:{plan.container.host_port}"
    assert plan.route.tls is True


def test_static_fallback_image() -> None:
    plan = EdgePlanner().plan("docs", "https://github.com/a/docs", has_dockerfile=False)
    assert plan.container.image == "nginx:alpine"
    assert plan.container.uses_repo_dockerfile is False


def test_caddy_route_config() -> None:
    planner = EdgePlanner()
    plans = planner.plan_all([("repo-a", "https://github.com/a/repo-a")])
    config = planner.caddy_route_config(plans)
    routes = config["apps"]["http"]["servers"]["datapipe"]["routes"]
    assert routes[0]["match"][0]["host"] == [plans[0].route.hostname]
    assert routes[0]["handle"][0]["handler"] == "reverse_proxy"


# ---------------------------------------------------------------------------
# Orchestrator
# ---------------------------------------------------------------------------


def test_run_demo_produces_valid_report() -> None:
    report = run_demo()
    data = report.to_dict()
    assert len(report.stages) == 4
    assert data["ledger"]["valid"] is True
    assert len(data["ledger"]["pulses"]) == 12  # 3 events x 4 repos
    finance = data["twins"]["assets"]["finance-concept"]
    assert finance["financial_matrix"]["simulated"] is True
    assert finance["resonance_score"] > 1.0


def test_pipe_respects_rejected_records() -> None:
    pipe = FinanceDatapipe()
    report = pipe.run(
        "- [ok](https://github.com/a/ok)\n- [bad](https://nope.invalid/x)\n",
        timestamp=TS,
    )
    slugs = [stage.slug for stage in report.stages]
    assert slugs == ["ok"]


def test_finance_datapipe_default_entity() -> None:
    pipe = FinanceDatapipe.default()
    assert pipe.entity.lei != ""
    assert pipe.entity.is_registered() is True
