"""FastAPI/Flask web API for MA-TIS and Zeptar scanner."""

from __future__ import annotations

from pathlib import Path
from typing import Any, Dict, List

from .zeptar_semantic_scanner import ArchitecturalBinding, ZeptarSemanticScanner

FASTAPI_AVAILABLE = False
FLASK_AVAILABLE = False

try:
    from fastapi import FastAPI, HTTPException
    from fastapi.responses import JSONResponse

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
