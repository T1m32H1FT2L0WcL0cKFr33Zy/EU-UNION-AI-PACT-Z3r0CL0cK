# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""FastAPI routes for the Open Banking observability platform."""

from __future__ import annotations

import hmac
import html
import os
import time
from collections import defaultdict, deque
from dataclasses import asdict
from functools import lru_cache
from typing import Annotated, Any

import httpx
from fastapi import APIRouter, Depends, Header, HTTPException, Query, Request, Response
from fastapi.responses import HTMLResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, Field

from finance.open_banking_platform import OpenBankingPlatform, Principal, Role

router = APIRouter(prefix="/open-banking", tags=["Open Banking"])
security = HTTPBearer(auto_error=False)
_AUTH_RATE_BUCKETS: dict[str, deque[float]] = defaultdict(deque)


def _enforce_auth_rate_limit(req: Request) -> None:
    limit = max(1, int(os.getenv("FINANCE_AUTH_RATE_LIMIT", "20")))
    window = max(1, int(os.getenv("FINANCE_AUTH_RATE_WINDOW_SECONDS", "60")))
    client = req.client.host if req.client else "unknown"
    now = time.monotonic()
    bucket = _AUTH_RATE_BUCKETS[client]
    while bucket and now - bucket[0] > window:
        bucket.popleft()
    if len(bucket) >= limit:
        raise HTTPException(status_code=429, detail="Zu viele Token-Anfragen")
    bucket.append(now)


class TokenRequest(BaseModel):
    subject: str = Field(min_length=1, max_length=120)
    role: Role
    ttl_seconds: int = Field(default=3600, ge=300, le=86_400)


class MonitorRequest(BaseModel):
    dataset_ids: list[str] = Field(default_factory=list, max_length=100)
    limit: int = Field(default=25, ge=1, le=100)
    notify: bool = True


class ThresholdRequest(BaseModel):
    failure_count: int | None = Field(default=None, ge=1, le=20)
    latency_ms: int | None = Field(default=None, ge=100, le=120_000)
    minimum_quality_score: int | None = Field(default=None, ge=0, le=100)
    critical_risk_score: int | None = Field(default=None, ge=1, le=100)


class OAuthCallbackRequest(BaseModel):
    state: str = Field(min_length=16, max_length=512)
    code: str = Field(min_length=1, max_length=4096)


@lru_cache(maxsize=1)
def get_platform() -> OpenBankingPlatform:
    return OpenBankingPlatform.default()


def require_permission(permission: str) -> Any:
    def dependency(
        credentials: Annotated[
            HTTPAuthorizationCredentials | None,
            Depends(security),
        ],
        platform: Annotated[OpenBankingPlatform, Depends(get_platform)],
    ) -> Principal:
        if credentials is None or credentials.scheme.lower() != "bearer":
            raise HTTPException(status_code=401, detail="Bearer-Token erforderlich")
        try:
            return platform.authorize(credentials.credentials, permission)
        except PermissionError as exc:
            raise HTTPException(status_code=403, detail="Unzureichende Berechtigung") from exc
        except ValueError as exc:
            raise HTTPException(status_code=401, detail=str(exc)) from exc

    return dependency


@router.get("/status")
def status(platform: Annotated[OpenBankingPlatform, Depends(get_platform)]) -> dict[str, Any]:
    return platform.status()


@router.get("/metrics", response_class=Response)
def metrics(platform: Annotated[OpenBankingPlatform, Depends(get_platform)]) -> Response:
    monitor_summary = platform.monitor.summary()
    critical = sum(
        1
        for alert in platform.alerts.alerts
        if alert.severity == "critical" and not alert.acknowledged
    )
    lines = [
        "# HELP finance_catalog_datasets Number of catalogued datasets.",
        "# TYPE finance_catalog_datasets gauge",
        f"finance_catalog_datasets {len(platform.catalog.datasets)}",
        "# HELP finance_monitor_checked Number of endpoints with a current status.",
        "# TYPE finance_monitor_checked gauge",
        f"finance_monitor_checked {monitor_summary['checked']}",
        "# HELP finance_alerts_critical_unacknowledged Open critical alerts.",
        "# TYPE finance_alerts_critical_unacknowledged gauge",
        f"finance_alerts_critical_unacknowledged {critical}",
    ]
    for state, count in sorted(monitor_summary["states"].items()):
        lines.append(f'finance_monitor_state{{state="{state}"}} {count}')
    return Response("\n".join(lines) + "\n", media_type="text/plain; version=0.0.4")


@router.post("/auth/token")
def create_token(
    payload: TokenRequest,
    req: Request,
    platform: Annotated[OpenBankingPlatform, Depends(get_platform)],
    bootstrap_token: Annotated[str | None, Header(alias="X-Bootstrap-Token")] = None,
) -> dict[str, Any]:
    _enforce_auth_rate_limit(req)
    expected = os.getenv("FINANCE_RBAC_BOOTSTRAP_TOKEN")
    if not expected or not bootstrap_token or not hmac.compare_digest(expected, bootstrap_token):
        raise HTTPException(status_code=403, detail="Bootstrap-Token ungültig oder deaktiviert")
    token = platform.token_service.issue(payload.subject, payload.role, payload.ttl_seconds)
    return {
        "access_token": token,
        "token_type": "bearer",
        "role": payload.role.value,
        "expires_in": payload.ttl_seconds,
    }


@router.get("/catalog")
def catalog(
    principal: Annotated[Principal, Depends(require_permission("catalog:read"))],
    platform: Annotated[OpenBankingPlatform, Depends(get_platform)],
    query: str = "",
    jurisdiction: str | None = None,
    risk_tier: str | None = None,
    registry: str = Query(default="open-banking", pattern="^(open-banking|financial)$"),
    limit: int = Query(default=50, ge=1, le=250),
    offset: int = Query(default=0, ge=0),
) -> dict[str, Any]:
    active_catalog = platform.catalog if registry == "open-banking" else platform.financial_registry
    datasets = active_catalog.search(query, jurisdiction, risk_tier, limit, offset)
    platform.audit("CATALOG_READ", principal, {"registry": registry, "count": len(datasets)})
    return {
        "registry": registry,
        "count": len(datasets),
        "offset": offset,
        "datasets": datasets,
    }


@router.get("/catalog/{dataset_id}")
def catalog_item(
    dataset_id: str,
    principal: Annotated[Principal, Depends(require_permission("catalog:read"))],
    platform: Annotated[OpenBankingPlatform, Depends(get_platform)],
) -> dict[str, Any]:
    dataset = platform.catalog.get(dataset_id) or platform.financial_registry.get(dataset_id)
    if dataset is None:
        raise HTTPException(status_code=404, detail="Datensatz nicht gefunden")
    platform.audit("CATALOG_ITEM_READ", principal, {"dataset_id": dataset_id})
    return dataset


@router.post("/catalog/validate")
def validate_catalogs(
    principal: Annotated[Principal, Depends(require_permission("risk:review"))],
    platform: Annotated[OpenBankingPlatform, Depends(get_platform)],
) -> dict[str, Any]:
    open_banking = platform.catalog.validate(expected_count=777)
    financial = platform.financial_registry.validate()
    platform.audit(
        "CATALOG_VALIDATED",
        principal,
        {"open_banking_valid": open_banking.valid, "financial_valid": financial.valid},
    )
    return {
        "open_banking": asdict(open_banking),
        "financial": asdict(financial),
    }


@router.get("/monitor")
def monitor_status(
    principal: Annotated[Principal, Depends(require_permission("monitor:read"))],
    platform: Annotated[OpenBankingPlatform, Depends(get_platform)],
) -> dict[str, Any]:
    platform.audit("MONITOR_READ", principal, {})
    return {
        "summary": platform.monitor.summary(),
        "statuses": [asdict(status) for status in platform.monitor.statuses.values()],
    }


@router.post("/monitor/run")
async def run_monitor(
    payload: MonitorRequest,
    principal: Annotated[Principal, Depends(require_permission("monitor:run"))],
    platform: Annotated[OpenBankingPlatform, Depends(get_platform)],
) -> dict[str, Any]:
    if payload.dataset_ids:
        datasets = [
            dataset
            for dataset_id in payload.dataset_ids
            if (dataset := platform.catalog.get(dataset_id)) is not None
        ]
    else:
        datasets = platform.catalog.datasets
    statuses = await platform.monitor.check_many(datasets, payload.limit)
    notifications = (
        await platform.dispatch_alerts() if payload.notify else {"pending": 0, "sent": 0}
    )
    platform.audit(
        "MONITOR_RUN",
        principal,
        {"checked": len(statuses), "notifications": notifications},
    )
    return {
        "checked": len(statuses),
        "statuses": [asdict(status) for status in statuses],
        "notifications": notifications,
    }


@router.get("/alerts")
def alerts(
    principal: Annotated[Principal, Depends(require_permission("alerts:read"))],
    platform: Annotated[OpenBankingPlatform, Depends(get_platform)],
) -> dict[str, Any]:
    platform.audit("ALERTS_READ", principal, {"count": len(platform.alerts.alerts)})
    return {
        "thresholds": asdict(platform.alerts.thresholds),
        "alerts": [asdict(alert) for alert in platform.alerts.alerts],
    }


@router.post("/alerts/{alert_id}/acknowledge")
def acknowledge_alert(
    alert_id: str,
    principal: Annotated[Principal, Depends(require_permission("monitor:run"))],
    platform: Annotated[OpenBankingPlatform, Depends(get_platform)],
) -> dict[str, Any]:
    try:
        alert = platform.alerts.acknowledge(alert_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="Warnmeldung nicht gefunden") from exc
    platform.audit("ALERT_ACKNOWLEDGED", principal, {"alert_id": alert_id})
    return asdict(alert)


@router.put("/thresholds")
def update_thresholds(
    payload: ThresholdRequest,
    principal: Annotated[Principal, Depends(require_permission("thresholds:write"))],
    platform: Annotated[OpenBankingPlatform, Depends(get_platform)],
) -> dict[str, int]:
    values = payload.model_dump(exclude_none=True)
    try:
        thresholds = platform.alerts.thresholds.update(values)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    platform.audit("THRESHOLDS_UPDATED", principal, values)
    return asdict(thresholds)


@router.get("/risk/{dataset_id}")
def risk_assessment(
    dataset_id: str,
    principal: Annotated[Principal, Depends(require_permission("risk:read"))],
    platform: Annotated[OpenBankingPlatform, Depends(get_platform)],
    cross_border: bool = False,
) -> dict[str, Any]:
    dataset = platform.catalog.get(dataset_id) or platform.financial_registry.get(dataset_id)
    if dataset is None:
        raise HTTPException(status_code=404, detail="Datensatz nicht gefunden")
    assessment = platform.risk.assess(
        dataset,
        platform.monitor.statuses.get(dataset_id),
        cross_border,
        platform.alerts.thresholds.critical_risk_score,
    )
    platform.audit("RISK_ASSESSED", principal, {"dataset_id": dataset_id})
    return assessment


@router.get("/settlement")
def settlement(
    principal: Annotated[Principal, Depends(require_permission("settlement:read"))],
    platform: Annotated[OpenBankingPlatform, Depends(get_platform)],
) -> dict[str, Any]:
    platform.audit("SETTLEMENT_READ", principal, {})
    return platform.settlement.overview(
        platform.catalog.datasets + platform.financial_registry.datasets
    )


@router.post("/oauth/{provider_id}/start")
def start_oauth(
    provider_id: str,
    principal: Annotated[Principal, Depends(require_permission("oauth:connect"))],
    platform: Annotated[OpenBankingPlatform, Depends(get_platform)],
) -> dict[str, str]:
    try:
        connection = platform.oauth.start(provider_id, principal.subject)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="OAuth-Provider nicht konfiguriert") from exc
    platform.audit("OAUTH_STARTED", principal, {"provider_id": provider_id})
    return connection


@router.get("/oauth/callback", response_class=HTMLResponse)
async def browser_oauth_callback(
    platform: Annotated[OpenBankingPlatform, Depends(get_platform)],
    state: str = Query(min_length=16, max_length=512),
    code: str | None = Query(default=None, min_length=1, max_length=4096),
    error: str | None = Query(default=None, max_length=512),
) -> HTMLResponse:
    if error or not code:
        return HTMLResponse(
            "<h1>Bankverbindung abgebrochen</h1>"
            "<p>Der Provider hat keine Autorisierung erteilt.</p>",
            status_code=400,
        )
    try:
        connection = await platform.oauth.complete(state, code)
    except (KeyError, ValueError, RuntimeError, httpx.HTTPError):
        return HTMLResponse(
            "<h1>Bankverbindung fehlgeschlagen</h1>"
            "<p>Die OAuth-Antwort konnte nicht sicher verarbeitet werden.</p>",
            status_code=400,
        )
    connection_id = html.escape(connection["connection_id"])
    provider_id = html.escape(connection["provider_id"])
    return HTMLResponse(
        "<h1>Bankkonto verbunden</h1>"
        f"<p>Provider: {provider_id}; Verbindung: {connection_id}</p>"
        '<p><a href="/open-banking-dashboard/">Zum Dashboard</a></p>'
    )


@router.post("/oauth/callback")
async def oauth_callback(
    payload: OAuthCallbackRequest,
    platform: Annotated[OpenBankingPlatform, Depends(get_platform)],
) -> dict[str, str]:
    try:
        return await platform.oauth.complete(payload.state, payload.code)
    except KeyError as exc:
        raise HTTPException(status_code=400, detail="Unbekannter OAuth-Status") from exc
    except (ValueError, RuntimeError, httpx.HTTPError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/audit")
def audit_log(
    principal: Annotated[Principal, Depends(require_permission("audit:read"))],
    platform: Annotated[OpenBankingPlatform, Depends(get_platform)],
    limit: int = Query(default=100, ge=1, le=500),
) -> dict[str, Any]:
    return {
        "events": [asdict(event) for event in list(platform.audit_log)[:limit]],
        "count": min(limit, len(platform.audit_log)),
        "requested_by": principal.subject,
    }
