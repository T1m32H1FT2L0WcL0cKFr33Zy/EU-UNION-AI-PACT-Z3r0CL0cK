# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Build a deterministic Open Banking catalog from open-banking-tracker-data."""

from __future__ import annotations

import argparse
import json
import subprocess
from collections import defaultdict, deque
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

SOURCE_REPOSITORY = "https://github.com/not-a-bank/open-banking-tracker-data"
REQUIRED_FIELDS = {
    "id",
    "name",
    "url",
    "evidence_url",
    "monitor_url",
    "repository_url",
    "domain",
    "jurisdiction",
    "provider_type",
    "data_types",
    "license",
    "access_mode",
    "api_standard",
    "update_frequency",
    "last_verified_at",
    "quality_score",
    "risk_tier",
    "tags",
    "evidence",
}


def _valid_url(value: object) -> str | None:
    if not isinstance(value, str):
        return None
    parsed = urlparse(value.strip())
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        return None
    return value.strip()


def _strings(value: object) -> list[str]:
    if isinstance(value, str) and value:
        return [value]
    if isinstance(value, list):
        return [str(item) for item in value if item]
    return []


def _product_names(value: object) -> list[str]:
    if isinstance(value, list):
        names = []
        for item in value:
            if isinstance(item, dict):
                name = item.get("name") or item.get("id")
                if name:
                    names.append(str(name))
            elif item:
                names.append(str(item))
        return names
    if isinstance(value, dict):
        return [str(key) for key, enabled in value.items() if enabled]
    return []


def _source_commit(source_root: Path) -> str:
    result = subprocess.run(
        ["git", "rev-parse", "HEAD"],
        cwd=source_root,
        check=False,
        capture_output=True,
        text=True,
    )
    return result.stdout.strip() if result.returncode == 0 else "unknown"


def _quality_score(record: dict[str, Any]) -> int:
    score = 0
    score += 15 if _valid_url(record.get("websiteUrl")) else 0
    score += 20 if _valid_url(record.get("developerPortalUrl")) else 0
    score += 20 if _valid_url(record.get("apiReferenceUrl")) else 0
    score += 10 if _strings(record.get("apiStandards")) else 0
    score += 10 if _product_names(record.get("apiProducts")) else 0
    score += 10 if record.get("sandbox", {}).get("status") == "available" else 0
    score += 5 if record.get("verified") is True else 0
    score += 5 if str(record.get("status", "")).lower() == "live" else 0
    score += 5 if _strings(record.get("countries")) or record.get("countryHQ") else 0
    return score


def _normalize(path: Path, data_root: Path, verified_at: str) -> dict[str, Any] | None:
    try:
        source = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, UnicodeDecodeError, json.JSONDecodeError):
        return None
    if not isinstance(source, dict):
        return None

    provider_id = str(source.get("id", "")).strip().lower()
    name = str(source.get("name", "")).strip()
    url = (
        _valid_url(source.get("developerPortalUrl"))
        or _valid_url(source.get("apiReferenceUrl"))
        or _valid_url(source.get("websiteUrl"))
    )
    if not provider_id or not name or not url:
        return None

    countries = _strings(source.get("countries"))
    jurisdiction = str(source.get("countryHQ") or (countries[0] if countries else "GLOBAL"))
    standards = _strings(source.get("apiStandards"))
    data_types = _product_names(source.get("apiProducts"))
    if not data_types:
        data_types = _product_names(source.get("products"))
    provider_types = _strings(source.get("type")) or [path.parent.name]
    quality = _quality_score(source)
    status = str(source.get("status", "unknown")).lower()
    risk_tier = (
        "low" if quality >= 70 and status == "live" else "medium" if quality >= 40 else "high"
    )
    relative_path = path.relative_to(data_root.parent).as_posix()
    evidence = [
        {
            "type": "source-record",
            "url": f"{SOURCE_REPOSITORY}/blob/master/{relative_path}",
        }
    ]
    for evidence_type, key in (
        ("website", "websiteUrl"),
        ("developer-portal", "developerPortalUrl"),
        ("api-reference", "apiReferenceUrl"),
    ):
        evidence_url = _valid_url(source.get(key))
        if evidence_url:
            evidence.append({"type": evidence_type, "url": evidence_url})

    return {
        "id": f"obt-{provider_id}",
        "name": name,
        "url": url,
        "evidence_url": url,
        "monitor_url": None,
        "repository_url": SOURCE_REPOSITORY,
        "domain": "open-banking",
        "jurisdiction": jurisdiction,
        "provider_type": provider_types,
        "data_types": sorted(set(data_types)),
        "license": "Repository license; upstream provider terms may also apply",
        "access_mode": "public-metadata",
        "api_standard": sorted(set(standards)),
        "update_frequency": "upstream-controlled",
        "last_verified_at": verified_at,
        "quality_score": quality,
        "risk_tier": risk_tier,
        "tags": sorted(
            {
                "open-banking",
                status,
                *provider_types,
                *countries,
                *standards,
            }
        ),
        "evidence": evidence,
        "capabilities": {
            "sandbox": source.get("sandbox", {}).get("status"),
            "api_auth": _strings(source.get("apiAuth")),
            "api_products": _product_names(source.get("apiProducts")),
            "mobile_apps": source.get("mobileApps") or [],
            "countries": countries,
            "status": status,
        },
        "source_record_path": relative_path,
    }


def _select(records: list[dict[str, Any]], limit: int) -> list[dict[str, Any]]:
    best_by_id: dict[str, dict[str, Any]] = {}
    for record in records:
        current = best_by_id.get(record["id"])
        if current is None or record["quality_score"] > current["quality_score"]:
            best_by_id[record["id"]] = record

    buckets: dict[str, deque[dict[str, Any]]] = defaultdict(deque)
    ordered = sorted(
        best_by_id.values(),
        key=lambda item: (-item["quality_score"], item["jurisdiction"], item["name"].casefold()),
    )
    for record in ordered:
        buckets[record["jurisdiction"]].append(record)

    selected: list[dict[str, Any]] = []
    jurisdictions = sorted(buckets)
    while jurisdictions and len(selected) < limit:
        next_round: list[str] = []
        for jurisdiction in jurisdictions:
            bucket = buckets[jurisdiction]
            if bucket and len(selected) < limit:
                selected.append(bucket.popleft())
            if bucket:
                next_round.append(jurisdiction)
        jurisdictions = next_round
    return selected


def validate_catalog(payload: dict[str, Any], expected_count: int | None = None) -> list[str]:
    errors: list[str] = []
    datasets = payload.get("datasets")
    if not isinstance(datasets, list):
        return ["datasets must be a list"]
    if expected_count is not None and len(datasets) != expected_count:
        errors.append(f"expected {expected_count} datasets, found {len(datasets)}")

    seen_ids: set[str] = set()
    for index, dataset in enumerate(datasets):
        if not isinstance(dataset, dict):
            errors.append(f"dataset {index} must be an object")
            continue
        missing = sorted(REQUIRED_FIELDS - dataset.keys())
        if missing:
            errors.append(f"dataset {index} missing: {', '.join(missing)}")
        dataset_id = str(dataset.get("id", ""))
        if dataset_id in seen_ids:
            errors.append(f"duplicate id: {dataset_id}")
        seen_ids.add(dataset_id)
        if _valid_url(dataset.get("url")) is None:
            errors.append(f"invalid url for {dataset_id}")
        score = dataset.get("quality_score")
        if not isinstance(score, int) or not 0 <= score <= 100:
            errors.append(f"invalid quality_score for {dataset_id}")
        if dataset.get("risk_tier") not in {"low", "medium", "high"}:
            errors.append(f"invalid risk_tier for {dataset_id}")
    return errors


def build_catalog(source_root: Path, limit: int) -> dict[str, Any]:
    data_root = source_root / "data"
    verified_at = datetime.now(timezone.utc).replace(microsecond=0).isoformat()
    records = [
        normalized
        for path in sorted(data_root.rglob("*.json"))
        if (normalized := _normalize(path, data_root, verified_at)) is not None
    ]
    selected = _select(records, limit)
    if len(selected) != limit:
        raise ValueError(f"Only {len(selected)} valid unique records available, need {limit}")
    return {
        "metadata": {
            "catalog_version": "1.0.0",
            "language": "de",
            "generated_at": verified_at,
            "source_repository": SOURCE_REPOSITORY,
            "source_commit": _source_commit(source_root),
            "selection": "quality-ranked jurisdiction round-robin",
            "dataset_count": len(selected),
        },
        "datasets": selected,
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("source_root", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--limit", type=int, default=777)
    parser.add_argument("--validate-only", action="store_true")
    args = parser.parse_args()

    if args.validate_only:
        payload = json.loads(args.output.read_text(encoding="utf-8"))
    else:
        payload = build_catalog(args.source_root, args.limit)
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(
            json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
    errors = validate_catalog(payload, args.limit)
    if errors:
        raise ValueError("\n".join(errors[:50]))
    print(json.dumps(payload["metadata"], ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
