# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests fuer den universellen Compliance-Orchestrierer."""

from __future__ import annotations

import json
from pathlib import Path

import pytest
import yaml

from arch_pipeline.archive import Registry, WriteOnceArchive
from arch_pipeline.catalog import CatalogError, load_catalog
from arch_pipeline.chain import ValidationChain, verify_chain
from arch_pipeline.connection import bind_stream
from arch_pipeline.connectivity import establish_transport
from arch_pipeline.mcp_exposure import build_manifest, grant_check
from arch_pipeline.orchestrator import PipelineOrchestrator
from arch_pipeline.production_id import issue_pid
from arch_pipeline.validation import validate_records

REPO_ROOT = Path(__file__).resolve().parent.parent
CATALOG_PATH = REPO_ROOT / "catalog" / "architecture_catalog.yaml"


def _mini_catalog(tmp_path: Path, **overrides) -> Path:
    data = {
        "catalog_version": "1.0",
        "catalog_id": "test-catalog",
        "streams": [
            {
                "id": "s1",
                "connection": {
                    "source": {"protocol": "file", "location": "data.jsonl", "format": "jsonl"},
                    "isolation_zone": "z1_public",
                },
                "data_classification": "public",
                "regulatory_framework": [],
                "identity_mapping": {"actor": "institution", "proof": "public_unsigned"},
                "validation": {
                    "schema": [{"field": "name", "type": "string", "required": True}],
                    "policies": [],
                },
                "production_id": {"prefix": "TST", "key_fields": ["name"]},
                "archive": {"write_once": True, "retention_years": 5, "registry_directory": True},
                "mcp": {"expose": True, "tool_name": "q_s1", "allowed_roles": ["analyst"]},
            }
        ],
    }
    data["streams"][0].update(overrides)
    catalog_file = tmp_path / "catalog.yaml"
    catalog_file.write_text(yaml.safe_dump(data), encoding="utf-8")
    (tmp_path / "data.jsonl").write_text(
        '{"name": "alpha"}\n{"name": "beta"}\n{"no_name": true}\n', encoding="utf-8"
    )
    return catalog_file


# --- Katalog -------------------------------------------------------------


def test_load_repository_catalog():
    catalog = load_catalog(CATALOG_PATH)
    assert catalog.catalog_id == "eu-union-ai-pact-architecture"
    assert len(catalog.streams) == 15
    stream = catalog.stream("facilities")
    assert stream.data_classification == "internal"
    assert "DORA" in stream.regulatory_framework
    assert stream.mcp.expose is True


def test_catalog_rejects_unknown_framework(tmp_path):
    path = _mini_catalog(tmp_path, regulatory_framework=["NOPE"])
    with pytest.raises(CatalogError):
        load_catalog(path)


def test_catalog_rejects_missing_location(tmp_path):
    path = _mini_catalog(
        tmp_path, connection={"source": {"protocol": "file"}, "isolation_zone": "z1_public"}
    )
    with pytest.raises(CatalogError):
        load_catalog(path)


def test_catalog_rejects_unknown_classification(tmp_path):
    path = _mini_catalog(tmp_path, data_classification="mega_secret")
    with pytest.raises(CatalogError):
        load_catalog(path)


# --- Schicht 1: Connection -------------------------------------------------


def test_connection_binds_local_source(tmp_path):
    catalog = load_catalog(_mini_catalog(tmp_path))
    binding = bind_stream(catalog.streams[0], tmp_path / "out", tmp_path)
    assert binding.status == "bound"
    assert len(binding.records) == 3
    assert binding.source_sha256


def test_connection_declares_external_source(tmp_path):
    catalog = load_catalog(CATALOG_PATH)
    stream = catalog.stream("open_banking_psd2")
    binding = bind_stream(stream, tmp_path / "out", tmp_path)
    assert binding.status == "declared"
    assert binding.records == []


def test_connection_missing_file_is_error(tmp_path):
    path = _mini_catalog(tmp_path)
    (tmp_path / "data.jsonl").unlink()
    catalog = load_catalog(path)
    binding = bind_stream(catalog.streams[0], tmp_path / "out", tmp_path)
    assert binding.status == "error"


# --- Schicht 2: Connectivity ------------------------------------------------


def test_connectivity_strict_requires_mtls(tmp_path):
    catalog = load_catalog(CATALOG_PATH)
    stream = catalog.stream("settlement_iso20022")
    profile = establish_transport(stream)
    assert profile.compliant
    assert profile.mtls_required
    assert profile.zero_trust


def test_connectivity_flags_missing_credentials(tmp_path):
    catalog = load_catalog(CATALOG_PATH)
    stream = catalog.stream("facilities")
    profile = establish_transport(stream)
    assert not profile.credentials_present
    assert any("DATACENTR_WATCH_API_KEY" in w for w in profile.warnings)


def test_connectivity_dora_requires_failover(tmp_path):
    path = _mini_catalog(
        tmp_path,
        regulatory_framework=["DORA"],
        connectivity={"transport": "tls", "resilience": {"failover_routes": []}},
    )
    catalog = load_catalog(path)
    profile = establish_transport(catalog.streams[0])
    assert not profile.compliant
    assert any("DORA" in v for v in profile.violations)


# --- Schicht 3: Validation ---------------------------------------------------


def test_validation_quarantines_invalid_records(tmp_path):
    catalog = load_catalog(_mini_catalog(tmp_path))
    stream = catalog.streams[0]
    binding = bind_stream(stream, tmp_path / "out", tmp_path)
    report = validate_records(stream, binding.records)
    assert report.passed == [0, 1]
    assert report.quarantined == [2]
    assert "Pflichtfeld" in report.verdicts[2].reasons[0]


def test_validation_type_check(tmp_path):
    path = _mini_catalog(
        tmp_path,
        validation={
            "schema": [{"field": "name", "type": "number", "required": True}],
            "policies": [],
        },
    )
    catalog = load_catalog(path)
    stream = catalog.streams[0]
    binding = bind_stream(stream, tmp_path / "out", tmp_path)
    report = validate_records(stream, binding.records)
    assert report.quarantined == [0, 1, 2]


# --- Schicht 4: Production ID ------------------------------------------------


def test_pid_deterministic_and_bound_to_record(tmp_path):
    catalog = load_catalog(_mini_catalog(tmp_path))
    stream = catalog.streams[0]
    pid1 = issue_pid(stream, {"name": "alpha"})
    pid2 = issue_pid(stream, {"name": "alpha"})
    assert pid1.pid == pid2.pid
    assert pid1.pid.startswith("EUU-TST-")
    pid3 = issue_pid(stream, {"name": "alpha", "extra": "x"})
    assert pid3.pid != pid1.pid


# --- Schicht 5: Archive & Registry -------------------------------------------


def test_worm_archive_rejects_overwrite(tmp_path):
    catalog = load_catalog(_mini_catalog(tmp_path))
    stream = catalog.streams[0]
    archive = WriteOnceArchive(tmp_path / "arc")
    pid = issue_pid(stream, {"name": "alpha"})
    archive.store(stream, {"name": "alpha"}, pid, 0)
    with pytest.raises(FileExistsError):
        archive.store(stream, {"name": "alpha"}, pid, 1)


def test_worm_archive_detects_tamper(tmp_path):
    catalog = load_catalog(_mini_catalog(tmp_path))
    stream = catalog.streams[0]
    archive = WriteOnceArchive(tmp_path / "arc")
    pid = issue_pid(stream, {"name": "alpha"})
    archive.store(stream, {"name": "alpha"}, pid, 0)
    path = archive._entry_path(stream.id, pid.pid)
    data = json.loads(path.read_text())
    data["record"]["name"] = "manipulated"
    path.write_text(json.dumps(data))
    assert archive.verify_entry(stream.id, pid.pid)["valid"] is False


def test_registry_roundtrip(tmp_path):
    catalog = load_catalog(_mini_catalog(tmp_path))
    stream = catalog.streams[0]
    registry = Registry(tmp_path / "registry.json")
    pid = issue_pid(stream, {"name": "alpha"})
    registry.register(pid, stream, 0, "abc", "archived")
    registry.flush()
    registry2 = Registry(tmp_path / "registry.json")
    assert registry2.lookup(pid.pid) is not None


# --- Hash-Kette --------------------------------------------------------------


def test_chain_verifies_and_detects_tamper(tmp_path):
    chain = ValidationChain(tmp_path / "chain.jsonl")
    chain.append("s1", "connection", "-", "", "ok", "first")
    chain.append("s1", "validation", "PID-1", "deadbeef", "ok", "second")
    result = verify_chain(tmp_path / "chain.jsonl")
    assert result["valid"] and result["checked"] == 2

    lines = (tmp_path / "chain.jsonl").read_text().splitlines()
    entry = json.loads(lines[1])
    entry["status"] = "manipulated"
    lines[1] = json.dumps(entry)
    (tmp_path / "chain.jsonl").write_text("\n".join(lines) + "\n")
    result = verify_chain(tmp_path / "chain.jsonl")
    assert not result["valid"]


# --- Schicht 6: MCP-Exposition -------------------------------------------------


def test_mcp_manifest_and_grants(tmp_path):
    catalog = load_catalog(_mini_catalog(tmp_path))
    contracts = build_manifest(list(catalog.streams), {"s1": "bound"})
    assert len(contracts) == 1
    contract = contracts[0]
    assert contract.name == "q_s1"
    assert grant_check(contract, "analyst")["allowed"]
    assert not grant_check(contract, "read_only")["allowed"]


# --- End-to-End ----------------------------------------------------------------


def test_orchestrator_end_to_end(tmp_path):
    catalog = load_catalog(_mini_catalog(tmp_path))
    orchestrator = PipelineOrchestrator(catalog, tmp_path / "out", tmp_path)
    report = orchestrator.run()
    assert report.status == "AMBER"  # ein Datensatz quarantaenisiert
    assert report.chain_valid
    assert report.registry_entries == 2
    assert report.mcp_tools == 1
    assert (tmp_path / "out" / "EVIDENCE.md").exists()
    assert (tmp_path / "out" / "quarantine" / "s1.json").exists()


def test_repository_catalog_end_to_end(tmp_path):
    catalog = load_catalog(CATALOG_PATH)
    orchestrator = PipelineOrchestrator(catalog, tmp_path / "out", REPO_ROOT)
    report = orchestrator.run()
    assert report.status in ("GREEN", "AMBER")
    assert report.chain_valid
    assert report.mcp_tools == 15
    assert all(s.binding_status in ("bound", "declared") for s in report.streams)
