# EU Union AI Pact — Unified AI Skill Fabric & Finance Systems Compliance

> **Governance-first, Compliance-orientierter Software-Stack** für Finanz-Anwendungen,
> ausgerichtet am **EU AI Act**, **Digital Services Act (DSA)**, **DORA** und der
> **HNOSS-Sicherheitskonstitution**. Partnerneutral, auditierbar, reproduzierbar.

[![Python](https://img.shields.io/badge/Python-3.10%2B-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100%2B-009688.svg)](https://fastapi.tiangolo.com/)
[![Pydantic](https://img.shields.io/badge/Pydantic-2.0%2B-009688.svg)](https://docs.pydantic.dev/)
[![EU AI Act](https://img.shields.io/badge/EU_AI_Act-Compliant-green.svg)](https://artificialintelligenceact.eu/)
[![DSA](https://img.shields.io/badge/DSA-Compliant-green.svg)](https://digital-strategy.ec.europa.eu/policies/digital-services-act-package)
[![DORA](https://img.shields.io/badge/DORA-Compliant-green.svg)](https://www.eba.europa.eu/)
[![License](https://img.shields.io/badge/License-Custom-lightgrey.svg)](<3LICENSE)

---

## 📑 Inhaltsverzeichnis

- [Architektur-Überblick](#architektur-überblick)
- [Layer-Klassifizierung](#layer-klassifizierung)
- [ASCII-Systemkarte](#ascii-systemkarte)
- [Modul-Informationen](#modul-informationen)
- [Tech-Stack](#tech-stack)
- [Integrations-Mapping](#integrations-mapping)
- [Technology Audit System](#technology-audit-system)
- [Prozess-Timeline](#prozess-timeline)
- [Interaktive Visualisierungen](#interaktive-visualisierungen)
- [URLs & Externe Ressourcen](#urls--externe-ressourcen)
- [Quality Gate](#quality-gate)
- [Getting Started](#getting-started)

---

## Architektur-Überblick

Das System ist in **sieben Schichten** organisiert, die von der Governance-Ebene
bis zur Deployment-Ebene reichen. Jede Schicht ist partnerneutral und wird durch
ein gemeinsames Quality-Gate abgesichert.

```mermaid
graph TB
    subgraph "L7 — Governance & Compliance"
        GC[SYSTEM_CONSTITUTION.md]
        SOP[SOP_DEEP_RESEARCH.md]
        EUACT[EU AI Act / DSA / DORA]
        HNOSS[HNOSS-Sicherheitskonstitution]
    end

    subgraph "L6 — Audit & Provenance"
        AUDIT[tools/audit.py]
        PROV[tools/provenance.py]
        INDEX[tools/index_builder.py]
        DEC[tools/decouple_check.py]
    end

    subgraph "L5 — Research & Knowledge"
        RES[Deep-Research-Orchestrierung]
        NEIMO[neimo. Regulatory Knowledge Binding]
        CONCEPTS[research/concepts/]
    end

    subgraph "L4 — Agent Mesh & Orchestration"
        MESH[Enterprise Agent Mesh Fabric]
        AGENT[Agentic Execution Grid]
        ARCH[Universal Compliance Orchestrator]
    end

    subgraph "L3 — Finance Core"
        FIN[Finance System Core]
        DATA[Finance Datapipe]
        OPEN[Open Banking Observability]
    end

    subgraph "L2 — Skill Fabric & Tools"
        SKILL[AI Skill Fabric]
        TOOLS[Quality Gates & Reports]
        TINK[Tinkerbell Function-Proof]
        SYNC[SyncFlow Proof-of-Function]
    end

    subgraph "L1 — Deployment & Infrastructure"
        DEPLOY[deploy/]
        HELM[Helm Charts]
        DASH[EU Trading Dashboard]
        PWA[Mobile PWA]
    end

    GC --> AUDIT
    SOP --> RES
    EUACT --> FIN
    HNOSS --> MESH
    AUDIT --> PROV
    PROV --> INDEX
    RES --> NEIMO
    MESH --> AGENT
    AGENT --> ARCH
    FIN --> DATA
    FIN --> OPEN
    SKILL --> TOOLS
    TOOLS --> TINK
    TOOLS --> SYNC
    DEPLOY --> HELM
    DEPLOY --> DASH
    DEPLOY --> PWA
```

### Datenfluss (End-to-End)

```mermaid
sequenceDiagram
    participant Source as Externe Quelle
    participant Research as Deep-Research
    participant Compliance as Compliance-Engine
    participant Finance as Finance Core
    participant Audit as Audit-Trail
    participant Deploy as Deployment

    Source->>Research: Transkript / PDF / HTML
    Research->>Compliance: Semantische Validierung
    Compliance->>Finance: EU AI Act Check (GREEN/RED)
    Finance->>Audit: Hash-verkettete Buchung
    Audit->>Deploy: Provenance-Verifikation
    Deploy->>Deploy: WORM-Archiv + Registry
```

---

## Layer-Klassifizierung

| Schicht | Name | Inhalt | Ort |
|---------|------|--------|-----|
| **L7** | Governance & Compliance | SYSTEM_CONSTITUTION, SOP, EU AI Act, DSA, DORA, HNOSS | `SYSTEM_CONSTITUTION.md`, `SOP_DEEP_RESEARCH.md` |
| **L6** | Audit & Provenance | Audit-Engine, Provenance-Hashing, Indexierung, Decoupling-Check | `tools/`, `src/audit/` |
| **L5** | Research & Knowledge | Deep-Research, neimo. Regulatory Binding, Konzepte | `src/research/`, `mcp/`, `research/` |
| **L4** | Agent Mesh & Orchestration | Agent Mesh, Agentic Grid, Compliance Orchestrator | `src/mesh/`, `src/agentic_grid/`, `src/arch_pipeline/` |
| **L3** | Finance Core | Payment, Wallet, Partner, Ledger, Compliance, Datapipe, Open Banking | `src/finance/` |
| **L2** | Skill Fabric & Tools | AI Skill Fabric, Quality Gates, Tinkerbell, SyncFlow | `src/ai_skill_fabric/`, `tools/`, `src/tinkerbell_proof/`, `src/syncflow/` |
| **L1** | Deployment & Infrastructure | Helm Charts, Dashboards, PWA, Install-Scripts | `deploy/`, `deploy_complete/` |

### Layer-Abhängigkeiten

```mermaid
graph LR
    L7[L7: Governance] --> L6[L6: Audit]
    L6 --> L5[L5: Research]
    L5 --> L4[L4: Agent Mesh]
    L4 --> L3[L3: Finance Core]
    L3 --> L2[L2: Skill Fabric]
    L2 --> L1[L1: Deployment]
```

---

## ASCII-Systemkarte

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          EU UNION AI PACT — SYSTEM MAP                          │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │  L7: GOVERNANCE & COMPLIANCE                                            │   │
│  │  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────────┐  │   │
│  │  │ SYSTEM_          │  │ SOP_DEEP_        │  │ EU AI Act / DSA /    │  │   │
│  │  │ CONSTITUTION.md  │  │ RESEARCH.md      │  │ DORA / HNOSS         │  │   │
│  │  └──────────────────┘  └──────────────────┘  └──────────────────────┘  │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                    │                                            │
│                                    ▼                                            │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │  L6: AUDIT & PROVENANCE                                                 │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌────────────┐  │   │
│  │  │ audit.py     │  │ provenance.py│  │ index_builder│  │ decouple_  │  │   │
│  │  │              │  │              │  │ .py          │  │ check.py   │  │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  └────────────┘  │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                    │                                            │
│                                    ▼                                            │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │  L5: RESEARCH & KNOWLEDGE                                               │   │
│  │  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────────┐  │   │
│  │  │ Deep-Research    │  │ neimo. MCP       │  │ research/concepts/   │  │   │
│  │  │ Orchestrator     │  │ Client           │  │ (41 files)           │  │   │
│  │  └──────────────────┘  └──────────────────┘  └──────────────────────┘  │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                    │                                            │
│                                    ▼                                            │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │  L4: AGENT MESH & ORCHESTRATION                                          │   │
│  │  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────────┐  │   │
│  │  │ Enterprise Agent │  │ Agentic          │  │ Universal Compliance │  │   │
│  │  │ Mesh Fabric      │  │ Execution Grid   │  │ Orchestrator         │  │   │
│  │  │ (src/mesh/)      │  │ (6×111 agents)   │  │ (src/arch_pipeline/) │  │   │
│  │  └──────────────────┘  └──────────────────┘  └──────────────────────┘  │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                    │                                            │
│                                    ▼                                            │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │  L3: FINANCE CORE                                                       │   │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────────────┐  │   │
│  │  │ Payment    │ │ Wallet     │ │ Partner    │ │ Ledger             │  │   │
│  │  │ Engine     │ │ Service    │ │ Service    │ │ (Hash-chained)     │  │   │
│  │  └────────────┘ └────────────┘ └────────────┘ └────────────────────┘  │   │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────────────┐  │   │
│  │  │ Compliance │ │ Reporting  │ │ Datapipe   │ │ Open Banking       │  │   │
│  │  │ Risk       │ │ Service    │ │ (EU-Reg.)  │ │ Observability      │  │   │
│  │  └────────────┘ └────────────┘ └────────────┘ └────────────────────┘  │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                    │                                            │
│                                    ▼                                            │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │  L2: SKILL FABRIC & TOOLS                                               │   │
│  │  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────────┐  │   │
│  │  │ AI Skill Fabric  │  │ Quality Gates    │  │ Tinkerbell Proof     │  │   │
│  │  │ (src/ai_skill_   │  │ (pytest, ruff,   │  │ + SyncFlow           │  │   │
│  │  │ fabric/)         │  │ mypy, eu_act)    │  │                      │  │   │
│  │  └──────────────────┘  └──────────────────┘  └──────────────────────┘  │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                    │                                            │
│                                    ▼                                            │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │  L1: DEPLOYMENT & INFRASTRUCTURE                                        │   │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────────────┐  │   │
│  │  │ Helm       │ │ EU Trading │ │ Mobile PWA │ │ Install Scripts    │  │   │
│  │  │ Charts     │ │ Dashboard  │ │            │ │                    │  │   │
│  │  └────────────┘ └────────────┘ └────────────┘ └────────────────────┘  │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## Modul-Informationen

### L7: Governance & Compliance

| Modul | Datei | Beschreibung |
|-------|-------|--------------|
| **System Constitution** | `SYSTEM_CONSTITUTION.md` | Sicherheitskonstitution mit Deep-Video-Intelligence-Protokoll, Grundrechte-Filter, Notfall-Read-Only-Modus |
| **SOP Deep Research** | `SOP_DEEP_RESEARCH.md` | Bindender Workflow für Recherche, semantisches Hardening, Compliance-Gateway und Integration |
| **EU Act Check** | `src/compliance/eu_act_check.py` | `.eu_act.check_sovereignty` auf dem Projektverzeichnis, gibt `GREEN`/`RED` aus |
| **Compliance Engine** | `src/compliance/compliance_engine.py` | Erkennung von Hardcoded Secrets, unsicherer Kryptographie, HTTP, Timeout-Problemen |
| **Compliance Alert** | `src/compliance/compliance_alert.py` | Trigger für den Read-Only-Modus |

### L6: Audit & Provenance

| Modul | Datei | Beschreibung |
|-------|-------|--------------|
| **Audit Engine** | `src/audit/engine.py` | Audit-Regeln und Findings |
| **Provenance** | `tools/provenance.py` | Hash je Datei, Merkle-Root, `production_id = EUU-DP-<YYYYMMDD>-<merkle[:12]>` |
| **Index Builder** | `tools/index_builder.py` | Zeile/Block/Wort-Indexierung, `docs/index.json` + `docs/INDEX.md` |
| **Decouple Check** | `tools/decouple_check.py` | Partnerneutralitäts-Scan, Allowlist nur für Audit-Dokumente |
| **Redaction** | `tools/redact_decoupled_partner.py` | Redaction abgekoppelter Partner-Einträge |

### L5: Research & Knowledge

| Modul | Datei | Beschreibung |
|-------|-------|--------------|
| **Research Orchestrator** | `src/research/research_orchestrator.py` | `fetch()` → `analyze()` → `run()` End-to-End-Workflow |
| **Transcript Fetcher** | `tools/transcript_fetcher.py` | Lädt YouTube-Transkripte (deutsch/englisch) |
| **neimo. MCP Client** | `mcp/neimo_client.py` | Streamable-HTTP MCP Client für neimo. Regulatory Research (200+ Märkte) |
| **neimo. Index Builder** | `mcp/build_neimo_index.py` | Rebuild `research/neimo/INDEX.md` |
| **Concepts Archive** | `research/concepts/` | 41 Quelldateien (HTML/PDF/TXT), dedupliziert per Content-Hash |

### L4: Agent Mesh & Orchestration

| Modul | Datei | Beschreibung |
|-------|-------|--------------|
| **Agent Identity** | `src/mesh/identity.py` | Zero-Trust Agent Identity mit `AgentRole`, `AgentIdentity`, `can_use_tool()` |
| **Tool Registry** | `src/mesh/tool_registry.py` | Governance-Registry für Tools mit `register`, `get`, `is_allowed` |
| **Policy Engine** | `src/mesh/policy_engine.py` | Risikogesteuerte Policy-Engine mit `RiskTier` (LOW/MEDIUM/HIGH/CRITICAL) |
| **Explainability Ledger** | `src/mesh/explainability_ledger.py` | Unveränderliches Audit-Log im JSONL-Format |
| **Control Plane** | `src/mesh/control_plane.py` | Zentrale Steuerung mit `execute()`, `kill_switch()`, Human-in-the-Loop |
| **Orchestrator** | `src/mesh/orchestrator.py` | Strukturierte Workflows mit `WorkflowStep`, `AgentOrchestrator` |
| **Agentic Grid** | `src/agentic_grid/` | 6×111 Agents (stub, test, fix, flow, discovery, index), Deploy-Scripts, Assistant Chat |
| **Arch Pipeline** | `src/arch_pipeline/` | 6-Schicht-Chain: Connection → Zero-Trust → Validation → Production ID → WORM → MCP |

### L3: Finance Core

| Modul | Datei | Beschreibung |
|-------|-------|--------------|
| **Identity Service** | `src/finance/identity_service.py` | `register_user`, `verify_kyc`, `authenticate`, `authorize`, `reset_password` |
| **Payment Engine** | `src/finance/payment_engine.py` | `create_payment`, `route_payment`, `clear_payment`, `settle_payment`, `reverse_payment` |
| **Wallet Service** | `src/finance/wallet_service.py` | `create_wallet`, `internal_transfer`, `generate_pos_qr`, `confirm_pos_payment`, `withdraw` |
| **Partner Service** | `src/finance/partner_service.py` | `submit_partner`, `approve_partner`, `create_contract`, `rotate_api_key` |
| **Ledger Service** | `src/finance/ledger_service.py` | Hash-verkettete Double-Entry-Buchungen |
| **Compliance Risk** | `src/finance/compliance_risk.py` | `screen_entity`, `evaluate_rules`, `create_case`, `review_case`, `freeze` |
| **Reporting Service** | `src/finance/reporting_service.py` | `liquidity_report`, `transaction_report`, `audit_export`, `kpi_dashboard` |
| **Metrics** | `src/finance/metrics.py` | `asset_return_since`, `partner_return_since`, `cumulative_return`, `annualized` |
| **Valuation** | `src/finance/valuation.py` | `market_cap`, `live_market_value`, `fractal_synergy` |
| **Crypto-Fiat** | `src/finance/crypto_fiat.py` | 9-Schritt-Flow: Deposit → Tokenize → State Lock → Oracle → Compliance → LTV → Settlement → Fiat → Audit |
| **Settlement** | `src/finance/settlement.py` | 9-Schritt-Settlement-Pipeline mit ISO-20022-Nachricht |
| **TWIN TAXI** | `src/finance/twin_taxi.py` | Asset Engine: `evaluate_asset`, `check_trigger`, `freeze_asset`, `cross_connect` |
| **HNOSS Portal** | `src/finance/portal.py` | Portal-Flow: Access Request → Token → Confirmation → Admin Review → Export |
| **PNIA Infrastructure** | `src/finance/infrastructure.py` | `PniaDatabase`, `PniaRegistry`, 1000-ID-Registry, `generate_credentials` |
| **KDB+ / Quantum** | `src/finance/kdb.py`, `src/finance/quantum.py` | `Tick`, `quantum_tick`, `AuditTable`, `amplitude_encode` |
| **Atomuhr** | `src/finance/atomuhr.py` | `ABC_CONSTELLATION`, `clock_step`, `harmonization_clock`, `compliance_moment` |
| **Datapipe (EU-Reg.)** | `src/finance/datapipe/eu_regulated.py` | EU-regulierte Datapipe mit AI Act, GDPR, DORA Gates |
| **Datapipe (Core)** | `src/finance/datapipe/` | `registry`, `inspector`, `resonance`, `twin_asset`, `edge` |
| **Open Banking API** | `src/finance/open_banking_api.py` | 777-Record Provider/API Catalog, Endpoint Monitoring, RBAC, OAuth 2.0 PKCE |
| **Open Banking Platform** | `src/finance/open_banking_platform.py` | Control Plane, Alert Thresholds, AES-256-GCM, Risk & Settlement Views |
| **EU Dashboard** | `src/finance/eu_dashboard.py` | EU Trading Dashboard |
| **Premium Glob** | `src/finance/premium_glob.py` | Premium-Glob HTML Concept |
| **MA-TIS / Zeptar** | `src/finance/ma_tis.py`, `src/finance/zeptar_semantic_scanner.py` | Semantischer Scanner, Zeptar Registry |
| **AI Fraternity Network** | `src/finance/ai_fraternity_network.py` | AI Fraternity Network |
| **Nextcloud Index** | `src/finance/nextcloud_index.py` | Nextcloud Finance Sync (Mirror ist git-ignored) |
| **API Credentials** | `src/finance/api_credentials.py` | API Credential Loading |
| **API Gateway** | `src/finance/api_gateway.py` | API Gateway |
| **Bridge** | `src/finance/bridge.py` | Bridge |
| **Concept** | `src/finance/concept.py` | Concept |
| **Contract** | `src/finance/contract.py` | Contract |
| **Credit Rotation** | `src/finance/credit_rotation.py` | Credit Rotation |
| **Asset Token Universe** | `src/finance/asset_token_universe.py` | Asset Token Universe |
| **Banking Universe** | `src/finance/banking_universe.py` | Banking Universe |
| **Complete Universe** | `src/finance/complete_universe.py` | Complete Universe |
| **Universe** | `src/finance/universe.py` | Universe |
| **Webhooks** | `src/finance/webhooks.py` | Webhooks |
| **UI** | `src/finance/ui.py` | UI |
| **Models** | `src/finance/models.py` | Zentrale Entitäten: `User`, `Partner`, `Contract`, `Wallet`, `Payment`, `LedgerEntry`, etc. |

### L2: Skill Fabric & Tools

| Modul | Datei | Beschreibung |
|-------|-------|--------------|
| **AI Skill Fabric** | `src/ai_skill_fabric/` | Skill-Registry, Fabric-Orchestrierung, API Connector, Math Engine, Storage |
| **Build Complete** | `tools/build_complete.py` | Regeneriert Reports/Seiten: `docs/build_complete_report.json`, `docs/complete.html`, etc. |
| **Health Check** | `tools/health_check.py` | `status: GREEN`, `module_count: 26` |
| **Tinkerbell Proof** | `src/tinkerbell_proof/` | Hardware Definition, iPXE/rufio Templates, Docker-Compose, `tink` CLI Dry-Run |
| **SyncFlow** | `src/syncflow/` | Proof-of-Function Tool, Seeded API, Protected Background Agent |
| **X-Graph Video** | `src/xgraph_video/` | Time-remapped Door Scene Renderer |
| **HTKTC** | `src/htktc/` | Asset Resilience, Compliance Map, Portal Mesh, Wonnet |

### L1: Deployment & Infrastructure

| Modul | Datei | Beschreibung |
|-------|-------|--------------|
| **Helm Charts** | `deploy/helm/ai-skill-fabric/` | Chart.yaml, Deployment, Service, Ingress, NetworkPolicy, PVC, Secret, ServiceAccount |
| **EU Trading Dashboard** | `deploy_complete/eu_dashboard.html` | Interaktives EU Trading Dashboard |
| **Premium Glob** | `deploy_complete/premium_glob.html` | Premium-Glob HTML |
| **MA-TIS / Zeptar** | `deploy_complete/ma_tis_zeptar.html`, `deploy_complete/zeptar.html` | MA-TIS / Zeptar Pages |
| **X-Graph Door Preview** | `deploy_complete/xgraph_door_preview.html` | X-Graph Door Preview |
| **Datapipe** | `deploy_complete/datapipe.html` | Datapipe Visualization |
| **Mobile PWA** | `deploy/open_banking_dashboard/` | Installable Mobile PWA |
| **Install Scripts** | `deploy/install.sh`, `deploy/configure-nfs.sh`, `deploy/enable-network.sh` | Install- und Konfigurations-Skripte |

---

## Tech-Stack

### Kern-Technologien

```mermaid
graph TB
    subgraph "Sprache & Runtime"
        PY[Python 3.10+]
    end

    subgraph "Web-Frameworks"
        FASTAPI[FastAPI 0.100+]
        UVICORN[Uvicorn ASGI Server]
        FLASK[Flask 2.3+]
    end

    subgraph "Daten & Validierung"
        PYDANTIC[Pydantic 2.0+]
        PANDAS[Pandas 2.0+]
        PYARROW[PyArrow 15.0+]
        NUMPY[NumPy 1.26+]
    end

    subgraph "Kommunikation"
        HTTPX[HTTPX 0.24+]
        REQUESTS[Requests 2.31+]
    end

    subgraph "Sicherheit"
        CRYPTO[Cryptography 43.0+]
        DOTENV[Python-Dotenv 1.0+]
    end

    subgraph "Konfiguration"
        YAML[PyYAML 6.0+]
    end

    subgraph "Bildverarbeitung"
        PILLOW[Pillow 10.0+]
    end

    subgraph "Encoding"
        BASE91[Base91 1.0+]
    end

    PY --> FASTAPI
    PY --> FLASK
    FASTAPI --> UVICORN
    PY --> PYDANTIC
    PY --> PANDAS
    PANDAS --> PYARROW
    PY --> NUMPY
    PY --> HTTPX
    PY --> REQUESTS
    PY --> CRYPTO
    PY --> DOTENV
    PY --> YAML
    PY --> PILLOW
    PY --> BASE91
```

### Tech-Stack Übersicht

| Kategorie | Technologie | Version | Zweck |
|-----------|-------------|---------|-------|
| **Sprache** | Python | 3.10+ | Kern-Sprache |
| **Web-Framework** | FastAPI | 0.100+ | REST API, Open Banking |
| **ASGI Server** | Uvicorn | 0.30+ | Production Server |
| **Web-Framework** | Flask | 2.3+ | Legacy / Static Pages |
| **Validierung** | Pydantic | 2.0+ | Data Validation, Models |
| **Dataframe** | Pandas | 2.0+ | Data Processing |
| **Columnar** | PyArrow | 15.0+ | Parquet Export |
| **Numerik** | NumPy | 1.26+ | Math Engine |
| **HTTP Client** | HTTPX | 0.24+ | Async HTTP |
| **HTTP Client** | Requests | 2.31+ | Sync HTTP |
| **Kryptographie** | Cryptography | 43.0+ | AES-256-GCM, Signing |
| **Env Vars** | Python-Dotenv | 1.0+ | Credential Loading |
| **Config** | PyYAML | 6.0+ | Catalog, Helm Values |
| **Bild** | Pillow | 10.0+ | Image Processing |
| **Encoding** | Base91 | 1.0+ | Dense Transport |
| **Testing** | Pytest | 7.4+ | Unit / Integration Tests |
| **Linting** | Ruff | 0.6+ | Lint + Format |
| **Typen** | Mypy | 1.7+ | Static Type Checking |
| **Container** | Docker | — | Containerization |
| **Orchestrierung** | Helm | — | Kubernetes Deployment |
| **MCP** | Model Context Protocol | — | neimo. Regulatory Binding |

### Tech-Stack Performance

```mermaid
graph LR
    subgraph "Performance-Metriken"
        A[Module Count: 26]
        B[Test Coverage: 52+ Tests]
        C[Quality Gate: 10 Steps]
        D[Provenance: Merkle-Root]
        E[Index: 4.8MB JSON]
    end

    subgraph "Compliance"
        F[EU AI Act: GREEN]
        G[DSA: Compliant]
        H[DORA: Compliant]
        I[HNOSS: Hardened]
    end

    A --> F
    B --> G
    C --> H
    D --> I
    E --> F
```

---

## Integrations-Mapping

### Externe Integrations

```mermaid
graph TB
    subgraph "EU Union AI Pact"
        CORE[Finance Core]
        MESH[Agent Mesh]
        RESEARCH[Research]
        DEPLOY[Deployment]
    end

    subgraph "Externe Dienste"
        NEIMO[neimo. MCP Server]
        YOUTUBE[YouTube Transcripts]
        NEXTCLOUD[Nextcloud Finance]
        KUBERNETES[Kubernetes / Helm]
        DOCKER[Docker]
        TINKERBELL[Tinkerbell / Rufio]
        OPENBANKING[Open Banking APIs]
    end

    CORE --> OPENBANKING
    MESH --> KUBERNETES
    MESH --> DOCKER
    RESEARCH --> NEIMO
    RESEARCH --> YOUTUBE
    CORE --> NEXTCLOUD
    DEPLOY --> KUBERNETES
    DEPLOY --> TINKERBELL
```

### Integrations-Details

| Integration | Typ | Modul | Zweck |
|-------------|-----|-------|-------|
| **neimo. MCP** | Streamable-HTTP MCP | `mcp/neimo_client.py` | Regulatory Research (200+ Märkte, Children's Online Safety) |
| **YouTube** | Transcript Fetch | `tools/transcript_fetcher.py` | Deep-Video-Intelligence, Transkript-Extraktion |
| **Nextcloud** | DAV Sync | `src/finance/nextcloud_index.py` | Finance Archive Sync (Mirror git-ignored) |
| **Kubernetes** | Helm Charts | `deploy/helm/` | Production Deployment |
| **Docker** | Compose | `deploy/` | Containerization |
| **Tinkerbell** | Hardware Provisioning | `src/tinkerbell_proof/` | Function-Proof, iPXE/rufio Templates |
| **Open Banking** | REST API | `src/finance/open_banking_api.py` | 777-Record Provider Catalog, OAuth 2.0 PKCE |
| **GitHub** | Git | — | Source Control, CI/CD |
| **Zenodo** | Whitepaper | `src/mesh/` | Enterprise Agent Mesh Fabric Reference |

### Partner-Registry (Partnerneutral)

```mermaid
graph LR
    subgraph "Partner-Registry"
        P1[Active Partner 1]
        P2[Active Partner 2]
        P3[Active Partner 3]
        P4[DECOUPLED Partner]
    end

    subgraph "System"
        FIN[Finance Core]
        API[API Gateway]
    end

    P1 --> FIN
    P2 --> FIN
    P3 --> FIN
    P4 -.->|historical metadata| FIN
    FIN --> API
```

> **Partnerneutralität:** Kein Vendor wird strukturell erzwungen. Ein Partner fällt weg →
> Registry-Eintrag auf `DECOUPLED`, System bleibt grün. Abgekoppelte Partner-Einträge
> werden gar nicht materialisiert.

---

## Technology Audit System

### Audit-Architektur

```mermaid
graph TB
    subgraph "Audit-Quellen"
        CODE[Code-Dateien]
        DOCS[Dokumente]
        RESEARCH[Research-Dateien]
        CONFIG[Konfiguration]
    end

    subgraph "Audit-Engine"
        HASH[SHA-256 Hashing]
        MERKLE[Merkle-Root]
        INDEX[Indexierung]
        RULES[Regel-Engine]
    end

    subgraph "Audit-Artefakte"
        PROD_ID[PRODUCTION_ID.json]
        PROV_MAN[provenance_manifest.json]
        INDEX_JSON[index.json]
        INDEX_MD[INDEX.md]
        AUDIT_HTML[audit.html]
        DEC_LOG[decision_log.md]
    end

    CODE --> HASH
    DOCS --> HASH
    RESEARCH --> HASH
    CONFIG --> HASH
    HASH --> MERKLE
    MERKLE --> PROD_ID
    HASH --> INDEX
    INDEX --> INDEX_JSON
    INDEX --> INDEX_MD
    RULES --> AUDIT_HTML
    MERKLE --> PROV_MAN
    PROD_ID --> DEC_LOG
```

### Audit-Prozess

| Schritt | Werkzeug | Ausgabe |
|---------|----------|---------|
| 1. Hashing | `tools/provenance.py` | SHA-256 je Datei, Merkle-Root |
| 2. Produktions-ID | `tools/provenance.py` | `EUU-DP-<YYYYMMDD>-<merkle[:12]>` |
| 3. Indexierung | `tools/index_builder.py` | `docs/index.json` (4.8MB), `docs/INDEX.md` |
| 4. Regel-Check | `tools/audit.py` | Findings, `docs/audit.html` |
| 5. Decoupling-Scan | `tools/decouple_check.py` | Partnerneutralitäts-Status |
| 6. Health Check | `tools/health_check.py` | `status: GREEN`, `module_count: 26` |
| 7. Build Complete | `tools/build_complete.py` | Regenerierte Reports/Seiten |

### Provenance-Verifikation

```bash
# Produktions-ID generieren
python tools/provenance.py

# Verifikation (nennt bei Abweichung genau die geänderten Dateien)
python tools/provenance.py --verify

# Index-Check (erkennt veralteten Index)
python tools/index_builder.py --check
```

### Audit-Regeln

| Regel | Beschreibung | Schwere |
|-------|--------------|---------|
| **Hardcoded Secrets** | API Keys, Tokens, Passwörter im Code | CRITICAL |
| **Unsichere Kryptographie** | MD5, SHA1, DES, ECB-Mode | HIGH |
| **HTTP statt HTTPS** | Unverschlüsselte API-Aufrufe | HIGH |
| **Timeout-Fehler** | `subprocess.run` ohne Timeout | MEDIUM |
| **Partner-Bezug** | Vendor-spezifischer Code im Baum | HIGH |
| **Fehlende Quellen** | Externe Inhalte ohne Referenz | MEDIUM |

---

## Prozess-Timeline

### Entwicklungs-Timeline

```mermaid
gantt
    title EU Union AI Pact — Entwicklungs-Timeline
    dateFormat  YYYY-MM-DD
    axisFormat  %Y-%m

    section Phase 1: Foundation
    Initial Governance Framework       :done, p1a, 2026-08-20, 3d
    System Constitution                :done, p1b, after p1a, 2d
    SOP Deep Research                  :done, p1c, after p1b, 2d
    Compliance Engine                  :done, p1d, after p1c, 3d

    section Phase 2: Finance Core
    Domain Models                      :done, p2a, 2026-08-25, 2d
    Payment / Wallet / Partner         :done, p2b, after p2a, 3d
    Ledger / Compliance / Reporting    :done, p2c, after p2b, 3d
    Metrics / Valuation                :done, p2d, after p2c, 2d

    section Phase 3: Source Integration
    Crypto-Fiat / Settlement           :done, p3a, 2026-08-28, 2d
    TWIN TAXI / HNOSS Portal           :done, p3b, after p3a, 2d
    PNIA / KDB+ / Atomuhr              :done, p3c, after p3b, 2d

    section Phase 4: Agent Mesh
    Enterprise Agent Mesh Fabric       :done, p4a, 2026-08-30, 3d
    Agentic Execution Grid             :done, p4b, after p4a, 3d
    Universal Compliance Orchestrator  :done, p4c, after p4b, 2d

    section Phase 5: Consolidation
    Partner Decoupling                 :done, p5a, 2026-09-01, 2d
    Provenance / Indexing              :done, p5b, after p5a, 2d
    Quality Gate Green                 :done, p5c, after p5b, 1d

    section Phase 6: Extensions
    Open Banking Observability         :done, p6a, 2026-09-03, 3d
    Tinkerbell Function-Proof          :done, p6b, after p6a, 2d
    SyncFlow Proof-of-Function         :done, p6c, after p6b, 2d
    X-Graph Video Engine               :done, p6d, after p6c, 2d

    section Phase 7: NEIMO & EU Datapipe
    neimo. Regulatory Binding          :done, p7a, 2026-09-15, 3d
    EU-Regulated Datapipe              :done, p7b, after p7a, 2d
    Veredelung Phase 01                :done, p7c, after p7b, 1d
```

### Quality-Gate-Prozess

```mermaid
flowchart TD
    START[Start: Code Change] --> REDACT[1. Redaction]
    REDACT --> BUILD[2. Build Complete]
    BUILD --> INDEX[3. Index Generation]
    INDEX --> CHECK[4. Fixed-Point Check]
    CHECK --> PROV[5. Provenance Generation]
    PROV --> VERIFY[6. Provenance Verification]
    VERIFY --> TEST[7. Pytest]
    TEST --> LINT[8. Ruff Check + Format]
    LINT --> TYPE[9. Mypy]
    TYPE --> EUACT[10. EU Act Check]
    EUACT --> DECOUPLE[11. Decoupling Scan]
    DECOUPLE --> HEALTH[12. Health Check]
    HEALTH --> GREEN{All Green?}
    GREEN -->|Yes| DONE[✅ Complete]
    GREEN -->|No| FAIL[❌ Red — Abbruch]
    FAIL --> START
```

### Commit-Timeline (Letzte 15 Commits)

```
4d7c988  Add EU-regulated Finance Datapipe (AI Act, GDPR ethics, DORA gates)
9e0fc32  Update testing-finance-compliance skill: current repo layout, E2BIG workaround
f612184  Preserve explicit decoupled partner registry metadata
77941e3  Harden decoupling scanner and redaction workflow
404af36  docs(veredelung): Phase 01 Bestandsbericht — read-only repository inventory
bd87d21  docs(neimo): add multi-level governance to index + single-call master plan
7c6ebaf  Add neimo. (k-ID) regulatory knowledge binding: MCP client, complete content index
e752730  fix: exclude gitignored files from index and provenance
248c76a  docs: regenerate in main worktree (fix index root field)
5b6dd1e  Regenerate docs and provenance for syncflow proof-of-function tool
2388cdc  fix-review
18b6e31  fix(syncflow): wire daemon service entrypoint
15255d1  feat(syncflow): add proof-of-function tool
d7757e2  Regenerate docs and provenance for X-Graph video engine
5a92d33  Fix preview plasma gradient: paint in local coords
```

---

## Interaktive Visualisierungen

### HTML-Dashboards

| Dashboard | Pfad | Beschreibung |
|-----------|------|--------------|
| **EU Trading Dashboard** | `deploy_complete/eu_dashboard.html` | Interaktives EU Trading Dashboard mit Live-Daten |
| **Premium Glob** | `deploy_complete/premium_glob.html` | Premium-Glob 3D-Visualisierung |
| **MA-TIS / Zeptar** | `deploy_complete/ma_tis_zeptar.html` | MA-TIS / Zeptar Semantic Scanner |
| **Zeptar** | `deploy_complete/zeptar.html` | Zeptar Semantic Registry |
| **X-Graph Door Preview** | `deploy_complete/xgraph_door_preview.html` | X-Graph Time-Remapped Door Scene |
| **Datapipe** | `deploy_complete/datapipe.html` | Finance Datapipe Visualization |
| **EU Trading Landing** | `deploy_complete/eu_trading_landing.html` | Landing Page |
| **Index** | `deploy_complete/index.html` | Zentrale Index-Seite |
| **Audit Report** | `docs/audit.html` | Audit-Report mit Findings |
| **Complete Report** | `docs/complete.html` | Build-Complete Report |
| **Finance System Konzept** | `docs/finance_system_konzept.html` | Gesamtkonzept-Visualisierung |

### Lokale Visualisierung starten

```bash
# Static Server (default: 127.0.0.1:8081)
python server.py

# Dashboards:
# /              → index.html
# /dashboard     → eu_dashboard.html
# /premium       → premium_glob.html
# /datapipe      → datapipe.html
# /xgraph        → xgraph_door_preview.html
```

### Mermaid-Diagramme (dieses Dokument)

Alle Mermaid-Diagramme in diesem README werden von GitHub nativ gerendert.
Für lokale Visualisierung:

```bash
# Mermaid CLI (npx)
npx @mermaid-js/mermaid-cli -i diagram.mmd -o diagram.svg
```

---

## URLs & Externe Ressourcen

### Projekt-URLs

| Ressource | URL |
|-----------|-----|
| **GitHub Repository** | https://github.com/T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK |
| **Pull Request #21** | https://github.com/T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK/pull/21 |
| **Issues** | https://github.com/T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK/issues |
| **Actions** | https://github.com/T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK/actions |

### Externe Referenzen

| Ressource | URL | Zweck |
|-----------|-----|-------|
| **EU AI Act** | https://artificialintelligenceact.eu/ | Regulatory Framework |
| **Digital Services Act** | https://digital-strategy.ec.europa.eu/policies/digital-services-act-package | DSA Compliance |
| **DORA** | https://www.eba.europa.eu/ | Digital Operational Resilience |
| **neimo. MCP** | https://mcp.neimo.ai/api/mcp | Regulatory Research API |
| **FastAPI** | https://fastapi.tiangolo.com/ | Web Framework Docs |
| **Pydantic** | https://docs.pydantic.dev/ | Data Validation Docs |
| **Tinkerbell** | https://github.com/tinkerbell/tinkerbell | Hardware Provisioning |
| **Helm** | https://helm.sh/ | Kubernetes Package Manager |
| **Zenodo Whitepaper** | — | Enterprise Agent Mesh Fabric (Ganesh Prasad Bhandari, 2026) |
| **anthropics/financial-services** | — | Agent Mesh Reference |

### API-Endpunkte

| Endpunkt | Methode | Zweck |
|----------|---------|-------|
| `/open-banking-dashboard/` | GET | Open Banking Dashboard |
| `/docs` | GET | API Documentation (Swagger) |
| `/api/v1/providers` | GET | Provider Catalog (777 Records) |
| `/api/v1/monitor` | GET | Endpoint Monitoring |
| `/api/v1/risk` | GET | Risk Views |
| `/api/v1/settlement` | GET | Settlement Views |

---

## Quality Gate

### Vollständiges Quality-Gate (verbindlich, in dieser Reihenfolge)

```bash
# 1. Redaction
python tools/redact_decoupled_partner.py

# 2. Build Complete
python tools/build_complete.py

# 3. Index Generation + Fixed-Point Check
python tools/index_builder.py
python tools/index_builder.py --check

# 4. Provenance Generation + Verification
python tools/provenance.py
python tools/provenance.py --verify

# 5. Tests
python -m pytest -q

# 6. Static Checks
python -m ruff check src tests tools
python -m ruff format --check src tests tools
python -m mypy src

# 7. EU Act Check
python src/compliance/eu_act_check.py .

# 8. Decoupling Scan
python tools/decouple_check.py

# 9. Health Check
python tools/health_check.py --json
```

### Quality-Gate Status

| Check | Status | Beschreibung |
|-------|--------|--------------|
| **Pytest** | ✅ | 52+ Tests passed |
| **Ruff Check** | ✅ | No errors |
| **Ruff Format** | ✅ | All formatted |
| **Mypy** | ✅ | No issues (26 source files) |
| **EU Act Check** | ✅ | GREEN |
| **Decouple Check** | ✅ | Partnerneutral |
| **Health Check** | ✅ | status: GREEN, module_count: 26 |
| **Index Check** | ✅ | Index aktuell |
| **Provenance Verify** | ✅ | Produktions-ID gültig |

---

## Getting Started

### Voraussetzungen

- Python 3.10+
- pip
- Optional: Docker, Kubernetes (für Deployment)

### Installation

```bash
# 1. Repository klonen
git clone https://github.com/T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK.git
cd EU-UNION-AI-PACT-Z3r0CL0cK

# 2. Virtual Environment
python3 -m venv .venv
source .venv/bin/activate

# 3. Dependencies installieren
pip install -e .[dev]

# 4. Environment Variables
cp .env.example .env
# NEIMO_API_KEY=nmcp_...  (optional, für neimo. Regulatory Binding)

# 5. Quality Gate
python -m pytest -q
python -m ruff check src tests tools
python -m mypy src
python src/compliance/eu_act_check.py .
```

### Schnellstart

```bash
# Finance API starten
PYTHONPATH=src uvicorn finance.api:app --host 0.0.0.0 --port 8000

# Agentic Grid
PYTHONPATH=src python -m agentic_grid run

# Tinkerbell Proof
bash deploy/tinkerbell/proof.sh

# SyncFlow
PYTHONPATH=src python -m syncflow serve --port 8080

# Arch Pipeline
PYTHONPATH=src python -m arch_pipeline run

# neimo. Regulatory Binding
python mcp/neimo_client.py list-tools
```

### Projektstruktur

```
EU-UNION-AI-PACT-Z3r0CL0cK/
├── src/                          # Production Python Packages
│   ├── finance/                  # Finance Core (L3)
│   │   ├── datapipe/             # Finance Datapipe (EU-Reg.)
│   │   ├── models.py             # Domain Models
│   │   ├── payment_engine.py     # Payment Engine
│   │   ├── wallet_service.py     # Wallet Service
│   │   ├── partner_service.py    # Partner Service
│   │   ├── ledger_service.py     # Ledger (Hash-chained)
│   │   ├── compliance_risk.py    # Compliance Risk
│   │   ├── reporting_service.py  # Reporting
│   │   ├── open_banking_api.py   # Open Banking API
│   │   └── ...                   # 40+ weitere Module
│   ├── compliance/               # Compliance Engine (L7)
│   ├── mesh/                     # Agent Mesh Fabric (L4)
│   ├── agentic_grid/             # Agentic Execution Grid (L4)
│   ├── arch_pipeline/            # Universal Compliance Orchestrator (L4)
│   ├── ai_skill_fabric/          # AI Skill Fabric (L2)
│   ├── research/                 # Deep-Research (L5)
│   ├── tinkerbell_proof/         # Tinkerbell Function-Proof (L2)
│   ├── syncflow/                 # SyncFlow Proof-of-Function (L2)
│   ├── xgraph_video/             # X-Graph Video Engine (L2)
│   ├── htktc/                    # HTKTC (L2)
│   └── audit/                    # Audit Engine (L6)
├── tools/                        # Quality Gates & Reports (L6)
├── mcp/                          # MCP Clients (L5)
├── deploy/                       # Deployment & Infrastructure (L1)
├── deploy_complete/              # Generated Deployment Pages (L1)
├── docs/                         # Documentation (L6)
├── research/                     # Research & Concepts (L5)
├── tests/                        # Tests
├── catalog/                      # Architecture Catalog
├── archives/                     # Session Archives
├── freezy-cloud/                 # Freezy Cloud
├── proof_tool/                   # Proof Tool
├── scripts/                      # Scripts
├── SYSTEM_CONSTITUTION.md        # Sicherheitskonstitution (L7)
├── SOP_DEEP_RESEARCH.md          # SOP (L7)
├── SUMMARY.md                    # Zusammenfassung
├── CONSOLIDATION.md              # Konsolidierung
├── PRODUCTION_ID.json            # Produktions-ID (L6)
├── pyproject.toml                # Projekt-Konfiguration
├── server.py                     # Static Server
└── README.md                     # Dieses Dokument
```

---

## Lizenz

Siehe `<3LICENSE` für die Lizenzbedingungen.

## Kontakt

- **Repository:** T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK
- **Issues:** https://github.com/T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK/issues
- **PRs:** https://github.com/T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK/pulls

---

*Letzte Aktualisierung: 2026-10-09 · Produktions-ID: siehe `PRODUCTION_ID.json`*
