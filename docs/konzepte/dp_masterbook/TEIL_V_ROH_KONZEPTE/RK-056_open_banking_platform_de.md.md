# RK-056 — open_banking_platform_de.md

**Typ:** .md · **Umfang:** 1,005 Wörter (~2.9 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# Open Banking Observability – Integration und Cloud-Bereitstellung

## 1. Zielbild

Die Erweiterung ist eine deutschsprachige Kontroll- und Integrationsschicht
für Open-Banking- und Finanzdatenquellen. Sie stellt **keine Banklizenz,
Depotbank, Kartenemission oder rechtswirksame Settlement-Infrastruktur** dar.
Produktive Kontoführung, Karten-Funding, Wertpapierabwicklung und
grenzüberschreitende Liquiditätsbewegungen müssen über lizenzierte Institute,
regulierte Zahlungsdienstleister oder Zentralbank-/CSD-Anbindungen erfolgen.

Enthalten sind:

- ein reproduzierbarer Katalog mit 777 Open-Banking-Provider-/API-Datensätzen;
- ein zusätzlicher, deduplizierter Katalog mit 367 Finanz-, Risiko-,
  Compliance-, Markt-, Wallet- und Settlement-Quellen;
- Schema- und Qualitätsvalidierung;
- zyklische HTTP-Verfügbarkeits- und Latenzüberwachung;
- automatische Warnungen an einen HTTPS-Webhook;
- manuell steuerbare Warnschwellen;
- HMAC-signierte Rollen-Tokens und Audit-Ereignisse;
- OAuth 2.0 Authorization Code mit PKCE für One-Click-Bankanbindungen;
- AES-256-GCM-Verschlüsselung sensibler Connector-Felder;
- Risiko- und Settlement-Übersichten;
- FastAPI, OpenAPI-Dokumentation, responsives Dashboard und installierbare PWA.

## 2. Datenquellen und Provenienz

`research/datasets/open_banking_catalog_777.json` wird aus
`not-a-bank/open-banking-tracker-data` erzeugt. Der Generator
`tools/import_open_banking_catalog.py` prüft Pflichtfelder und URLs,
dedupliziert IDs, bewertet die Metadatenqualität und wählt 777 Datensätze
deterministisch und rechtsraumübergreifend aus. Der konkrete Upstream-Commit
steht im Metadatenblock des Katalogs.

`research/datasets/financial_dataset_registry_367.json` enthält 367
deduplizierte öffentliche Finanzdatenquellen. Die Zahl 777 wird dort nicht
künstlich aufgefüllt: Die Recherche ergab nach Deduplizierung 367 reale
Quellen. Anwendungen müssen `metadata.dataset_count` auswerten und dürfen
keine feste Anzahl voraussetzen.

Neuaufbau und Validierung:

```bash
python tools/import_open_banking_catalog.py \
  ../open-banking-tracker-data \
  research/datasets/open_banking_catalog_777.json \
  --limit 777

python tools/import_open_banking_catalog.py \
  ../open-banking-tracker-data \
  research/datasets/open_banking_catalog_777.json \
  --limit 777 --validate-only
```

## 3. Architektur

| Baustein | Aufgabe |
|---|---|
| `DatasetCatalog` | Laden, Suche, Seitennavigation, Schema- und Qualitätsprüfung |
| `AvailabilityMonitor` | SSRF-begrenzte HTTP-Prüfung, Status und Fehlerfolgen |
| `AlertManager` | Bewertung von Ausfällen, Latenz und Datenqualität |
| `AlertNotifier` | automatische Zustellung neuer Warnungen an einen HTTPS-Webhook |
| `RoleTokenService` | signierte Rollen-Tokens mit Ablaufzeit |
| `OAuthConnectionService` | PKCE-Link, Code-Austausch und verschlüsselte Tokenablage |
| `RiskEngine` | nachvollziehbarer 0–100-Risikoscore |
| `SettlementService` | Abdeckung von SEPA, TARGET2-Securities, ISO 20022, SWIFT und DLT |
| FastAPI-Router | manuelle Steuerung, OpenAPI und Dashboard-Backend |
| PWA | mobile Echtzeitansicht mit 15-Sekunden-Aktualisierung |

## 4. Rollen und Berechtigungen

| Rolle | Rechte |
|---|---|
| `viewer` | Katalog, Monitoringstatus, Risiko- und Settlement-Lesezugriff |
| `operator` | zusätzlich Monitoringläufe, Warnungen und OAuth-Verbindungen |
| `risk_analyst` | Validierung, Risikoanalyse und Warnungsansicht |
| `administrator` | alle Endpunkte, Schwellwerte und Audit-Protokoll |

Administrative Endpunkte akzeptieren ausschließlich
`Authorization: Bearer <token>`. Ein Starttoken kann nur erzeugt werden, wenn
`FINANCE_RBAC_BOOTSTRAP_TOKEN` serverseitig gesetzt ist:

```bash
curl -X POST https://open-banking.example.eu/open-banking/auth/token \
  -H "X-Bootstrap-Token: ${FINANCE_RBAC_BOOTSTRAP_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"subject":"ops@example.eu","role":"administrator","ttl_seconds":3600}'
```

Den zurückgegebenen Wert im Dashboard über **Zugriffstoken setzen** eintragen.
Das Dashboard speichert ihn ausschließlich in `sessionStorage`.

## 5. Sicherheitskonfiguration

Erzeugen Sie zwei voneinander unabhängige 32-Byte-Schlüssel:

```bash
python - <<'PY'
import base64, secrets
print("FINANCE_RBAC_SIGNING_SECRET=" + base64.b64encode(secrets.token_bytes(32)).decode())
print("FINANCE_DATA_ENCRYPTION_KEY=" + base64.b64encode(secrets.token_bytes(32)).decode())
print("FINANCE_RBAC_BOOTSTRAP_TOKEN=" + secrets.token_urlsafe(48))
PY
```

Die Werte gehören in einen Secret Manager, nicht in Git. In Kubernetes wird
das referenzierte Secret einmalig erzeugt:

```bash
kubectl create secret generic open-banking-secrets \
  --from-literal=FINANCE_RBAC_SIGNING_SECRET="${FINANCE_RBAC_SIGNING_SECRET}" \
  --from-literal=FINANCE_DATA_ENCRYPTION_KEY="${FINANCE_DATA_ENCRYPTION_KEY}" \
  --from-literal=FINANCE_RBAC_BOOTSTRAP_TOKEN="${FINANCE_RBAC_BOOTSTRAP_TOKEN}" \
  --from-literal=FINANCE_ALERT_WEBHOOK_URL="${FINANCE_ALERT_WEBHOOK_URL}" \
  --from-literal=OPEN_BANKING_OAUTH_PROVIDERS="${OPEN_BANKING_OAUTH_PROVIDERS}"
```

Mehrschichtiger Schutz:

1. TLS 1.2+ am Ingress/Load Balancer;
2. AES-256-GCM pro gespeichertem OAuth-Token und Kontoreferenz;
3. getrennte RBAC-Signatur- und Datenverschlüsselungsschlüssel;
4. Secret Manager/KMS für Schlüsselrotation;
5. NetworkPolicy gegen private Monitoringziele;
6. Audit-Ereignisse für Katalog-, Monitoring-, Risiko-, OAuth- und
   Administrationszugriffe;
7. keine Secrets oder Roh-Tokens in API-Antworten, Logs oder Datensätzen.

## 6. OAuth-Provider integrieren

`OPEN_BANKING_OAUTH_PROVIDERS` ist ein JSON-Objekt. Secrets werden nur über
den Namen einer Umgebungsvariable referenziert:

```json
{
  "bank-demo": {
    "authorization_endpoint": "https://bank.example/authorize",
    "token_endpoint": "https://bank.example/token",
    "client_id": "registered-client-id",
    "client_secret_env": "BANK_DEMO_CLIENT_SECRET",
    "redirect_uri": "https://open-banking.example.eu/open-banking/oauth/callback",
    "scopes": ["accounts", "balances", "transactions"]
  }
}
```

Ablauf:

1. `POST /open-banking/oauth/bank-demo/start` mit Operator-Token;
2. Browser zur zurückgegebenen `authorization_url` leiten;
3. Provider authentifiziert den Kontoinhaber und leitet den Browser mit
   `code` und `state` an `GET /open-banking/oauth/callback` zurück;
4. der Callback verarbeitet die Parameter direkt; für API-Gateways bleibt
   `POST /open-banking/oauth/callback` verfügbar;
5. der Server tauscht den Code mit PKCE aus und speichert Access Token und
   Kontoreferenz AES-GCM-verschlüsselt.

Für PSD2-Produktivbetrieb sind zusätzlich eIDAS-QWAC/QSealC,
TPP-Registrierung, Consent-Lebenszyklus, SCA/Decoupled SCA, Refresh-Token-
Rotation und providerspezifische Berlin-Group-/STET-/OBIE-Profile erforderlich.

## 7. Monitoring und Warnungen

Kontinuierlichen Betrieb aktivieren:

```text
FINANCE_MONITOR_ENABLED=true
FINANCE_MONITOR_INTERVAL_SECONDS=300
FINANCE_MONITOR_BATCH_SIZE=25
FINANCE_ALERT_WEBHOOK_URL=https://alerts.example.eu/hooks/finance
FINANCE_MONITOR_TARGETS={"obt-bank-id":"https://api.bank.example/health"}
```

Die Katalog-URLs sind Nachweis-, Dokumentations- oder Entwicklerportal-URLs
und werden nicht als API-Verfügbarkeitsnachweis missbraucht. Nur explizite
öffentliche API-/Health-Endpunkte aus `FINANCE_MONITOR_TARGETS` werden geprüft;
alle anderen Einträge erhalten den Zustand `unmonitored`.

Der Scheduler rotiert durch den Katalog. Ein manueller Lauf:

```bash
curl -X POST https://open-banking.example.eu/open-banking/monitor/run \
  -H "Authorization: Bearer ${OPERATOR_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"limit":50,"notify":true}'
```

Prometheus-kompatible Aggregatmetriken stehen unter
`/open-banking/metrics` bereit.

Warnschwellen ändern:

```bash
curl -X PUT https://open-banking.example.eu/open-banking/thresholds \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"failure_count":2,"latency_ms":2500,"minimum_quality_score":45,"critical_risk_score":70}'
```

Das mitgelieferte Kubernetes-Manifest verwendet eine Replik, weil Status,
Warnungen, OAuth-State und Verbindungen in dieser Referenzimplementierung pro
Prozess gespeichert sind. Für mehrere Replikate sind PostgreSQL/Redis oder ein
vergleichbarer EU-residenter Datenspeicher sowie eine Scheduler-Lease
anzuschließen.

## 8. Lokaler und Docker-Betrieb

```bash
python -m pip install -e '.[dev]'
PYTHONPATH=src uvicorn finance.api:app --reload --port 8000
```

- API: `http://localhost:8000/open-banking/status`
- OpenAPI: `http://localhost:8000/docs`
- Dashboard/PWA: `http://localhost:8000/open-banking-dashboard/`

Docker Compose:

```bash
cp .env.example .env
# Secret-Werte in .env oder besser über einen Secret Manager injizieren
docker compose -f deploy/open_banking/docker-compose.yml up --build
```

## 9. Kubernetes-/Cloud-Bereitstellung

1. Container aus `deploy/open_banking/Dockerfile` bauen und signieren.
2. Image in eine private Registry in der gewünschten EU-Region pushen.
3. Image-Adresse und Hostname in `deploy/open_banking/kubernetes.yaml` ändern.
4. TLS-Zertifikat über cert-manager oder den Cloud-Load-Balancer bereitstellen.
5. `open-banking-secrets` aus dem Secret Manager anlegen.
6. Manifest anwenden:

   ```bash
   kubectl apply -f deploy/open_banking/kubernetes.yaml
   kubectl rollout status deployment/open-banking
   ```

7. `/health`, `/open-banking/status`, Dashboard und OAuth-Redirect prüfen.
8. Logs und Warnwebhook an das zentrale SIEM anbinden.
9. Backup-, Restore-, Schlüsselrotations- und Incident-Runbooks testen.

Geeignete Zielplattformen sind verwaltete Kubernetes-Dienste, Cloud Run,
Azure Container Apps oder AWS ECS/Fargate. Datenresidenz, Unterauftragnehmer,
DPA, Löschfristen und grenzüberschreitende Übermittlungen müssen vor
Produktivsetzung gemäß DSGVO, DORA, PSD2/PSD3 und interner Risikopolitik
freigegeben werden.

## 10. Bestehendes System integrieren

Die FastAPI-Routen werden in `finance.api:app` eingebunden und verändern die
bestehenden `/health`, `/intents` und `/scan`-Endpunkte nicht. Andere Module
können `OpenBankingPlatform.default()` verwenden oder einen eigenen
`DatasetCatalog`, `RoleTokenService` und `OAuthConnectionService` injizieren.

Empfohlene Produktionsadapter:

- PostgreSQL für Status, Warnungen, Audit und OAuth-Verbindungsmetadaten;
- Redis für Locks, Scheduler-Lease und kurzlebige OAuth-States;
- Vault/Cloud KMS für Schlüssel und Connector-Secrets;
- OpenTelemetry/Prometheus für Metriken und Traces;
- SIEM/SOAR für kritische Warnungen;
- lizenzierte Banking-/Card-/Custody-/Settlement-Provider für reale
  Transaktionen und Asset-Verwahrung.


---
*RK-056 · Teil V · Beginn S. 1319*
