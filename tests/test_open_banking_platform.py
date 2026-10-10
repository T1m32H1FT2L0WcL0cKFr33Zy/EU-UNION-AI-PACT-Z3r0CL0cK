# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests for the Open Banking observability platform."""

from __future__ import annotations

import asyncio
import hashlib
from pathlib import Path

import httpx
import pytest
from cryptography.exceptions import InvalidTag

from finance.open_banking_api import router
from finance.open_banking_platform import (
    AlertManager,
    AlertThresholds,
    AvailabilityMonitor,
    AvailabilityStatus,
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
        "monitor_url": "http://127.0.0.1/internal",
        "quality_score": 90,
    }

    status = asyncio.run(monitor.check(dataset))

    assert status.state == "blocked"
    assert status.consecutive_failures == 1
    assert len(alerts.alerts) == 1
    assert alerts.alerts[0].severity == "critical"


def test_monitor_marks_records_without_api_target_unmonitored() -> None:
    alerts = AlertManager()
    monitor = AvailabilityMonitor(alerts)

    status = asyncio.run(
        monitor.check(
            {
                "id": "evidence-only",
                "url": "https://developer.example/docs",
                "monitor_url": None,
                "quality_score": 90,
            }
        )
    )

    assert status.state == "unmonitored"
    assert status.consecutive_failures == 0


def test_monitor_does_not_follow_redirects_or_accept_404() -> None:
    requests = 0

    def handler(request: httpx.Request) -> httpx.Response:
        nonlocal requests
        requests += 1
        if request.url.path == "/redirect":
            return httpx.Response(302, headers={"Location": "http://127.0.0.1/internal"})
        return httpx.Response(404)

    async def run() -> tuple[AvailabilityStatus, AvailabilityStatus]:
        monitor = AvailabilityMonitor(AlertManager())
        transport = httpx.MockTransport(handler)
        async with httpx.AsyncClient(transport=transport, follow_redirects=False) as client:
            redirected = await monitor.check(
                {
                    "id": "redirected",
                    "url": "https://93.184.216.34/redirect",
                    "monitor_url": "https://93.184.216.34/redirect",
                    "quality_score": 90,
                },
                client,
            )
            missing = await monitor.check(
                {
                    "id": "missing",
                    "url": "https://93.184.216.34/missing",
                    "monitor_url": "https://93.184.216.34/missing",
                    "quality_score": 90,
                },
                client,
            )
        return redirected, missing

    redirected, missing = asyncio.run(run())

    assert redirected.state == "degraded"
    assert missing.state == "degraded"
    assert requests == 2


def test_alert_manager_keeps_one_incident_until_recovery() -> None:
    manager = AlertManager(AlertThresholds(failure_count=1))
    dataset = {"id": "provider", "quality_score": 90}
    failed = AvailabilityStatus("provider", "unavailable", 503, 10, "now", consecutive_failures=1)

    first = manager.evaluate(dataset, failed)
    assert first is not None
    manager.acknowledge(first.alert_id)
    repeated = manager.evaluate(dataset, failed)

    assert repeated is first
    assert len(manager.alerts) == 1
    assert repeated.acknowledged is True

    recovered = AvailabilityStatus("provider", "available", 200, 10, "later")
    assert manager.evaluate(dataset, recovered) is None
    assert first.resolved_at is not None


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


def test_oauth_token_exchange_rejects_private_endpoint() -> None:
    provider = OAuthProvider(
        provider_id="bank",
        authorization_endpoint="https://bank.example/authorize",
        token_endpoint="http://127.0.0.1/token",
        client_id="client-id",
        client_secret_env=None,
        redirect_uri="https://platform.example/open-banking/oauth/callback",
        scopes=("accounts",),
    )
    service = OAuthConnectionService(
        {"bank": provider},
        EnvelopeCipher(hashlib.sha256(b"oauth-encryption-key").digest()),
    )
    state = service.start("bank", "user-1")["state"]

    with pytest.raises(ValueError, match="öffentliche HTTPS-URL"):
        asyncio.run(service.complete(state, "authorization-code"))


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


def test_risk_engine_uses_configured_critical_threshold() -> None:
    dataset = {"id": "dataset-1", "quality_score": 60, "jurisdiction": "DE"}

    assessment = RiskEngine.assess(dataset, None, critical_threshold=30)

    assert assessment["risk_level"] == "critical"


def test_oauth_callback_supports_browser_get_and_api_post() -> None:
    callback_routes = [
        route for route in router.routes if route.path == "/open-banking/oauth/callback"
    ]
    methods = {method for route in callback_routes for method in route.methods}

    assert {"GET", "POST"} <= methods
