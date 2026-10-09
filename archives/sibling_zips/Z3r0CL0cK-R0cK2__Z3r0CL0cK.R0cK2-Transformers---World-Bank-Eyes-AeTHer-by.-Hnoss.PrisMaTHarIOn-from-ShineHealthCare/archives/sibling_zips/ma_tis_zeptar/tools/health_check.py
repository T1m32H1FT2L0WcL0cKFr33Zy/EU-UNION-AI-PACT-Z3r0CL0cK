#!/usr/bin/env python3
"""Health check CLI for the ma_tis_zeptar service."""

from __future__ import annotations

import argparse
import json
import sys
import urllib.error
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from src.ma_tis import MaTisIntegration


def check_service(base_url: str) -> dict:
    url = base_url.rstrip("/") + "/health"
    try:
        with urllib.request.urlopen(url, timeout=5) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        return {"status": "error", "error": f"HTTP {exc.code}"}
    except urllib.error.URLError as exc:
        return {"status": "error", "error": str(exc.reason)}
    except Exception as exc:
        return {"status": "error", "error": str(exc)}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Check ma_tis_zeptar service health.")
    parser.add_argument("--url", default="http://127.0.0.1:8000", help="Base URL of the API")
    parser.add_argument("--quick", action="store_true", help="Only print status")
    args = parser.parse_args(argv)

    integration = MaTisIntegration(integration_id="health-check")
    result = check_service(args.url)
    result["integration_ok"] = bool(integration.summarize())

    if args.quick:
        print("ok" if result["status"] == "ok" else "fail")
    else:
        print(json.dumps(result, indent=2))

    return 0 if result["status"] == "ok" else 1


if __name__ == "__main__":
    raise SystemExit(main())
