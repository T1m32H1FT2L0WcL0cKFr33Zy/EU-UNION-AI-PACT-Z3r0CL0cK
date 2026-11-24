# RK-038 — 01_BESTANDSBERICHT.md

**Typ:** .md · **Umfang:** 1,811 Wörter (~5.2 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# 01 — Bestandsbericht (IHoLyCLaC / EU-UNION-AI-PACT-Z3r0CL0cK)

**Realisierungs Plan — Phase 01 (Bestandsaufnahme)**
Leitprinzip: *Veredeln, ergänzen, bewahren – niemals eigenmächtig überschreiben.*

- **Datum:** 2026-10-09
- **Zweig:** `eu-union-ai-pact-veredelungsarchitektur` (Basis: `eu-union-ai-pact-neimo-jurisdiction-index`, Commit `6644a22`)
- **Umfang:** READ-ONLY-Analyse des gesamten Repositories. Keine Dateien verändert, keine Abhängigkeiten installiert, keine destruktiven Befehle.
- **Methode:** Vollständige Dateiaufzählung (524 Dateien), Lektüre aller Governance-Dokumente, Konfigurationen, Schutzmechanismen, Ein- und Ausgabepunkte; gezielte Verifikationsläufe (`provenance --verify`, Grep-Prüfungen).

---

## 1. Repository-Überblick

| Eigenschaft | Wert |
|---|---|
| Repository | `T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK` |
| Dateien gesamt | 524 |
| Sprachen | Python 178 · Shell 105 · Markdown 74 · JSON 54 · HTML 33 · YAML/YML 28 |
| Python | >= 3.10 (`pyproject.toml`) |
| Kern-Abhängigkeiten | fastapi, uvicorn, flask, httpx, pydantic v2, cryptography, pyarrow, pandas, base91, python-dotenv, pyyaml, requests |
| Tests | 13 Testdateien in `tests/` |
| CI/CD | **keine** (kein `.github/workflows/`) |
| Qualitäts-Gate | manuell (README, `.devin/blueprint.yaml`): pytest → ruff → mypy → eu_act_check → health_check → decouple_check → build_complete |

## 2. Komponenten und Ein-/Ausgabepunkte

| # | Komponente | Pfad | Einstiegspunkt | Rolle |
|---|---|---|---|---|
| 1 | Finance Systems Compliance Core | `src/finance/` (48 Module) | `src/finance/api.py` (FastAPI MA-TIS/Zeptar), `src/finance/open_banking_api.py` (FastAPI Open Banking, Port 8000) | Domain-Modelle, Payment, Wallet, Ledger, Partner, Compliance-Risk, Open-Banking-Beobachtung |
| 2 | Compliance-Schicht | `src/compliance/` | `src/compliance/eu_act_check.py` (CLI, GREEN/RED) | `.eu_act.check_sovereignty`, Sicherheits-Muster-Checks, Notfall-Read-Only-Modus |
| 3 | Enterprise Agent Mesh Fabric | `src/mesh/` | `ControlPlane` (Bibliothek) | Zero-Trust-Identität, Tool-Registry, Policy-Engine, Explainability-Ledger, Kill-Switch |
| 4 | AI Skill Fabric | `src/ai_skill_fabric/` | `server.py` (HTTP :8787), `cli.py`, `mcp/mcp_server.py` (stdio MCP) | Skill-Pipeline, mathematisches Scoring, Parquet+BasE91-Index |
| 5 | Agentic Execution Grid | `src/agentic_grid/` + `deploy/agentic_grid/` (93 Skripte) | `python -m agentic_grid` (run/verify/chat/serve) | 6×111-Agenten-Orchestrierung, Tool-Verifikation, Deploy-Generierung |
| 6 | Tinkerbell Function-Proof | `src/tinkerbell_proof/` + `deploy/tinkerbell/` | `bash deploy/tinkerbell/proof.sh` | Hardware-Definition, iPXE/Rufio, PROOF.md/proof.json-Evidenz |
| 7 | FreeZy Cloud | `freezy-cloud/` | `manifest.json` (11 Module), `auth-portal/app.py` (FastAPI TOTP) | Bare-Metal-Cloud, Compose-Layer (devhome/portal/secure/observe/connect), Secure-Boot-Signing |
| 8 | NEIMO Regulatory Knowledge Binding | `mcp/neimo_client.py`, `research/neimo/`, `docs/neimo/` | `python mcp/neimo_client.py` (CLI) | k-ID-Regulatorik (202 Märkte, 16 Sektionen, 127 US-Staatsgesetze, 61 Metriken), Audit-Trail `calls.jsonl` (26/100) |
| 9 | Proof Tool | `proof_tool/` | `proof_tool/proof_tool.py` | PDF-Erzeugung + Verifikation |
| 10 | Statischer Deploy-Server | `server.py` | `python server.py` (:8081) | Dient `deploy_complete/` mit Routen-Aliassen |
| 11 | Recherche & Archive | `research/concepts/` (51), `archives/sibling_zips/` (47), `research/datasets/` (2 Kataloge) | — | Quellen, Sibling-Deliverables, 777er/367er-Kataloge |
| 12 | Governance-Dokumente | `SYSTEM_CONSTITUTION.md`, `SOP_DEEP_RESEARCH.md`, `CONSOLIDATION.md`, `SUMMARY.md`, `PRODUCTION_ID.json` | — | Bindende Regeln, Audit-Trail, Produktionsidentität |

## 3. Bestehende Schutz-, Identitäts- und Autorisierungsmechanismen (HCR-relevant)

| # | Mechanismus | Pfad | Status |
|---|---|---|---|
| 1 | **Produktionsidentität / Merkle-Anker** | `PRODUCTION_ID.json` + `tools/provenance.py` (326 Zeilen) | ⚠️ **veraltet** — s. Risiko R1 |
| 2 | Souveränitäts-Check (`.eu_act.check_sovereignty`) | `src/compliance/eu_act_check.py` (137 Zeilen) | ✅ GREEN/RED, Teil des Qualitäts-Gates |
| 3 | Sicherheits-Muster-Check (`.compliance.check`) | `src/compliance/compliance_engine.py` (117 Zeilen) | ✅ Regex-basiert: Hardcoded Secrets, Private Keys, eval/exec, HTTP, Timeouts |
| 4 | Notfall-Read-Only-Modus | `src/compliance/compliance_alert.py` (54 Zeilen) | ⚠️ **rein beratend** — s. Risiko R2 |
| 5 | Zero-Trust Agent Identity | `src/mesh/identity.py` (44 Zeilen) | ✅ `AgentRole` (READ_ONLY→ADMIN), `approved`-Flag, `can_use_tool()` |
| 6 | Tool-Registry (Governance) | `src/mesh/tool_registry.py` | ✅ `register`/`get`/`is_allowed` |
| 7 | Policy-Engine | `src/mesh/policy_engine.py` (77 Zeilen) | ✅ `RiskTier` LOW→CRITICAL (numerisch via `RISK_ORDER`), Human-Approval-Eskalation |
| 8 | Explainability-Ledger | `src/mesh/explainability_ledger.py` | ✅ JSONL, append-only |
| 9 | Control Plane | `src/mesh/control_plane.py` (99 Zeilen) | ✅ `execute()` prüft Identität → Tool → Policy; `kill_switch()`; Human-in-the-Loop |
| 10 | Signierte RBAC-Tokens | `src/finance/open_banking_api.py` (Zeilen 102–114) | ✅ HMAC-signiert, Bootstrap-Token via `hmac.compare_digest`, OAuth 2.0 PKCE, AES-256-GCM |
| 11 | Identity Service | `src/finance/identity_service.py` (Zeile 42) | ✅ `secrets.compare_digest` (timing-sicher) |
| 12 | TOTP Auth-Portal | `freezy-cloud/auth-portal/app.py` | ✅ TOTP (pyotp), signierte Session-Cookies (`SESSION_SECRET` Pflicht), Rate-Limiting (5/60s) |
| 13 | Secure-Boot-Signing | `freezy-cloud/scripts/sign-loader.sh` | ✅ sbctl/sbsign, MOK-Enrollment |
| 14 | Audit-Log (manuell) | `logs/decision_log.md` | ✅ vorhanden, manuell gepflegt |
| 15 | Quellen-Inventar | `docs/source_manifest.md` | ✅ vorhanden |
| 16 | NEIMO-Call-Audit | `research/neimo/calls.jsonl` | ✅ 26/100 Trial-Budget nachvollziehbar |

## 4. Konfiguration, Installation, Wiederherstellung

- **Umgebung:** `.env.example` (12 Finance-Variablen + Open-Banking-Block + NEIMO-Block), `freezy-cloud/.env.example`. Werte werden von `src/finance/api_credentials.py` geladen; echte Werte nie im Repo.
- **Installation:**
  - `deploy/install.sh` — AI Skill Fabric (sudo, `/opt/ai-skill-fabric`, `/var/lib/ai-skill-fabric`, `/etc/ai-skill-fabric`, eigener System-User)
  - `freezy-cloud/scripts/` — `install.sh`, `production-install.sh`, `kexec-handover.sh`, `virt-preboot.sh`, `apply-bios-connect.sh`, `register-aliases.sh`, `sign-loader.sh`
  - `.devin/blueprint.yaml` — Devin-Umgebung (venv + `pip install -e .[dev]`)
  - `pyproject.toml` Entry-Points: `finance-compliance-build`, `finance-health-check`, `tinkerbell-proof`
- **Wiederherstellung:** ⚠️ **Kein Backup-/Restore-Mechanismus gefunden** (offene Frage F4).

## 5. Tests und CI/CD

- **Tests:** `tests/` — 13 Dateien: `test_agentic_grid`, `test_complete`, `test_compliance`, `test_connectors`, `test_finance_system`, `test_ma_tis`, `test_mesh`, `test_open_banking_platform`, `test_partner_decoupling`, `test_since`, `test_tinkerbell_proof`, `test_zeptar`. `tests/conftest.py` sichert Test-Ledger über die Suite hinweg.
- **CI/CD:** ⚠️ **Kein `.github/workflows/`** — das Qualitäts-Gate (inkl. `eu_act_check` und `provenance --verify`) wird nur manuell ausgeführt. Keine automatisierte Durchsetzung.

## 6. Erweiterungspunkte (Stellen, an denen Erweiterungen bestehende Funktionen überschreiben könnten)

| # | Erweiterungspunkt | Pfad | Überschreibrisiko |
|---|---|---|---|
| 1 | MCP-Tools `create_skill` / `generate_masterplans` | `mcp/mcp_server.py` | Schreibt in die Skill-Fabric-DB (Token-geschützt) |
| 2 | NEIMO-Client (externe API) | `mcp/neimo_client.py` | Externe Datenquelle; Audit-logged |
| 3 | API-Connector | `src/ai_skill_fabric/api_connector.py` | Externe API-Anbindung |
| 4 | Grid-Orchestrierung + Deploy-Generierung | `src/agentic_grid/deploygen.py`, `orchestrator.py` | **Generiert und führt Deploy-Skripte aus** (6×111 Agenten) |
| 5 | System-Connectors | `src/finance/connectors/system_connectors.py` | Externe System-Anbindung |
| 6 | Infra-MCP | `freezy-cloud/mcp/infra_server.py` | Infrastruktur-Steuerung |
| 7 | CompleteBuild-Orchestrierung | `tools/build_complete.py` | Verdrahtet Module in den Build — Änderungen ändern das Gesamtergebnis |
| 8 | Statische Routen | `server.py` (`ROUTES`) | Routen-Aliasse für `deploy_complete/` |
| 9 | Grid-Deploy-Skripte | `deploy/agentic_grid/deploy_all.sh` + 93 Tool-Skripte | Systemweite Installationen |
| 10 | Open-Banking-Routen + Monitor-Loop | `src/finance/open_banking_api.py` | FastAPI-Routen, Hintergrund-Monitor |

## 7. Sicherheitsrisiken, offene Fragen, fehlende Evidenz

### 7.1 Bestätigte Risiken (in dieser Analyse verifiziert)

| ID | Risiko | Evidenz |
|---|---|---|
| **R1** | **Referenzanker veraltet und nicht durchgesetzt.** `PRODUCTION_ID.json` (374 Dateien, 2026-09-25) passt nicht mehr zum aktuellen Baum (524 Dateien). `python tools/provenance.py --verify` → `MERKLE MISMATCH` (committed `c7322a99…` vs. current `2bca8f9c…`), Exit-Code 1. Nichts (kein CI, kein Hook) erzwingt die Prüfung. | Verifikationslauf am 2026-10-09 |
| **R2** | **Read-Only-Notfallmodus ist rein beratend.** `assert_writable()` / `is_read_only()` aus `src/compliance/compliance_alert.py` werden von **keinem** Schreibpfad aufgerufen (Grep über `src/ tools/ mcp/ tests/` — nur der Export in `src/compliance/__init__.py`). Der in `SYSTEM_CONSTITUTION.md` §5 verankerte Modus greift technisch nicht. | Grep-Verifikation |
| **R3** | **Kein CI/CD.** Qualitäts-Gate, Souveränitäts-Check und Provenanz-Verifikation laufen nur manuell. | Kein `.github/workflows/` |
| **R4** | **CORS `*`** im statischen Deploy-Server. | `server.py`, `end_headers()` |
| **R5** | **Doppelte Modul-Kopien** in `archives/sibling_zips/` (z. B. `eu_act_check.py` existiert in 3 Varianten, `ma_tis.py`/`zeptar` in 2). Divergenzgefahr zwischen Archiv und `src/`. | Dateivergleich |
| **R6** | **Keine geschützten Releases / Branch-Protection** nachweisbar (GitHub-Seite, aus dem Repo nicht prüfbar). | — |
| **R7** | **Kein Backup-/Restore-Mechanismus.** | Vollständige Durchsicht |
| **R8** | `.env.example` enthält Variablennamen, die wie echte Credentials aussehen (z. B. `dckr_pat_8dBN7_I3dXSS2O276D2JR2P_zhs`). Werte sind leer, aber die Namen sind identifizierend. | `.env.example` |

### 7.2 Offene Fragen

| ID | Frage |
|---|---|
| F1 | Ist `PRODUCTION_ID.json` als dauerhafte Originalitätserklärung gedacht (→ muss bei jeder Freigabe neu erzeugt + signiert werden) oder als Momentaufnahme? |
| F2 | Wer ist der „Operator" für manuelle Freigaben (Read-Only-Modus, Human-Approval in der Policy-Engine)? |
| F3 | Sind GitHub-Branch-Protection-Regeln auf `main` gesetzt? (aus dem Repo nicht prüfbar) |
| F4 | Soll die Veredelungsarchitektur auch `freezy-cloud` (Bare-Metal) abdecken oder nur dieses Repository? |
| F5 | Ist die Kontakt-Domain in `PRODUCTION_ID.json` (`corporationpartner.governmententerprise.org`) gültig und beabsichtigt? |

### 7.3 Annahmen (nicht unabhängig verifiziert)

| ID | Annahme |
|---|---|
| A1 | IHoLyCLaC = dieses Repository (`EU-UNION-AI-PACT-Z3r0CL0cK`). |
| A2 | Das Qualitäts-Gate ist aktuell grün (laut `CONSOLIDATION.md`); in dieser READ-ONLY-Analyse nicht neu ausgeführt. |
| A3 | Die NEIMO-Arbeit (2 Commits `abadb4c`, `6644a22`) gehört zum aktuellen Stand und wird mitveredelt. |

## 8. Umsetzungsvorschlag — HCR-Anforderungen in Schritten

Kleine, überprüfbare Schritte (je ein Commit, je ein PR). Reihenfolge so, dass jeder Schritt auf verifizierbarem Boden steht:

| Schritt | Phase | HCR | Inhalt | Verifikation |
|---|---|---|---|---|
| **S1** | 01 | — | Dieser Bestandsbericht | ✅ (dieses Dokument) |
| **S2** | 02 | **HCR-FA** | Anker neu erzeugen (`tools/provenance.py`) + `docs/veredelung/REFERENCE_ANCHOR.md` (Identität, Version, Kernregeln, Geltungsbereich) + Liste der **geschützten Pfade** (`SYSTEM_CONSTITUTION.md`, `SOP_DEEP_RESEARCH.md`, `src/compliance/`, `src/mesh/identity.py`, `src/mesh/policy_engine.py`, `tools/provenance.py`) | `provenance --verify` → Exit 0 |
| **S3** | 02 | **HCR-FA** | `tools/anchor_check.py`: prüft Anker + Integrität der geschützten Pfade; in das Qualitäts-Gate aufgenommen | `python tools/anchor_check.py` → PASS |
| **S4** | 02 | **HCR-FA** | CI: neues `.github/workflows/quality-gate.yml` (pytest, ruff, mypy, eu_act_check, **provenance --verify**, anchor_check, health_check, decouple_check) | CI grün auf PR |
| **S5** | 03 | **HCR-OT** | `src/compliance/guard.py`: zentrale `guarded_write(path, action, identity)` — prüft Read-Only-Modus + Policy + Audit; in die Schreibpfade einbinden (`tools/build_complete.py`, `tools/provenance.py`, `src/agentic_grid/deploygen.py`) | Negativtest: Read-Only-Modus blockiert Schreibzugriff |
| **S6** | 04 | **HCR-NIP** | Grid-Orchestrierung über `ControlPlane.execute()` führen (Identität + Policy + Ledger pro Aktion); `UNAUTHORIZED_ACCESS_ATTEMPT`-Protokollierung nach `SYSTEM_CONSTITUTION.md` §2 | Negativtest: nicht autorisierter Agent wird blockiert + geloggt |
| **S7** | 05 | **HCR-HF** | `docs/veredelung/FUNCTIONAL_IDENTITIES.md` (Katalog geschützter Funktionen pro Komponente) + `tests/test_functional_identities.py` (verankert: eu_act_check GREEN, ControlPlane-Permission-Fehler, RBAC-Token-Verifikation, Provenanz-Determinismus) | Tests grün; jede Änderung an Kernfunktionen bricht den Test |
| **S8** | 06 | **HCR-VE** | Regel: Veredelungsmodule nur als Add-on in `src/veredelung/` mit expliziten Schnittstellen; `anchor_check` + CI verbieten Änderungen an geschützten Pfaden | Negativtest: Änderung an `src/mesh/policy_engine.py` → CI rot |
| **S9** | 07 | **HCR-SM/CT** | Evidenz-Reports unter `docs/veredelung/evidence/` (Gate-Läufe, Negativtests, Anker-Verifikation) | Evidenz im Repo |
| **S10** | 08 | **HCR-IR** | `docs/veredelung/INSTALL_RESTORE.md` (Installation + Wiederherstellung: git bundle + Provenanz-Manifest-Snapshot) | Restore-Test |
| **S11** | 09 | **HCR-IT** | `docs/veredelung/HANDOVER.md` (Rollen, Berechtigungen, Übergabe-Protokoll) | Review |
| **S12** | 10 | — | Gesamtprüfung: vollständiges Gate + alle Negativtests + Release-Checkliste (9 Punkte des Realisierungs Plans) | Freigabe |

**Abhängigkeiten:** S2 → S3 → S4; S5 → S6; S7 kann parallel zu S5/S6; S8 benötigt S3; S9–S12 am Ende.

**Nicht geplant (bewusst ausgeschlossen, bis Freigabe):** Änderungen an `src/finance/`-Domainlogik, `freezy-cloud`-Bare-Metal-Komponenten, `deploy/agentic_grid/`-Skripte, `archives/`.

## 9. Abnahme-Checkliste (Realisierungs Plan) — Zuordnung

| # | Abnahmekriterium | Abdeckung |
|---|---|---|
| 1 | Bestandsbericht | ✅ S1 (dieses Dokument) |
| 2 | Referenzanker versioniert | S2–S4 |
| 3 | Autorisierung technisch geprüft | S5–S6 |
| 4 | Module mit begrenzten Rechten | S6, S8 |
| 5 | Funktionalitätsidentitäten erhalten | S7 |
| 6 | Negativtests bestehen | S5, S6, S8 (in S12 gebündelt) |
| 7 | Wiederherstellung getestet | S10 |
| 8 | Übergaben nachvollziehbar | S11 |
| 9 | Release überprüft | S12 |

---

**Status: WARTET AUF FREIGABE.** Keine der Schritte S2–S12 wurde ausgeführt.


---
*RK-038 · Teil V · Beginn S. 1245*
