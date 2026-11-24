# Repository Inventory — EU-UNION-AI-PACT-Z3r0CL0cK (Phase 01)

- **Repository:** `https://github.com/T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK.git`
- **Inspizierter Ausgangs-Commit:** `ce2c333dd824bfa49b2c52ba29bed018a05bbbb5` (`main`)
- **Arbeitsbranch:** `feat/visual-trust-architecture`
- **Status:** `VERIFIED (Local Inspection)` · Kein Eingriff in Produktionssysteme

## 1. Root- & Governance-Dateien (`INV-01`)

| Bereich | Dateipfad | Ist-Zustand | Anmerkung |
| :--- | :--- | :---: | :--- |
| Haupt-Dokumentation | `README.md` | `PRESENT` | Konzept-Portfolio + Visual Trust Architecture Sektion |
| Sicherheitsrichtlinie | `SECURITY.md` | `ADDED` | In diesem Branch ergänzt (Responsible Disclosure, Scope & Non-Goals) |
| Contributing-Guide | `CONTRIBUTING.md` | `MISSING` | Im Root nicht vorhanden |
| Konstitution & SOP | `SYSTEM_CONSTITUTION.md`, `SOP_DEEP_RESEARCH.md` | `PRESENT` | L0 Core Anchor geschützt (`tools/anchor_check.py`) |
| Projekt-Zusammenfassung | `SUMMARY.md`, `CONSOLIDATION.md`, `CROSS_PIPELINE.md` | `PRESENT` | Architektur- und Konsolidierungsdokumentation |
| Recht & Lizenz | `LICENSE`, `LICENSE.md`, `NOTICE`, `PATENT.md`, `PATENTS.md`, `PROTECTION-DECLARATION.md` | `PRESENT` | `EUPL-1.2` in `package.json`; `LICENSE` von `hcos-rac` als `UNKNOWN` gewertet |
| Packaging & Deps | `pyproject.toml`, `package.json`, `package-lock.json`, `pnpm-workspace.yaml` | `PRESENT` | Python `>=3.10`, FastAPI/Flask/Pydantic/Cryptography/PyArrow/NumPy |
| Vorhandene SBOM | `sbom.json` | `PRESENT (UNVERIFIED)` | Statische CycloneDX-SBOM im Root ohne Commit-Attestation (`INV-04`) |
| Provenance & Anker | `docs/veredelung/core_anchor.json`, `docs/provenance_manifest.json`, `PRODUCTION_ID.json` | `PRESENT` | L0-Anker verifiziert (`13` geschützte Kern-Dateien) |
| Sicherheitsmodul-Manifest | `security-modules.json` | `ADDED` | Deklaratives Manifest der 8 aktiven Sicherheitsmodule |
| Audit-Log | `logs/decision_log.md` | `PRESENT` | Pflichtdokument für `src/compliance/eu_act_check.py` |

## 2. Quellcode-Pakete (`src/` — 22 Python-Pakete)

| Paketpfad | Funktion | Sicherheits-/Trust-Relevanz |
| :--- | :--- | :--- |
| `src/compliance/` | `compliance_engine.py`, `eu_act_check.py`, `compliance_alert.py`, `guard.py`, `open_compliance/` | **Kern-Enforcement** (`DENY` & `ISOLATE`) |
| `src/mesh/` | `identity.py`, `tool_registry.py`, `policy_engine.py`, `control_plane.py`, `explainability_ledger.py`, `orchestrator.py` | **Zero-Trust Agent Mesh** (`VERIFY` & `PROVE`) |
| `src/finance/` | `models.py`, `identity_service.py`, `payment_engine.py`, `wallet_service.py`, `ledger_service.py`, `compliance_risk.py`, `api.py`, `api_gateway.py`, `webhooks.py`, `open_banking_platform.py`, `settlement.py`, `crypto_fiat.py`, `kdb.py`, `quantum.py` u. a. | **Finance Core & APIs** (`L1–L7`) |
| `src/chain_of_custody/` | `custody.py` (L0–L6 Hash-Kette `CustodyChain`) | **Integritätskette** (`PROVE`) |
| `src/audit/` | Audit-Hilfsmodule | **Audit-Erhebung** (`PROVE`) |
| `src/agentic_grid/`, `src/arch_pipeline/`, `src/autowiring/`, `src/deploy_agent/`, `src/syncflow/`, `src/veredelung/` | Orchestrierung, Pipeline, Deployment-Konzepte | **Orchestrierung** (`L4`) |
| `src/ai_skill_fabric/`, `src/components/`, `src/datacenter/`, `src/exascale/`, `src/htktc/`, `src/intent_to_production/`, `src/research/`, `src/spatial_state_machine/`, `src/tinkerbell_*`, `src/xgraph_video/` | Konzept-, Domänen-, Video- & Infrastruktur-Module | **Domäne / Konzept** |

## 3. Werkzeuge (`tools/`), Server & CI-Workflows (`.github/workflows/`)

- **Server-Einstiegspunkte:** `server.py` (lokaler statischer HTTP-Server für `deploy_complete/`, `127.0.0.1:8081`), `src/finance/api.py` (FastAPI/Flask App).
- **Wesentliche Tools (`tools/`):** `anchor_check.py`, `decouple_check.py`, `health_check.py`, `provenance.py`, `index_builder.py`, `audit.py`, `audit_report.py`, `generate_visual_trust.py` (neu).
- **GitHub Actions Workflows (`.github/workflows/`):** 22 bestehende Workflows (u. a. `ci.yml`, `quality-gate.yml`, `verify-patent-header.yml`, `verify-hashes.yml`, `verify-laws.yml`, `verify-ip.yml`, `government-secure.yml`) + neu `.github/workflows/visual-trust-audit.yml`.
- **Tests (`tests/`):** 27 bestehende Testdateien (`307` bestehende Tests bei Ausschluss von `test_restore.py` im Shallow-Clone) + neu `tests/security/`, `tests/safety/`, `tests/test_security_negative_suite.py`, `tests/test_visual_trust.py`.
- **Visuelle Assets:** `docs/assets/` (`portal-light-start.svg`, `rainbow-header.svg`, `reflection-midpoint.svg`, `portal-light-finish.svg`, `earth-hand-faith-portal.png`) und generierte SVGs unter `docs/images/`.

## 4. HCOS-RAC Passive Complete-Scan-Inventur (`INV-04`)

Ausgeführt mit `/srv/tools/11-hcos-rac` auf `ionos-vps` (`docs/hcos_rac_snapshot.json`):
- **Snapshot-ID:** `sha256:49ec4926805536725feb411e954eb1b2e951cefbc9c319b5771214bf6ec20895`
- **Merkle-Root:** `519ddc5c86ff48b92f2183bdbcdd0b071c83753cd18b099ba8c8fa24d1e84abd` (`1151/1151` Records verifiziert)
- **Komponenten:** `5561` über 7 Ebenen (`UI: 3076`, `Service: 2216`, `Config: 232`, `CDC/Events: 19`, `EVM: 8`, `MCP: 8`, `PostgreSQL: 2`), `717` Interfaces, `127` unverifizierte Offline-Connector-Kandidaten, `0` Findings, Autarkie-Score `11.11%`.
- **Offene Gates aus `hcos-rac`:** `G1_repo_license_documented: false`, `G2_contract_approved: false`, `G4_active_endpoint_approved: false`, `G5_test_criteria_met: false`.
