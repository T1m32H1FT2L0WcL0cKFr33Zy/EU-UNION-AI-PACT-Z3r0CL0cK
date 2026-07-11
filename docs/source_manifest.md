# Source Manifest — Finance Systems Compliance

This manifest documents all user-provided source files (HTML, TXT, PDF) that were extracted and analyzed for the `Finance Systems Compliance` project.

## Extraction

- Tool: `tools/extract_sources.py`
- Source root: `/home/ubuntu/attachments/`
- Output: `research/external/*.txt` (gitignored, generated locally)
- Method: HTML tags, PDF text, and TXT files are converted to plain text; `.desktop` shortcuts are ignored.

## Extracted Source Inventory

### 1. Concept Structur

- **Type:** TXT
- **Attachment URLs:**
  - `https://app.devin.ai/attachments/36ab3a29-d2cd-4ed8-bbcc-1e888ad38958/Concept+Structur.txt`
- **Local path:** `/home/ubuntu/attachments/86c6b65c-6cbb-424e-aaf0-9eda0fbd5939/Concept+Structur.txt`
- **Extracted text:** `research/external/Concept_Structur.txt`
- **Key findings:**
  - ABC constellation mapping numbers 1–26 to principles (A=Amen, B=Beten, C=Compliance, …).
  - Atomuhr Treaty Organization and harmonization clock (3 forward, 2 back, 1 calibration).
  - `3:33` as symbolic compliance checkpoint.
  - Technology stack: Electron app, Devin Desktop, KDB+, LiteLLM, MCP, ACP, secret-trigger.

### 2. ReadyBLess

- **Type:** TXT
- **Attachment URL:** `https://app.devin.ai/attachments/1a627201-1cd1-4def-96b5-d05e5d07c295/ReadyBLess.txt`
- **Local path:** `/home/ubuntu/attachments/2511e7b9-2e9c-4100-bc70-a97fd97d3184/ReadyBLess.txt`
- **Extracted text:** `research/external/ReadyBLess.txt`
- **Key findings:**
  - KDB+ tick logic (`tick.q`, `.moped.quantum_tick`, `.z.ts 1` 1 ms tick).
  - `audit_table` hash-chain and `qsync.audit_guard`.
  - Python `amplitude_encode` for quantum amplitude encoding.
  - C stub `quant_engine.c`.

### 3. Crypto Graphie Inzstanz — Concept Validation Tokenisierung

- **Type:** TXT
- **Attachment URL:** `https://app.devin.ai/attachments/aadb6299-6e52-495c-ac6c-dbd9f08599c7/Crypto+Graphie+Inzstanz+-+Concept+Validation+Tokenizierung.txt`
- **Local path:** `/home/ubuntu/attachments/0cf0a552-67b3-4316-ab8a-20defde26a5f/Crypto+Graphie+Inzstanz+-+Concept+Validation+Tokenizierung.txt`
- **Extracted text:** `research/external/Crypto_Graphie_Inzstanz___Concept_Validation_Tokenizierung.txt`
- **Key findings:**
  - HNOSS Compliance Portal hybrid instance (cloud live + autark download package).
  - 11-module autark package with email gatekeeper, signature, token mail, admin gate, admin review, question module, audit log, compliance checks, integration bus, export, deletion.
  - Data model: `access_requests`, `question_responses`, `audit_log`, `user_roles`.
  - Routes: `/`, `/request`, `/confirm/$token`, `/auth`, `/_authenticated/admin`, `/portal/$accessId`, `/downloads`.
  - Security: Zod validation, rate-limits, 32-byte verify token SHA-256 hash, TTL 24 h, HMAC access token, hash-chain audit, RLS.

### 4. Protokol Infrastructur Implementation

- **Type:** TXT
- **Attachment URL:** `https://app.devin.ai/attachments/8d98c7da-be88-4fbf-8cf3-e8ee58e7a153/Protokol+Infrastructur+Implementation.txt`
- **Local path:** `/home/ubuntu/attachments/b5c08bc0-6e33-418f-a697-e1e3f3c5ed96/Protokol+Infrastructur+Implementation.txt`
- **Extracted text:** `research/external/Protokol_Infrastructur_Implementation.txt`
- **Key findings:**
  - Production Network ID Architecture (PNIA) with 1000 database IDs.
  - `registry.csv`: `ID,DB_TYPE,DB_PORT,DB_NAME`.
  - `deploy_service.sh`, `gen_pnia_resources.sh`, `generate_credentials.sh`.
  - Kong API gateway automation and Cloudflare Worker `routing_logic.js`.
  - Kubernetes `StatefulSet`, Istio `VirtualService`, headless `pnia-db-service`.

### 5. Settlement System

- **Type:** TXT (no extension)
- **Attachment URL:** `https://app.devin.ai/attachments/a4528c3d-0aee-4efb-ba35-b871d3e1f88c/Settlement+System`
- **Local path:** `/home/ubuntu/attachments/973d5338-2756-4845-a9a8-ce2aecc059fa/Settlement+System`
- **Extracted text:** `research/external/Settlement_System.txt`
- **Key findings:**
  - Technical audit of `db-isv-platform` (Java/Spring Boot) and `02_SETTLEMENT_SYSTEM` (Python/FastAPI).
  - Settlement pipeline: API Hub validation → Identity → Asset Registry → National Routing → Minting → Compliance Ledger Anchoring → wCBDC Settlement (CeBM) → ISO 20022 → Audit Logging.
  - DB API Hub endpoints for `TechnicalConnections`, `TechnicalMonitors`.
  - Auth via `DB_API_HUB_KEY`, `DB_API_HUB_BASE_URL`, `DB_BUSINESS_UNIT`.

### 6. Finance System Gesamtkonzept 26.06.2026

- **Type:** HTML
- **Attachment URLs:**
  - `https://app.devin.ai/attachments/3a13d2bf-0646-443b-85be-4187544081e7/Finance_System_Gesamtkonzept_26.06.2026.html`
  - `https://app.devin.ai/attachments/30b96a71-4939-42bb-a288-7a51025c7f2f/Finance_System_Gesamtkonzept_26.06.2026.html`
- **Local path:** `/home/ubuntu/attachments/52414f4a-3e3e-435b-96e1-1460312e008a/Finance_System_Gesamtkonzept_26.06.2026.html`
- **Extracted text:** `research/external/Finance_System_Gesamtkonzept_26_06_2026.txt`
- **Key findings:**
  - 10-module catalog: Identity & Access, Payment Engine, Partner Management, Wallet & POS, Ledger & Accounting, Compliance & Risk, Reporting & Analytics, Notification & Workflow, Configuration & Fees, Integration & API Hub.
  - Core entities: `User`, `Partner`, `Contract`, `Wallet`, `Payment`, `LedgerEntry`, `LedgerAccount`, `ComplianceCase`, `AuditLog`, `Product`, `FeeSchedule`.
  - Function catalog 26.1–26.6: `registerUser`, `verifyKYC`, `authenticate`, `authorize`, `resetPassword`, `createPayment`, `routePayment`, `clearPayment`, `settlePayment`, `reversePayment`, `createWallet`, `internalTransfer`, `generatePOSQR`, `confirmPOSPayment`, `withdraw`, `submitPartner`, `approvePartner`, `createContract`, `rotateApiKey`, `generatePartnerReport`, `screenEntity`, `evaluateRules`, `createCase`, `reviewCase`, `freeze`, `regulatoryReport`, `liquidityReport`, `transactionReport`, `auditExport`, `kpiDashboard`.
  - SystemHeaven 8-layer mapping and HPS (High-Potential-Scale) architecture.
  - API endpoints: `/api/v1/payments`, `/api/v1/wallets/{id}/transfer`, `/api/v1/compliance/cases`, etc.

### 7. FINANCE SYSTEM GESAMTKONZEPT 26.06.2026

- **Type:** HTML
- **Attachment URLs:**
  - `https://app.devin.ai/attachments/f96e5313-abb2-417d-90e9-0d45d8554c61/FINANCE_SYSTEM_GESAMTKONZEPT_26.06.2026.html`
  - `https://app.devin.ai/attachments/d281993b-15b9-4527-9771-81f8aed50f42/FINANCE_SYSTEM_GESAMTKONZEPT_26.06.2026.html`
- **Local path:** `/home/ubuntu/attachments/20c9f03e-b746-4e5a-a2f2-2c84395efe68/FINANCE_SYSTEM_GESAMTKONZEPT_26.06.2026.html`
- **Extracted text:** `research/external/FINANCE_SYSTEM_GESAMTKONZEPT_26_06_2026.txt`
- **Key findings:** Same structure as #6, complementary variant.

### 8. Finance System Konzept 26.06.2026 by Daniel Pohl

- **Type:** HTML
- **Attachment URLs:**
  - `https://app.devin.ai/attachments/a0338d6d-620a-45a5-b70b-1376b313526f/Finance_System_Konzept_26.06.2026_by_Daniel_Pohl.html`
  - `https://app.devin.ai/attachments/7b482118-8032-4b3b-a294-1859d1293ecf/Finance_System_Konzept_26.06.2026_by_Daniel_Pohl.html`
- **Local path:** `/home/ubuntu/attachments/6444c23e-7c82-4251-b6db-15f24e46c75a/Finance_System_Konzept_26.06.2026_by_Daniel_Pohl.html`
- **Extracted text:** `research/external/Finance_System_Konzept_26_06_2026_by_Daniel_Pohl.txt`
- **Key findings:**
  - Compact version of the Finance System concept: 12 sections, project plan, architecture, data model, security, compliance, roadmap, inventory.
  - Same core entities and SystemHeaven/HPS/WALLET & POS integrations.

### 9. Finance System — Komplettes Projektkonzept 26.06.2026 by Daniel Pohl

- **Type:** HTML
- **Attachment URLs:**
  - `https://app.devin.ai/attachments/f594c14a-d8b8-460c-a111-df84958ec709/Finance+System+%3F+Komplettes+Projektkonzept+_+26.06.2026+by+Daniel+Pohl.html`
  - `https://app.devin.ai/attachments/17d0d56c-78e6-4c07-a366-3d4f5281a967/Finance+System+%3F+Komplettes+Projektkonzept+_+26.06.2026+by+Daniel+Pohl.html`
- **Local path:** `/home/ubuntu/attachments/89d42bd8-a7ea-4f08-803d-32d4dc4dfc09/Finance+System++Komplettes+Projektkonzept+_+26.06.2026+by+Daniel+Pohl.html`
- **Extracted text:** `research/external/Finance_System__Komplettes_Projektkonzept___26_06_2026_by_Daniel_Pohl.txt`
- **Key findings:** Another compact Finance System concept variant.

### 10. Projekt Komplett 26062026 Daniel Pohl

- **Type:** HTML
- **Attachment URLs:**
  - `https://app.devin.ai/attachments/8bb05f4c-fd28-469e-b651-594ee5766acb/Projekt_Komplett_26062026_Daniel_Pohl.html`
  - `https://app.devin.ai/attachments/27533ba1-e01d-4726-8657-e8a6fdb3dd1a/Projekt_Komplett_26062026_Daniel_Pohl.html`
- **Local path:** `/home/ubuntu/attachments/1103b828-dce9-473c-b51a-2968a208cd5f/Projekt_Komplett_26062026_Daniel_Pohl.html`
- **Extracted text:** `research/external/Projekt_Komplett_26062026_Daniel_Pohl.txt`
- **Key findings:**
  - Blockchain ecosystem: Wallet Concept, POS integration, Adressable Notebank (ERC-6551), Circular Economy, Smart Contracts, SystemHeaven v3.0, HPS Zero-Downfall.
  - Code snippets: `pos_connector.py`, `ResourceValueTracker.sol`, `ValueHub.sol`, `CircularEconomyOrchestrator.py`.

### 11. Komplett Concept 26-06-2026 Daniel Pohl

- **Type:** HTML
- **Attachment URLs:**
  - `https://app.devin.ai/attachments/f59c98a1-40dc-4979-b578-343e45cb46da/Komplett-Concept-26-06-2026-Daniel-Pohl.html`
  - `https://app.devin.ai/attachments/11d63026-2a01-490e-bc0e-9c783f9ee11b/Komplett-Concept-26-06-2026-Daniel-Pohl.html`
- **Local path:** `/home/ubuntu/attachments/69d12191-fbb2-4994-9f94-85174043f1a0/Komplett-Concept-26-06-2026-Daniel-Pohl.html`
- **Extracted text:** `research/external/Komplett_Concept_26_06_2026_Daniel_Pohl.txt`
- **Key findings:**
  - Combined concept of Wallet, SystemHeaven, and HPS.
  - Blackbook/Notenbank, IGOS-Scorecard, Zero-Prompt AI, live dashboards.

### 12. Projektuebersicht

- **Type:** HTML
- **Attachment URLs:**
  - `https://app.devin.ai/attachments/906278f1-392d-4799-bb13-502a5255cba7/Projektuebersicht.html`
  - `https://app.devin.ai/attachments/e8912f2e-9b81-4cc1-a526-8eabe776b9c0/Projektuebersicht.html`
- **Local path:** `/home/ubuntu/attachments/46326dd7-bf08-4cba-bd1a-c35da732fcae/Projektuebersicht.html`
- **Extracted text:** `research/external/Projektuebersicht.txt`
- **Key findings:** Project overview and cross-references.

### 13. TWIN TAXI ASSET KOMPLETTES KONZEPT 26062026

- **Type:** HTML
- **Attachment URLs:**
  - `https://app.devin.ai/attachments/edd22ac0-fc68-42f5-b4c2-6522f47ff088/TWIN_TAXI_ASSET_KOMPLETTES_KONZEPT_26062026.html`
  - `https://app.devin.ai/attachments/ded726b7-3554-44fb-b767-f19d678b892a/TWIN_TAXI_ASSET_KOMPLETTES_KONZEPT_26062026.html`
- **Local path:** `/home/ubuntu/attachments/83090785-204a-42ea-b067-cc4edb72bc60/TWIN_TAXI_ASSET_KOMPLETTES_KONZEPT_26062026.html`
- **Extracted text:** `research/external/TWIN_TAXI_ASSET_KOMPLETTES_KONZEPT_26062026.txt`
- **Key findings:**
  - 5 core modules: Valuation Engine, Trigger System, Freeze System, Cross-Connection (Fractal Mosaic), Audit System.
  - 15 databases, 6 core values, frequency-resonance model.
  - Valuation methods: Market Cap, Live Market Value, Fractal Synergy.
  - Asset Wonder Fully platform, 7-level Christmas-tree architecture, multi-tier financial infrastructure.
  - HPS and SystemHeaven mapping.
  - Python scripts: `mostvalue_freeze_system.py`, `banken_fonds_generator.py`, `cainlink_asset_generator.py`, etc.

### 14. HNOSS WEBSITE

- **Type:** HTML
- **Attachment URLs:**
  - `https://app.devin.ai/attachments/6663cda0-d09d-403e-9a8d-c54a024ce3b3/HNOSS_WEBSITE.html`
  - `https://app.devin.ai/attachments/7015c247-fadf-4d99-827c-fba0d052cdce/HNOSS_WEBSITE.html`
- **Local path:** `/home/ubuntu/attachments/39bd137e-2d04-42c1-9ea9-27b1868f4fc4/HNOSS_WEBSITE.html`
- **Extracted text:** `research/external/HNOSS_WEBSITE.txt`
- **Key findings:**
  - Hnoss Genesis Asset (HGA): RWA tokenization, ERC-1155, 347 Asset Taxis, 333+ API endpoints.
  - Wizard Zorkara Terminal (React, MetaMask, Tailwind).
  - 4-tier architecture: UI, API/Orchestration, Business Logic, Blockchain, Infrastructure.
  - PostgreSQL, Redis, Nginx, Prometheus, Grafana, Multi-Sig.

### 15. Krypto-Fiat Transformation Präsentation

- **Type:** PDF
- **Attachment URLs:**
  - `https://app.devin.ai/attachments/66e85d63-8487-4595-aa21-b60053466c24/Krypto-Fiat-Transformation-Pr%C3%A4sentation.pdf`
  - `https://app.devin.ai/attachments/218f6e8d-8055-466c-9e33-4fe166f8e1ff/Krypto-Fiat-Transformation-Pr%C3%A4sentation.pdf`
- **Local path:** `/home/ubuntu/attachments/fa79bcf9-e4f8-41fa-890b-21fd132738ac/Krypto-Fiat-Transformation-Präsentation.pdf`
- **Extracted text:** `research/external/Krypto_Fiat_Transformation_Präsentation.txt`
- **Key findings:**
  - Asset-Driven Liquidity Network.
  - System Trilogy: Wallet Concept, SystemHaven, HPS-Architecture.
  - 4 layers: Asset, Transformation, Fiat, End-user.
  - 9-step transaction flow: deposit → tokenize → state lock → oracle → compliance → LTV → settlement → fiat → audit.
  - MiCA mapping (ARTs, EMTs, CASP, Whitepaper), licensing, full-reserve model.
  - Security: State Locks, Provenance, Hardware Security, Oracles, LTV-Engine, Compliance-by-Design.

## Derived Architecture & Components

From the line-by-line analysis, the following components are implemented/integrated into the codebase:

1. **Finance System Core (`src/finance/`)**
   - `models` — domain entities from the Gesamtkonzept.
   - `identity_service` — `register_user`, `verify_kyc`, `authenticate`, `authorize`, `reset_password`.
   - `payment_engine` — `create_payment`, `route_payment`, `clear_payment`, `settle_payment`, `reverse_payment`.
   - `wallet_service` — `create_wallet`, `internal_transfer`, `generate_pos_qr`, `confirm_pos_payment`, `withdraw`.
   - `partner_service` — `submit_partner`, `approve_partner`, `create_contract`, `rotate_api_key`, `generate_partner_report`.
   - `ledger_service` — double-entry ledger with hash-chain.
   - `compliance_risk` — `screen_entity`, `evaluate_rules`, `create_case`, `review_case`, `freeze`, `regulatory_report`.
   - `reporting_service` — `liquidity_report`, `transaction_report`, `audit_export`, `kpi_dashboard`.
   - `metrics` and `valuation` — `since`, `asset_return_since`, `partner_return_since`, `market_cap`, `live_market_value`, `fractal_synergy`.

2. **Crypto-Fiat Transformation (`src/finance/crypto_fiat.py`)**
   - 9-step flow from the PDF.

3. **Settlement Pipeline (`src/finance/settlement.py`)**
   - 9-step settlement orchestration from the `Settlement+System` audit.

4. **TWIN TAXI Asset Engine (`src/finance/twin_taxi.py`)**
   - Valuation Engine, Trigger System, Freeze System, Cross-Connection, Audit System.

5. **HNOSS Compliance Portal (`src/finance/portal.py`)**
   - Access request, token confirmation, admin review, audit log, export, deletion.

6. **PNIA Infrastructure (`src/finance/infrastructure.py`)**
   - 1000-ID registry, Cloudflare Worker routing, Kong gateway, API-key generation.

7. **KDB+ / Quantum (`src/finance/kdb.py` and `src/finance/quantum.py`)**
   - `tick`, `audit_guard`, `audit_table`, `amplitude_encode`, `projection`.

8. **Atomuhr / ABC Constellation (`src/finance/atomuhr.py`)**
   - `ABC_CONSTELLATION`, `clock_step`, `harmonization_clock`.

## Note on the `since` Function

The word `since` (or `sine`) does not appear in the extracted sources. The `src/finance/since.py` module is therefore built from the well-established public-finance formula for cumulative compounded returns (see `unravel-finance/dataroom` `scripts/factsheet/metrics.py` `gross_return_by_window`: `(1.0 + w).prod() - 1.0`) and implemented as a `since` / `since_inception` / `since_date` metric with full explainability. If the exact original source function is found, it can be merged via the SOP-Deep-Research workflow.

## Compliance

- No website crawling; only local extraction and analysis were performed.
- No browser caches, cookies, or session data were extracted.
- No fabrication of source files.
- All sources are referenced by URL, local path, and extracted text path.
