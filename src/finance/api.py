# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""FastAPI/Flask web API for MA-TIS and Zeptar scanner."""

from __future__ import annotations

import asyncio
import hmac
import logging
import os
import time
from collections import defaultdict, deque
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager, suppress
from pathlib import Path
from typing import Any, Dict, List

from .access_points import SystemAccessPointRegistry
from .asset_taxi import AssetTaxiEngine
from .masterbook_registry import MasterbookIndex
from .nexus_eur import DeterministicValuationEngine, NexusEurSettlementLedger
from .pos_circulations import CirculationsNetwork
from .zeptar_semantic_scanner import (
    ArchitecturalBinding,
    ZeptarRegistry,
    ZeptarSemanticScanner,
)

FASTAPI_AVAILABLE = False
FLASK_AVAILABLE = False
LOGGER = logging.getLogger(__name__)
_REPO_ROOT = Path(__file__).resolve().parents[2]
_RATE_BUCKETS: dict[str, deque[float]] = defaultdict(deque)
_CIRCULATIONS_NETWORK = CirculationsNetwork()
_NEXUS_LEDGER = NexusEurSettlementLedger()
_ASSET_TAXI = AssetTaxiEngine(taxi_operator="system-taxi-operator")
_ACCESS_POINTS = SystemAccessPointRegistry.default()

try:
    from fastapi import FastAPI, HTTPException, Request
    from fastapi.responses import JSONResponse
    from fastapi.staticfiles import StaticFiles

    from .open_banking_api import get_platform
    from .open_banking_api import router as open_banking_router

    app: Any = FastAPI(title="MA-TIS & Zeptar API", version="0.1.0")
    FASTAPI_AVAILABLE = True
except ImportError:
    app = None
    try:
        from flask import Flask, jsonify, request

        app = Flask(__name__)
        FLASK_AVAILABLE = True
    except ImportError:
        app = None


def _health_response() -> Dict[str, Any]:
    engine = "fastapi" if FASTAPI_AVAILABLE else ("flask" if FLASK_AVAILABLE else "none")
    return {
        "status": "ok",
        "service": "ma_tis_zeptar",
        "engine": engine,
    }


def _sample_intents() -> List[Dict[str, Any]]:
    return [
        {
            "intent": "execute_fix_order",
            "description": "Route a FIX order through Nautilus Trader concepts",
            "parameters": {
                "broker_id": "string",
                "symbol": "string",
                "side": "buy|sell",
                "quantity": "float",
            },
        },
        {
            "intent": "scan_codebase",
            "description": "Run the -|zEpTaR|- semantic AST scanner",
            "parameters": {"path": "string", "binding": "uno|avalonia"},
        },
        {
            "intent": "health_check",
            "description": "Return service health",
        },
    ]


def _check_api_access(auth_header: str | None, client_key: str) -> tuple[bool, int, str]:
    """Enforce optional/production Bearer auth and sliding-window HTTP rate limiting."""
    expected = os.getenv("FINANCE_API_TOKEN", "").strip()
    env_mode = os.getenv("FINANCE_ENV", "development").strip().lower()
    if expected or env_mode == "production":
        if not expected:
            return False, 503, "FINANCE_API_TOKEN must be configured in production mode"
        supplied = (auth_header or "").strip()
        if not supplied.startswith("Bearer ") or not hmac.compare_digest(
            supplied[7:].strip(), expected
        ):
            return False, 401, "Bearer token required"

    limit = max(1, int(os.getenv("FINANCE_API_RATE_LIMIT", "60")))
    window = max(1, int(os.getenv("FINANCE_API_RATE_WINDOW_SECONDS", "60")))
    now = time.monotonic()
    bucket = _RATE_BUCKETS[client_key]
    while bucket and now - bucket[0] > window:
        bucket.popleft()
    if len(bucket) >= limit:
        return False, 429, "Rate limit exceeded"
    bucket.append(now)
    return True, 200, ""


def _scan(payload: Dict[str, Any]) -> Dict[str, Any]:
    binding = payload.get("binding", "uno")
    if binding in {"uno", "avalonia"}:
        binding_enum = ArchitecturalBinding(binding)
    else:
        binding_enum = ArchitecturalBinding.UNO
    scanner = ZeptarSemanticScanner(binding=binding_enum)

    if "source" in payload:
        source_code = payload["source"]
        if not isinstance(source_code, str) or len(source_code) > 512_000:
            raise ValueError("Inline source must be a string <= 512000 characters")
        findings = scanner.scan_source(source_code, source_file="<inline>")
        registry = ZeptarRegistry(
            source_path="<inline>",
            findings=findings,
            metadata={"inline": True, "binding": binding_enum.value},
        )
        return registry.to_dict()

    raw_path = str(payload.get("path", ".")).strip()
    candidate = (_REPO_ROOT / raw_path).resolve()
    if candidate != _REPO_ROOT and _REPO_ROOT not in candidate.parents:
        raise ValueError("Scan path must remain inside repository root")
    if not candidate.exists():
        raise ValueError("Scan path does not exist")
    registry = scanner.scan_path(candidate)
    return registry.to_dict()


def _register_routes(application: Any) -> Any:
    """Register health, intents and scan routes on the active framework."""
    if FASTAPI_AVAILABLE:
        application.include_router(open_banking_router)
        dashboard_path = Path(__file__).resolve().parents[2] / "deploy" / "open_banking_dashboard"
        if dashboard_path.exists():
            application.mount(
                "/open-banking-dashboard",
                StaticFiles(directory=dashboard_path, html=True),
                name="open-banking-dashboard",
            )

        monitor_task: asyncio.Task[None] | None = None

        async def monitor_loop() -> None:
            platform = get_platform()
            interval = max(30, int(os.getenv("FINANCE_MONITOR_INTERVAL_SECONDS", "300")))
            batch_size = min(100, max(1, int(os.getenv("FINANCE_MONITOR_BATCH_SIZE", "25"))))
            cursor = 0
            while True:
                batch = platform.catalog.datasets[cursor : cursor + batch_size]
                if not batch:
                    cursor = 0
                    batch = platform.catalog.datasets[:batch_size]
                await platform.monitor.check_many(batch, batch_size)
                try:
                    await platform.dispatch_alerts()
                except (ValueError, RuntimeError):
                    LOGGER.exception("Alert-Zustellung fehlgeschlagen; Monitoring wird fortgesetzt")
                cursor = (cursor + batch_size) % max(len(platform.catalog.datasets), 1)
                await asyncio.sleep(interval)

        @asynccontextmanager
        async def _lifespan(_app: Any) -> AsyncIterator[None]:
            nonlocal monitor_task
            if os.getenv("FINANCE_MONITOR_ENABLED", "false").lower() == "true":
                monitor_task = asyncio.create_task(monitor_loop())
            try:
                yield
            finally:
                if monitor_task is not None:
                    monitor_task.cancel()
                    with suppress(asyncio.CancelledError):
                        await monitor_task

        application.router.lifespan_context = _lifespan

        @application.get("/health")
        def health() -> JSONResponse:
            return JSONResponse(_health_response())

        @application.get("/masterbook")
        def masterbook(req: Request, q: str = "", limit: int = 25) -> JSONResponse:
            client = req.client.host if req.client else "unknown"
            ok, code, msg = _check_api_access(
                req.headers.get("Authorization"), f"masterbook:{client}"
            )
            if not ok:
                raise HTTPException(status_code=code, detail=msg)
            idx = MasterbookIndex.default()
            payload = idx.to_dict()
            if q.strip():
                payload["matches"] = [
                    {"rel_path": e.rel_path, "section": e.section, "kind": e.kind}
                    for e in idx.search(q, limit=min(max(1, limit), 100))
                ]
            return JSONResponse(payload)

        @application.get("/intents")
        def intents(req: Request) -> JSONResponse:
            client = req.client.host if req.client else "unknown"
            ok, code, msg = _check_api_access(req.headers.get("Authorization"), f"intents:{client}")
            if not ok:
                raise HTTPException(status_code=code, detail=msg)
            return JSONResponse({"intents": _sample_intents()})

        @application.post("/scan")
        def scan(payload: Dict[str, Any], req: Request) -> JSONResponse:
            client = req.client.host if req.client else "unknown"
            ok, code, msg = _check_api_access(req.headers.get("Authorization"), f"scan:{client}")
            if not ok:
                raise HTTPException(status_code=code, detail=msg)
            try:
                return JSONResponse({"scan": _scan(payload)})
            except ValueError as exc:
                raise HTTPException(status_code=400, detail=str(exc)) from exc

        @application.post("/pos/receipts")
        def pos_anchor_receipt(payload: Dict[str, Any], req: Request) -> JSONResponse:
            client = req.client.host if req.client else "unknown"
            ok, code, msg = _check_api_access(
                req.headers.get("Authorization"), f"pos_receipts:{client}"
            )
            if not ok:
                raise HTTPException(status_code=code, detail=msg)
            try:
                receipt, release = _CIRCULATIONS_NETWORK.anchor_receipt(
                    receipt_id=str(payload["receipt_id"]),
                    terminal_id=str(payload["terminal_id"]),
                    item_code=str(payload["item_code"]),
                    amount=payload["amount"],
                    currency=str(payload.get("currency", "EUR")),
                    sponsor_budget_id=payload.get("sponsor_budget_id"),
                    asset_token_id=str(payload.get("asset_token_id", "ERC1155:RETAIL-UNIT")),
                )
                return JSONResponse({"receipt": receipt.to_dict(), "settlement": release.to_dict()})
            except (KeyError, ValueError) as exc:
                raise HTTPException(status_code=400, detail=str(exc)) from exc

        @application.get("/pos/kassensturz")
        def pos_kassensturz(req: Request) -> JSONResponse:
            client = req.client.host if req.client else "unknown"
            ok, code, msg = _check_api_access(
                req.headers.get("Authorization"), f"pos_kassensturz:{client}"
            )
            if not ok:
                raise HTTPException(status_code=code, detail=msg)
            return JSONResponse(_CIRCULATIONS_NETWORK.kassensturz())

        @application.post("/nexus/valuations")
        def nexus_valuation(payload: Dict[str, Any], req: Request) -> JSONResponse:
            client = req.client.host if req.client else "unknown"
            ok, code, msg = _check_api_access(
                req.headers.get("Authorization"), f"nexus_val:{client}"
            )
            if not ok:
                raise HTTPException(status_code=code, detail=msg)
            try:
                proof = DeterministicValuationEngine.evaluate(
                    asset_id=str(payload["asset_id"]),
                    base_value_eur=payload["base_value_eur"],
                    risk_haircut_bps=int(payload.get("risk_haircut_bps", 0)),
                    metadata=payload.get("metadata") or {},
                )
                return JSONResponse({"valuation_proof": proof.to_dict()})
            except (KeyError, ValueError, TypeError) as exc:
                raise HTTPException(status_code=400, detail=str(exc)) from exc

        @application.get("/rwa/taxi/status")
        def rwa_taxi_status(req: Request) -> JSONResponse:
            client = req.client.host if req.client else "unknown"
            ok, code, msg = _check_api_access(
                req.headers.get("Authorization"), f"rwa_taxi:{client}"
            )
            if not ok:
                raise HTTPException(status_code=code, detail=msg)
            return JSONResponse(_ASSET_TAXI.status())

        @application.get("/access-points")
        def access_points(
            req: Request, q: str = "", category: str = "", jurisdiction: str = ""
        ) -> JSONResponse:
            client = req.client.host if req.client else "unknown"
            ok, code, msg = _check_api_access(
                req.headers.get("Authorization"), f"access_points:{client}"
            )
            if not ok:
                raise HTTPException(status_code=code, detail=msg)
            if q or category or jurisdiction:
                matches = _ACCESS_POINTS.find(query=q, category=category, jurisdiction=jurisdiction)
                return JSONResponse(
                    {
                        "concept_ref": "Konzept 13 (System Access Points)",
                        "endpoint_count": len(matches),
                        "endpoints": [m.to_dict() for m in matches],
                    }
                )
            return JSONResponse(_ACCESS_POINTS.to_dict())

    elif FLASK_AVAILABLE:

        @application.route("/health", methods=["GET"])
        def health() -> Any:
            return jsonify(_health_response())

        @application.route("/intents", methods=["GET"])
        def intents() -> Any:
            ok, code, msg = _check_api_access(
                request.headers.get("Authorization"),
                f"intents:{request.remote_addr or 'unknown'}",
            )
            if not ok:
                return jsonify({"error": msg}), code
            return jsonify({"intents": _sample_intents()})

        @application.route("/scan", methods=["POST"])
        def scan() -> Any:
            ok, code, msg = _check_api_access(
                request.headers.get("Authorization"),
                f"scan:{request.remote_addr or 'unknown'}",
            )
            if not ok:
                return jsonify({"error": msg}), code
            payload = request.get_json(force=True) or {}
            try:
                return jsonify({"scan": _scan(payload)})
            except ValueError as exc:
                return jsonify({"error": str(exc)}), 400

    return application


if app is not None:
    app = _register_routes(app)
