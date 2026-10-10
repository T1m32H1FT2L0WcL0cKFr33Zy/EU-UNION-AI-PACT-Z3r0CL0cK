# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests for the HTKTC global infrastructure & asset resilience layer."""

from __future__ import annotations

import pytest

from htktc import (
    COMPLIANCE_MAP,
    AssetResilience,
    KillSwitch,
    MultiSig,
    Portal,
    PortalMesh,
    PortalState,
    RwaAsset,
    RwaKind,
    WonnetModel,
)
from htktc.compliance_map import map_summary, profiles_for
from htktc.portal_mesh import DEVIATION_THRESHOLD, PORTAL_COUNT


def test_portal_mesh_default_has_31_portals() -> None:
    mesh = PortalMesh.default()
    assert len(mesh.portals) == PORTAL_COUNT
    assert mesh.healthy() == PORTAL_COUNT
    assert all(p.state is PortalState.SYNCED for p in mesh.portals)


def test_portal_mesh_sync_and_isolation() -> None:
    mesh = PortalMesh.default()
    for i in range(100):
        mesh.record_event(f"event-{i}")
    # Corrupt one portal: drop 10 of 100 events = 10 % deviation (> 0.5 %)
    mesh.portals[0].ledger_events = mesh.portals[0].ledger_events[10:]
    isolated = mesh.check_and_isolate()
    assert isolated == [mesh.portals[0]]
    assert mesh.portals[0].state is PortalState.ISOLATED
    assert mesh.healthy() == PORTAL_COUNT - 1
    assert mesh.isolation_log


def test_portal_mesh_small_drift_marks_drifting() -> None:
    mesh = PortalMesh.default()
    for i in range(1000):
        mesh.record_event(f"event-{i}")
    # 4 of 1000 = 0.4 % deviation, below the 0.5 % threshold
    # (drop the TAIL so the ledger stays index-aligned with the master)
    mesh.portals[1].ledger_events = mesh.portals[1].ledger_events[:996]
    isolated = mesh.check_and_isolate()
    assert isolated == []
    assert mesh.portals[1].state is PortalState.DRIFTING


def test_isolated_portal_stops_syncing_and_can_reintegrate() -> None:
    mesh = PortalMesh.default()
    for i in range(200):
        mesh.record_event(f"e{i}")
    mesh.portals[0].ledger_events = mesh.portals[0].ledger_events[:50]
    mesh.check_and_isolate()
    mesh.record_event("new")
    assert len(mesh.portals[0].ledger_events) == 50
    assert mesh.reintegrate("portal-00")
    assert mesh.portals[0].state is PortalState.SYNCED
    assert mesh.portals[0].ledger_events == mesh.master_events


def test_deviation_threshold_is_half_percent() -> None:
    assert DEVIATION_THRESHOLD == 0.005


def test_asset_resilience_coverage() -> None:
    resilience = AssetResilience.default()
    report = resilience.coverage_report()
    assert report["asset_count"] == 40
    assert report["physical_coverage_ratio"] >= report["physical_coverage_target"]
    assert report["coverage_met"]
    assert report["strategic_reserve_eur"] == report["total_value_eur"] * 0.20


def test_multisig_threshold() -> None:
    msig = MultiSig()
    assert not msig.approve("killswitch", "trustee-0")
    for i in range(1, 4):
        assert not msig.approve("killswitch", f"trustee-{i}")
    assert msig.approve("killswitch", "trustee-4")
    assert msig.is_approved("killswitch")
    with pytest.raises(ValueError):
        msig.approve("killswitch", "outsider")


def test_kill_switch_requires_multisig_and_is_fast() -> None:
    switch = KillSwitch()
    assets = AssetResilience.default().assets
    with pytest.raises(PermissionError):
        switch.trigger(assets, "breach")
    for i in range(5):
        switch.multisig.approve("killswitch", f"trustee-{i}")
    elapsed = switch.trigger(assets, "breach")
    assert elapsed < 5.0
    assert switch.within_budget()
    assert all(a.in_vault for a in assets)
    assert len(switch.vault.assets) == len(assets)


def test_kill_switch_disarmed() -> None:
    switch = KillSwitch(armed=False)
    for i in range(5):
        switch.multisig.approve("killswitch", f"trustee-{i}")
    with pytest.raises(RuntimeError):
        switch.trigger([], "test")


def test_compliance_map_coverage() -> None:
    codes = {p.jurisdiction.code for p in COMPLIANCE_MAP}
    assert codes == {"EU", "US", "CH", "GLOBAL"}
    eu = next(p for p in COMPLIANCE_MAP if p.jurisdiction.code == "EU")
    assert "MiCAR" in eu.frameworks
    assert eu.supervisor == "BaFin"
    assert profiles_for("MiCAR")
    summary = map_summary()
    assert len(summary["jurisdictions"]) == 4


def test_wonnet_model_math() -> None:
    model = WonnetModel.default()
    assert model.units_per_wonnet() == 580 * 30_000 * 300
    assert model.units_per_wonnet() == 5_220_000_000
    assert model.network_units() == 5_220_000_000 * 130
    assert model.network_units() == 678_600_000_000


def test_wonnet_cost_matrix() -> None:
    model = WonnetModel.default()
    matrix = model.cost_matrix()
    assert len(matrix) == 3
    row = matrix[1]  # 0.0001 EUR per unit
    assert row["cost_per_wonnet_eur"] == pytest.approx(522_000.0)
    assert row["cost_network_eur"] == pytest.approx(67_860_000.0)


def test_wonnet_custom_parameters() -> None:
    model = WonnetModel(units_per_asset=10, assets=5, crypto_pairs=2, instances=4)
    assert model.units_per_wonnet() == 100
    assert model.network_units() == 400


def test_portal_digest_changes_with_events() -> None:
    p1 = Portal(portal_id="a")
    p2 = Portal(portal_id="b")
    assert p1.ledger_digest() == p2.ledger_digest()
    p1.ledger_events.append("x")
    assert p1.ledger_digest() != p2.ledger_digest()


def test_rwa_asset_kinds() -> None:
    assert {k.value for k in RwaKind} == {"gpu", "cpu", "ram"}
    asset = RwaAsset(token_id=1, kind=RwaKind.GPU, capacity_units=8, value_eur=500)
    assert not asset.in_vault
