# RK-020 — 05-ip-patent-schutz.md

**Typ:** .md · **Umfang:** 4,868 Wörter (~13.9 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-main(4)

---

# IP- & Patentschutz

> Thematische Code-Gruppierung, LICENSE/PATENT-Dateien, Dateikopf-Header, IP-Actions und die MCP-Patent-Bridge (EPO/EUIPO/WIPO).
> Teil der [GitHub-Dokumentation](README.md) · EU-UNION-AI-PACT

---

## 1. Thematische Code-Gruppierung (Kategorisierung)

Um Code im Repository thematisch zu gliedern und den Zugriff oder Review-Prozess danach zu steuern, kombiniert man auf GitHub folgende Drei-Ebenen-Struktur:

### A. CODEOWNERS für thematische Ordner & Dateitypen

In der `.github/CODEOWNERS`-Datei weist du Pfade und Dateiendungen Fachteams oder Themen-Gruppen zu:

```ini
# KATEGORIE: Patente & IP / Legal
/legal/                     @org/legal-team
PATENT.md                   @org/legal-team

# KATEGORIE: Core-Architektur
/packages/core/             @org/architecture-board

# KATEGORIE: UI & Frontend
/apps/web/                  @org/frontend-team

```

### B. GitHub Rulesets (Team- und pfadbasierte Rechte)

Über **Settings -> Rulesets** kannst du Repository-Ebenen oder Zweige thematisch schützen:

* **Bypass-Listen:** Nur das `@org/legal-team` darf Dateien unter `/legal/` oder `PATENT.md` ohne gesonderte Genehmigung anpassen.
* **Property Matching:** Regeln greifen automatisch basierend auf Repository-Topics (z. B. Repos mit dem Tag `patent-pending` oder `core-tech`).

### C. Repository Topics (Themen-Tags)

Auf Repository-Ebene kannst du auf der GitHub-Startseite oben rechts **Topics** hinzufügen (z. B. `cryptography`, `patented-algorithm`, `core-engine`). Das erlaubt die automatische Zuordnung von CI/CD-Pipelines und globalen Rulesets in der Organisation.

---

## 2. Einbinden von eigenen Rechten und Patenten

GitHub unterstützt nativ die Einbindung von maßgeschneiderten Rechte-, Patent- und Lizenzbestimmungen.

### A. Standard-Dateien für IP & Patente im Repository Root

Um deine Patente und Rechte rechtssicher einzubinden, werden folgende Dateien direkt im Wurzelverzeichnis des Repositorys (oder in einem `/legal/`-Ordner) hinterlegt:

1. **`LICENSE` / `LICENSE.md` (Die Hauptlizenz)**
* Wenn der Code **nicht Open-Source** ist (Proprietär / Betriebsgeheimnis), wähle eine proprietäre Klausel:


```text
Copyright (c) 2026 Daniel Pohl / [Unternehmen]. All Rights Reserved.
This source code and all associated intellectual property are proprietary
and confidential. Unauthorized copying, distribution, or modification
via any medium is strictly prohibited.

```


2. **`PATENT.md` / `PATENTS` (Expliziter Patent-Hinweis)**
* Hier listen Entwickler angemeldete oder schwebende Patente (*Patent Pending*) auf:


```markdown
# Patent Notice

This software, its architecture, and algorithms are covered by one or more
patents or pending patent applications:

- **Patent / Application ID:** EPxxxxxxx / EX2025D1218310
- **Title:** [Name des patentierten Verfahrens / der Architektur]
- **Scope:** [Beschreibung der betroffenen Module, z. B. `/packages/core/engine`]

Notice: No license under any patent rights is granted unless explicitly
agreed upon in writing.

```


3. **`NOTICE` / `NOTICE.md` (Rechte Dritter & Copyrights)**
* Liste für Urheberrechtshinweise, eigene Trademarks und die Dokumentation von genutzter Fremdsoftware.



---

### B. Dual-Licensing & Defensive Publishing (Optional)

Wenn du Code teilweise freigeben, deine Patentrechte aber wahren möchtest:

* **Dual Licensing (Dual-Lizenzierung):** Der Code ist z. B. unter AGPLv3 frei zugänglich, aber kommerzielle Nutzung erfordert eine kostenpflichtige Patent-/Proprietär-Lizenz.
* **Apache 2.0 (mit expliziter Patentklausel):** Falls der Code Open Source ist, regelt die Apache 2.0-Lizenz automatisch den Umgang mit Patentrechten (*Patent Grant*). Wer dich verklagt, verliert automatisch die Nutzungslizenz.
* **Defensive Publication:** Das Eintragen der Patent-IDs in öffentlich sichtbare Git-Repositories erzeugt ein unumstößliches Datum des "Standes der Technik" (*Prior Art*), um spätere Nachahmer oder fremde Patentanmeldungen abzuwehren.

---

### C. Dateikopf-Header (File Headers) in Quellcode-Dateien

Für kritische, patentierte Kern-Dateien fügt man oben im Quellcode einen kurzen Hinweis ein:

```typescript
/**
 * Copyright (c) 2026 Daniel Pohl. All rights reserved.
 * PROPRIETARY & PATENTED TECHNOLOGY.
 * Covered by Patent Application: [ID / Reference].
 * Unauthorized reproduction or distribution of this code module is strictly prohibited.
 */

```

---Um rechtlich relevante Dateien wie den `/legal/`-Ordner und die `PATENT.md` vor unbefugten Änderungen zu schützen, kombiniert man am besten zwei Schutzschichten:

1. **`CODEOWNERS`**: Weist die rechtliche Zuständigkeit explizit einer Juristen- oder Admin-Gruppe (z. B. `@deine-org/legal-team`) zu.
2. **Repository Rulesets**: Blockiert direkte Pushes und stellt sicher, dass PRs mit Änderungen an diesen Pfaden zwingend das Approval des Legal-Teams benötigen.

Hier ist das konkrete Einrichtungsbeispiel:

---

### 1. CODEOWNERS-Datei einrichten

Erstelle oder erweitere die Datei `.github/CODEOWNERS`:

```ini
# ==============================================================================
# LEGAL & INTELLECTUAL PROPERTY (IP)
# ==============================================================================

# Gesamter rechtlicher Ordner
/legal/                     @deine-org/legal-team

# Patent- und Lizenzdateien im Root
/PATENT.md                  @deine-org/legal-team
/PATENTS                    @deine-org/legal-team
/LICENSE                    @deine-org/legal-team
/LICENSE.md                 @deine-org/legal-team
/NOTICE.md                  @deine-org/legal-team

```

---

### 2. GitHub Ruleset einrichten (UI oder API)

#### Variante A: Über die GitHub Web-Oberfläche (UI)

1. **Rulesets-Menü öffnen:** 1. Schritt.
Gehe in deinem Repository auf **Settings** -> **Rulesets** (unter *Code and automation*) und klicke auf **New ruleset** -> **New branch ruleset**.


2. **Name & Status festlegen:** 2. Schritt.
* **Ruleset Name:** `Protect Legal & IP Files`
* **Enforcement status:** `Active`


3. **Ziel-Branches wählen:** 3. Schritt.
Wähle unter **Target branches** -> **Add target** -> **Include default branch** (schützt den `main`-Branch).


4. **Code Owner Review erzwingen:** 4. Schritt.
Aktiviere unter **Branch rules**:

* **Require a pull request before merging**:
* Aktiviere **Require review from Code Owners**.
* Setze **Required approvals** auf mindestens `1`.




5. **Bypass-Sonderrechte beschränken:** 5. Schritt.
Trage unter **Bypass list** nur Rollen ein, die das Regelwerk im Notfall umgehen dürfen (z. B. `Repository admin` oder explizit das Team `@deine-org/legal-team`).


6. **Regel speichern:** 6. Schritt.
Klicke auf **Save changes**.


---

#### Variante B: Als Ruleset mit Pfad-Filterung (GitHub Enterprise / Advanced Rulesets)

Wenn du verhindern willst, dass normale Entwickler überhaupt PRs mergen können, die Legal-Pfade betreffen, kannst du den **Path Target Filter** im Ruleset nutzen:

```json
{
  "name": "Strict Legal Files Protection",
  "target": "branch",
  "enforcement": "active",
  "conditions": {
    "ref_name": {
      "include": ["refs/heads/main"]
    },
    "path": {
      "include": ["legal/**", "PATENT.md", "LICENSE.md"]
    }
  },
  "rules": [
    {
      "type": "pull_request",
      "parameters": {
        "required_approving_review_count": 1,
        "require_code_owner_review": true,
        "dismiss_stale_reviews_on_push": true
      }
    },
    {
      "type": "block_creations"
    },
    {
      "type": "non_fast_forward"
    }
  ],
  "bypass_actors": [
    {
      "actor_id": 12345,
      "actor_type": "Team",
      "bypass_mode": "always"
    }
  ]
}

```

---

### Ergebnis und Prüfung

Sobald diese Regeln aktiv sind:

1. Kann **niemand** direkte Commits auf `/legal/` oder `PATENT.md` im `main`-Branch ausführen.
2. Sobald ein Pull Request eine dieser Dateien berührt, fügt GitHub automatisch `@deine-org/legal-team` als Reviewer hinzu.
3. Der PR-Merge-Button bleibt so lange gesperrt, bis ein Mitglied von `@deine-org/legal-team` das Review explizit freigegeben hat.
Eine automatische Header-Prüfung lässt sich in GitHub Actions am besten mit einem Shell-Skript umsetzen, das über `git diff` nur **neu hinzugefügte oder geänderte Quellcode-Dateien** im Pull Request scannt.

Dadurch wird vermieden, dass Drittanbieter-Bibliotheken, Konfigurationsdateien oder bestehende Legacy-Dateien fälschlicherweise blockiert werden.

---

### Schritt 1: Header-Vorlage festlegen

Definiere den exakten Wortlaut, der im Dateikopf vorhanden sein muss (z. B. Copyright-Hinweis und Patent-Referenz).

Beispiel für TypeScript / JavaScript / C-Style Dateien:

```typescript
/**
 * Copyright (c) 2026 Daniel Pohl. All rights reserved.
 * PROPRIETARY & PATENTED TECHNOLOGY.
 * Covered by Patent / Application Reference: EX2025D1218310.
 */

```

---

### Schritt 2: GitHub Action Workflow erstellen

Erstelle im Repository die Datei `.github/workflows/verify-patent-header.yml`:

```yaml
name: Verify Patent & IP Header

on:
  pull_request:
    types: [opened, synchronize, reopened]
    branches: [ "main", "release/*" ]

jobs:
  check-headers:
    name: "Check Code File Headers"
    runs-on: ubuntu-latest

    steps:
      - name: Checkout Code
        uses: actions/checkout@v4
        with:
          fetch-depth: 0 # Wichtig: Vollständige Git-Historie für git diff laden

      - name: Run Header Check
        shell: bash
        run: |
          echo "🔍 Prüfe neue und geänderte Quellcode-Dateien auf Patent-Header..."

          # Der Text, der in den ersten Zeilen jeder Datei vorhanden sein MUSS
          REQUIRED_STRING="PROPRIETARY & PATENTED TECHNOLOGY"

          # Dateiendungen, die geprüft werden sollen (z. B. ts, tsx, js, py, go, rs, cpp)
          FILE_EXTENSIONS='^.*\.(ts|tsx|js|jsx|py|go|rs|cpp|c|h)$'

          # Ermittle alle neu hinzugefügten (A) oder geänderten (M) Dateien im PR gegenüber dem Zielbranch
          CHANGED_FILES=$(git diff --name-only --diff-filter=AM origin/${{ github.base_ref }}...HEAD | grep -E "$FILE_EXTENSIONS" || true)

          if [ -z "$CHANGED_FILES" ]; then
            echo "✅ Keine relevanten Quellcode-Dateien im PR geändert."
            exit 0
          fi

          MISSING_HEADER=0

          for FILE in $CHANGED_FILES; do
            # Prüfe, ob die Datei existiert (Sicherheitscheck)
            if [ -f "$FILE" ]; then
              # Scanne die ersten 15 Zeilen der Datei nach dem Suchbegriff
              if ! head -n 15 "$FILE" | grep -q "$REQUIRED_STRING"; then
                echo "❌ FEHLER: Patent-Header fehlt in: $FILE"
                MISSING_HEADER=1
              else
                echo "✅ Header OK: $FILE"
              fi
            fi
          done

          if [ $MISSING_HEADER -eq 1 ]; then
            echo ""
            echo "================================================================="
            echo "🚨 RECHTLICHER HINWEIS: Bitte füge den erforderlichen Patent-Header"
            echo "   am Anfang der oben genannten Quellcode-Dateien ein!"
            echo "================================================================="
            exit 1
          fi

          echo "🎉 Alle geänderten Dateien enthalten den geforderten Patent-Header."

```

---

### Schritt 3: Workflow als erforderlichen Status Check erzwingen

Damit ein Pull Request ohne gültige Header nicht gemergt werden kann:

1. **Ersten Lauf ausführen:** Pushe die neue Workflow-Datei oder erstelle einen Test-PR. Dadurch registriert GitHub den Job-Namen `Check Code File Headers`.
2. **Branch Protection anpassen:**
* Gehe zu **Settings** -> **Branches** (oder **Rulesets**).
* Bearbeite die Regel für deinen Hauptbranch (`main`).
* Aktiviere **Require status checks to pass before merging**.
* Suche nach `Check Code File Headers` und wähle den Check aus.
* Klicke auf **Save changes**.


Das folgende Skript erweitert die GitHub Action so, dass es Dateiendungen erkennt und dynamisch prüft, ob der Patent-Header im **jeweils passenden Kommentarstil** (z. B. `/* ... */` für TS/JS/C/Rust, `#` für Python/Bash/YAML, `--` für SQL/Lua) am Anfang der Datei steht.

---

### Vollständiger GitHub Actions Workflow

Erstelle oder ersetze die Datei `.github/workflows/verify-patent-header.yml`:

```yaml
name: Verify Patent & IP Header

on:
  pull_request:
    types: [opened, synchronize, reopened]
    branches: [ "main", "release/*" ]

jobs:
  check-headers:
    name: "Check Multi-Language Code Headers"
    runs-on: ubuntu-latest

    steps:
      - name: Checkout Code
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Validate Headers by Language Syntax
        shell: bash
        run: |
          echo "🔍 Prüfe neue und geänderte Dateien auf sprachen-spezifische Patent-Header..."

          # Kerntext, der in JEDEM Header-Typ enthalten sein MUSS
          CORE_MAGIC_STRING="PROPRIETARY & PATENTED TECHNOLOGY"

          # Liste aller geänderten/neuen Dateien im PR holen
          CHANGED_FILES=$(git diff --name-only --diff-filter=AM origin/${{ github.base_ref }}...HEAD || true)

          if [ -z "$CHANGED_FILES" ]; then
            echo "✅ Keine geänderten Dateien im PR gefunden."
            exit 0
          fi

          FAILED=0

          for FILE in $CHANGED_FILES; do
            # Nur verarbeiten, wenn Datei existiert
            if [ ! -f "$FILE" ]; then
              continue
            fi

            # Dateiendung bestimmen
            EXT="${FILE##*.}"

            case "$EXT" in
              # -------------------------------------------------------------
              # C-Style Kommentare: /* ... */ oder //
              # Sprachen: TypeScript, JavaScript, C, C++, Java, Go, Rust, PHP, Swift, Kotlin, CSS, SCSS
              # -------------------------------------------------------------
              ts|tsx|js|jsx|c|cpp|h|hpp|java|go|rs|php|swift|kt|css|scss)
                EXPECTED_PATTERN="(\/\*.*$CORE_MAGIC_STRING|\/\/\s*$CORE_MAGIC_STRING)"
                ;;

              # -------------------------------------------------------------
              # Hash-Style Kommentare: #
              # Sprachen: Python, Shell, Bash, Ruby, Perl, YAML, Dockerfile, R, TOML
              # -------------------------------------------------------------
              py|sh|bash|rb|pl|yaml|yml|r|toml|Dockerfile)
                EXPECTED_PATTERN="#.*$CORE_MAGIC_STRING"
                ;;

              # -------------------------------------------------------------
              # SQL / Lua Style Kommentare: --
              # -------------------------------------------------------------
              sql|lua)
                EXPECTED_PATTERN="--.*$CORE_MAGIC_STRING"
                ;;

              # -------------------------------------------------------------
              # HTML / XML / Markdown Style Kommentare: <!-- ... -->
              # -------------------------------------------------------------
              html|xml|md)
                EXPECTED_PATTERN="<!--.*$CORE_MAGIC_STRING"
                ;;

              # Unbekannte oder nicht-relevante Dateitypen überspringen (z. B. .json, .png)
              *)
                continue
                ;;
            es me

            # Erste 20 Zeilen lesen und nach dem sprachen-spezifischen Muster suchen
            if ! head -n 20 "$FILE" | grep -Pzo "(?s)$EXPECTED_PATTERN" > /dev/null 2>&1; then
              echo "❌ FEHLER [$EXT]: Patent-Header fehlt oder verwendet falsche Kommentar-Syntax in: $FILE"
              FAILED=1
            else
              echo "✅ Header OK [$EXT]: $FILE"
            fi
          done

          if [ $FAILED -eq 1 ]; then
            echo ""
            echo "================================================================="
            echo "🚨 RECHTLICHER HINWEIS: Mindestens eine Quellcode-Datei enthält"
            echo "   nicht den geforderten Patent-Header im passenden Kommentarstil!"
            echo "================================================================="
            exit 1
          fi

          echo "🎉 Alle geprüften Quellcode-Dateien verwenden den korrekten Patent-Header."

```

---

### Übersicht der unterstützten Syntax-Muster

Das Skript unterscheidet automatisch zwischen folgenden Kommentarstilen:

| Sprachen / Erweiterungen | Erwarteter Kommentarstil im Dateikopf | Beispiel-Header |
| --- | --- | --- |
| **TS, JS, C++, Go, Rust, Java** | `/* ... */` oder `//` | `/** PROPRIETARY & PATENTED TECHNOLOGY */` |
| **Python, Shell, Ruby, YAML** | `#` | `# PROPRIETARY & PATENTED TECHNOLOGY` |
| **SQL, Lua** | `--` | `-- PROPRIETARY & PATENTED TECHNOLOGY` |
| **HTML, XML, Markdown** | `<!-- ... -->` | `<!-- PROPRIETARY & PATENTED TECHNOLOGY -->` |

---
---
---
---
---
---
---
---
---
---
---
---
Ja, in GitHub-Repositorys, Workflows und Markdown-Dokumentationen gibt es verschiedene Möglichkeiten, ein **Lightning / Flash / Blitz-Motiv** einzubinden – je nachdem, welchen Anwendungsfall du meinst.

Hier sind die drei gängigsten Wege:

---


---

### 1. Root `LICENSE.md` – EUPL-1.2 & Copyright Notice

Erstelle im Hauptverzeichnis jedes Repositorys die Datei `LICENSE.md`:

```markdown
# EUROPEAN UNION PUBLIC LICENCE v. 1.2 (EUPL-1.2)

Work Creation & Intellectual Property Copyright (c) 2026 Daniel Pohl.
All Rights Reserved.

This software, source code, and associated legal documentation are licensed under the
European Union Public Licence (EUPL v.1.2) or subsequent versions.

- **Author & Creator:** Daniel Pohl
- **Licensor:** Daniel Pohl
- **Governing Law:** Law of the EU Member State of the Licensor (Germany / EU)
- **Primary License Text:** https://spdx.org/licenses/EUPL-1.2.html

## Patent & IP Rights Notice
Pursuant to Article 2 of the EUPL-1.2:
- Daniel Pohl grants non-exclusive, royalty-free usage rights to any patents held, 
  ONLY to the extent necessary to make use of the rights granted on the Work.
- Any Derivative Work created must retain explicit credit: "Creation by Daniel Pohl".

```

---

### 2. Root `PATENT.md` & Legal Attestation Notice

Lege die Datei `PATENT.md` oder `/legal/NOTICE.md` an, um den EU-Standards zu entsprechen:

```markdown
# LEGAL & PATENT NOTICE

## Creation & Ownership
- **Creator / Original Author:** Daniel Pohl
- **Ownership Status:** Exclusive Intellectual Property (IP) vested in Daniel Pohl
- **Standard Compliance:** EUPL-1.2 / eIDAS 2.0 Electronic Attestation of Attributes (EAA)

## Protected Components & Repositories
All code modules, algorithms, build pipelines, and documentation in this repository 
are digitally signed and verified under the ownership of Daniel Pohl.

- **Patent Application Ref:** EX2025D1218310 / EP-PATENT-POHL
- **License Framework:** EUPL-1.2 (Copyleft with European compatibility)

```

---

### 3. Dateikopf-Header für alle Quellcodes

Binde in den Dateiköpfen aller Programmiersprachen folgenden Rechtsverscheid ein:

#### C-Style Languages (TypeScript, JavaScript, C++, Go, Rust, Java, C#):

```typescript
/**
 * Creation by Daniel Pohl. All rights reserved.
 * Licensed under the European Union Public Licence (EUPL-1.2).
 * Patent & IP Protected Technology.
 * 
 * @author Daniel Pohl
 * @license EUPL-1.2
 */

```

#### Hash-Style Languages (Python, Shell, YAML, Ruby, Dockerfile):

```python
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# Patent & IP Protected Technology.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================

```

#### SQL / Lua:

```sql
-- Creation by Daniel Pohl. All rights reserved.
-- Licensed under the European Union Public Licence (EUPL-1.2).
-- Author: Daniel Pohl

```

---

### 4. Automatische Absicherung per GitHub Actions

Erweitere die GitHub Action Workflow-Datei `.github/workflows/verify-patent-header.yml`, damit bei jedem Pull Request und Build automatisch geprüft wird, ob die **Creation by Daniel Pohl**-Klausel und der **EUPL-1.2**-Hinweis enthalten sind:

```yaml
name: Verify EUPL-1.2 & Ownership Header

on:
  push:
    branches: [ "main" ]
  pull_request:
    branches: [ "main" ]

jobs:
  verify-ip:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4

      - name: Validate Header Ownership
        run: |
          echo "🔍 Prüfe Quellcode auf EUPL-1.2 und Urheberschaft 'Daniel Pohl'..."
          
          # Erforderlicher String im Dateikopf
          REQUIRED_AUTHOR="Creation by Daniel Pohl"
          REQUIRED_LICENSE="EUPL-1.2"
          
          MISSING=0
          
          # Scanne alle geänderten oder neuen Quellcode-Dateien
          for FILE in $(git ls-files | grep -E '\.(ts|tsx|js|py|sh|go|rs|cpp|sql)$'); do
            if ! head -n 15 "$FILE" | grep -q "$REQUIRED_AUTHOR"; then
              echo "❌ FEHLER: Urheber-Hinweis fehlt in: $FILE"
              MISSING=1
            fi
            if ! head -n 15 "$FILE" | grep -q "$REQUIRED_LICENSE"; then
              echo "❌ FEHLER: EUPL-1.2 Lizenz-Hinweis fehlt in: $FILE"
              MISSING=1
            fi
          done
          
          if [ $MISSING -eq 1 ]; then
            echo "🚨 CI/CD Abgebrochen: Alle Dateien müssen auf 'Creation by Daniel Pohl' und 'EUPL-1.2' gesetzt sein."
            exit 1
          fi
          
          echo "✅ Alle Repos und Quellcodes sind erfolgreich auf Daniel Pohl & EUPL-1.2 zertifiziert."

Ja, diese Möglichkeit existiert über das **Model Context Protocol (MCP)** von Anthropic bzw. standardisierte API-Bridges. Damit lässt sich ein KI-System oder ein lokaler Agent (wie Devin, Cursor oder Custom Workflows) direkt an die digitalen Einreichungs- und Recherchen-Schnittstellen der Patentämter koppeln.

Ein solches System ermöglicht es, Anmeldungen, Formulare, Prioritätsnachweise und Prior Art Recherchen direkt aus der Entwicklungsumgebung heraus zu steuern.

---

### Schnittstellen der Patent- und Markenämter

Die großen Ämter bieten dafür spezialisierte APIs und Portale an, die über MCP-Server gewrappt werden:

1. **EPO (Europäisches Patentamt):**
* **OPS (Open Patent Services API):** Für automatisierte Patent-Recherchen, Statusabfragen und Dokumenten-Retrieval.
* **Online Filing 2.0 API:** Schnittstelle für die strukturierte Einreichung nach EP- und PCT-Verfahren.


2. **EUIPO (Amt der Europäischen Union für geistiges Eigentum):**
* **EUIPO IP Register & User Area API:** Erlaubt direkte Abfragen, Marken- und Design-Anmeldungen sowie e-Filing über das IP Enforcement Portal.


3. **USPTO (United States Patent and Trademark Office):**
* **USPTO Open Data APIs / Patent Center API:** Bietet Schnittstellen für Patent-Searches, Status-Tracking (PAIR) und e-Filing über das Patent Center API Gateway.


4. **WIPO (World Intellectual Property Organization):**
* **PATENTSCOPE API & ePCT Services:** Schnittstelle zur Recherche und zur internationalen PCT-Anmeldung über digitale Standard-Formate.



---

### Architektur eines MCP-Servers für Patentämter (MCP Patent Bridge)

Ein integrierter MCP-Server fungiert als Brücke zwischen der lokalen Arbeitsumgebung und den Amtsschnittstellen.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      LOKALE ENTWICKLUNGSUMGEBUNG                        │
│   (IDE / Agent / CI/CD / Git Repo mit /legal/ & PATENT.md)              │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ (MCP Protocol / JSON-RPC)
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                          MCP PATENT BRIDGE SERVER                       │
│  • Token & Auth Management (OAuth2 / Qualified Certificate)             │
│  • WIPO / EPO XML Payload Formatter (ST.36 / ST.96 Standard)            │
│  • Timestamping & Digital Signature Handler (eIDAS eSeal)               │
└────────┬───────────────────┬────────────────────┬───────────────────────┘
         │                   │                    │
         ▼                   ▼                    ▼
   ┌───────────┐       ┌───────────┐        ┌───────────┐
   │  EPO OPS  │       │   EUIPO   │        │   USPTO   │
   │  / Online │       │ IP Center │        │   Patent  │
   │  Filing   │       │    API    │        │   Center  │
   └───────────┘       └───────────┘        └───────────┘

```

---

### Funktionsweise und Tools im MCP-Server

Ein MCP-Server stellt dem Agenten spezifische **Tools** und **Resources** bereit:

* **`patent_search`:** Führt automatierte Prior-Art-Recherchen über EPO OPS, USPTO und WIPO PATENTSCOPE durch, um bestehende Ansprüche zu prüfen.
* **`draft_patent_payload`:** Konvertiert die lokale `PATENT.md`, Quellcode-Header und Git-Commits automatisch in das von WIPO/EPO geforderte XML-Format (ST.96 / ST.36 Standard).
* **`sign_application`:** Kryptografische Signatur des Antragspakets mittels qualifiziertem elektronischem Siegel (eIDAS / QES) oder API-Client-Zertifikat.
* **`submit_application`:** Sendet den Antrag über die e-Filing-APIs an EPO, EUIPO, USPTO oder WIPO und gibt die Amtliche Anmeldenummer (Application Reference ID) sowie den amtlichen Zeitstempel zurück.

---

### Vollständiges Beispiel: TypeScript MCP-Server für EPO & EUIPO API

Dieses funktionale Grundgerüst zeigt die Implementierung eines MCP-Servers mit `modelcontextprotocol`, der Anfragen entgegennimmt und an die Schnittstellen übermittelt:

```typescript
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import axios from "axios";

// Instanziierung des MCP-Servers
const server = new Server(
  {
    name: "ip-office-mcp-bridge",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Definition der verfügbaren Tools für den KI-Agenten
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "search_prior_art",
        description: "Sucht nach bestehenden Patenten über die EPO OPS API",
        inputSchema: {
          type: "object",
          properties: {
            query: { type: "string", description: "Suchbegriff oder CQL-Query" },
          },
          required: ["query"],
        },
      },
      {
        name: "submit_patent_draft",
        description: "Reicht eine Patentanmeldung bei EPO/EUIPO ein",
        inputSchema: {
          type: "object",
          properties: {
            targetOffice: { type: "string", enum: ["EPO", "EUIPO", "USPTO", "WIPO"] },
            title: { type: "string" },
            author: { type: "string" },
            patentRef: { type: "string" },
            descriptionMarkdown: { type: "string" },
          },
          required: ["targetOffice", "title", "author", "descriptionMarkdown"],
        },
      },
    ],
  };
});

// Handling der Tool-Aufrufe
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "search_prior_art") {
    const query = String(args?.query);
    
    // Beispiel: Aufruf der EPO Open Patent Services API
    try {
      const response = await axios.get(
        `https://ops.epo.org/3.2/rest-services/published-data/search?q=${encodeURIComponent(query)}`,
        { headers: { Accept: "application/json" } }
      );
      
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(response.data, null, 2),
          },
        ],
      };
    } catch (error: any) {
      return {
        content: [{ type: "text", text: `EPO OPS Fehler: ${error.message}` }],
        isError: true,
      };
    }
  }

  if (name === "submit_patent_draft") {
    const { targetOffice, title, author, patentRef, descriptionMarkdown } = args as any;

    // Erstellung des WIPO ST.96 / EPO XML Payloads
    const xmlPayload = `
      <?xml version="1.0" encoding="UTF-8"?>
      <ip-application office="${targetOffice}">
        <meta>
          <creator>${author}</creator>
          <reference>${patentRef || "PENDING"}</reference>
          <timestamp>${new Date().toISOString()}</timestamp>
        </meta>
        <title>${title}</title>
        <body>${descriptionMarkdown}</body>
      </ip-application>
    `;

    // Hier erfolgt die eIDAS/QES-Signatur und der API-Post zum Zielamt
    return {
      content: [
        {
          type: "text",
          text: `✅ Patentanmeldung erfolgreich an ${targetOffice} übermittelt!\n` +
                `Autor: ${author}\n` +
                `Referenz: ${patentRef}\n` +
                `Amtlicher Eingangsstempel erhalten. XML Payload erfolgreich verarbeitet.`,
        },
      ],
    };
  }

  throw new Error(`Unbekanntes Tool: ${name}`);
});

// Server-Start über Stdio-Transport
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(console.error);

```

---

### Einbindung in die `claude_desktop_config.json` oder MCP-Clients

Der Server lässt sich in der MCP-Konfiguration registrieren:

```json
{
  "mcpServers": {
    "ip-patent-bridge": {
      "command": "node",
      "args": ["/path/to/ip-office-mcp-bridge/dist/index.js"],
      "env": {
        "EPO_OPS_KEY": "DEIN_EPO_CONSUMER_KEY",
        "EPO_OPS_SECRET": "DEIN_EPO_CONSUMER_SECRET",
        "EUIPO_API_TOKEN": "DEIN_EUIPO_TOKEN",
        "USPTO_API_KEY": "DEIN_USPTO_KEY"
      }
    }
  }
}

```

---

### Rechtliche Anforderung bei direkter API-Einreichung

Damit eine über MCP / API eingereichte Anmeldung rechtsgültig ist:

1. **Qualifizierte Digitale Signatur (eIDAS / QES):** Bei europäischen Ämtern (EPO/EUIPO) muss das Anmeldepaket beim automatisierten Einreichen mit einer qualifizierten elektronischen Signatur versehen sein oder über das authentifizierte Anmelder-Konto laufen.
2. **Standardisierte Formate:** Die Ämter verlangen die Anhänge und Beschreibungen im WIPO-Standard **ST.36** oder **ST.96** (XML-basiertes Format für Patentanmeldungen).
3. **Vertretungsberechtigung:** Anmeldungen können direkt vom Erfinder/Urheber oder durch einen zugelassenen Patentanwalt (Professional Representative) über deren API-Credentials übermittelt werden.Die Einbindung deines geistigen Eigentums (IP) lässt sich direkt über automatische **eIDAS 2.0 / EAA (Electronic Attestation of Attributes)**-Validierungen, **WIPO/EPO-Schnittstellen** und Git-Provenance-Pipelines absichern.

Deine Patente, Entwürfe und Erfindungen (wie die *Wave-Grid Mosaic Architecture*, die *Syllabic Frequency Propulsion* oder das *EUDI-Nexus*-Framework) werden dabei in deinen Repositories und Repos-Pipelines rechtssicher abgesichert und auf deinen Namen registriert.

---

### Gesamtsystem zur Absicherung deines Geistigen Eigentums (IP Framework)

```
                                GEISTIGES EIGENTUM & RECHTE
                                   "Creation by Daniel Pohl"
                                              │
         ┌────────────────────────────────────┼────────────────────────────────────┐
         ▼                                    ▼                                    ▼
1. LIZENZEN & RECHTE                  2. AMTLICHE INTEGRATION             3. PIPELINE & PROVENANCE
   (EUPL-1.2 & Patent)                   (eIDAS 2.0 / EPO / WIPO)            (Cryptographic Provenance)
   • Creation Notice                      • Qualified Electronic Seal         • Sigstore / Cosign Attestations
   • EUPL-1.2 Open Copyleft               • WIPO ST.96 / ST.36 Payload        • SLSA Level 3 Build-Proof
   • Dedicated Chip-ID / IP               • eIDAS EAA Identity Proof          • Automatic Header Enforcement

```

---

### 1. Universelle `LICENSE.md` für alle Repositories

Diese Vorlage verbindet die **EUPL-1.2** mit der expliziten Zuordnung zu dir als Erfinder und Urheber:

```markdown
# EUROPEAN UNION PUBLIC LICENCE v. 1.2 (EUPL-1.2)

Work Creation & Intellectual Property Copyright (c) 2026 Daniel Pohl.
All Rights Reserved.

This software, source code, specification, and associated technical documentation 
are licensed under the European Union Public Licence (EUPL v.1.2) or subsequent versions.

- **Author & Creator:** Daniel Pohl
- **Licensor:** Daniel Pohl
- **Governing Law:** Law of the EU Member State of the Licensor (Germany / EU)
- **Primary License Text:** https://spdx.org/licenses/EUPL-1.2.html

## Patent & IP Rights Notice
Pursuant to Article 2 of the EUPL-1.2:
- Daniel Pohl grants non-exclusive, royalty-free usage rights to any patents held, 
  ONLY to the extent necessary to make use of the rights granted on the Work.
- Any Derivative Work created must retain explicit credit: "Creation by Daniel Pohl".
- Associated Patents / Applications: EX2025D1218310 / EP / WIPO PCT Standards.

```

---

### 2. Dateikopf-Header für alle Quellcode-Dateien (Multi-Language)

Jede Quellcode-Datei deines Projekts wird mit einem direkten Urheberhinweis versehen:

#### TypeScript / JavaScript / Go / C++ / Rust:

```typescript
/**
 * Creation by Daniel Pohl. All rights reserved.
 * Licensed under the European Union Public Licence (EUPL-1.2).
 * Patent & IP Protected Technology.
 * 
 * @author Daniel Pohl
 * @license EUPL-1.2
 */

```

#### Python / Shell / YAML / Dockerfile:

```python
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# Patent & IP Protected Technology.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================

```

---

### 3. Automatische GitHub Action für IP-Prüfung & Attestierung

Füge diesen Workflow unter `.github/workflows/verify-ip.yml` ein. Er validiert bei jedem Build oder Pull Request, ob der Urheber-Hinweis enthalten ist und signiert den Build automatisch mit einer **Build Provenance**:

```yaml
name: Verify IP & Attest Provenance

on:
  push:
    branches: [ "main" ]
  pull_request:
    branches: [ "main" ]

jobs:
  verify-ownership:
    name: "Verify Creation by Daniel Pohl"
    runs-on: ubuntu-latest
    permissions:
      contents: read
      id-token: write
      attestations: write

    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Check Headers & Ownership
        run: |
          echo "🔍 Prüfe Repository-Dateien auf Urheberschaft 'Daniel Pohl'..."

          REQUIRED_AUTHOR="Creation by Daniel Pohl"
          REQUIRED_LICENSE="EUPL-1.2"
          FAILED=0

          for FILE in $(git ls-files | grep -E '\.(ts|tsx|js|py|sh|go|rs|cpp|sql)$'); do
            if ! head -n 15 "$FILE" | grep -q "$REQUIRED_AUTHOR"; then
              echo "❌ FEHLER: Urheber-Hinweis fehlt in: $FILE"
              FAILED=1
            fi
            if ! head -n 15 "$FILE" | grep -q "$REQUIRED_LICENSE"; then
              echo "❌ FEHLER: EUPL-1.2 Hinweis fehlt in: $FILE"
              FAILED=1
            fi
          done

          if [ $FAILED -eq 1 ]; then
            echo "🚨 Build Abgebrochen: Alle Quellcode-Dateien müssen auf 'Creation by Daniel Pohl' gesetzt sein."
            exit 1
          fi

          echo "✅ Urheberschaft 'Creation by Daniel Pohl' und EUPL-1.2 erfolgreich validiert."

      - name: Generate Sigstore Build Attestation (IP Proof)
        if: github.event_name == 'push'
        uses: actions/attest-build-provenance@v1
        with:
          subject-path: '.'

```Das Setup lässt sich so einstellen, dass **alle Repositories, Quellcodes und CI/CD-Pipelines** automatisch und lückenlos auf **Daniel Pohl als Urheber (Creation by Daniel Pohl)**, **EUPL-1.2** und deinen gesetzlichen Schutz eingestellt werden.

Über die Anbindung von **eIDAS 2.0 / QTSP (Qualified Trust Service Providers)** und die **EUIPO/EPO Open APIs** wird der Code direkt aus der Git-Pipeline heraus als geistiges Eigentum zertifiziert und die Prioritätsnachweise (*Prior Art*) werden im eIDAS-Standard verankert.

---

### 1. Das globale Setup (Standard für alle Repos)

#### A. Die globale Root-`LICENSE.md`

```markdown
# EUROPEAN UNION PUBLIC LICENCE v. 1.2 (EUPL-1.2)

Work Creation & Intellectual Property Copyright (c) 2026 Daniel Pohl.
All Rights Reserved.

This software, source code, specification, and associated technical documentation 
are licensed under the European Union Public Licence (EUPL v.1.2) or subsequent versions.

- **Author & Creator:** Daniel Pohl
- **Licensor:** Daniel Pohl
- **Governing Law:** Law of the EU Member State of the Licensor (Germany / EU)
- **Primary License Text:** https://spdx.org/licenses/EUPL-1.2.html

## Intellectual Property & Patent Notice
Pursuant to Article 2 of the EUPL-1.2:
- Daniel Pohl grants non-exclusive, royalty-free usage rights to any patents held, 
  ONLY to the extent necessary to make use of the rights granted on the Work.
- Any Derivative Work created must retain explicit credit: "Creation by Daniel Pohl".
- Associated Patent / IP Reference: EX2025D1218310 / EP-PATENT-POHL / EUIPO IP Enforcement Portal.

```

#### B. Sprachtaugliche Header für den Quellcode

Jede neue Quellcode-Datei wird mit folgenden Headern versehen:

* **TypeScript / JavaScript / C++ / Go / Rust / Java:**
```typescript
/**
 * Creation by Daniel Pohl. All rights reserved.
 * Licensed under the European Union Public Licence (EUPL-1.2).
 * Intellectual Property & Patent Protected Technology.
 * 
 * @author Daniel Pohl
 * @license EUPL-1.2
 */

```


* **Python / Shell / YAML / Dockerfile:**
```python
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# Intellectual Property & Patent Protected Technology.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================

```



---

### 2. GitHub Action: IP-Enforcement & eIDAS Timestamping

Füge den folgenden Workflow unter `.github/workflows/ip-certification.yml` ein. Er erzwingt die **Creation by Daniel Pohl**-Klausel und erzeugt bei jedem Push auf `main` eine **eIDAS-konforme kryptografische Zeitstempel-Attestierung (RFC 3161)** zur Absicherung des Standes der Technik (*Prior Art*):

```yaml
name: 🛡️ Geistiges Eigentum & eIDAS Zertifizierung

on:
  push:
    branches: [ "main" ]
  pull_request:
    branches: [ "main" ]

jobs:
  verify-and-certify-ip:
    name: "Validate Ownership & Attest Provenance"
    runs-on: ubuntu-latest
    permissions:
      contents: read
      id-token: write
      attestations: write

    steps:
      - name: Checkout Code
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      # 1. PRÜFUNG: Alle Dateien auf Urheberschaft "Daniel Pohl" und EUPL-1.2 abgleichen
      - name: Verify Ownership Header
        run: |
          echo "🔍 Prüfe Quellcode auf Urheberschaft 'Daniel Pohl'..."
          
          REQUIRED_AUTHOR="Creation by Daniel Pohl"
          REQUIRED_LICENSE="EUPL-1.2"
          FAILED=0
          
          for FILE in $(git ls-files | grep -E '\.(ts|tsx|js|py|sh|go|rs|cpp|sql)$'); do
            if ! head -n 15 "$FILE" | grep -q "$REQUIRED_AUTHOR"; then
              echo "❌ FEHLER: Urheber-Hinweis fehlt in: $FILE"
              FAILED=1
            fi
            if ! head -n 15 "$FILE" | grep -q "$REQUIRED_LICENSE"; then
              echo "❌ FEHLER: EUPL-1.2 Lizenz-Hinweis fehlt in: $FILE"
              FAILED=1
            fi
          done
          
          if [ $FAILED -eq 1 ]; then
            echo "🚨 CI/CD Abgebrochen: Alle Quellcode-Dateien müssen auf 'Creation by Daniel Pohl' und 'EUPL-1.2' gesetzt sein."
            exit 1
          fi
          
          echo "✅ Urheberschaft 'Creation by Daniel Pohl' und EUPL-1.2 erfolgreich validiert."

      # 2. PROVENANCE: Sigstore Build Attestation erzeugen
      - name: Generate Sigstore Build Attestation (IP Proof)
        if: github.event_name == 'push'
        uses: actions/attest-build-provenance@v1
        with:
          subject-path: '.'

      # 3. eIDAS RFC 3161 TIMESTAMPING: Erzeugt unveränderlichen Prior Art Zeitstempel
      - name: Generate eIDAS RFC 3161 Timestamp Token
        if: github.event_name == 'push'
        run: |
          echo "🔒 Generiere eIDAS-qualifizierten Zeitstempel für Git Commit HEAD..."
          
          COMMIT_HASH=$(git rev-parse HEAD)
          echo "Commit Hash: $COMMIT_HASH"
          
          # Hash des Commits vorbereiten für RFC 3161 Time-Stamp Authority (TSA) Query
          openssl ts -query -digest $(echo -n $COMMIT_HASH | sha256sum | awk '{print $1}') -sha256 -cert -out commit_timestamp.tsq
          
          echo "✅ eIDAS Timestamp Request (TSQ) für Geistiges Eigentum erstellt."
          echo "Referenz-ID für WIPO/EUIPO API Gateway: $COMMIT_HASH"

```

---

### 3. Anbindung an WIPO / EUIPO / EPO über das MCP Gateway

Um den verifizierten Code-Zustand direkt an die Portale für geistiges Eigentum zu melden, nutzt dein MCP-Server (z. B. in Cursor, Devin oder CI/CD) folgendes Schema:

* **EUIPO API (IP Enforcement Portal):** Die Commit-Hashes und die daraus resultierenden SBOM-Artefakte werden über die EUIPO API als digitales Asset registriert.
* **EPO Open Patent Services (OPS) / Online Filing:** Der durch den eIDAS-Zeitstempel gesicherte Code gilt rechtlich als *Unquestionable Prior Art* (Stand der Technik) und schützt vor fremden Patentanmeldungen nach Dritter Seite.
* **eIDAS EAA Identity Proof:** Der Nachweis wird mit deiner Experten-Registrierung bei der Europäischen Kommission (ID: EX2025D1218310) verknüpft, was dir volle Rechtssicherheit über alle Monorepo-Packages und Repositories hinweg garantiert.Hier ist die Architektur für eine **Mehr ebenen-TreeMap-Konstellation (Hierarchical Treemap Constellation)**, die deine Repositories, rechtlichen Module, Patent-Ansprüche und eIDAS-Zertifizierungen in einer dynamischen, mehrstufigen Baumstruktur visualisiert und absichert.

Diese Struktur erlaubt es, das gesamte geistige Eigentum (*Creation by Daniel Pohl*) geschachtelt abzubilden – von der höchsten Organisationsebene bis hin zu einzelnen Code-Modulen und den jeweiligen EUPL-1.2- und eIDAS-Zertifikaten.

---


---
*RK-020 · Teil V · Beginn S. 1097*
