# Architecture Layer Mapping — Finance System (Phase 01)

Jede Schicht ist ausschließlich mit **tatsächlich im Repository vorhandenen Dateipfaden** und deren realem Implementierungsstatus belegt (`IMPLEMENTED`, `PARTIAL`, `CONCEPT_ONLY`, `NOT_IMPLEMENTED`).

| Layer | Funktion | Nachgewiesene Implementierung (Dateipfade) | Leitprinzip | Ist-Status |
| :---: | :--- | :--- | :---: | :---: |
| **L1** | Interface / API / Ingress | `src/finance/api.py`, `src/finance/api_gateway.py`, `src/finance/webhooks.py`, `server.py` | `DENY` | `PARTIAL` (HTTP-Routen vorhanden; kein HTTP-Auth-/Rate-Limit-Middleware im Code) |
| **L2** | Identity / Authentication | `src/mesh/identity.py`, `src/finance/identity_service.py`, `src/finance/api_credentials.py` | `VERIFY` | `IMPLEMENTED` (In-Process Hash-Auth mit `secrets.compare_digest`, KYC-Stufen, Agent-Freigabe; kein externes IdP/OAuth2/mTLS-Gateway im Repo) |
| **L3** | Authorization / Policy | `src/mesh/policy_engine.py`, `src/mesh/tool_registry.py`, `src/mesh/control_plane.py`, `src/compliance/compliance_engine.py`, `src/compliance/eu_act_check.py`, `src/finance/compliance_risk.py` | `DENY` / `VERIFY` | `IMPLEMENTED` (In-Process RiskTier, Least-Privilege Tool-Allowlist, Kill-Switch, AML-Screening & Wallet-Freeze) |
| **L4** | Orchestration / Domain | `src/mesh/orchestrator.py`, `src/finance/payment_engine.py`, `src/finance/wallet_service.py`, `src/finance/settlement.py`, `src/finance/crypto_fiat.py`, `src/agentic_grid/` | `VERIFY` | `IMPLEMENTED` (Deterministische Zahlungs-, Wallet-, Settlement- & Agent-Workflows mit synthetischen Daten) |
| **L5** | Execution / Isolation | `src/compliance/guard.py`, `src/compliance/compliance_alert.py`, `tools/anchor_check.py`, `tools/decouple_check.py` | `ISOLATE` | `PARTIAL` (In-Process Write-Guard & `.read_only_mode` + L0 Core Anchor; **keine** OS-/Kernel-/Container-Egress-Sandbox im Python-Code) |
| **L6** | Persistence / Data | `src/finance/ledger_service.py`, `src/finance/models.py`, `src/finance/datapipe.py`, `src/finance/kdb.py` | `PROVE` | `PARTIAL` (In-Memory / Dateibasierte Modelle; produktive PostgreSQL/kdb+-Instanzen sind externe Dienste `REQUIRES_EXTERNAL_SERVICE`) |
| **L7** | Crypto / Integrity | `src/finance/ledger_service.py` (SHA-256), `src/chain_of_custody/custody.py` (L0–L6 Hash-Chain), `tools/anchor_check.py` (Merkle-Root), `tools/provenance.py` | `PROVE` | `IMPLEMENTED` (Deterministische SHA-256-Ketten & Merkle-Roots; HSM/KMS-Integration außerhalb Repo-Scope) |
| **L8** | Audit / Evidence | `src/mesh/explainability_ledger.py`, `src/compliance/guard.py` (`logs/write_guard_audit.jsonl`), `tools/generate_visual_trust.py`, `audit/evidence/evidence-manifest.json`, `AUDIT_SHA256SUMS.txt` | `PROVE` | `IMPLEMENTED` (Maschinenlesbare JSON-/JUnit-XML-Berichte & SHA-256-Prüfsummen; CI-Attestation erst nach GitHub-Actions-Lauf auf `main`) |
| **L9** | Visualization / Reporting | `README.md`, `docs/images/audit-seal.svg`, `docs/images/architecture-layers.svg`, `docs/assets/*.svg`, `docs/audit/VISUAL_TRUST_MASTER_FORM.md`, `audit/reports/audit-summary.md` | `PROVE` | `IMPLEMENTED` (Evidenzbasierte SVGs, Markdown-Marker-Updater & Master-Formular) |

## Zuordnung zu den 7 passiv entdeckten `hcos-rac`-Ebenen

| `hcos-rac` Layer | Komponenten | Zuordnung L1–L9 | Nachweis |
| :--- | ---: | :--- | :--- |
| `UI` | 3076 | `L1`, `L9` | `docs/hcos_rac_snapshot.json` |
| `Service` | 2216 | `L2`, `L3`, `L4`, `L7` | `docs/hcos_rac_snapshot.json` |
| `Config` | 232 | `L3`, `L5`, `L8` | `docs/hcos_rac_snapshot.json` |
| `CDC/Events` | 19 | `L4`, `L8` | `docs/hcos_rac_snapshot.json` |
| `EVM` | 8 | `L4`, `L7` (`REQUIRES_EXTERNAL_SERVICE`) | `docs/hcos_rac_snapshot.json` |
| `MCP` | 8 | `L1`, `L4` (`REQUIRES_EXTERNAL_SERVICE`) | `docs/hcos_rac_snapshot.json` |
| `PostgreSQL` | 2 | `L6` (`REQUIRES_EXTERNAL_SERVICE`, 127 Offline-Kandidaten) | `docs/hcos_rac_snapshot.json` |
