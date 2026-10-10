# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from freezy_cloud import catalog, connect, dockstation, noknows, preflight, provision
from freezy_cloud import catalog as cat
from freezy_cloud import registry as reg
from freezy_cloud.index import build_index
from freezy_cloud.planner import plan
from freezy_cloud.registry import Registry


def test_index_counts():
    idx = build_index("Hallo Welt\nHallo Registry\n")
    assert idx["stats"]["lines"] == 2
    assert idx["stats"]["words"] == 4
    assert idx["letter_frequencies"]["h"] == 2
    assert len(idx["line_hashes"]) == 2


def test_registry_seed(tmp_path):
    reg = Registry(str(tmp_path / "t.db"))
    reg.register_identity("n1", "bare-metal", "node")
    reg.register_resource("r1", "n1", "https://x/m.json", "ipxe-manifest")
    reg.add_capability("c1", "r1", "uefi-https-boot")
    reg.add_path("p1", "c1", "UEFI->IPv6->DHCPv6->HTTPS->iPXE")
    reg.validate_path("p1")
    g = reg.graph()
    assert g["nodes"][0]["state"] == "validated"


def test_hardware_attestation(tmp_path):
    reg = Registry(str(tmp_path / "t.db"))
    reg.register_identity("n1", "bare-metal", "node",
                          hw={"system_uuid": "u-1", "mac": "aa:bb"})
    assert reg.attest("n1", {"system_uuid": "u-1", "mac": "aa:bb"}) is True
    assert reg.attest("n1", {"system_uuid": "u-1"}) is False  # subset
    assert reg.attest("n1", {"system_uuid": "wrong", "mac": "aa:bb"}) is False
    assert reg.attest("n1", {}) is False


def test_catalog_seed(tmp_path):
    from freezy_cloud.catalog import load_catalog, seed
    reg = Registry(str(tmp_path / "t.db"))
    stats = seed(reg, load_catalog())
    assert stats["identities"] >= 50
    assert stats["cross_edges"] > stats["capabilities"] * 0.5
    nodes = reg.graph()["nodes"]
    ak = [n for n in nodes if n["identity"] == "repo-artifact-keeper"]
    assert any(n["capability_name"] == "universal-artifact-registry" for n in ak)


def test_planner_orders_modules():
    m = {"modules": [
        {"name": "docs", "type": "docs"},
        {"name": "ak", "type": "registry"},
        {"name": "forgejo", "type": "git-forge"},
    ]}
    p = plan(m)
    assert p["stages"][0]["module"] == "ak"
    assert p["stages"][1]["module"] == "forgejo"


def test_planner_respects_dependencies_over_priority():
    m = {"modules": [
        {"name": "reg", "type": "registry", "depends_on": ["docs"]},
        {"name": "docs", "type": "docs"},
    ]}
    p = plan(m)
    assert p["stages"][0]["module"] == "docs"
    assert p["stages"][1]["module"] == "reg"


def test_planner_rejects_unknown_and_cycles():
    for bad in (
        {"modules": [{"name": "a", "depends_on": ["ghost"]}]},
        {"modules": [{"name": "a", "depends_on": ["b"]},
                     {"name": "b", "depends_on": ["a"]}]},
    ):
        try:
            plan(bad)
        except ValueError:
            continue
        raise AssertionError(f"expected ValueError for {bad}")


def test_connect_resolves_validated_paths(tmp_path):
    db = str(tmp_path / "f.db")
    cat.seed(reg.Registry(db), catalog.load_catalog())
    r = reg.Registry(db)
    out = connect.resolve(r, "oci")
    assert out["resolved"], "connect must resolve known capability"
    first = out["resolved"][0]
    assert first["paths"][0]["state"] in ("validated", "enabled")
    assert connect.resolve(r, "nonexistent")["resolved"] == []


def test_preflight_boot_contract(tmp_path):
    contract = json.loads((Path(__file__).parents[1]
        / "config/boot-contract.example.json").read_text())
    out = preflight.validate(contract, repo_root=str(Path(__file__).parents[1]))
    assert out["verdict"] in ("PASS", "WARN")
    assert any(r["check"] == "manifest.exists" and r["status"] == "PASS"
               for r in out["matrix"])
    bad = preflight.validate({"name": "x"}, repo_root=".")
    assert bad["verdict"] == "FAIL"


def test_provision_commit_and_fail():
    base = Path(__file__).parents[1] / "config"
    env = json.loads((base / "environment-contract.example.json").read_text())
    pool = json.loads((base / "resource-pool.example.json").read_text())
    out = provision.resolve(env, pool)
    assert out["verdict"] == "COMMIT"
    small = dict(pool)
    small["storage_tb"] = 0
    out2 = provision.resolve(env, small)
    assert out2["verdict"] == "NOT_COMMITTED"
    assert "storage" in out2["remediation"]["failed_stages"]


def test_noknows_anonymous_canary(tmp_path):
    db = str(tmp_path / "f.db")
    eng = noknows.AnonymousCanaryEngine(db)
    seg = eng.jmap_inbox_segmentation(
        [{"id": 1, "is_canary_trap": True}])
    assert seg["canary_alerts"], "trap must trigger"
    stats = eng.view_stats()
    assert stats["canary_status"] == "ARMED"
    assert stats["anonymous_sessions"] >= 1
    planted = noknows.plant_canaries(tmp_path)
    assert len(planted) == 3


if __name__ == "__main__":
    test_index_counts()
    import tempfile
    test_registry_seed(Path(tempfile.mkdtemp()))
    test_hardware_attestation(Path(tempfile.mkdtemp()))
    test_catalog_seed(Path(tempfile.mkdtemp()))
    test_planner_orders_modules()
    test_planner_respects_dependencies_over_priority()
    test_planner_rejects_unknown_and_cycles()
    test_connect_resolves_validated_paths(Path(tempfile.mkdtemp()))
    test_preflight_boot_contract(Path(tempfile.mkdtemp()))
    test_provision_commit_and_fail()
    test_noknows_anonymous_canary(Path(tempfile.mkdtemp()))
    print("all tests passed")


def test_dockstation_cycle(tmp_path):
    ds = dockstation.Dockstation(str(tmp_path / "f.db"))
    out = ds.dock("t1", "http://127.0.0.1:9/none", "probe")
    assert out["sequence"]["close"] == "ok"
    cyc = ds.cycle()
    assert cyc["docks"][0]["dock"] == "t1"
    docks = ds.list_docks()
    assert docks[0]["name"] == "t1"
