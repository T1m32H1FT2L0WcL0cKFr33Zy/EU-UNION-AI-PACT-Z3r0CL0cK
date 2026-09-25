"""Open Banking dataset quality, observability and connectivity services."""

from __future__ import annotations

import base64
import hashlib
import hmac
import ipaddress
import json
import os
import secrets
import time
from collections import Counter, deque
from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from enum import Enum
from pathlib import Path
from typing import Any
from urllib.parse import urlencode, urlparse

import httpx
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

CATALOG_PATH = Path("research/datasets/open_banking_catalog_777.json")
FINANCIAL_REGISTRY_PATH = Path("research/datasets/financial_dataset_registry_367.json")


def _utc_now() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def _b64_encode(value: bytes) -> str:
    return base64.urlsafe_b64encode(value).decode("ascii").rstrip("=")


def _b64_decode(value: str) -> bytes:
    return base64.urlsafe_b64decode(value + "=" * (-len(value) % 4))


class Role(str, Enum):
    VIEWER = "viewer"
    OPERATOR = "operator"
    RISK_ANALYST = "risk_analyst"
    ADMINISTRATOR = "administrator"


ROLE_PERMISSIONS: dict[Role, frozenset[str]] = {
    Role.VIEWER: frozenset({"catalog:read", "monitor:read", "risk:read", "settlement:read"}),
    Role.OPERATOR: frozenset(
        {
            "catalog:read",
            "monitor:read",
            "monitor:run",
            "alerts:read",
            "oauth:connect",
            "settlement:read",
        }
    ),
    Role.RISK_ANALYST: frozenset(
        {
            "catalog:read",
            "monitor:read",
            "risk:read",
            "risk:review",
            "alerts:read",
            "settlement:read",
        }
    ),
    Role.ADMINISTRATOR: frozenset({"*"}),
}


@dataclass(frozen=True)
class Principal:
    subject: str
    role: Role
    expires_at: int

    def can(self, permission: str) -> bool:
        permissions = ROLE_PERMISSIONS[self.role]
        return "*" in permissions or permission in permissions


class RoleTokenService:
    """Issue and verify compact HMAC-signed role tokens."""

    def __init__(self, secret: bytes) -> None:
        if len(secret) < 32:
            raise ValueError("RBAC signing secret must contain at least 32 bytes")
        self._secret = secret

    def issue(self, subject: str, role: Role, ttl_seconds: int = 3600) -> str:
        payload = {
            "sub": subject,
            "role": role.value,
            "iat": int(time.time()),
            "exp": int(time.time()) + ttl_seconds,
        }
        encoded = _b64_encode(
            json.dumps(payload, separators=(",", ":"), sort_keys=True).encode("utf-8")
        )
        signature = _b64_encode(hmac.new(self._secret, encoded.encode(), hashlib.sha256).digest())
        return f"{encoded}.{signature}"

    def verify(self, token: str) -> Principal:
        try:
            encoded, supplied_signature = token.split(".", 1)
            expected_signature = _b64_encode(
                hmac.new(self._secret, encoded.encode(), hashlib.sha256).digest()
            )
            if not hmac.compare_digest(supplied_signature, expected_signature):
                raise ValueError("Ungültige Token-Signatur")
            payload = json.loads(_b64_decode(encoded))
            expires_at = int(payload["exp"])
            if expires_at <= int(time.time()):
                raise ValueError("Token ist abgelaufen")
            return Principal(
                subject=str(payload["sub"]),
                role=Role(str(payload["role"])),
                expires_at=expires_at,
            )
        except (KeyError, TypeError, json.JSONDecodeError, ValueError) as exc:
            raise ValueError("Ungültiges Zugriffstoken") from exc


class EnvelopeCipher:
    """Encrypt sensitive connector fields with AES-256-GCM."""

    def __init__(self, key: bytes) -> None:
        if len(key) != 32:
            raise ValueError("Encryption key must be exactly 32 bytes")
        self._cipher = AESGCM(key)

    @classmethod
    def from_base64(cls, value: str) -> EnvelopeCipher:
        return cls(base64.b64decode(value, validate=True))

    def encrypt(self, plaintext: str, context: str) -> str:
        nonce = secrets.token_bytes(12)
        ciphertext = self._cipher.encrypt(nonce, plaintext.encode(), context.encode())
        return f"v1.{_b64_encode(nonce)}.{_b64_encode(ciphertext)}"

    def decrypt(self, envelope: str, context: str) -> str:
        version, nonce, ciphertext = envelope.split(".", 2)
        if version != "v1":
            raise ValueError("Unsupported encryption envelope")
        plaintext = self._cipher.decrypt(
            _b64_decode(nonce),
            _b64_decode(ciphertext),
            context.encode(),
        )
        return plaintext.decode()


@dataclass
class ValidationReport:
    valid: bool
    checked: int
    errors: list[str]
    warnings: list[str]
    generated_at: str = field(default_factory=_utc_now)


class DatasetCatalog:
    REQUIRED_FIELDS = frozenset(
        {
            "id",
            "name",
            "url",
            "domain",
            "jurisdiction",
            "quality_score",
            "risk_tier",
            "evidence",
        }
    )

    def __init__(self, payload: dict[str, Any]) -> None:
        self.metadata = dict(payload.get("metadata", {}))
        self.datasets = list(payload.get("datasets", []))
        self._by_id = {
            str(dataset["id"]): dataset
            for dataset in self.datasets
            if isinstance(dataset, dict) and dataset.get("id")
        }

    @classmethod
    def load(cls, path: Path) -> DatasetCatalog:
        return cls(json.loads(path.read_text(encoding="utf-8")))

    def get(self, dataset_id: str) -> dict[str, Any] | None:
        return self._by_id.get(dataset_id)

    def search(
        self,
        query: str = "",
        jurisdiction: str | None = None,
        risk_tier: str | None = None,
        limit: int = 50,
        offset: int = 0,
    ) -> list[dict[str, Any]]:
        needle = query.casefold().strip()
        matches = []
        for dataset in self.datasets:
            haystack = " ".join(
                [
                    str(dataset.get("name", "")),
                    str(dataset.get("domain", "")),
                    " ".join(dataset.get("tags", [])),
                ]
            ).casefold()
            if needle and needle not in haystack:
                continue
            if jurisdiction and dataset.get("jurisdiction") != jurisdiction:
                continue
            if risk_tier and dataset.get("risk_tier") != risk_tier:
                continue
            matches.append(dataset)
        return matches[offset : offset + min(max(limit, 1), 250)]

    def validate(self, expected_count: int | None = None) -> ValidationReport:
        errors: list[str] = []
        warnings: list[str] = []
        seen_ids: set[str] = set()
        if expected_count is not None and len(self.datasets) != expected_count:
            errors.append(f"Erwartet: {expected_count}; vorhanden: {len(self.datasets)}")
        for index, dataset in enumerate(self.datasets):
            if not isinstance(dataset, dict):
                errors.append(f"Datensatz {index} ist kein Objekt")
                continue
            missing = self.REQUIRED_FIELDS - dataset.keys()
            if missing:
                errors.append(f"Datensatz {index}: fehlende Felder {sorted(missing)}")
            dataset_id = str(dataset.get("id", ""))
            if dataset_id in seen_ids:
                errors.append(f"Doppelte ID: {dataset_id}")
            seen_ids.add(dataset_id)
            url = urlparse(str(dataset.get("url", "")))
            if url.scheme not in {"http", "https"} or not url.netloc:
                errors.append(f"Ungültige URL: {dataset_id}")
            quality = dataset.get("quality_score")
            if not isinstance(quality, int) or not 0 <= quality <= 100:
                errors.append(f"Ungültiger Qualitätsscore: {dataset_id}")
            if quality is not None and quality < 40:
                warnings.append(f"Niedrige Metadatenqualität: {dataset_id}")
        return ValidationReport(
            valid=not errors,
            checked=len(self.datasets),
            errors=errors,
            warnings=warnings,
        )

    def summary(self) -> dict[str, Any]:
        return {
            "dataset_count": len(self.datasets),
            "jurisdictions": len({item.get("jurisdiction") for item in self.datasets}),
            "risk_tiers": Counter(item.get("risk_tier") for item in self.datasets),
            "domains": Counter(item.get("domain") for item in self.datasets),
            "average_quality": round(
                sum(int(item.get("quality_score", 0)) for item in self.datasets)
                / max(len(self.datasets), 1),
                2,
            ),
            "catalog_version": self.metadata.get("catalog_version"),
            "generated_at": self.metadata.get("generated_at"),
        }


@dataclass
class AlertThresholds:
    failure_count: int = 3
    latency_ms: int = 3000
    minimum_quality_score: int = 40
    critical_risk_score: int = 75

    def update(self, values: dict[str, int]) -> AlertThresholds:
        ranges = {
            "failure_count": (1, 20),
            "latency_ms": (100, 120_000),
            "minimum_quality_score": (0, 100),
            "critical_risk_score": (1, 100),
        }
        for key, value in values.items():
            if key not in ranges:
                raise ValueError(f"Unbekannter Schwellwert: {key}")
            minimum, maximum = ranges[key]
            if not minimum <= value <= maximum:
                raise ValueError(f"{key} muss zwischen {minimum} und {maximum} liegen")
            setattr(self, key, value)
        return self


@dataclass
class AvailabilityStatus:
    dataset_id: str
    state: str
    status_code: int | None
    latency_ms: int
    checked_at: str
    error: str | None = None
    consecutive_failures: int = 0


@dataclass
class Alert:
    alert_id: str
    severity: str
    title: str
    dataset_id: str | None
    details: dict[str, Any]
    created_at: str = field(default_factory=_utc_now)
    acknowledged: bool = False


class AlertManager:
    def __init__(self, thresholds: AlertThresholds | None = None) -> None:
        self.thresholds = thresholds or AlertThresholds()
        self.alerts: deque[Alert] = deque(maxlen=1000)

    def evaluate(self, dataset: dict[str, Any], status: AvailabilityStatus) -> Alert | None:
        severity = None
        title = ""
        if status.consecutive_failures >= self.thresholds.failure_count:
            severity = "critical"
            title = "API nicht verfügbar"
        elif status.latency_ms >= self.thresholds.latency_ms:
            severity = "warning"
            title = "API-Latenz überschritten"
        elif int(dataset.get("quality_score", 0)) < self.thresholds.minimum_quality_score:
            severity = "warning"
            title = "Metadatenqualität unter Schwellwert"
        if severity is None:
            return None
        alert = Alert(
            alert_id=secrets.token_hex(12),
            severity=severity,
            title=title,
            dataset_id=str(dataset.get("id")),
            details={
                "state": status.state,
                "status_code": status.status_code,
                "latency_ms": status.latency_ms,
                "consecutive_failures": status.consecutive_failures,
            },
        )
        self.alerts.appendleft(alert)
        return alert

    def acknowledge(self, alert_id: str) -> Alert:
        for alert in self.alerts:
            if alert.alert_id == alert_id:
                alert.acknowledged = True
                return alert
        raise KeyError(alert_id)


class AlertNotifier:
    """Send new critical and warning alerts to a configured HTTPS webhook."""

    def __init__(self, webhook_url: str | None = None) -> None:
        self.webhook_url = webhook_url
        self.sent_alert_ids: set[str] = set()

    async def dispatch(self, alerts: list[Alert]) -> dict[str, int]:
        pending = [
            alert
            for alert in alerts
            if alert.alert_id not in self.sent_alert_ids and not alert.acknowledged
        ]
        if not self.webhook_url or not pending:
            return {"pending": len(pending), "sent": 0}
        parsed = urlparse(self.webhook_url)
        if parsed.scheme != "https" or not parsed.netloc:
            raise ValueError("Alert-Webhook muss eine öffentliche HTTPS-URL sein")
        sent = 0
        async with httpx.AsyncClient(timeout=httpx.Timeout(10.0)) as client:
            for alert in pending:
                response = await client.post(
                    self.webhook_url,
                    json={
                        "event": "finance.system.alert",
                        "alert": asdict(alert),
                    },
                )
                response.raise_for_status()
                self.sent_alert_ids.add(alert.alert_id)
                sent += 1
        return {"pending": len(pending) - sent, "sent": sent}


class AvailabilityMonitor:
    def __init__(self, alerts: AlertManager) -> None:
        self.alerts = alerts
        self.statuses: dict[str, AvailabilityStatus] = {}

    @staticmethod
    def _safe_public_url(value: str) -> bool:
        parsed = urlparse(value)
        if parsed.scheme not in {"http", "https"} or not parsed.hostname:
            return False
        if parsed.hostname.lower() == "localhost":
            return False
        try:
            address = ipaddress.ip_address(parsed.hostname)
        except ValueError:
            return True
        return not (
            address.is_private
            or address.is_loopback
            or address.is_link_local
            or address.is_reserved
        )

    async def check(
        self,
        dataset: dict[str, Any],
        client: httpx.AsyncClient | None = None,
    ) -> AvailabilityStatus:
        dataset_id = str(dataset["id"])
        url = str(dataset["url"])
        previous = self.statuses.get(dataset_id)
        if not self._safe_public_url(url):
            status = AvailabilityStatus(
                dataset_id=dataset_id,
                state="blocked",
                status_code=None,
                latency_ms=0,
                checked_at=_utc_now(),
                error="Unsichere oder interne Zieladresse",
                consecutive_failures=(previous.consecutive_failures + 1 if previous else 1),
            )
            self.statuses[dataset_id] = status
            self.alerts.evaluate(dataset, status)
            return status

        owns_client = client is None
        active_client = client or httpx.AsyncClient(
            timeout=httpx.Timeout(10.0),
            follow_redirects=True,
            headers={"User-Agent": "EU-Union-AI-Pact-Monitor/1.0"},
        )
        started = time.perf_counter()
        try:
            response = await active_client.get(url)
            latency_ms = int((time.perf_counter() - started) * 1000)
            healthy = response.status_code < 500
            failures = 0 if healthy else (previous.consecutive_failures + 1 if previous else 1)
            status = AvailabilityStatus(
                dataset_id=dataset_id,
                state="available" if healthy else "degraded",
                status_code=response.status_code,
                latency_ms=latency_ms,
                checked_at=_utc_now(),
                consecutive_failures=failures,
            )
        except httpx.HTTPError as exc:
            status = AvailabilityStatus(
                dataset_id=dataset_id,
                state="unavailable",
                status_code=None,
                latency_ms=int((time.perf_counter() - started) * 1000),
                checked_at=_utc_now(),
                error=type(exc).__name__,
                consecutive_failures=(previous.consecutive_failures + 1 if previous else 1),
            )
        finally:
            if owns_client:
                await active_client.aclose()
        self.statuses[dataset_id] = status
        self.alerts.evaluate(dataset, status)
        return status

    async def check_many(
        self,
        datasets: list[dict[str, Any]],
        limit: int = 25,
    ) -> list[AvailabilityStatus]:
        selected = datasets[: min(max(limit, 1), 100)]
        async with httpx.AsyncClient(
            timeout=httpx.Timeout(10.0),
            follow_redirects=True,
            headers={"User-Agent": "EU-Union-AI-Pact-Monitor/1.0"},
        ) as client:
            return [await self.check(dataset, client) for dataset in selected]

    def summary(self) -> dict[str, Any]:
        states = Counter(status.state for status in self.statuses.values())
        return {
            "checked": len(self.statuses),
            "states": states,
            "last_check": max(
                (status.checked_at for status in self.statuses.values()),
                default=None,
            ),
        }


@dataclass(frozen=True)
class OAuthProvider:
    provider_id: str
    authorization_endpoint: str
    token_endpoint: str
    client_id: str
    client_secret_env: str | None
    redirect_uri: str
    scopes: tuple[str, ...]


class OAuthConnectionService:
    """Build PKCE authorization links and encrypt completed connections."""

    def __init__(
        self,
        providers: dict[str, OAuthProvider],
        cipher: EnvelopeCipher,
    ) -> None:
        self.providers = providers
        self.cipher = cipher
        self.pending: dict[str, dict[str, str]] = {}
        self.connections: dict[str, dict[str, str]] = {}

    @classmethod
    def from_environment(cls, cipher: EnvelopeCipher) -> OAuthConnectionService:
        raw = os.getenv("OPEN_BANKING_OAUTH_PROVIDERS", "{}")
        provider_data = json.loads(raw)
        providers = {
            provider_id: OAuthProvider(
                provider_id=provider_id,
                authorization_endpoint=str(config["authorization_endpoint"]),
                token_endpoint=str(config["token_endpoint"]),
                client_id=str(config["client_id"]),
                client_secret_env=config.get("client_secret_env"),
                redirect_uri=str(config["redirect_uri"]),
                scopes=tuple(config.get("scopes", ["accounts", "transactions"])),
            )
            for provider_id, config in provider_data.items()
        }
        return cls(providers, cipher)

    def start(self, provider_id: str, subject: str) -> dict[str, str]:
        provider = self.providers.get(provider_id)
        if provider is None:
            raise KeyError(provider_id)
        state = secrets.token_urlsafe(32)
        verifier = secrets.token_urlsafe(64)
        challenge = _b64_encode(hashlib.sha256(verifier.encode()).digest())
        self.pending[state] = {
            "provider_id": provider_id,
            "subject": subject,
            "verifier": verifier,
            "created_at": str(int(time.time())),
        }
        query = urlencode(
            {
                "response_type": "code",
                "client_id": provider.client_id,
                "redirect_uri": provider.redirect_uri,
                "scope": " ".join(provider.scopes),
                "state": state,
                "code_challenge": challenge,
                "code_challenge_method": "S256",
            }
        )
        return {
            "provider_id": provider_id,
            "authorization_url": f"{provider.authorization_endpoint}?{query}",
            "state": state,
        }

    def store_connection(
        self,
        state: str,
        access_token: str,
        account_reference: str,
    ) -> dict[str, str]:
        pending = self.pending.pop(state)
        connection_id = secrets.token_hex(12)
        context = f"{pending['subject']}:{connection_id}"
        self.connections[connection_id] = {
            "provider_id": pending["provider_id"],
            "subject": pending["subject"],
            "account_reference": self.cipher.encrypt(account_reference, context),
            "access_token": self.cipher.encrypt(access_token, context),
            "created_at": _utc_now(),
        }
        return {
            "connection_id": connection_id,
            "provider_id": pending["provider_id"],
            "status": "connected",
        }

    async def complete(self, state: str, code: str) -> dict[str, str]:
        pending = self.pending.get(state)
        if pending is None:
            raise KeyError(state)
        if int(time.time()) - int(pending["created_at"]) > 600:
            self.pending.pop(state, None)
            raise ValueError("OAuth-Status ist abgelaufen")
        provider = self.providers[pending["provider_id"]]
        token_request = {
            "grant_type": "authorization_code",
            "code": code,
            "redirect_uri": provider.redirect_uri,
            "client_id": provider.client_id,
            "code_verifier": pending["verifier"],
        }
        if provider.client_secret_env:
            client_secret = os.getenv(provider.client_secret_env)
            if not client_secret:
                raise RuntimeError(
                    f"OAuth-Secret {provider.client_secret_env} ist nicht konfiguriert"
                )
            token_request["client_secret"] = client_secret
        async with httpx.AsyncClient(timeout=httpx.Timeout(20.0)) as client:
            response = await client.post(provider.token_endpoint, data=token_request)
            response.raise_for_status()
            token_payload = response.json()
        access_token = token_payload.get("access_token")
        if not isinstance(access_token, str) or not access_token:
            raise ValueError("Provider-Antwort enthält kein Access Token")
        account_reference = str(
            token_payload.get("account_id")
            or token_payload.get("resource_id")
            or f"{pending['provider_id']}:{pending['subject']}"
        )
        return self.store_connection(state, access_token, account_reference)


class RiskEngine:
    @staticmethod
    def assess(
        dataset: dict[str, Any],
        status: AvailabilityStatus | None,
        cross_border: bool = False,
    ) -> dict[str, Any]:
        quality_penalty = 100 - int(dataset.get("quality_score", 0))
        availability_penalty = {
            "available": 0,
            "degraded": 20,
            "unavailable": 45,
            "blocked": 60,
        }.get(status.state if status else "", 15)
        cross_border_penalty = 10 if cross_border else 0
        score = min(
            100, round(quality_penalty * 0.55 + availability_penalty + cross_border_penalty)
        )
        level = (
            "critical"
            if score >= 75
            else "high"
            if score >= 55
            else "medium"
            if score >= 30
            else "low"
        )
        return {
            "dataset_id": dataset["id"],
            "risk_score": score,
            "risk_level": level,
            "cross_border": cross_border,
            "factors": {
                "metadata_quality": int(dataset.get("quality_score", 0)),
                "availability": status.state if status else "not_checked",
                "jurisdiction": dataset.get("jurisdiction"),
            },
            "assessed_at": _utc_now(),
        }


class SettlementService:
    PROTOCOLS = {
        "sepa": "SEPA / SEPA Instant",
        "target": "T2 / TARGET Services",
        "t2s": "TARGET2-Securities",
        "iso20022": "ISO 20022",
        "swift": "SWIFT",
        "blockchain": "Distributed Ledger / Atomic Settlement",
    }

    def overview(self, datasets: list[dict[str, Any]]) -> dict[str, Any]:
        coverage: Counter[str] = Counter()
        for dataset in datasets:
            text = " ".join(
                [
                    str(dataset.get("name", "")),
                    " ".join(dataset.get("tags", [])),
                    " ".join(dataset.get("api_standard", [])),
                ]
            ).casefold()
            for key, label in self.PROTOCOLS.items():
                if key in text:
                    coverage[label] += 1
        return {
            "protocol_coverage": coverage,
            "global_liquidity_mode": "policy-gated",
            "cycle_settlement": "simulation-ready",
            "institutional_execution": "requires licensed execution provider",
            "generated_at": _utc_now(),
        }


@dataclass
class AuditEvent:
    action: str
    subject: str
    role: str
    details: dict[str, Any]
    created_at: str = field(default_factory=_utc_now)


class OpenBankingPlatform:
    def __init__(
        self,
        catalog: DatasetCatalog,
        financial_registry: DatasetCatalog,
        token_service: RoleTokenService,
        oauth: OAuthConnectionService,
    ) -> None:
        self.catalog = catalog
        self.financial_registry = financial_registry
        self.token_service = token_service
        self.alerts = AlertManager()
        self.monitor = AvailabilityMonitor(self.alerts)
        self.notifier = AlertNotifier(os.getenv("FINANCE_ALERT_WEBHOOK_URL"))
        self.oauth = oauth
        self.risk = RiskEngine()
        self.settlement = SettlementService()
        self.audit_log: deque[AuditEvent] = deque(maxlen=5000)

    @classmethod
    def default(cls, repository_root: Path | None = None) -> OpenBankingPlatform:
        root = repository_root or Path(__file__).resolve().parents[2]
        signing_secret = os.getenv("FINANCE_RBAC_SIGNING_SECRET")
        encryption_key = os.getenv("FINANCE_DATA_ENCRYPTION_KEY")
        if os.getenv("FINANCE_ENV") == "production" and (not signing_secret or not encryption_key):
            raise RuntimeError(
                "FINANCE_RBAC_SIGNING_SECRET and FINANCE_DATA_ENCRYPTION_KEY "
                "are required in production"
            )
        signing_bytes = (
            base64.b64decode(signing_secret)
            if signing_secret
            else hashlib.sha256(b"development-only-rbac-key").digest()
        )
        cipher = (
            EnvelopeCipher.from_base64(encryption_key)
            if encryption_key
            else EnvelopeCipher(hashlib.sha256(b"development-only-encryption-key").digest())
        )
        return cls(
            catalog=DatasetCatalog.load(root / CATALOG_PATH),
            financial_registry=DatasetCatalog.load(root / FINANCIAL_REGISTRY_PATH),
            token_service=RoleTokenService(signing_bytes),
            oauth=OAuthConnectionService.from_environment(cipher),
        )

    def authorize(self, token: str, permission: str) -> Principal:
        principal = self.token_service.verify(token)
        if not principal.can(permission):
            raise PermissionError(permission)
        return principal

    def audit(self, action: str, principal: Principal, details: dict[str, Any]) -> None:
        self.audit_log.appendleft(
            AuditEvent(
                action=action,
                subject=principal.subject,
                role=principal.role.value,
                details=details,
            )
        )

    def status(self) -> dict[str, Any]:
        critical_alerts = sum(
            1
            for alert in self.alerts.alerts
            if alert.severity == "critical" and not alert.acknowledged
        )
        return {
            "service": "EU Open Banking Observability",
            "status": "critical" if critical_alerts else "operational",
            "language": "de",
            "catalog": self.catalog.summary(),
            "financial_registry": self.financial_registry.summary(),
            "monitoring": self.monitor.summary(),
            "alerts": {
                "total": len(self.alerts.alerts),
                "critical_unacknowledged": critical_alerts,
                "thresholds": asdict(self.alerts.thresholds),
            },
            "oauth_providers": sorted(self.oauth.providers),
            "security": {
                "rbac": True,
                "field_encryption": "AES-256-GCM",
                "transport_encryption": "TLS required at ingress",
            },
            "generated_at": _utc_now(),
        }

    async def dispatch_alerts(self) -> dict[str, int]:
        return await self.notifier.dispatch(list(self.alerts.alerts))
