# RK-028 — 03-codeowners-monorepo-hooks.md

**Typ:** .md · **Umfang:** 2,652 Wörter (~7.6 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-main(4)

---

# CODEOWNERS, Monorepo & Pre-Commit Hooks

> CODEOWNERS-Strukturierung, Vererbung, Validierung sowie pre-commit / Husky / lint-staged / Turborepo / Nx.
> Teil der [GitHub-Dokumentation](README.md) · EU-UNION-AI-PACT

---

### Schritt 1: Datei an der richtigen Stelle erstellen

GitHub sucht automatisch an folgenden drei Orten im Repository nach der Datei. Für Mono-Repositories empfiehlt sich das `.github/`-Verzeichnis:

1. `.github/CODEOWNERS` **(Empfohlen)**
2. `CODEOWNERS` (im Root-Verzeichnis)
3. `docs/CODEOWNERS`

> **Verifizierung:** Die Datei `.github/CODEOWNERS` existiert auf dem Standard-Branch (`main`).

---

### Schritt 2: Vererbungsregeln und Syntax verstehen

Es gilt das Prinzip **"Last Match Wins"**: Weiter unten stehende Regeln überschreiben weiter oben stehende allgemeine Regeln.

* **Standard-Owner / Fallback:** Steht ganz oben.
* **Spezifische Pfade:** Stehen weiter unten.
* **Syntax:** `[Pfad/Muster] [Owner1] [Owner2]` (Teams werden mit `@org-name/team-name` adressiert).

---

### Schritt 3: CODEOWNERS für das Mono-Repository strukturieren

Erstelle den Inhalt der `.github/CODEOWNERS`-Datei nach folgendem Muster:

```ini
# ==============================================================================
# GLOBAL FALLBACK
# ==============================================================================
# Alle Dateien, die unten nicht explizit geregelt sind, gehen an das Core-Team.
* @my-org/core-devs

# ==============================================================================
# INFRASTRUKTUR & DEVOPS (Wichtig für das gesamte Repo)
# ==============================================================================
/.github/                     @my-org/devops-team
/terraform/                   @my-org/devops-team
/scripts/                     @my-org/devops-team
*.dockerfile                  @my-org/devops-team
Dockerfile                    @my-org/devops-team

# ==============================================================================
# APPS & MICROSERVICES (packages/ oder apps/)
# ==============================================================================

# Frontend Application
/apps/web-frontend/           @my-org/frontend-team

# Core API Service
/apps/api-service/            @my-org/backend-team

# Payment & Billing Service (Höhere Sicherheitsstufe: 2 Teams)
/apps/payment-service/        @my-org/backend-team @my-org/security-team

# ==============================================================================
# SHARED PACKAGES / LIBRARIES
# ==============================================================================

# UI Component Library
/packages/ui-components/      @my-org/frontend-team

# Shared Database Models & Client
/packages/db-models/          @my-org/backend-team

# Shared TypeScript Utilities
/packages/shared-utils/       @my-org/core-devs

# ==============================================================================
# DOKUMENTATION & COMPLIANCE
# ==============================================================================
/docs/                        @my-org/tech-writers
*.md                          @my-org/tech-writers

```

> **Verifizierung:** Prüfe, ob alle Pfade mit einem führenden `/` beginnen, wenn sie sich auf das Root-Verzeichnis des Repositorys beziehen (z. B. `/apps/web-frontend/`).

---

### Schritt 4: CODEOWNERS-Reviews in den Branch Protection Rules erzwingen

Damit die Code-Eigentümer nicht nur benachrichtigt werden, sondern deren Zusage **zwingend erforderlich** ist, um den PR zu mergen:

1. **Repository Settings öffnen:** 1. Schritt.
Navigiere auf GitHub zu **Settings** -> **Branches** (oder **Rulesets**).

*Verifizierung:* Die Liste der geschützten Branches wird angezeigt.


2. **Regel für den Hauptbranch bearbeiten:** 2. Schritt.
Wähle die Regel für `main` aus und klicke auf **Edit**.

*Verifizierung:* Die Detaileinstellungen des Branch-Schutzes öffnen sich.


3. **Code Owner Review aktivieren:** 3. Schritt.
Stelle sicher, dass **Require a pull request before merging** aktiv ist und setze einen Haken bei **Require review from Code Owners**.

*Verifizierung:* Die Checkbox *Require review from Code Owners* ist selektiert.


4. **Änderungen speichern:** 4. Schritt.
Klicke auf **Save changes**.

*Verifizierung:* Erstelle einen Test-PR mit Änderungen in einem spezifischen Ordner (z. B. `/apps/web-frontend/`). Auf der rechten Seite des PRs wird das entsprechende Team (`@my-org/frontend-team`) automatisch unter *Reviewers* eingetragen und steht auf *Review required*.

Um die Validität deiner `CODEOWNERS`-Datei zu testen, gibt es sowohl lokale Werkzeuge als auch das offizielle GitHub CLI.

---

### Methode 1: Über das GitHub CLI (`gh`) – Empfohlen

Das GitHub CLI besitzt eine integrierte Erweiterung, mit der du prüfen kannst, welche Datei oder Welcher Ordner von welchen Code Owners abgedeckt wird.

#### 1. Extension installieren

```bash
gh extension install dcyriller/gh-codeowners

```

#### 2. Datei/Pfad im Repository testen

Führe den Befehl im Wurzelverzeichnis deines Git-Repositorys aus:

```bash
# Zeigt die Code Owners für eine spezifische Datei an
gh codeowners apps/web-frontend/src/App.tsx

# Zeigt alle Dateien im Repo und deren zugewiesene Owners an
gh codeowners

```

*Verifizierung:* Das Tool gibt den passenden Pfad, den zugewiesenen Owner (z. B. `@my-org/frontend-team`) und die genaue Zeilennummer aus der `CODEOWNERS`-Datei zurück.

---

### Methode 2: Lokal per CLI-Tool (`codeowners-validator`)

Wenn du Syntaxfehler, nicht existierende Teams oder fehlende Pfade lokal (z. B. in einem Pre-Commit Hook) prüfen möchtest, eignet sich das Open-Source-Tool `codeowners-validator`.

#### 1. Installation (per Binary oder Docker)

Über Node/NPM oder Docker:

```bash
# Über npx direkt ausführen
npx codeowners-validator

```

#### 2. Wichtigste Prüfungen durchführen

Das Tool überprüft automatisch:

* **Syntax:** Sind alle Zeilen korrekt formatiert?
* **Duplikate:** Gibt es doppelte oder widersprüchliche Pfadregeln?
* **Pfade:** Existieren die in der `CODEOWNERS`-Datei angegebenen Ordner/Dateien überhaupt im Repository?

```bash
# Beispiel: Nur Syntax und existierende Pfade prüfen
npx codeowners-validator --checks=syntax,files

```

*Verifizierung:* Bei Erfolg erhältst du die Meldung `CODEOWNERS file is valid!`. Bei Fehlern wird dir die genaue Zeile mit dem Syntax- oder Pfadfehler angezeigt.

---

### Methode 3: Prüfen über die GitHub Web-UI

Wenn du Änderungen an der `CODEOWNERS`-Datei auf GitHub im Browser editierst oder per Pull Request einreichst:

1. Gehe im Web-Editor auf die `.github/CODEOWNERS`-Datei.
2. Wenn die Datei Syntaxfehler enthält, zeigt GitHub direkt oben in der Datei ein **rotes Banner** mit einer Fehlermeldung und der fehlerhaften Zeilennummer an.
Um die Validierung deiner `CODEOWNERS`-Datei als automatischen Status Check einzubinden, nutzt du am besten eine **GitHub Action mit `mszostok/codeowners-validator**`.

Das Skript prüft bei jedem Pull Request automatisch, ob die Syntax stimmt, ob angegebene Pfade im Repository existieren und ob genannte Teams vorhanden sind.

---

### Schritt 1: Workflow-Datei anlegen

Erstelle eine neue Datei unter `.github/workflows/codeowners-lint.yml`:

```yaml
name: CODEOWNERS Linter

on:
  pull_request:
    paths:
      - '.github/CODEOWNERS'
      - 'CODEOWNERS'
      - 'docs/CODEOWNERS'
      - '.github/workflows/codeowners-lint.yml'

jobs:
  validate-codeowners:
    name: "Validate CODEOWNERS"
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4

      - name: Validate CODEOWNERS File
        uses: mszostok/codeowners-validator@v0.7.4
        with:
          # Benötigt ein Token mit Leserechten auf Organisation/Teams
          github_access_token: ${{ secrets.GITHUB_TOKEN }}
          
          # Auszuführende Prüfungen:
          # - syntax: Prüft korrekte Formatierung
          # - files: Prüft, ob referenzierte Pfade im Repo existieren
          # - owners: Prüft, ob angegebene Users/Teams auf GitHub existieren
          checks: "syntax,files,owners"
          
          # Verhindert Fehlalarme bei Wildcards wie '*'
          experimental_checks: ""

```

*Verifizierung:* Sobald du einen Pull Request erstellst, der die `CODEOWNERS`-Datei ändert, startet die GitHub Action automatisch und führt die Prüfungen durch.

---

### Schritt 2: Als erforderlichen Status Check erzwingen

Damit ein PR mit fehlerhafter `CODEOWNERS`-Datei nicht gemergt werden kann:

1. **Action einmalig ausführen:** 1. Schritt.
Erstelle einen Test-PR oder pushe die neue `.github/workflows/codeowners-lint.yml`-Datei, damit GitHub den Job-Namen registriert.

*Verifizierung:* Unter dem Reiter **Actions** im Repository ist der Workflow *Validate CODEOWNERS* grün durchgelaufen.


2. **Branch Protection Rules öffnen:** 2. Schritt.
Gehe zu **Settings** -> **Branches** (oder **Rulesets**) und bearbeite die Regel für deinen Hauptbranch (z. B. `main`).

*Verifizierung:* Das Einstellungsfenster für den Branch-Schutz öffnet sich.


3. **Status Check auswählen:** 3. Schritt.
Aktiviere **Require status checks to pass before merging** und suche nach `Validate CODEOWNERS` (dem Job-Namen aus dem Workflow).

*Verifizierung:* `Validate CODEOWNERS` ist in der Liste der erforderlichen Checks eingetragen.


4. **Speichern:** 4. Schritt.
Klicke auf **Save changes**.

*Verifizierung:* Wenn nun jemand in einem PR eine ungültige `CODEOWNERS`-Syntax einreicht, schlägt die Action fehl und blockiert das Mergen des Pull Requests.


Ein Pre-Commit Hook prüft die `CODEOWNERS`-Datei lokal auf deinem Rechner, bevor ein Commit überhaupt erstellt wird. So verhinderst du, dass fehlerhafte Dateien in dein Git-Repository gelangen.

Die Einrichtung klappt am besten mit **pre-commit** (dem Python-basierten Framework für Git Hooks) oder über ein einfaches **posix Shell-Skript**.

---

### Methode 1: Über das `pre-commit` Framework (Empfohlen)

Das `pre-commit` Framework verwaltet Hooks sauber und teamübergreifend im Repository.

#### 1. Pre-Commit installieren

Falls noch nicht vorhanden, installiere das Tool auf deinem System:

```bash
# Arch/EndeavourOS
sudo pacman -S pre-commit

# Fedora
sudo dnf install pre-commit

# Oder via pip
pip install pre-commit

```

#### 2. Konfigurationsdatei `.pre-commit-config.yaml` erstellen

Erstelle diese Datei im Wurzelverzeichnis deines Repositorys:

```yaml
repos:
  - repo: https://github.com/mszostok/codeowners-validator
    rev: v0.7.4  # Oder die aktuellste Version
    hooks:
      - id: codeowners-validator
        name: Validate CODEOWNERS
        # Führt die Prüfungen lokal via Docker/Binary aus
        args: ["--checks=syntax,files"]

```

#### 3. Hook in Git aktivieren

Führe folgenden Befehl im Repository aus:

```bash
pre-commit install

```

*Verifizierung:* Es erscheint die Meldung `pre-commit installed at .git/hooks/pre-commit`.

#### 4. Testen

Führe den Hook einmal manuell aus:

```bash
pre-commit run codeowners-validator --all-files

```

*Verifizierung:* Bei valider Syntax siehst du ein grünes `Passed`. Wenn du testweise einen Syntaxfehler in die `.github/CODEOWNERS` einbaust und `git commit` ausführst, bricht der Commit mit einer Fehlermeldung ab.

---

### Methode 2: Als nativer Shell-Skript Hook (ohne externe Tools)

Wenn du kein zusätzliches Framework installieren möchtest, kannst du die Validierung mit `codeowners-validator` (über `npx`) direkt in das Git-Hooks-Verzeichnis deines Repositories schreiben.

1. **Git Hook Datei anlegen:** Lokal im Repo.
Erstelle oder öffne die Datei `.git/hooks/pre-commit` in deinem Code-Editor.


2. **Skript-Inhalt einfügen:** Executable bash script.
Füge folgenden Inhalt in `.git/hooks/pre-commit` ein:

```bash
#!/usr/bin/env bash
set -e

echo "🔍 Überprüfe CODEOWNERS-Datei..."

# Prüfe, ob npx verfügbar ist
if ! command -v npx &> /dev/null; then
    echo "⚠️  npx wurde nicht gefunden. Skipping CODEOWNERS validation."
    exit 0
fi

# Führe den Linter lokal aus (nur Syntax und Dateiexistenz)
npx --yes codeowners-validator --checks=syntax,files

if [ $? -eq 0 ]; then
    echo "✅ CODEOWNERS ist valide."
else
    echo "❌ CODEOWNERS-Validierung fehlgeschlagen! Commit wird abgebrochen."
    exit 1
fi

```


3. **Ausführrechte vergeben:** Linux / macOS.
Mache das Skript ausfährbar:

```bash
chmod +x .git/hooks/pre-commit

```

*Verifizierung:* Führe `ls -la .git/hooks/pre-commit` aus – die Rechte müssen `-rwxr-xr-x` anzeigen.


4. **Commit-Test durchführen:** Funktion prüfen.
Führe einen Test-Commit durch:

```bash
git commit -m "test: check pre-commit hook"

```

*Verifizierung:* Im Terminal siehst du vor dem Erstellen des Commits die Zeile `🔍 Überprüfe CODEOWNERS-Datei...` und das Ergebnis der Prüfung.

Mit **Husky** lassen sich Git Hooks direkt über das `package.json` im Repository verwalten. Sobald Teammitglieder das Projekt geklont haben und `npm install` (oder `pnpm` / `yarn`) ausführen, wird der Pre-Commit Hook automatisch auf ihren Rechnern eingerichtet.

Hier ist die Schritt-für-Schritt-Anleitung.

---

### Schritt 1: Husky im Projekt installieren und initialisieren

Führe im Wurzelverzeichnis deines Node.js-Projekts folgenden Befehl aus:

```bash
# Bei Verwendung von npm (Husky v9+)
npx husky init

```

*Was passiert dabei?*

1. Husky wird als `devDependencies` installiert.
2. Der Ordner `.husky/` wird im Repository erstellt.
3. In deiner `package.json` wird automatisch ein `prepare`-Script hinzugefügt:
```json
{
  "scripts": {
    "prepare": "husky"
  }
}

```



> **Verifizierung:** Führe `npm run prepare` aus. Es erscheint die Meldung `husky - git hooks installed`. Der Hook-Pfad in Git ist nun auf `.husky/` gesetzt.

---

### Schritt 2: Pre-Commit Hook für CODEOWNERS anlegen

Bei der Initialisierung hat Husky die Datei `.husky/pre-commit` erstellt. Passe deren Inhalt an, um die CODEOWNERS-Validierung auszuführen:

```bash
# Inhalt in .husky/pre-commit schreiben
cat << 'EOF' > .husky/pre-commit
#!/bin/sh
echo "🔍 Überprüfe CODEOWNERS-Datei..."

# Führt den Linter aus (prüft Syntax und Existenz der Pfade)
npx --yes codeowners-validator --checks=syntax,files

if [ $? -ne 0 ]; then
  echo "❌ CODEOWNERS-Validierung fehlgeschlagen! Commit wird abgebrochen."
  exit 1
fi
EOF

```

*Verifizierung:* Prüfe die Datei mit `cat .husky/pre-commit`. Stelle sicher, dass auf Unix-Systemen Ausführrechte vorhanden sind (`chmod +x .husky/pre-commit`).

---

### Schritt 3: Husky-Ordner in Git committen

Damit alle Entwickler im Team den Hook automatisch erhalten, muss der `.husky/`-Ordner versioniert werden.

1. Stelle sicher, dass `.husky/` **nicht** in deiner `.gitignore` steht.
2. Committe die Änderungen:

```bash
git add package.json package-lock.json .husky/pre-commit
git commit -m "chore: add husky pre-commit hook for CODEOWNERS validation"
git push

```

*Verifizierung:* Sobald ein anderes Teammitglied `git pull` ausführt und danach `npm install` startet, wird das `prepare`-Script automatisch ausgeführt und der Pre-Commit Hook ist lokal auf deren Rechner aktiv.

---

### Schritt 4: Lokal testen

Teste den Hook, indem du einen ungültigen Pfad oder Syntaxfehler in `.github/CODEOWNERS` einfügst und versuchst zu committen:

```bash
git add .github/CODEOWNERS
git commit -m "test: invalid codeowners"

```

*Verifizierung:* Der Commit bricht mit der Meldung `❌ CODEOWNERS-Validierung fehlgeschlagen!` ab.
Um Husky in einem **Mono-Repository with Workspaces** (pnpm oder Yarn) einzurichten, ist es Best Practice, Husky **ausschließlich im Root-Verzeichnis** zu installieren.

Da Git-Hooks immer im `.git/`-Ordner des Wurzelverzeichnisses ausgeführt werden, steuert der Root-Hook alle Sub-Packages und Workspaces zentral.

---

### Anpassung für pnpm Workspaces

Bei pnpm muss das `prepare`-Skript im Root-`package.json` liegen.

#### 1. Husky im Root installieren

Führe den Befehl im Wurzelverzeichnis aus:

```bash
pnpm add -Dw husky
pnpm exec husky init

```

#### 2. Root `package.json` anpassen

Stelle sicher, dass das `prepare`-Skript im Haupt-`package.json` konfiguriert ist:

```json
{
  "name": "my-monorepo-root",
  "private": true,
  "scripts": {
    "prepare": "husky"
  }
}

```

*Verifizierung:* Führe `pnpm run prepare` im Root aus. Du solltest die Bestätigung `husky - git hooks installed` sehen.

#### 3. Pre-Commit Hook für Monorepo & CODEOWNERS anpassen

Passe `.husky/pre-commit` an, sodass `pnpm exec` genutzt wird:

```bash
#!/bin/sh
echo "🔍 Starte Monorepo Pre-Commit Checks..."

# CODEOWNERS-Validierung im Root
pnpm exec codeowners-validator --checks=syntax,files

if [ $? -ne 0 ]; then
  echo "❌ CODEOWNERS-Validierung fehlgeschlagen!"
  exit 1
fi

```

*Verifizierung:* Wenn ein Entwickler `pnpm install` im Root ausführt, wird `prepare` automatisch ausgeführt und setzt die Hooks für das gesamte Repository.

---

### Anpassung für Yarn Workspaces (v2 / v3 / v4 Berry)

Yarn v2+ (Berry) führt Lifecycle-Skripte wie `prepare` anders aus als Yarn v1 (Classic). Für moderne Yarn-Versionen gibt es zwei Möglichkeiten:

#### 1. Husky installieren und initialisieren

```bash
yarn add -D husky
yarn husky init

```

#### 2. Root `package.json` konfigurieren

Bei Yarn v2+ nutzt man bevorzugt den `postinstall`-Hook oder `prepare`:

```json
{
  "name": "my-monorepo-root",
  "private": true,
  "workspaces": [
    "apps/*",
    "packages/*"
  ],
  "scripts": {
    "postinstall": "husky"
  }
}

```

*Verifizierung:* Führe `yarn install` aus. Am Ende der Installation wird `husky` aufgerufen und aktiviert den Git-Hook.

#### 3. Pre-Commit Hook anpassen

Erstelle oder passe `.husky/pre-commit` an:

```bash
#!/bin/sh
echo "🔍 Starte Yarn Workspace Checks..."

# Ausführung über yarn exec
yarn exec codeowners-validator --checks=syntax,files

if [ $? -ne 0 ]; then
  echo "❌ CODEOWNERS-Validierung fehlgeschlagen!"
  exit 1
fi

```

---

### Optional: Nur geänderte Workspaces testen (mit `lint-staged`)

Wenn du in einem großen Mono-Repo nicht bei jedem Commit alle Packages testen möchtest, kombiniere Husky mit **lint-staged**.

1. Installiere `lint-staged` im Root:
* pnpm: `pnpm add -Dw lint-staged`
* Yarn: `yarn add -D lint-staged`


2. Erstelle `.lintstagedrc.json` im Root:
```json
{
  ".github/CODEOWNERS": "npx codeowners-validator --checks=syntax,files",
  "apps/web-frontend/**/*.{ts,tsx}": "eslint --fix",
  "packages/ui-components/**/*.{ts,tsx}": "eslint --fix"
}

```


3. Ersetze in `.husky/pre-commit` den Aufruf durch `pnpm exec lint-staged` bzw. `yarn exec lint-staged`.

*Verifizierung:* Führe `git commit` aus. Es werden nur die Linter und Validatoren aufgerufen, deren Dateien im aktuellen Commit verändert wurden.
Bei der Integration von **Husky** und **lint-staged** in ein Monorepo mit **Turborepo** oder **Nx** liegt die Herausforderung darin, Redundanzen zu vermeiden:

* **lint-staged** verarbeitet schnell und lokal nur die geänderten Dateien in Staging.
* **Turborepo / Nx** kümmert sich um das Caching und die parallele Ausführung von Task-Pipelines über ganze Packages hinweg.

Die beste Lösung ist eine direkte **Verbindung von `lint-staged` im Root** mit den **spezifischen Filter-Mechanismen von Turborepo bzw. Nx**.

---

## Option 1: Integration mit Turborepo

In Turborepo nutzt man `--filter=[... my-package]` in Kombination mit `git diff`, um nur betroffene Pakete zu fassen.

### 1. Root `package.json` und `.lintstagedrc.json` einrichten

Installiere die benötigten Pakete im Root-Verzeichnis:

```bash
pnpm add -Dw husky lint-staged
# oder: npm install -D husky lint-staged / yarn add -D husky lint-staged

```

Erstelle die Datei `.lintstagedrc.json` im **Wurzelverzeichnis**:

```json
{
  "*.{ts,tsx,js,jsx}": [
    "eslint --fix",
    "prettier --write"
  ],
  ".github/CODEOWNERS": [
    "npx codeowners-validator --checks=syntax,files"
  ]
}

```

> **Verifizierung:** Teste die Konfiguration manuell im Terminal mit `npx lint-staged`.

### 2. Husky Hook einrichten

Führe `npx husky init` aus und passe die `.husky/pre-commit` an:

```bash
#!/bin/sh
echo "🔍 Starte Linting für geänderte Dateien..."

# Führt lint-staged aus, welches Linter/Formatter auf staged files anwendet
npx lint-staged

# Optional: Turborepo Typecheck nur für geänderte Packages ausführen
npx turbo run typecheck --filter=[HEAD]

```

* **`npx lint-staged`:** Formatiert und lintert nur exakt die `staged` Dateien extrem schnell.
* **`npx turbo run typecheck --filter=[HEAD]`:** Nutzt Turborepo, um den Typecheck nur auf Pakete anzuwenden, die Änderungen gegenüber `HEAD` enthalten.

---

## Option 2: Integration mit Nx

Nx bringt mit `nx affected` ein mächtiges internes Dependency-Graph-Matching mit.

### 1. `.lintstagedrc.json` im Root anlegen

Bei Nx kannst du `lint-staged` nutzen, um einfache Linter/Formatter für geänderte Dateien auszuführen, und schwere Builds/Tests an `nx affected` zu delegieren.

```json
{
  "*.{ts,tsx,js,jsx}": [
    "eslint --fix",
    "prettier --write"
  ],
  "*.json": [
    "prettier --write"
  ]
}

```

### 2. Husky Hook `.husky/pre-commit` mit `nx affected` verknüpfen

Passe `.husky/pre-commit` an:

```bash
#!/bin/sh
echo "🔍 Starte Nx Affected Checks..."

# 1. Schnelles Linter/Formatting für Staged Files
npx lint-staged

# 2. Typecheck & Tests nur für direkt oder indirekt betroffene Nx-Apps/Libs
npx nx affected -t typecheck,test --uncommitted

```

* **`--uncommitted`:** Sag Nx, dass es nur die Projekte analysieren soll, in denen nicht-committete oder staged Änderungen vorliegen.

> **Verifizierung:** Ändere eine Datei in einer einzelnen Library und führe `git commit` aus. Nx führt die Tasks nur für diese Library und deren abhängige Apps aus, überspringt aber nicht-betroffene Projekte im Monorepo.

---


---
*RK-028 · Teil V · Beginn S. 1180*
