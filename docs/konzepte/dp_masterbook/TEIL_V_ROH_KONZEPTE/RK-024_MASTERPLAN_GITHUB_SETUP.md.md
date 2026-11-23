# RK-024 — MASTERPLAN_GITHUB_SETUP.md

**Typ:** .md · **Umfang:** 3,159 Wörter (~9.0 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-main(4)

---

# MASTERPLAN — GitHub-Setup, Legal-as-Code & Universal Open Compliance Tech Stack

> **Projekt:** `T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK`
> **Stand:** 2026-10-10 · **Urheber:** Daniel Pohl (EX2025D1218310)
> **Lizenz:** EUPL-1.2 / Exclusive Sole Use (siehe `LICENSE`, `PATENT.md`)
> **Quellen (4 Anhänge):**
> 1. **`GitHub Setup`** — Legal-as-Code-Blueprint (CODEX_LAW, LAW-INDEXER, CI-Gates, PDF/A-3b-Dossier, ZPO-Vorlagen, Med-Arb, IP-Clearing, Auto-Wiring-Engine)
> 2. **`blank.pdf`** — „Universal Open Compliance Tech Stack" (DTCC/EZB/BIS, ERC-3643, Besu, Cacti, OPA, OBP, Multi-Jurisdiction, RWA-Settlement)
> 3. **`GitHub - Design`** — README-Design-Module (Badges, Mermaid, Chain-of-Custody, Env-Dictionary, Quickstart, Zertifikate, Security-Matrix, Agent-Grid-Topologie)
> 4. **`GitHub einstellungen`** — GitHub-Einstellungen (Branch Protection, CODEOWNERS, Commitlint, Changesets, Patent-Header, EUPL-1.2, MCP-Patent-Bridge, Thunder/X-Ray, 3-Branch-Pipeline, Sandbox, Hash-Manifest, State-Audit, Sovereign-Gov, Cyberpunk-SVG)

---

## 0. Leitsätze

1. **Ein Masterplan, vier Quellen.** Dieser Plan konsolidiert alle vier Anhänge zu einem
   einzigen, lückenlosen Gesamtplan. Keine Einzelheit wird weggelassen; jede Quelle ist
   als eigener Teil (A–D) vollständig abgebildet.
2. **Anwendung auf dieses Projekt.** Jeder Baustein ist auf die konkrete Repository-
   Struktur gemappt: was bereits existiert (✅ angewendet), was neu angelegt wurde
   (🆕 hinzugefügt) und was als Dokumentation/Option verbleibt (📄 dokumentiert).
3. **Legal-as-Code ist das Rückgrat.** Der CODEX (Gesetz im Code) wird zeilenweise
   gehasht, merkle-verankert, per CI-Gate durchgesetzt und als PDF/A-3b-Gerichtsdossier
   mit eIDAS-Zeitstempel herausgegeben.
4. **Partnerneutralität & Nachweisbarkeit.** Kein Vendor ist strukturell erzwungen;
   jede Datei ist gehasht und indexiert; die Produktions-ID ändert sich genau dann,
   wenn sich der Inhalt ändert (siehe `docs/MASTERPLAN.md`).
5. **Keine Geheimnisse im Baum.** Tokens kommen aus der Umgebung, werden nie
   serialisiert.

---

## 1. Quellen-Übersicht (was jeder Anhang enthält)

| Anhang | Kernthema | Umfang | Status in diesem Repo |
| --- | --- | --- | --- |
| **A. GitHub Setup** | Legal-as-Code: CODEX-Gesetz, LAW-INDEXER, CI-Gates, PDF/A-3b-Dossier, ZPO-Vorlagen, Med-Arb, IP-Clearing, Auto-Wiring | 4115 Zeilen | 🆕 **neu angewendet** (dieser Plan) |
| **B. blank.pdf** | Universal Open Compliance Tech Stack: DTCC/EZB/BIS, ERC-3643, Besu, Cacti, OPA, OBP, Multi-Jurisdiction, RWA-Settlement | 38 Seiten / 5176 Zeilen | ✅ teils angewendet (`src/compliance/open_compliance/`, `deploy/besu-dev-network/`) |
| **C. GitHub - Design** | README-Design-Module: Badges, Mermaid, Chain-of-Custody, Env-Dictionary, Quickstart, Zertifikate, Security-Matrix, Agent-Grid | 513 Zeilen | ✅ angewendet (`README.md`, `docs/github/08`) |
| **D. GitHub einstellungen** | GitHub-Einstellungen: Branch Protection, CODEOWNERS, Commitlint, Changesets, Patent-Header, EUPL-1.2, MCP-Bridge, Thunder/X-Ray, 3-Branch, Sandbox, Hash-Manifest, State-Audit, Sovereign-Gov, Cyberpunk-SVG | 6525 Zeilen | ✅ angewendet (`docs/github/01–14`, `.github/CODEOWNERS`, `quality-gate.yml`) |

---

# TEIL A — Legal-as-Code (Quelle: „GitHub Setup")

> **Ziel:** Das Gesetz (CODEX) wird *im Code* geführt, zeilenweise kryptografisch
> verankert, per CI durchgesetzt und als gerichtsverwertbares PDF/A-3b-Dossier mit
> eIDAS-Zeitstempel herausgegeben. Streitfälle laufen über ein IP-Clearing-Verfahren
> und eine Med-Arb-Klausel (EUIPO-Mediation → WIPO-Schiedsgericht).

## A.1. Das Gesetz: `legal/CODEX_LAW.md`

- **Format:** Markdown-Gesetz mit **`@law`-Zeilentags**. Jede normative Zeile trägt
  am Zeilenende ein Tag der Form `@law <Artikel> <Status>`, z. B. `@law §3 active`.
- **Aufbau:** Präambel, Allgemeine Bestimmungen, IP-Clearing-Verfahren (§ 6),
  Med-Arb-Klausel (§ 6a), Schlussbestimmungen.
- **Wirkung:** Der LAW-INDEXER (A.2) liest nur `@law`-getaggte Zeilen ein und hasht
  sie. Nicht-getaggte Zeilen sind Kommentar/Erklärung und werden nicht verankert.
- **Änderungsdisziplin:** Jede Änderung an einer `@law`-Zeile ändert den Merkle-Root
  und damit die `PRODUCTION_ID`. Das ist gewollt: das Gesetz ist Teil der
  Produktions-Identität.

### A.1.1. § 6 — IP-Clearing-Verfahren (Kern)

1. **Auslöser:** Ein Verdacht auf IP-Kollision (Marken, Patente, Urheberrecht) wird
   als *Clearing-Fall* eröffnet (`tools/ip_clearing.py open`).
2. **Quarantäne:** Der betroffene Code-Pfad wird in `dist/clearing_cases/<case-id>/`
   isoliert; ein `case.json` mit Status `OPEN` wird angelegt.
3. **Merge-Sperre:** Solange ein Fall `OPEN` ist, blockiert das CI-Gate
   `clearing-gate.yml` das Mergen in `main` (siehe A.5.2).
4. **Prüfung:** Der Fall wird gegen EUIPO/WIPO/EPO-Register geprüft (manuell oder
   über die MCP-Patent-Bridge, Teil D.8).
5. **Abschluss:** `tools/ip_clearing.py close <case-id> --resolution <cleared|removed|licensed>`
   setzt den Status auf `CLOSED` und speichert die Begründung. Erst dann ist ein Merge
   wieder möglich.

### A.1.2. § 6a — Med-Arb-Klausel (Streitbeilegung)

- **Stufe 1 — Mediation:** EUIPO Mediation Centre (oder UPC PMAC), Frist **60 Tage**.
- **Stufe 2 — Schiedsgericht:** WIPO Expedited Arbitration, wenn Mediation
  ergebnislos bleibt.
- **Schiedsort:** Frankfurt am Main (DE) oder Alicante (ES).
- **Anwendbares Recht:** Deutsches Recht (IHRG/UN-Übereinkommen für Schiedsgerichts-
  klauseln).
- **Vorläufiger Rechtsschutz:** Ausdrücklich **ausgenommen** (Carve-out) — Parteien
  können jederzeit vor staatliche Gerichte auf einstweiligen Rechtsschutz gehen.
- **Sprache:** Deutsch (mit englischer Übersetzung für WIPO).

## A.2. LAW-INDEXER: `tools/law_tracer.py`

- **Eingabe:** `legal/CODEX_LAW.md` (und optional weitere `@law`-Dateien).
- **Verarbeitung:**
  1. Liest alle Zeilen, filtert `@law`-getaggte Zeilen.
  2. Berechnet **pro Zeile** einen SHA-256-Hash (über den normativen Text ohne Tag).
  3. Baut einen **deterministischen Merkle-Baum** über die Zeilen-Hashes
     (Sortierung: Dateipfad → Zeilennummer; ungerade Ebene: letztes Blatt dupliziert).
  4. Leitet den **Merkle-Root** ab.
- **Ausgabe:** `dist/law-registry.json` mit:
  - `generated_at`, `source_files[]`
  - `lines[]`: `{ file, line_no, article, status, text, sha256 }`
  - `merkle_root`
  - `law_hash` (Kurzform: `LAW-<merkle[:12]>`)
- **CLI:**
  - `python tools/law_tracer.py` — Registry erzeugen.
  - `python tools/law_tracer.py --check` — prüfen, ob `dist/law-registry.json` aktuell
    ist (bricht ab, wenn nicht).
  - `python tools/law_tracer.py --verify <merkle_root>` — gegen einen erwarteten Root
    prüfen.

## A.3. PDF/A-3b-Gerichtsdossier: `tools/generate_legal_pdf.py`

- **Zweck:** Erzeugt ein **PDF/A-3b**-konformes Gerichtsdossier, das den CODEX, die
  LAW-Registry und den eIDAS-Zeitstempel als *Associated Files* einbettet — damit das
  Dossier gerichtsverwertbar und lückenlos nachvollziehbar ist.
- **Stack:** `WeasyPrint` (HTML→PDF) + `pikepdf` (PDF/A-3b-Verifikation &
  Associated-File-Einbettung).
- **Inhalt:**
  1. Deckblatt (Produktions-ID, Merkle-Root, Zeitstempel).
  2. Volltext des CODEX (mit `@law`-Tags).
  3. LAW-Registry-Tabelle (Zeile, Artikel, Status, SHA-256).
  4. ZPO-Beweisvorlagen (A.4).
  5. Med-Arb-Klausel (A.1.2).
- **Associated Files (PDF/A-3b):**
  - `law-registry.json` (maschinenlesbare LAW-Registry).
  - `timestamp.tsr` (eIDAS RFC 3161 Zeitstempel-Token, s. A.5.3).
- **CLI:** `python tools/generate_legal_pdf.py --out dist/legal_dossier.pdf`

## A.4. ZPO-Beweisvorlagen: `legal/ZPO_Beweisvorlagen.md`

Vorlagen für die gerichtliche Nutzung (deutsches Zivilprozessrecht):

| Vorlage | Norm | Zweck |
| --- | --- | --- |
| **Beweisfestigungsverfahren** | § 371a ZPO | Vorgerichtliche Beweissicherung des Code-Stands (Merkle-Root + Zeitstempel). |
| **Urkundenbeweis** | § 371 ZPO | Das PDF/A-3b-Dossier als Urkunde; Associated Files als Bestandteile. |
| **Vergleich / Beweisantrag** | § 402 ZPO | Beweisantrag auf Urkundenvorlage / Augenschein. |
| **Urheberrecht** | § 10 UrhG | Namensnennungsrecht; „Creation by Daniel Pohl" als Urhebernachweis. |
| **eIDAS-Zeitstempel** | eIDAS Art. 41/42 | Qualifizierter elektronischer Zeitstempel als Beweismittel. |
| **Beweisantrag (Muster)** | — | Fertiges Muster für den Antrag auf Beweiserhebung. |

## A.5. CI-Gates & Release-Workflow

### A.5.1. `verify-laws.yml` — LAW-Integrität (pro PR/Push)

- **Trigger:** `pull_request`, `push` (main).
- **Schritte:**
  1. `python tools/law_tracer.py --check` — LAW-Registry aktuell?
  2. **Untagged-Source-Check:** Jede neue/geänderte Quelldatei (`.py`, `.ts`, `.js`,
     `.sol`, `.rego`, …) muss entweder einen IP-Header (Teil D.5) tragen **oder** in
     einer Whitelist stehen. Andernfalls: **Fail** (blockiert den Merge).
  3. `python tools/law_tracer.py --verify <erwarteter_root>` (optional, bei Release).

### A.5.2. `clearing-gate.yml` — IP-Clearing-Sperre (pro PR)

- **Trigger:** `pull_request`.
- **Logik:**
  1. `python tools/ip_clearing.py list --json` — offene Fälle lesen.
  2. Wenn ≥ 1 Fall `OPEN` ist: **Fail** mit Hinweis auf die Fall-IDs.
  3. Zusätzlich: Wenn der PR einen Pfad berührt, der in einem `OPEN`-Fall
     quarantäniert ist: **Fail** (doppelte Sperre).

### A.5.3. `generate-dossier.yml` — Dossier-Release (on tag / dispatch)

- **Trigger:** `push` (tags `v*`), `workflow_dispatch`.
- **Schritte:**
  1. LAW-Registry erzeugen (`law_tracer.py`).
  2. **eIDAS-Zeitstempel** über `freetsa.org` (RFC 3161) für den Merkle-Root holen →
     `dist/timestamp.tsr`.
  3. PDF/A-3b-Dossier erzeugen (`generate_legal_pdf.py`), `law-registry.json` +
     `timestamp.tsr` als Associated Files einbetten.
  4. **Release-Asset-Upload** (`softprops/action-gh-release`):
     `legal_dossier.pdf`, `law-registry.json`, `timestamp.tsr`.

## A.6. IP-Clearing: `tools/ip_clearing.py`

- **Speicherort:** `dist/clearing_cases/<case-id>/case.json`.
- **Fall-Struktur:**
  ```json
  {
    "case_id": "CLR-2026-0001",
    "status": "OPEN",            // OPEN | CLOSED
    "opened_at": "2026-10-10T00:00:00Z",
    "closed_at": null,
    "subject": "Marken-Kollision: <Name>",
    "paths": ["src/..."],        // quarantänierte Pfade
    "registry_check": "EUIPO",   // EUIPO | WIPO | EPO
    "resolution": null,          // cleared | removed | licensed
    "notes": ""
  }
  ```
- **CLI:**
  - `python tools/ip_clearing.py open --subject "..." --paths src/foo --registry EUIPO`
  - `python tools/ip_clearing.py list [--json]`
  - `python tools/ip_clearing.py close <case-id> --resolution cleared --notes "..."`
  - `python tools/ip_clearing.py verify` — bricht ab, wenn `OPEN`-Fälle existieren
    (wird von `clearing-gate.yml` aufgerufen).

## A.7. Auto-Discovery & Auto-Wiring Engine (TypeScript)

- **Zweck:** Entdeckt zur Laufzeit verfügbare Connectoren (z. B. OBP, EUIPO, DTCC-
  Adapter), importiert sie dynamisch, validiert sie per **Zod** und fällt bei
  Fehlschlag auf Fallback-Connectoren zurück.
- **Kern-Interface:**
  ```ts
  interface IAutoDiscoveredConnector {
    readonly id: string;
    readonly capabilities: string[];
    discover(): Promise<ConnectorDescriptor>;
    validate(input: unknown): boolean;   // Zod-Schema
    invoke(input: unknown): Promise<unknown>;
  }
  ```
- **Klasse `AutonomousWiringEngine`:**
  - `register(connector)` / `discoverAll()` (dynamischer `import()`).
  - `wire(task)` — wählt den besten Connector (Capability-Matching), validiert per
    Zod, ruft auf; bei Fehler → nächster Fallback.
  - **Fallback-Connectoren:** `NoopConnector`, `CachedConnector`, `ManualReviewConnector`.
- **Ort:** `src/autowiring/` (TypeScript, eigenständig; `package.json` + `tsconfig.json`).

---

# TEIL B — Universal Open Compliance Tech Stack (Quelle: „blank.pdf")

> **Ziel:** Ein offener, institutionenübergreifender Compliance-Stack, der
> Finanz-Settlement (DTCC/EZB/BIS), Tokenisierung (ERC-3643), Blockchain (Besu/Cacti),
> Policy-Enforcement (OPA), Identität (AnonCreds/Aries/OWF) und Multi-Jurisdiction-
> Compliance (200+ Jurisdiktionen) verbindet.

## B.1. Institutionen-Mapping

| Institution | Bausteine | Rolle |
| --- | --- | --- |
| **DTCC** | DTC, NSCC, FICC; T+1; API Marketplace; Integrated Delivery Framework; SAC; ACATS/ALERT/ClaimConnect | US-Clearing & Settlement. |
| **EZB (ECB)** | TARGET Services: T2, T2S, TIPS, ECMS; ESMIG-Gateway; SWIFT/SIA-Colt NSPs; A2A/U2A | Euro-Wholesale-Zahlungsverkehr. |
| **BIS** | Nexus, Mariana/Agorá, Tourbillon; **Unified Ledger** (Wholesale-CBDC + tokenized deposits + tokenized RWA, atomares DvP/PvP) | Internationale Währungs- & Ledger-Infrastruktur. |

## B.2. Tokenisierung: ERC-3643 RWA

- **Verträge:** `OpenComplianceRWAToken`, `ERC3643CompliantRWA` + `SimpleIdentityRegistry`.
- **Deploy:** Foundry-Skript; Dev-Key `0xc8850000…0000`; Investor
  `0x70997970C51812dc3A010C7d01b50e0d17dc79C8`.
- **Repo-Ort:** `deploy/besu-dev-network/contracts/` (vorhanden: `RegulatedRWAToken.sol`).

## B.3. Blockchain-Dev-Netz: Hyperledger Besu + Blockscout

- **docker-compose:** `deploy/besu-dev-network/docker-compose.yml`.
- **Chain ID:** `1337`; **Ports:** `8545` (JSON-RPC), `8546` (WS), `4000` (Blockscout).
- **RPC:** `http://localhost:8545`; **Explorer:** `http://localhost:4000`.

## B.4. ISO 20022 → FINOS CDM → Besu Settlement Bridge

- **Python-Modul:** `src/compliance/open_compliance/iso20022_bridge.py`.
- **Fluss:** `pacs.008` (ISO 20022) → **FINOS CDM** (Common Data Model) → Besu-
  Settlement (atomares DvP).

## B.5. Orchestrierung: Hyperledger Cacti

- **Brücke:** `CactiSupplyChainBridge` — orchestriert Cross-Chain-/Cross-Ledger-
  Transaktionen.

## B.6. 3-Säulen-Compliance-Trust-Engine

| Säule | Technologie | Funktion |
| --- | --- | --- |
| **1. Daten** | FINOS CDM / DRR | Gemeinsames Datenmodell, Data Reference Registry. |
| **2. Identität** | AnonCreds / Aries / OWF | Verifiable Credentials, ZK-Prüfung. |
| **3. Enforcement** | OPA / ERC-3643 | Policy-Entscheidung + on-chain Compliance. |

## B.7. UniversalComplianceTrustEngine

- **eIDAS 2.0 ZK-KYC:** Zero-Knowledge-KYC über eIDAS 2.0.
- **MiCA/DORA:** Schwellenwert **1 Mio. EUR**.
- **FinCEN Travel Rule:** Durchsetzung der Travel Rule.

## B.8. Open Supply Game Changer

- **4 Säulen** + `OpenSupplyGameChangerEngine`.
- **Decoupled Compliance & Engine Provider:** `StandaloneModuleEngine` — **keine
  Banklizenz** erforderlich.
- **SupplyComplianceTrustModule:** Zoll-/LEI-/HS-Code-Dual-Use-/MiCA-Prüfungen,
  signierte **Trust Receipts**.

## B.9. Marketplace & Trademark

- **`IntegratedTradeEngine`:** EUIPO/WIPO-Prüfungen, `pacs.008`-Generierung.
- **`W3CTrademarkEngine`:** W3C-Trademark-Credential-Service,
  `EcdsaSecp256k1Signature2019`, Tamper-Erkennung.

## B.10. Open Source Jurisdiction

- **`OpenSourceJurisdictionEngine`:** GS1 Digital Link, DCSA eBL v2/v3, W3C-VC-Hash.
- **Microservice `OpenSourceJurisdictionPipeline`:** Express-Server, Multi-Stage-
  Dockerfile `node:20-alpine`, docker-compose Port `8080`, `/healthz`.

## B.11. Multi-Jurisdiction Engine (200+ Jurisdiktionen)

- **Interface:** `IJurisdictionModule`; **Module:** `EU_DE`, `US_NY`, `SG`.
- **Registry:** `Map<string, IJurisdictionModule>`.
- **Aggregierter Proof-Hash:** **all-or-nothing** (alle Jurisdiktionen müssen
  bestehen).
- **Repo-Layout `jurisdiction-matrix-repo`:** `policies/EU_DE/policy.rego` etc.
- **Repo-Ort:** `src/compliance/open_compliance/jurisdiction_pipeline.py`.

## B.12. OPA Rego Policy: `trade_compliance.rego`

- **Package:** `supplychain.compliance`; **Rego v1** (`import rego.v1`).
- **Default deny.**
- **Regeln:** Trademark, LEI, Nice-Klasse, Dual-Use (HS `8401`/`9030`), eIDAS
  (> 100.000 EUR).

## B.13. AnonCreds ZK-Predicate-Verifikation

- **`AnonCredsZkService`:** CL-Signatur-Suite.
- **GE-Predicate:** `isoAuditScore >= 90`.

## B.14. RWA-Supply-Chain-Settlement: `RwaSupplyChainSettlement.sol`

- **Escrow** + **ecrecover**-verifizierte Pipeline-Settlement.

## B.15. End-to-End-Integrationstest

- Vollständiger Test: `pacs.008` → CDM → Besu → Settlement → Trust Receipt.

## B.16. URL-/Repository-Tabelle (Auszug)

| Baustein | Quelle |
| --- | --- |
| OPA | openpolicyagent.org |
| Cosign / Sigstore | sigstore.dev |
| AnonCreds | hyperledger.github.io/anoncreds |
| DCSA (eBL) | dcsa.org |
| TradeTrust | tradetrust.io |
| FINOS CDM / DRR | finos.org |
| Open Bank Project | openbankproject.com |
| ISO 20022 | iso20022.org |
| Hyperledger Besu / Cacti / Fabric | hyperledger.org |
| ILP | interledger.org |
| Aries / OWF | aries.dev / trustoverip.org |
| W3C (VC) | w3.org |
| EUIPO Dev Portal | euipo.europa.eu |
| GS1 (Digital Link) | gs1.org |
| LiteLLM / Dify / PyKX / Mirador | (LLM-/Research-Tooling) |

## B.17. „Iceberg"-Architektur-Metapher

- **Über Wasser:** API, UI, Compliance-Gates.
- **Unter Wasser:** Ledger, Identität, Policy-Engine, Settlement, Jurisdiction-Matrix.
- Der sichtbare Teil ist klein; die Compliance- und Settlement-Infrastruktur trägt
  das System.

---

# TEIL C — README-Design-Module (Quelle: „GitHub - Design")

> **Ziel:** Das README wird zu einer interaktiven, visuell reichen Zentrale.

## C.1. Module (alle im `README.md` / `docs/github/08` umgesetzt)

| Modul | Inhalt |
| --- | --- |
| **Badges** | Interaktive Badge-Suiten (License, Status, eIDAS, CI). |
| **Mermaid-Diagramme** | Architektur-, Datenfluss- und Layer-Diagramme. |
| **Chain-of-Custody-Matrix** | Six-Layer Chain of Custody (siehe `README.md`). |
| **Env-Variable-Dictionary** | Vollständiges `.env`-Dictionary. |
| **Quickstart** | One-Liner-Bootstrap + lokale Verifikation. |
| **Compliance-Attestation** | Konformitäts-Nachweise (EU AI Act, eIDAS). |
| **Interaktive Module** | Ausklappbare `<details>`-Sektionen. |
| **Zertifizierungs-Siegel** | ISO/eIDAS/Patent-Siegel. |
| **Security-Matrix** | Threat-Model & Security-Boundaries. |
| **Agent-Grid-Topologie** | 6×111 Agentic-Grid-Visualisierung. |
| **Repository-Statistiken** | Datei-/Zeilen-/Wort-Statistiken (aus `docs/index.json`). |

---

# TEIL D — GitHub-Einstellungen (Quelle: „GitHub einstellungen")

> **Ziel:** Vollständige GitHub-Governance: Branch Protection, CODEOWNERS,
> Conventional Commits, Releases, IP-Schutz, Supply-Chain-Security, Visualisierung,
> Tooling, Infrastruktur, Audit.

## D.1. Branch Protection & Rulesets

- **Require review from Code Owners**, **Require signed commits**, **Restrict pushes**.
- **Sammel-Status-Check:** `Quality Gate: All Checks Passed` (Job-Gruppierung).
- **Repo-Ort:** `.github/workflows/quality-gate.yml` (Job `all-checks-passed`),
  `docs/GITHUB_BRANCH_PROTECTION.md`, `docs/github/02`.

## D.2. CODEOWNERS (Monorepo)

- **Last Match Wins**; Standard-Fallback `* @EU-UNION-AI-PACT`.
- **Kategorien:** Infrastruktur/CI, Frontend, Backend, Sicherheit/Compliance,
  Legal/IP, Docs.
- **Validierung:** `mszostok/codeowners-validator` (CI + pre-commit + Husky).
- **Repo-Ort:** `.github/CODEOWNERS`, `docs/github/03`.

## D.3. Conventional Commits & Commitlint

- **Commitlint** im Root; `@commitlint/config-conventional`.
- **Scopes** auf Monorepo-Packages begrenzt (dynamisch aus `apps/`/`packages/`).
- **Husky `commit-msg`-Hook.**
- **Repo-Ort:** `docs/github/04`.

## D.4. Releases: Changesets & Semantic Release

- **Changesets** (empfohlen): PR-basiert, `.changeset/*.md`, `changesets/action`.
- **Semantic Release** (Alternative): `multi-semantic-release`, rein aus Commits.
- **`updateInternalDependents`:** `patch` | `out-of-range` | `always`.
- **`fixed` / `linked`** Packages.
- **Repo-Ort:** `docs/github/04`.

## D.5. IP- & Patentschutz

- **Dateien:** `LICENSE`/`LICENSE.md`, `PATENT.md`, `NOTICE.md`.
- **Dateikopf-Header:** sprachen-spezifisch (C-Style `/* */`, Hash `#`, SQL `--`,
  HTML `<!-- -->`); Kern-String `PROPRIETARY & PATENTED TECHNOLOGY` bzw.
  `Creation by Daniel Pohl` + `EUPL-1.2`.
- **CI:** `verify-patent-header.yml` (prüft neue/geänderte Dateien per `git diff`).
- **Dual-Licensing / Defensive Publishing / Apache-2.0-Patentklausel.**
- **Repo-Ort:** `PATENT.md`, `LICENSE`, `docs/github/05`.

## D.6. Supply-Chain-Security (3 Säulen)

1. **Lokale Validierung:** Header, CODEOWNERS, Conventional Commits, Husky.
2. **Kryptografische Zertifizierung:** Signed Commits (GPG/SSH), Sigstore/Cosign
   Attestation, SLSA Provenance, SBOM (SPDX/CycloneDX).
3. **Normen & Rechtsgutachten:** WIPO/Copyright Deposit, ISO 27001, eIDAS 2.0,
   EU AI Act, Patent & Prior Art.
- **Repo-Ort:** `docs/github/06`.

## D.7. Lightning Power-Button (interaktive Komponente)

- React/Tailwind; Web-Audio-Synthesizer (zap/charge/overcharge); Partikel-Physik;
  SVG-Electric-Arcs; 4 Varianten (cyberpunk/voltage/turbo/patent).
- **Repo-Ort:** `docs/github/07`.

## D.8. MCP-Patent-Bridge (EPO/EUIPO/USPTO/WIPO)

- **MCP-Server** `ip-office-mcp-bridge` (TypeScript, `@modelcontextprotocol/sdk`).
- **Tools:** `search_prior_art` (EPO OPS), `submit_patent_draft` (ST.96/ST.36 XML).
- **Auth:** eIDAS/QES; **Einbindung** in `claude_desktop_config.json`.
- **Repo-Ort:** `docs/github/05` (Abschnitt MCP).

## D.9. Thunder-Config & Verblitzungs-Engine

- **`thunder.config.json`:** `verblitzt`, `verthundert`, `voltageLevel`, `mode`,
  `automation` (terminalFlash, thunderSoundOnCommit, eIDASRFC3161Timestamp,
  sigstoreProvenance, mcpPatentBridgeSync).
- **CLI:** `bin/thunder.js`; **Husky pre-commit**; **CI** `thunder.yml`.
- **Repo-Ort:** `docs/github/10`.

## D.10. X-Ray Layer Inspector (Permanent First Mode)

- **Schichten-Durchleuchtung:** LEVEL_0_OWNERSHIP_CORE → LEVEL_1_LEGAL_PATENTS_EIDAS
  → LEVEL_2_MONOREPO_PACKAGES → LEVEL_3_PARTNER_CLEARANCES.
- **`executionPriority: PERMANENT_FIRST_MODE`** — Eigentum hat höchste Priorität.
- **CLI:** `bin/xray-inspector.js`; **CI** `xray-first-mode.yml`.
- **Repo-Ort:** `docs/github/12`.

## D.11. 3-Branch-Pipeline (Production / Security / Test)

- **Ableger:** `production` (immutable), `security-pipeline` (eIDAS + SLSA L3),
  `test-lab` (Sandbox).
- **Sync:** `bin/sync-branches.js` (Test → Security → Production).
- **CI:** `3-branch-pipeline.yml`.
- **Repo-Ort:** `docs/github/13`.

## D.12. Sandbox-Constellation (3 Tiers)

- **Tier 1:** HPC/GPU (Proxmox/Scaleway), Bare-Metal.
- **Tier 2:** Government/Sovereign (EU, BSI, eIDAS), Read-Only-Audit.
- **Tier 3:** Defense/Alliance (Pentagon/NATO), Clearance Level 3.
- **CLI:** `bin/sandbox-router.js`.
- **Repo-Ort:** `docs/github/13`.

## D.13. Kryptografisches Hash-Manifest (IP-Integrität)

- **`ip-manifest.json`:** SHA-256-Hashes aller Module, Tools, URLs/Endpoints;
  **Root-Merkle-Hash**.
- **CLI:** `bin/generate-ip-hashes.js`; **CI** `verify-hashes.yml` (Tamper-Detection).
- **Runtime-Verifikation:** `verifyRuntimeModule()`.
- **Repo-Ort:** `docs/github/14`.

## D.14. Staatliches Audit & Sovereign Government

- **Audit-Paket:** `bin/request-state-audit.js` → `dist/state-audit-request.json`.
- **Kanäle:** EU-Kommission/InvestEU, BSI, WIPO/EPO/EUIPO.
- **Sovereign-Gov-README** + **CI** `government-secure.yml`.
- **Immutable Archival Stack:** GitHub-Arctic-Code-Vault, Arweave, IPFS, Software
  Heritage (SWHID), eIDAS WORM (RFC 3161).
- **Repo-Ort:** `docs/github/14`.

## D.15. Cyberpunk-SVG-Design-System („Cyber Cyphen")

- **Native SVGs** (keine Binär-Bilder): Neon-Glow, Grid, Scanlines.
- **Layer-Modell:** Ebene 0 (Root/Docs), Ebene 1 (UI/Core), Ebene 2 (Data/State).
- **Repo-Ort:** `docs/github/09` (Treemap) + SVG-Banner.

---

# TEIL E — Anwendung auf dieses Projekt (Ist-Zustand)

## E.1. Bereits angewendet (✅)

| Baustein | Ort im Repo |
| --- | --- |
| CODEOWNERS (themenbasiert) | `.github/CODEOWNERS` |
| Quality-Gate + Sammel-Check | `.github/workflows/quality-gate.yml` |
| Branch-Protection-Doku | `docs/GITHUB_BRANCH_PROTECTION.md`, `docs/GITHUB_SETTINGS_PLAYBOOK.md` |
| GitHub-Einstellungen (14 Teile) | `docs/github/01–14` + `docs/github/README.md` |
| README-Design-Module | `README.md` (Badges, Mermaid, Chain-of-Custody, Env-Dictionary, Quickstart, …) |
| Open Compliance Stack | `src/compliance/open_compliance/` (cdm, gate, iso20022, jurisdiction, product_id, tech_stack) |
| Besu-Dev-Netz + RWA-Vertrag | `deploy/besu-dev-network/` (docker-compose, `RegulatedRWAToken.sol`) |
| Patent-/Lizenz-Dateien | `PATENT.md`, `LICENSE` |
| System-Konstitution | `SYSTEM_CONSTITUTION.md` |
| Provenance / Produktions-ID | `tools/provenance.py`, `PRODUCTION_ID.json`, `docs/PROVENANCE.md` |
| Indexierung | `tools/index_builder.py`, `docs/INDEX.md` |
| EU-AI-Act-Check | `src/compliance/eu_act_check.py` |

## E.2. Neu hinzugefügt durch diesen Masterplan (🆕)

| Baustein | Ort im Repo |
| --- | --- |
| **CODEX-Gesetz** | `legal/CODEX_LAW.md` |
| **ZPO-Beweisvorlagen** | `legal/ZPO_Beweisvorlagen.md` |
| **LAW-INDEXER** | `tools/law_tracer.py` |
| **IP-Clearing** | `tools/ip_clearing.py` |
| **PDF/A-3b-Dossier** | `tools/generate_legal_pdf.py` |
| **CI: verify-laws** | `.github/workflows/verify-laws.yml` |
| **CI: clearing-gate** | `.github/workflows/clearing-gate.yml` |
| **CI: generate-dossier** | `.github/workflows/generate-dossier.yml` |
| **Auto-Wiring-Engine** | `src/autowiring/` (TypeScript) |

## E.3. Als Dokumentation/Option verbleibend (📄)

| Baustein | Hinweis |
| --- | --- |
| Thunder-Config / X-Ray / 3-Branch / Sandbox / Hash-Manifest / State-Audit / Sovereign-Gov | In `docs/github/10–14` vollständig dokumentiert; Implementierung optional (Monorepo-Tooling). |
| MCP-Patent-Bridge | In `docs/github/05` dokumentiert; Implementierung als separater MCP-Server. |
| Lightning Power-Button | In `docs/github/07` dokumentiert (React-Komponente). |
| Cyberpunk-SVG | In `docs/github/09` dokumentiert. |

---

# TEIL F — Roadmap & Nächste Schritte

## F.1. Sofort (dieser Plan)

- [x] Masterplan-Dokument (diese Datei).
- [x] `legal/CODEX_LAW.md` (Gesetz + § 6 Clearing + § 6a Med-Arb).
- [x] `legal/ZPO_Beweisvorlagen.md`.
- [x] `tools/law_tracer.py` (LAW-INDEXER).
- [x] `tools/ip_clearing.py` (IP-Clearing).
- [x] `tools/generate_legal_pdf.py` (PDF/A-3b-Dossier).
- [x] `.github/workflows/verify-laws.yml`.
- [x] `.github/workflows/clearing-gate.yml`.
- [x] `.github/workflows/generate-dossier.yml`.
- [x] `src/autowiring/` (Auto-Wiring-Engine, TypeScript).

## F.2. Als Nächstes empfohlen

1. **LAW-Registry in die Produktions-ID einbinden:** `tools/provenance.py` soll
   `dist/law-registry.json` in den Merkle-Root aufnehmen, damit Gesetzesänderungen
   die `PRODUCTION_ID` ändern.
2. **eIDAS-Zeitstempel in CI aktivieren:** `generate-dossier.yml` bei jedem Release-
   Tag ausführen; `timestamp.tsr` als Release-Asset.
3. **MCP-Patent-Bridge implementieren:** Separater TypeScript-MCP-Server
   (`ip-office-mcp-bridge`) für EPO/EUIPO/USPTO/WIPO.
4. **OPA-Policies in CI:** `trade_compliance.rego` per `opa test` in
   `quality-gate.yml` einbinden.
5. **Multi-Jurisdiction-Matrix ausbauen:** `policies/<JURISDICTION>/policy.rego`
   für weitere Jurisdiktionen (US_NY, SG, …).

## F.3. Risiken & Gegenmaßnahmen

| Risiko | Gegenmaßnahme |
| --- | --- |
| LAW-Registry veraltet | `verify-laws.yml` blockiert Merge bei `--check`-Fehler. |
| Offener IP-Clearing-Fall | `clearing-gate.yml` blockiert Merge, bis Fall `CLOSED`. |
| PDF/A-3b-Verifikation schlägt fehl | `pikepdf`-Check in `generate_legal_pdf.py`; CI-Asset-Upload nur bei Erfolg. |
| Zeitstempel-Dienst (freetsa.org) down | Fallback: lokalen RFC 3161-TSA; Retry-Logik im Workflow. |
| TypeScript-Engine ohne Node-Toolchain | `src/autowiring/` eigenständig; eigener `package.json` + `tsconfig.json`; CI-Option. |

---

## Anhang: Datei-Map (Gesamt)

```
legal/
  CODEX_LAW.md                 # 🆕 Gesetz mit @law-Tags, § 6 Clearing, § 6a Med-Arb
  ZPO_Beweisvorlagen.md        # 🆕 ZPO/eIDAS-Beweisvorlagen
tools/
  law_tracer.py                # 🆕 LAW-INDEXER -> dist/law-registry.json
  ip_clearing.py               # 🆕 IP-Clearing -> dist/clearing_cases/
  generate_legal_pdf.py        # 🆕 PDF/A-3b-Gerichtsdossier
  provenance.py                # ✅ Produktions-ID / Merkle-Root
  index_builder.py             # ✅ Indexierung
.github/workflows/
  quality-gate.yml             # ✅ Quality-Gate + Sammel-Check
  verify-laws.yml              # 🆕 LAW-Integrität + Untagged-Source-Check
  clearing-gate.yml            # 🆕 IP-Clearing-Sperre
  generate-dossier.yml         # 🆕 Dossier-Release + eIDAS-Zeitstempel
src/
  compliance/open_compliance/  # ✅ Open Compliance Stack (blank.pdf)
  autowiring/                  # 🆕 Auto-Wiring-Engine (TypeScript)
deploy/
  besu-dev-network/            # ✅ Besu + Blockscout + RWA-Vertrag
docs/
  MASTERPLAN_GITHUB_SETUP.md   # 🆕 Dieser Masterplan
  MASTERPLAN.md                # ✅ Konsolidierungs-Masterplan
  github/01–14                 # ✅ GitHub-Einstellungen + Design
  GITHUB_BRANCH_PROTECTION.md  # ✅
  GITHUB_SETTINGS_PLAYBOOK.md  # ✅
README.md                      # ✅ Design-Module
PATENT.md / LICENSE            # ✅ IP-Dateien
SYSTEM_CONSTITUTION.md         # ✅
```


---
*RK-024 · Teil V · Beginn S. 1146*
