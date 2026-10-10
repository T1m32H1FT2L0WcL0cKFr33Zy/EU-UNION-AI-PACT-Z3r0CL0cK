# 📘 GitHub-Dokumentation — Bausteine, Einstellungen & Design

> Ausführliche, interaktive Dokumentation zu **Branches, Commits, Pull Requests, Archives**,
> GitHub-Einstellungen (Branch Protection, CODEOWNERS, CI/CD), IP-/Patentschutz,
> Supply-Chain-Security, Visualisierung, Tooling, Infrastruktur und Audit.
>
> Teil der Repository-Dokumentation · EU-UNION-AI-PACT

---

## 🗺️ Inhaltslandkarte

<details open>
<summary>🧱 <b>1. Grundlagen — Branches, Commits, PRs, Archives</b></summary>

| # | Dokument | Inhalt |
| :---: | :--- | :--- |
| 01 | [Übersicht: Branches, Commits, PRs & Archives](01-uebersicht-branchen-commits-prs-archives.md) | Alle Typen & Varianten: Main/Feature/Bugfix/Release/Protected Branches, Standard/Signed/Verified/Merge/Squash Commits, PR-Arten, Merge-Verfahren, Source-Code-/Release-/Archived-Repos |

</details>

<details open>
<summary>🔐 <b>2. GitHub-Einstellungen — Protection, Ownership, CI/CD</b></summary>

| # | Dokument | Inhalt |
| :---: | :--- | :--- |
| 02 | [Branch Protection Rules & Rulesets](02-branch-protection-rules.md) | Schritt-für-Schritt-Setup, Status-Checks erzwingen, themenbasierte Rulesets (`release/*`), CODEOWNERS-Grundlagen, CI/CD-Status-Checks |
| 03 | [CODEOWNERS, Monorepo & Pre-Commit Hooks](03-codeowners-monorepo-hooks.md) | Vererbungsregeln, Mono-Repo-Struktur, Validierung (gh CLI / codeowners-validator / Web-UI), pre-commit, Husky, lint-staged, Turborepo, Nx |
| 04 | [Releases: Commitlint, Changesets & Semantic Release](04-releases-commitlint-changesets.md) | Conventional Commits, Changesets-Workflow, Semantic Release, Version-Bump-Strategien, Fixed/Linked Packages |

</details>

<details open>
<summary>⚖️ <b>3. IP, Patente & Supply-Chain-Security</b></summary>

| # | Dokument | Inhalt |
| :---: | :--- | :--- |
| 05 | [IP- & Patentschutz](05-ip-patent-schutz.md) | Thematische Code-Gruppierung, `LICENSE.md` (EUPL-1.2), `PATENT.md`, Dateikopf-Header, IP-Enforcement-Actions, MCP-Patent-Bridge (EPO/EUIPO/WIPO) |
| 06 | [Supply-Chain-Security: Die 3 Säulen](06-supply-chain-security.md) | Automatische Validierung, kryptografische Zertifizierung (Signed Commits, Sigstore/Cosign, SBOM/SLSA), Eigentumssicherung & formale Zertifizierungen |

</details>

<details open>
<summary>🎨 <b>4. Visualisierung & Design</b></summary>

| # | Dokument | Inhalt |
| :---: | :--- | :--- |
| 07 | [⚡ Lightning Power-Button](07-lightning-power-button.md) | Interaktive React/Tailwind-Komponente: Cyberpunk-Ästhetik, SVG-Electric-Arcs, Partikeleffekte, Web-Audio-Synthesizer, Button-Varianten |
| 08 | [README-Design-Module](08-readme-design-module.md) | Badge-Suiten, Mermaid-Diagramme (Sequenz/State/Mindmap), `<details>`-Module, Fortschrittsbalken, Zertifizierungs-Siegel, Live-Status, LaTeX-Proofs, Security-Matrizen |
| 09 | [Treemap-Visualisierung](09-treemap-visualisierung.md) | Mehr-Ebenen-Tree-Map-Schema, JSON-Definition, interaktive React/D3-Komponente, CI/CD-Generierung |

</details>

<details open>
<summary>🛠️ <b>5. Tooling & Governance</b></summary>

| # | Dokument | Inhalt |
| :---: | :--- | :--- |
| 10 | [Tooling: Thunder-CLI & Spotlight-Diff](10-tooling-thunder-spotlight.md) | Thunder-Verblitzungs-/Verdonnerungs-Engine, Lightning-Follow, Spotlight-Tracer für Terminal-Output |
| 11 | [Governance: Proprietäre Lizenz & Clearance](11-governance-proprietary-clearance.md) | Exclusive-Sole-Use-Lizenz, Sole-Committer-Lock, Commit-Autor-Prüfung, 4-Stufen-ABAC-Clearance-Modell |
| 12 | [X-Ray Layer Inspector](12-xray-layer-inspector.md) | Schichten-Durchleuchtung, X-Ray-CLI-Engine, CI-Pipeline im Permanent First Mode |

</details>

<details open>
<summary>🌐 <b>6. Infrastruktur, Archiv & Audit</b></summary>

| # | Dokument | Inhalt |
| :---: | :--- | :--- |
| 13 | [Infrastruktur: Edge, 3-Layer, 3-Branch & Sandbox](13-infrastructure-edge-layers.md) | Globale Edge-Infrastruktur (Terraform/OpenTofu, Anycast), 3-Layer-Architektur mit Tree-Mapping, 3-Branch-Sync-Orchestrierung, Sandbox-Constellation |
| 14 | [Archiv, Audit & Sovereign Government](14-archiv-audit-sovereign.md) | Immutable Archival Stack, kryptografische Hash-Verifizierung, staatliches Audit-Protokoll, Sovereign-Government-Architektur |

</details>

---

## 🧭 Schnellstart

<details>
<summary>🚀 <b>Die 5 wichtigsten Dokumente für Auditoren</b></summary>

1. **[01 — Übersicht](01-uebersicht-branchen-commits-prs-archives.md)** — Grundbegriffe in 5 Minuten
2. **[02 — Branch Protection](02-branch-protection-rules.md)** — Wie `main` geschützt wird
3. **[05 — IP- & Patentschutz](05-ip-patent-schutz.md)** — Lizenz-, Patent- und Header-Struktur
4. **[06 — Supply-Chain-Security](06-supply-chain-security.md)** — Die 3 Säulen der Absicherung
5. **[14 — Archiv, Audit & Sovereign](14-archiv-audit-sovereign.md)** — Chain of Custody & Audit-Protokoll

</details>

<details>
<summary>👩‍💻 <b>Die 5 wichtigsten Dokumente für Entwickler</b></summary>

1. **[03 — CODEOWNERS & Hooks](03-codeowners-monorepo-hooks.md)** — Lokales Setup (pre-commit/Husky/lint-staged)
2. **[04 — Releases](04-releases-commitlint-changesets.md)** — Commit-Messages & Versionierung
3. **[08 — README-Design-Module](08-readme-design-module.md)** — Interaktive Doku-Elemente
4. **[10 — Tooling](10-tooling-thunder-spotlight.md)** — Terminal-Feedback-Tools
5. **[13 — Infrastruktur](13-infrastructure-edge-layers.md)** — Deployment-Pipelines

</details>

---

## 📊 Abdeckung

| Kategorie | Dokumente | Status |
| :--- | :---: | :---: |
| Grundlagen (Branches/Commits/PRs/Archives) | 1 | ✅ |
| GitHub-Einstellungen (Protection/Ownership/CI) | 3 | ✅ |
| IP, Patente & Supply-Chain | 2 | ✅ |
| Visualisierung & Design | 3 | ✅ |
| Tooling & Governance | 3 | ✅ |
| Infrastruktur, Archiv & Audit | 2 | ✅ |
| **Gesamt** | **14** | ✅ |

---

*Generiert als Teil der ausführlichen Repository-Dokumentation. Alle Module enthalten interaktive Elemente (Ausklapp-Module, Mermaid-Diagramme, Tabellen, Checklisten) und sind direkt in GitHub renderbar.*
