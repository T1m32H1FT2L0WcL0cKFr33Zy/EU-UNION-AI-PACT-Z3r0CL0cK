# RK-044 — 02-branch-protection-rules.md

**Typ:** .md · **Umfang:** 1,586 Wörter (~4.5 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-main(4)

---

# Branch Protection Rules & Rulesets

> Schutz von `main`/`release`-Branches, Status-Checks und themenbasierte Rulesets.
> Teil der [GitHub-Dokumentation](README.md) · EU-UNION-AI-PACT

---

In GitHub richtest du Branch Protection Rules ein, um den `main`- oder `release`-Branch vor unbefugten oder ungesteteten Änderungen zu schützen.


### Voraussetzungen

Du benötigst Admin- oder Owner-Rechte für das entsprechende Repository.

---

1. **Einstellungen des Repositorys öffnen:** 1. Schritt.
Navigiere auf GitHub zu deinem Repository und klicke in der oberen Menüleiste auf **Settings**.

*Verifizierung:* Du solltest die Einstellungen mit einer Navigationsleiste auf der linken Seite sehen.


2. **Branch Protection Bereich aufrufen:** 2. Schritt.
Klicke in der linken Seitenleiste unter dem Abschnitt **Code and automation** auf **Branches**.

*Verifizierung:* Es öffnet sich die Übersicht für *Branch protection rules*.


3. **Neue Regel erstellen:** 3. Schritt.
Klicke oben rechts auf den Button **Add branch ruleset** (oder bei älteren Repositories auf **Add rule**).

*Verifizierung:* Ein Formular zum Definieren der Regelbedingungen öffnet sich.


4. **Ziel-Branch festlegen:** 4. Schritt.
Gib der Regel einen **Ruleset name** (z. B. `Main Protection`) und setze den Status auf **Active**.

Wähle unter **Target branches** die Option **Add target** -> **Include default branch** (oder gib ein Namensmuster wie `main` bzw. `release/*` ein).

*Verifizierung:* In der Zielauswahl wird dein Hauptbranch als Ziel angezeigt.


5. **Schutzregeln konfigurieren:** 5. Schritt.
Aktiviere die empfohlenen Sicherheitsoptionen:

* **Require a pull request before merging:** Erzwingt Änderungen über PRs.
* Aktiviere *Require approvals* (mindestens `1` oder `2` Approvals festlegen).
* Aktiviere *Dismiss stale pull request approvals when new commits are pushed* (neuer Code erfordert erneutes Review).


* **Require status checks to pass before merging:**
* Aktiviere die Option und suche nach deinen CI/CD-Pipelines (z. B. GitHub Actions / Tests), die erfolgreich durchlaufen müssen.


* **Block force pushes:** Verhindert das Überschreiben der Git-Historie via `git push --force`.
* **Require signed commits:** Erlaubt nur digital signierte Commits (optional, aber empfohlen).

*Verifizierung:* Die entsprechenden Kontrollkästchen sind aktiviert.


6. **Regel speichern:** 6. Schritt.
Scrolle ganz nach unten und klicke auf **Create** bzw. **Save changes**.

*Verifizierung:* In der Branch-Übersicht ist die neue Regel aufgelistet und als *Active* markiert. Ein direkter Push auf den geschützten Branch schlägt ab sofort im Terminal mit einer Fehlermeldung fehl (`protected branch hook declined`).

Um eine GitHub Actions Pipeline als erforderlichen Status Check einzubinden, muss das Repository zwei Bedingungen erfüllen:

1. Die Workflow-Datei (`.yml`) muss sich bereits im geschützten Branch befinden.
2. Der Workflow muss **mindestens einmal erfolgreich ausgeführt** worden sein, damit GitHub den Job-Namen in den Einstellungen als wählbaren Status Check anzeigt.

---

### Schritt 1: Workflow-Datei anpassen (Prüfen)

Achte darauf, dass dein Workflow auf Pull Requests triggert. Der Name, der später in GitHub erscheint, ist der Name des jeweiligen **Jobs** (oder des Workflows).

```yaml
name: CI Pipeline

on:
  pull_request:
    branches: [ "main" ]

jobs:
  build-and-test: # Dieser Job-Name erscheint als Status Check
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run Tests
        run: npm test

```

> **Verifizierung:** Erstelle einen kurzen Test-Pull-Request oder führe den Workflow einmal aus, damit der Status Check `build-and-test` (oder der Workflow-Name) in den GitHub-Metadaten registriert ist.

---

### Schritt 2: Status Check in den Protection Rules erzwingen

1. **Branch Protection Einstellungen öffnen:** 1. Schritt.
Gehe in deinem Repository auf **Settings** -> **Branches** (unter *Code and automation*) und klicke bei deinem Regelwerk (z. B. für `main`) auf **Edit**.

*Verifizierung:* Die Detailansicht des Rulesets bzw. der Branch Protection Rule öffnet sich.


2. **Status Checks Option aktivieren:** 2. Schritt.
Scrolle zum Bereich **Require status checks to pass before merging** und aktiviere das Kontrollkästchen.

*Verifizierung:* Ein Suchfeld mit der Beschriftung *Search for status checks* erscheint.


3. **Pipeline-Job suchen und hinzufügen:** 3. Schritt.
Tippe den Namen deines Jobs oder Workflows (z. B. `build-and-test` oder `CI Pipeline`) in das Suchfeld ein. Wähle den passenden Eintrag aus der Liste aus.

*Verifizierung:* Der Job wird unter den ausgewählten erforderlichen Checks aufgelistet.


4. **Branch-Aktualität erzwingen (Optional):** 4. Schritt.
Aktiviere optional **Require branches to be up to date before merging**. Dies stellt sicher, dass der Code gegen den aktuellsten Stand des Ziel-Branches getestet wurde.

*Verifizierung:* Das entsprechende Häkchen ist gesetzt.


5. **Speichern und Testen:** 5. Schritt.
Klicke unten auf **Save changes**.

*Verifizierung:* Erstelle einen neuen Pull Request. Im PR-Bereich unten ist der Merge-Button nun so lange ausgegraut (`Merge blocked`), bis die GitHub Action erfolgreich durchgelaufen ist (`All checks have passed`).

Bei **Matrix Builds** in GitHub Actions erzeugt GitHub für jede Parameter-Kombination (z. B. 3 Node-Versionen × 2 Betriebssysteme = 6 Jobs) einen **einzelnen, eigenständigen Status Check**.

Um diese korrekt einzubinden, gibt es zwei Wege: Entweder wählst du **alle Einzel-Jobs** aus oder du nutzt einen **Sammel-Job (Aggregation Job)**.

---

### Methode 1: Sammel-Job nutzen (Empfohlen)

Wenn du viele Matrix-Kombinationen hast oder diese sich oft ändern, ist es Best Practice, am Ende der Matrix einen übergeordneten Job einzubauen. Du musst dann in GitHub nur noch **diesen einen Job** als erforderlichen Status Check eintragen.

#### 1. Workflow-Datei anpassen (`.github/workflows/ci.yml`)

```yaml
name: CI Pipeline

on:
  pull_request:
    branches: [ "main" ]

jobs:
  # 1. Die eigentliche Matrix
  matrix-test:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest]
        node-version: [18.x, 20.x, 22.x]
    steps:
      - uses: actions/checkout@v4
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
      - run: npm ci
      - run: npm test

  # 2. Der Sammel-Job für die Branch Protection
  matrix-check-passed:
    name: "All Matrix Tests Passed"
    needs: matrix-test
    runs-on: ubuntu-latest
    if: always() # Läuft auch, wenn ein Matrix-Job fehlschlägt
    steps:
      - name: Check Matrix Status
        run: |
          if [ "${{ needs.matrix-test.result }}" != "success" ]; then
            echo "Einer oder mehrere Matrix-Tests sind fehlgeschlagen!"
            exit 1
          fi

```

*Verifizierung:* Nach der Ausführung siehst du in der GitHub-Actions-Übersicht einen zusätzlichen Job namens `All Matrix Tests Passed`.

#### 2. In GitHub als Status Check eintragen

1. **Repository Settings öffnen:** 1. Schritt.
Gehe zu **Settings** -> **Branches** (oder **Rulesets**) und bearbeite deine Regel für den `main`-Branch.

*Verifizierung:* Die Detailkonfiguration der Branch Protection öffnet sich.


2. **Sammel-Job auswählen:** 2. Schritt.
Suche im Feld **Require status checks to pass before merging** nach `All Matrix Tests Passed` (dem Namen des Sammel-Jobs) und wähle diesen aus.

*Verifizierung:* Es ist nur ein einziger Check ausgewählt. Ändern sich spätere Node-Versionen in der Matrix, musst du die Protection Rule nicht anpassen.


3. **Speichern:** 3. Schritt.
Klicke auf **Save changes**.

*Verifizierung:* Ein PR wird erst freigegeben, wenn alle Matrix-Kombinationen erfolgreich durchgelaufen sind.


---

### Methode 2: Einzelne Matrix-Jobs manuell auswählen

Möchtest du keinen Sammel-Job anlegen, musst du jede Parameter-Kombination als einzelnen Status Check in den Einstellungen hinzufügen.

1. **Workflow einmal ausführen:** Der Matrix-Build muss mindestens einmal erfolgreich oder fehlgeschlagen gelaufen sein, damit GitHub die dynamischen Job-Namen kennt.
2. **Standard-Namen identifizieren:** GitHub benennt die Matrix-Jobs nach dem Schema `Job-Name (Matrix-Parameter)`.
* Beispiel: `matrix-test (ubuntu-latest, 18.x)`
* Beispiel: `matrix-test (windows-latest, 20.x)`


3. **In den Settings hinzufügen:** Gehe in die Branch Protection Rules, suche unter *Require status checks to pass before merging* nach jedem dieser spezifischen Namen und füge sie **alle einzeln** hinzu.

> **Nachteil dieser Methode:** Wenn du später eine neue Node.js-Version zur Matrix hinzufügst (z. B. `24.x`), musst du die Branch Protection Rules manuell im GitHub-Menü aktualisieren.

---Um in GitHub Workflows, Branch Protection Rules und Repository-Strukturen **Kategorien, Gruppen und themenbasierte Regeln** klar festzulegen, nutzt man am besten eine Kombination aus **Rulesets (Targeting)**, **CODEOWNERS** und **Matrix/Job-Gruppierungen**.

Hier sind die drei wichtigsten Ansätze, wie du das strukturiert umsetzt:

---

## 1. Themenbasierte Branch-Regeln via Rulesets (Target Matching)

Anstatt jeden Branch einzeln zu schützen, kannst du Regeln nach **Namensmustern (Wildcards)** oder **Tags** kategorisieren.

### Konfiguration auf GitHub UI:

* **Feature-Branches:** Muster `feature/*` oder `feat/*`
* **Release-Branches:** Muster `release/v*`
* **Hotfixes:** Muster `hotfix/*`

### Beispiel für ein Themen-Ruleset (`release/*`):

In den **Settings** -> **Rulesets** erstellst du ein neues Ruleset und definierst:

1. **Target branches:** `Include by pattern` -> `release/*`
2. **Bypass list:** Füge z. B. die Gruppe `@org/release-managers` hinzu, damit nur diese Gruppe direkt in Release-Branches eingreifen darf.
3. **Status Checks:** Erfordere spezifische Staging- oder Release-Pipeline-Checks.

---

## 2. Themenbasierte Zuständigkeiten via `CODEOWNERS`

Mit einer `.github/CODEOWNERS`-Datei im Repository teilst du Verzeichnisse und Dateitypen bestimmten Teams oder Kategorien zu. Bei Pull Requests werden diese Gruppen automatisch als Reviewer hinzugefügt.

```ini
# Globaler Fallback (Standard-Team)
*                   @my-org/core-devs

# KATEGORIE: Infrastruktur & CI/CD
.github/ workflows/ @my-org/devops-team
*.tf                @my-org/devops-team
Dockerfile          @my-org/devops-team

# KATEGORIE: Frontend & UI
src/components/     @my-org/frontend-team
src/styles/         @my-org/frontend-team

# KATEGORIE: Backend & API
src/api/            @my-org/backend-team
docs/api/           @my-org/backend-team

# KATEGORIE: Sicherheit & Compliance
security/           @my-org/security-team

```

> **Aktivierung:** aktiviere in deinen Branch Protection Rules / Rulesets die Option **Require review from Code Owners**.

---

## 3. Themenbasierte CI/CD-Status-Checks (Job-Gruppierung)

Wenn du deine GitHub Actions Pipelines nach Themen gliedern möchtest (z. B. *Unit Tests*, *Security Scans*, *E2E Tests*), erstelle für jede Kategorie einen eigenen zusammenfassenden **Summary Job**.

### Workflow-Beispiel (`.github/workflows/ci.yml`):

```yaml
name: CI Suite

on:
  pull_request:
    branches: [ "main", "release/*" ]

jobs:
  # --- KATEGORIE: UNIT & INTEGRATION TESTS ---
  unit-tests:
    name: "Tests: Unit & Integration"
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm test

  # --- KATEGORIE: SECURITY & LINTING ---
  security-scan:
    name: "Security: SAST & Dependency Check"
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run Linter
        run: npm run lint

  # --- THEMENBASIERTER SAMMEL-CHECK FÜR DIE BRANCH PROTECTION ---
  all-checks-passed:
    name: "Quality Gate: All Checks Passed"
    needs: [unit-tests, security-scan]
    runs-on: ubuntu-latest
    if: always()
    steps:
      - name: Evaluation
        run: |
          if [ "${{ needs.unit-tests.result }}" != "success" ] || [ "${{ needs.security-scan.result }}" != "success" ]; then
            echo "Fehler in einer der Themen-Kategorien!"
            exit 1
          fi
          echo "Alle Themen-Checks erfolgreich."

```

In deinen **Branch Protection Rules** musst du anschließend nur noch den Job `Quality Gate: All Checks Passed` eintragen.

---Eine `.github/CODEOWNERS`-Datei in einem Mono-Repository sorgt dafür, dass bei Änderungen an bestimmten Pfaden, Microservices oder Modulen automatisch die jeweiligen Fachteams als Reviewer zugewiesen werden.

Hier ist die Schritt-für-Schritt-Anleitung zur Einrichtung.

---


---
*RK-044 · Teil V · Beginn S. 1275*
