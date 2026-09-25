"""Tests for the Open Banking observability platform."""

from __future__ import annotations

import asyncio
import hashlib
from pathlib import Path

import pytest
from cryptography.exceptions import InvalidTag

from finance.open_banking_platform import (
    AlertManager,
    AlertThresholds,
    AvailabilityMonitor,
    DatasetCatalog,
    EnvelopeCipher,
    OAuthConnectionService,
    OAuthProvider,
    RiskEngine,
    Role,
    RoleTokenService,
)

REPOSITORY_ROOT = Path(__file__).resolve().parents[1]


def test_catalog_contains_exactly_777_valid_records() -> None:
    catalog = DatasetCatalog.load(
        REPOSITORY_ROOT / "research/datasets/open_banking_catalog_777.json"
    )
    report = catalog.validate(expected_count=777)

    assert report.valid is True
    assert report.checked == 777
    assert len({dataset["jurisdiction"] for dataset in catalog.datasets}) >= 50


def test_role_token_enforces_permissions() -> None:
    service = RoleTokenService(hashlib.sha256(b"test-rbac-secret").digest())
    viewer = service.verify(service.issue("reader", Role.VIEWER))
    administrator = service.verify(service.issue("admin", Role.ADMINISTRATOR))

    assert viewer.can("catalog:read") is True
    assert viewer.can("thresholds:write") is False
    assert administrator.can("thresholds:write") is True


def test_role_token_rejects_tampering() -> None:
    service = RoleTokenService(hashlib.sha256(b"test-rbac-secret").digest())
    token = service.issue("reader", Role.VIEWER)

    with pytest.raises(ValueError, match="Ungültiges Zugriffstoken"):
        service.verify(token + "tampered")


def test_envelope_cipher_round_trip_and_context_binding() -> None:
    cipher = EnvelopeCipher(hashlib.sha256(b"test-encryption-key").digest())
    encrypted = cipher.encrypt("sensitive-token", "subject:connection")

    assert encrypted != "sensitive-token"
    assert cipher.decrypt(encrypted, "subject:connection") == "sensitive-token"
    with pytest.raises(InvalidTag):
        cipher.decrypt(encrypted, "different-context")


def test_alert_threshold_update_is_bounded() -> None:
    thresholds = AlertThresholds()
    thresholds.update({"failure_count": 2, "latency_ms": 1500})

    assert thresholds.failure_count == 2
    assert thresholds.latency_ms == 1500
    with pytest.raises(ValueError):
        thresholds.update({"failure_count": 0})


def test_monitor_blocks_private_targets_and_creates_alert() -> None:
    alerts = AlertManager(AlertThresholds(failure_count=1))
    monitor = AvailabilityMonitor(alerts)
    dataset = {
        "id": "private-target",
        "url": "http://127.0.0.1/internal",
        "quality_score": 90,
    }

    status = asyncio.run(monitor.check(dataset))

    assert status.state == "blocked"
    assert status.consecutive_failures == 1
    assert len(alerts.alerts) == 1
    assert alerts.alerts[0].severity == "critical"


def test_oauth_pkce_start_builds_authorization_url() -> None:
    provider = OAuthProvider(
        provider_id="bank",
        authorization_endpoint="https://bank.example/authorize",
        token_endpoint="https://bank.example/token",
        client_id="client-id",
        client_secret_env=None,
        redirect_uri="https://platform.example/callback",
        scopes=("accounts", "transactions"),
    )
    service = OAuthConnectionService(
        {"bank": provider},
        EnvelopeCipher(hashlib.sha256(b"oauth-encryption-key").digest()),
    )

    result = service.start("bank", "user-1")

    assert result["state"] in service.pending
    assert "code_challenge_method=S256" in result["authorization_url"]
    assert "scope=accounts+transactions" in result["authorization_url"]


def test_risk_engine_exposes_cross_border_penalty() -> None:
    dataset = {
        "id": "dataset-1",
        "quality_score": 50,
        "jurisdiction": "DE",
    }

    domestic = RiskEngine.assess(dataset, None, cross_border=False)
    cross_border = RiskEngine.assess(dataset, None, cross_border=True)

    assert cross_border["risk_score"] == domestic["risk_score"] + 10
    assert cross_border["cross_border"] is True
