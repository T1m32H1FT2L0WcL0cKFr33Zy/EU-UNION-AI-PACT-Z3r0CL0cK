# Implementation Gap Analysis — Finance System (Phase 01 & Phase 08 `REF-03`)

Dieses Dokument trennt strikt zwischen **tatsächlich im Code implementierten Kontrollen**, **bewussten Architektur-/Konzeptgrenzen** und **offenen Risiken**, die vor einer produktiven Freigabe geschlossen werden müssen.

## 1. Bewertungsübersicht (Realitätsabgleich)

| ID | Bereich | Befund (Ist-Zustand im Repo) | Schweregrad | Status | Empfohlene Maßnahme / Owner |
| :---: | :--- | :--- | :---: | :---: | :--- |
| `GAP-01` | HTTP-Ingress-Auth & Rate-Limiting (`src/finance/api.py`, `open_banking_api.py`, `server.py`) | Bearer-Auth (`FINANCE_API_TOKEN`, Fail-Closed in `production`), Sliding-Window-Rate-Limiting, Path-Containment und eingeschränkte Localhost-CORS-Header wurden implementiert. | `HIGH` | `MITIGATED_IN_CODE` | Im Produktivbetrieb zusätzlich hinter TLS-Reverse-Proxy / WAF betreiben. |
| `GAP-02` | OS-/Netzwerk-Sandbox (`L5 ISOLATE`) | `src/compliance/guard.py` erzwingt `.read_only_mode`, kanonische `..`/Symlink-Prüfung und Core-Pfadschutz für Aufrufer von `guarded_write()`. OS-Namespaces/Seccomp/Egress-Firewall bleiben Infrastruktur-Aufgabe. | `HIGH` | `OPEN (INFRASTRUCTURE)` | Laufzeit-Isolation und Egress-Deny-by-Default in Container-/Kubernetes-/Host-Infrastruktur erzwingen und separat auditieren. |
| `GAP-03` | Externe CI-Scanner & Build-Provenance | Gitleaks, Trivy FS, Syft CycloneDX-SBOM und Sigstore/GitHub Artifact Attestations sind in `.github/workflows/visual-trust-audit.yml` verdrahtet und laufen auf GitHub (lokal ehrlich `PENDING`). | `MEDIUM` | `WIRED_IN_CI` | Workflow auf GitHub ausführen und als Required Status Check in Branch Protection aktivieren. |
| `GAP-04` | Statische `sbom.json` im Root (`INV-04`) | `sbom.json` (106 KB) liegt ohne kryptografische Commit-Bindung im Root vor. | `MEDIUM` | `OPEN` | Durch CI-generierte `audit/evidence/sbom.cdx.json` mit Commit-Bindung und SHA-256-Hash im `evidence-manifest.json` ergänzen. |
| `GAP-05` | Lizenz-Erkennung (`hcos-rac` Gate `G1`) | `package.json` deklariert `EUPL-1.2`, aber `hcos-rac` klassifizierte `LICENSE`/`LICENSE.md` als `UNKNOWN`. | `LOW` | `OPEN` | SPDX-Identifier `SPDX-License-Identifier: EUPL-1.2` prüfen (Original-Lizenztext bewusst unverändert gelassen). |
| `GAP-06` | `CONTRIBUTING.md` (`INV-01`) | Wurde mit Branch-, Patent-Header-, L0-Anchor- und Qualitäts-Gate-Regeln angelegt. | `LOW` | `CLOSED` | — |
| `GAP-07` | Externe Laufzeit-Connectoren (`hcos-rac` Autarkie `11.11%`) | 7 erkannte Schnittstellen (`evm-rpc`, `http`, `http-openapi`, `kdb-ipc`, `mcp`, `otel`, `postgres`) und 127 PostgreSQL-Connector-Kandidaten sind offline unverifiziert; `q`-Binary nicht installiert. | `INFO` | `DOCUMENTED` | Bleibt `REQUIRES_EXTERNAL_SERVICE` bis explizite aktive Freigabe (`G2`/`G4`) erfolgt. |
| `GAP-08` | Wave-1 33-Agenten-Sicherheitsfunde | Hartcodierter Docker-Hub-PAT entfernt (muss zusätzlich bei Docker Hub rotiert/widerrufen werden!), `kdb.py` `audit_guard()` verifiziert reale Hash-Kette, `payment_engine`/`wallet_service`/`identity_service`/`settlement`/`open_banking`/`freezy-cloud` gehärtet (`tests/test_wave1_fixes.py`). | `CRITICAL` | `MITIGATED_IN_CODE` | Alten Docker-Hub-PAT aus Git-Historie bei Docker Hub sofort widerrufen/rotieren! |

## 2. Verifizierte vorhandene Stärken

- **L0 Core Reference Anchor (`tools/anchor_check.py`):** Verifiziert 13 geschützte Kern-Dateien über eine domain-separierte SHA-256 Merkle-Root (`396c288bd706c912...`).
- **In-Process Fail-Closed Enforcement:** `ControlPlane`, `PolicyEngine`, `ToolRegistry`, `ComplianceEngine`, `EUActSovereigntyCheck`, `compliance.guard`, `payment_engine` und `ledger_service` bieten deterministische, testbare Schutzgrenzen.
- **Kein stilles Forging:** `tools/generate_visual_trust.py` verhindert konsequent falsche `PASS`- oder grüne Siegelanzeigen bei fehlenden, übersprungenen oder fehlgeschlagenen Prüfungen.
- **Konzept-zu-Code-Lücken geschlossen (Konzepte 04, 05, 06, 13 & 18):** `src/finance/pos_circulations.py` (POS-SHA-256-Registry, Circulations Network, Kassensturz), `src/finance/nexus_eur.py` (Deterministic Valuation Engine + `LOCKED`-Status Atomic Swap), `src/finance/asset_taxi.py` (RWA Asset Taxi `ATAT` Dividenden-Engine), `src/finance/access_points.py` (föderierte Official-Endpoint-Registry) sowie `docs/architecture/concept-to-code-matrix.md` vollständig implementiert und über `tests/test_concept_modules.py` verifiziert.
