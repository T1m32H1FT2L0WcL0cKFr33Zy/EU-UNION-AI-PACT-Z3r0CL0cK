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
import logging
import os
from contextlib import suppress
from pathlib import Path
from typing import Any, Dict, List

from .zeptar_semantic_scanner import ArchitecturalBinding, ZeptarSemanticScanner

FASTAPI_AVAILABLE = False
FLASK_AVAILABLE = False
LOGGER = logging.getLogger(__name__)

try:
    from fastapi import FastAPI, HTTPException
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


def _scan(payload: Dict[str, Any]) -> Dict[str, Any]:
    binding = payload.get("binding", "uno")
    if binding in {"uno", "avalonia"}:
        binding_enum = ArchitecturalBinding(binding)
    else:
        binding_enum = ArchitecturalBinding.UNO
    scanner = ZeptarSemanticScanner(binding=binding_enum)

    if "source" in payload:
        findings = scanner.scan_source(payload["source"], source_file="<inline>")
        registry = scanner.get_registry()
        if registry is None:
            registry = scanner.scan_path(Path("."))
        else:
            registry.findings = findings
            registry.metadata["inline"] = True
        return registry.to_dict()

    path = payload.get("path", ".")
    registry = scanner.scan_path(Path(path))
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

        @application.on_event("startup")
        async def start_monitor() -> None:
            nonlocal monitor_task
            if os.getenv("FINANCE_MONITOR_ENABLED", "false").lower() == "true":
                monitor_task = asyncio.create_task(monitor_loop())

        @application.on_event("shutdown")
        async def stop_monitor() -> None:
            if monitor_task is not None:
                monitor_task.cancel()
                with suppress(asyncio.CancelledError):
                    await monitor_task

        @application.get("/health")
        def health() -> JSONResponse:
            return JSONResponse(_health_response())

        @application.get("/intents")
        def intents() -> JSONResponse:
            return JSONResponse({"intents": _sample_intents()})

        @application.post("/scan")
        def scan(payload: Dict[str, Any]) -> JSONResponse:
            try:
                return JSONResponse({"scan": _scan(payload)})
            except ValueError as exc:
                raise HTTPException(status_code=400, detail=str(exc)) from exc

    elif FLASK_AVAILABLE:

        @application.route("/health", methods=["GET"])
        def health() -> Any:
            return jsonify(_health_response())

        @application.route("/intents", methods=["GET"])
        def intents() -> Any:
            return jsonify({"intents": _sample_intents()})

        @application.route("/scan", methods=["POST"])
        def scan() -> Any:
            payload = request.get_json(force=True) or {}
            try:
                return jsonify({"scan": _scan(payload)})
            except ValueError as exc:
                return jsonify({"error": str(exc)}), 400

    return application


if app is not None:
    app = _register_routes(app)
