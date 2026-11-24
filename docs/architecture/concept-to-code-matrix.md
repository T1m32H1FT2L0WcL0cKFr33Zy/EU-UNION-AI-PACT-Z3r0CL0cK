# Concept-to-Code Architecture Matrix (Konzepte 01–27 & TEIL XI)

> **Principle:** *„Es wird nichts erfunden, nichts als Platzhalter gesetzt und nichts ausgefüllt, nur damit eine Liste länger wirkt — die Zahlen ehrlich.“* (Konzept 21 · aligned with `DENY → VERIFY → ISOLATE → PROVE`)

Diese Matrix verknüpft alle **27 kuratierten Volltext-Konzepte** ([docs/konzepte/](../konzepte/INDEX.md) & [DP MASTERBOOK](../konzepte/dp_masterbook/MASTERPLAN.md)) sowie die Repo-Konzepte (`TEIL XI`) transparent mit ihrer realen Code-, API- und Test-Abdeckung im Repository.

---

## 1. Kern-Finanz-, Compliance- & Infrastruktur-Konzepte

| # | Konzept | Konzept-Dokument | Implementierte Module / APIs | Verifikation / Status |
|---|---|---|---|---|
| 01 | **PNIA / PNAI** — State-0-Compliance, DORA, EBSI | [01-PNIA-PNAI](../konzepte/01-PNIA-PNAI-Souveraene-Digitale-Infrastruktur.md) | `src/compliance/`, `src/mesh/`, `tools/anchor_check.py`, `src/finance/access_points.py` | **IMPLEMENTED** (`anchor_check`, `eu_act_check`, `tests/security/`) |
| 02 | **Finance System** — Gesamtkonzept (24 Kapitel) | [02-Finance-System](../konzepte/02-Finance-System-Gesamtkonzept.md) | `src/finance/api.py`, `payment_engine.py`, `wallet_service.py`, `settlement.py`, `kdb.py`, `open_banking_platform.py` | **IMPLEMENTED** (`tests/test_wave1_fixes.py`, `tests/test_concept_modules.py`) |
| 03 | **Krypto-Fiat-Transformation** („digitale Notendruckerei“) | [03-Krypto-Fiat](../konzepte/03-Krypto-Fiat-Transformation.md) | `src/finance/settlement.py`, `src/finance/payment_engine.py`, `src/finance/nexus_eur.py` | **IMPLEMENTED (Core Layer)** — externe Bank-/Lizenz-Anbindung konzeptionell |
| 04 | **Kassen-Konzept (POS)** — SHA-256-Beleg & Circulations Network | [04-Kassen-Konzept](../konzepte/04-Kassen-Konzept-POS.md) | `src/finance/pos_circulations.py`, `POST /pos/receipts`, `GET /pos/kassensturz` | **IMPLEMENTED** (`test_konzept04_*`) |
| 05 | **Blockchain Compliance by Design** — NEXUS-EUR & Atomic Swap | [05-Blockchain-Compliance](../konzepte/05-Blockchain-Compliance-by-Design.md) | `src/finance/nexus_eur.py`, `POST /nexus/valuations` (`DeterministicValuationEngine`, `LOCKED`-Guard) | **IMPLEMENTED** (`test_konzept05_*`) |
| 06 | **RWA „Asset Taxi“** (`AssetTaxiToken` / `ATAT`) | [06-RWA-Asset-Taxi](../konzepte/06-RWA-Asset-Taxi-Financestructur.md) | `src/finance/asset_taxi.py`, `GET /rwa/taxi/status` | **IMPLEMENTED** (`test_konzept06_*`) |
| 07 | **Building Concept** — Coins, Booklets & Production IDs | [07-Building-Concept](../konzepte/07-Building-Concept-Coins-Booklets.md) | `src/compliance/open_compliance/product_id_mapping.py`, `tools/provenance.py` | **IMPLEMENTED** |
| 08 | **FinanceDr.Strange** — Self-Hosted PaaS (`repositories.md`, Caddy) | [08-FinanceDr-Strange](../konzepte/08-FinanceDr-Strange-PaaS.md) | `src/deploy_agent/build.py`, `deploy/` | **IMPLEMENTED (Agent Core)** |
| 09 | **DTCC** — Universal Open Compliance Tech Stack | [09-DTCC-Stack](../konzepte/09-DTCC-Open-Compliance-Stack.md) | `src/compliance/open_compliance/`, `src/finance/access_points.py` (`SAP-US-DTCC`) | **REFERENCE + REGISTRY** |
| 11 | **IHoLyCLaK** — Automatische Pipeline, Skills-Graph & X-Ray | [11-IHoLyCLaK](../konzepte/11-IHoLyCLaK-Pipeline.md) | `src/ai_skill_fabric/`, `bin/xray-inspector.js`, `tools/generate_visual_trust.py` | **IMPLEMENTED** |
| 13 | **System Access Points** — Föderierte Official-Endpoint-Registry | [13-System-Access-Points](../konzepte/13-System-Access-Points-Registry.md) | `src/finance/access_points.py`, `GET /access-points` | **IMPLEMENTED** (`test_konzept13_*`) |
| 14 | **Patent API Integration** — MCP-Pipeline (WIPO/EPO/EUIPO) | [14-Patent-API](../konzepte/14-Patent-API-Integration.md) | `ip-office-mcp-bridge/`, `mcp/mcp_server.py`, `src/finance/access_points.py` | **IMPLEMENTED** |
| 18 | **Global Spatio-Temporal Mosaic** — Evidence & Kassensturz | [18-Spatio-Temporal-Mosaic](../konzepte/18-Global-Spatio-Temporal-Mosaic.md) | `src/spatial_state_machine/`, `src/datacenter/evidence_lanes.py`, `src/finance/pos_circulations.py` (`kassensturz()`) | **IMPLEMENTED (Core + Kassensturz)** |
| 19 | **EUPL-1.2 Cross-Matrix** — Moneyfluss / Credit Rotation | [19-Moneyfluss](../konzepte/19-EUPL-Cross-Matrix-Moneyfluss.md) | `src/finance/credit_rotation.py` | **IMPLEMENTED (Simulation / Risk-Guarded)** |
| 20 | **DP Masterbook** — Mehrschichtiges Publikationssystem | [20-DP-Masterbook](../konzepte/20-DP-Masterbook.md) | `docs/konzepte/dp_masterbook/`, `src/finance/masterbook_registry.py`, `GET /masterbook` | **IMPLEMENTED** (`tests/test_masterbook_registry.py`) |

---

## 2. Governance-, Recht-, Bildungs- & Kulturelle Fundament-Konzepte

| # | Konzept | Konzept-Dokument | Rolle im Repository |
|---|---|---|---|
| 10 | **FEDER DIAMANDUS** — Prompt-Engineering & Forschung | [10-FEDER-DIAMANDUS](../konzepte/10-FEDER-DIAMANDUS-Prompts.md) | Forschungsreferenz (keine Safeguard-Umgehung im Produktivcode) |
| 12 | **PixelModul (PMFA)** — Physisches Substrat L1–L4 | [12-PixelModul-PMFA](../konzepte/12-PixelModul-PMFA.md) | Hardware-/Substrat-Architekturkonzept |
| 15 | **EUIPO / EPA Korrespondenz** | [15-EUIPO-EPA](../konzepte/15-EUIPO-EPA-Korrespondenz.md) | Schutz- & Korrespondenz-Archiv |
| 16 | **Peace ReadBLeSsed** — Copyright Licence | [16-Peace-ReadBLeSsed](../konzepte/16-Peace-ReadBLeSsed-Licence.md) | Lizenz- & Rechtsphilosophie |
| 17 | **Eid und Sechserstruktur** | [17-Eid-und-Sechserstruktur](../konzepte/17-Eid-und-Sechserstruktur.md) | Symbolisch-rechtliche Governance-Struktur |
| 21 | **Booklet der Himmlischen Schmiede** | [21-Himmlische-Schmiede](../konzepte/21-Himmlische-Schmiede.md) | Kulturell-mythologisches Fundament („Die Zahlen ehrlich“) |
| 22 | **Omnia / Crystek** | [22-Omnia-Crystek](../konzepte/22-Omnia-Crystek.md) | Metaphysisches Konzept |
| 23 | **LilLIT** — Visionsbasierte Bildungsarchitektur | [23-LilLIT](../konzepte/23-LilLIT.md) | Bildungskonzept & Dashboard-Spezifikation |
| 24 | **Chat-Exporte** — Regierungsstäbe, Tiefseegräben | [24-Chat-Exporte](../konzepte/24-Chat-Exporte.md) | Recherche- & Kontakt-Archiv |
| 25 | **Referenzdokumente** — UN Pact for the Future, Moderationscharta | [25-Referenzdokumente](../konzepte/25-Referenzdokumente.md) | Internationale Governance-Referenz |
| 26 | **Daten, Medien & Sonstiges** — Cyber Cyphen SVG, MCP-Taxonomie | [26-Daten-Medien](../konzepte/26-Daten-Medien-Sonstiges.md) | Pure-XML-SVG-Designprinzip umgesetzt in `docs/images/*.svg` |
| 27 | **Souveränes Resonanz-Kommunikationsprotokoll** | [Kapitel 27](../konzepte/dp_masterbook/TEIL_I_KONZEPTE/Kapitel_27.md) | Protokoll-/Socket-Kommunikationsarchitektur (SIP/RTP/1111G) |
| XI | **TEIL XI Repo-Konzepte** (`CODEX_LAW`, `ZPO`, `Patent/IP`) | [TEIL_XI_REPO_KONZEPTE](../konzepte/dp_masterbook/TEIL_XI_REPO_KONZEPTE) | Legal-as-Code, Merkle-Verankerung, Patent-Header-Gate |
