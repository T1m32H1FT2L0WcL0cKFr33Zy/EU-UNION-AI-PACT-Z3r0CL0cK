# RK-041 — 04-releases-commitlint-changesets.md

**Typ:** .md · **Umfang:** 1,803 Wörter (~5.2 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-main(4)

---

# Releases: Commitlint, Changesets & Semantic Release

> Conventional Commits, Versions-Bumps und automatisierte Release-Pipelines.
> Teil der [GitHub-Dokumentation](README.md) · EU-UNION-AI-PACT

---

## Best Practices für Performance im Monorepo

1. **Kein `turbo run lint` in `lint-staged` aufrufen:** Wenn du innerhalb von `lint-staged` Turborepo-Pipelines aufrufst, die das gesamte Repo scannen, geht der Performance-Vorteil von `lint-staged` verloren.
2. **Typechecks getrennt behandeln:** TypeScript-Compiler (`tsc`) kann nicht isoliert auf einzelnen Dateien arbeiten, sondern benötigt den gesamten Projekt-Kontext. Lass Typechecks daher über `turbo run typecheck --filter=[HEAD]` oder `nx affected -t typecheck` laufen, während `lint-staged` nur für ESLint/Prettier zuständig ist.
3. **Staging nach Korrekturen erhalten:** `lint-staged` fügt automatisch korrigierte Prettier/ESLint-Änderungen wieder dem Git-Staging hinzu.
Die Durchsetzung von konventionellen Commit-Nachrichten (nach dem [Conventional Commits](https://www.conventionalcommits.org/)-Standard) erfolgt über den Git-Hook `commit-msg`.

In einem Monorepo installierst und konfigurierst du **Commitlint** direkt im **Root-Verzeichnis**, damit die Regeln für das gesamte Repository gelten.

---

### Schritt 1: Commitlint-Pakete im Root installieren

Installiere die Commitlint CLI und die Standard-Konfiguration (`@commitlint/config-conventional`) im Wurzelverzeichnis deines Monorepos:

```bash
# pnpm
pnpm add -Dw @commitlint/cli @commitlint/config-conventional

# npm
npm install -D @commitlint/cli @commitlint/config-conventional

# Yarn
yarn add -D @commitlint/cli @commitlint/config-conventional

```

---

### Schritt 2: Commitlint-Konfigurationsdatei erstellen

Erstelle im Root-Verzeichnis die Datei `commitlint.config.js` (oder `.commitlintrc.json`):

```javascript
// commitlint.config.js (im Root-Verzeichnis)
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Optional: Anpassen oder Erweitern von Scopes/Types
    'type-enum': [
      2,
      'always',
      [
        'build',
        'chore',
        'ci',
        'docs',
        'feat',
        'fix',
        'perf',
        'refactor',
        'revert',
        'style',
        'test',
      ],
    ],
  },
};

```

> **Verifizierung:** Teste die Konfiguration im Terminal mit einer ungültigen Commit-Nachricht:
> ```bash
> npx commitlint --from=HEAD~1 --to=HEAD
> 
> ```
> 
> 

---

### Schritt 3: Husky `commit-msg` Hook einrichten

Verknüpfe Commitlint mit dem `commit-msg`-Hook von Husky. Dieser Hook wird von Git aufgerufen, sobald eine Commit-Nachricht eingegeben wird.

Führe im Terminal den Befehl aus, um die Hook-Datei anzulegen:

```bash
# Für Husky v9+
npx husky add .husky/commit-msg 'npx --no -- commitlint --edit "$1"'

```

Falls die Datei `.husky/commit-msg` manuell erstellt oder bearbeitet wird, sollte ihr Inhalt so aussehen:

```bash
#!/bin/sh
# .husky/commit-msg

# pnpm / npm / yarn
npx --no -- commitlint --edit "$1"

```

> **Wichtig für Windows/Linux Permissions:** Stelle sicher, dass die Hook-Datei ausführbar ist (`chmod +x .husky/commit-msg`).

---

### Schritt 4: Funktionalität testen

Versuche einen Commit mit einer **ungültigen** Commit-Nachricht zu erstellen:

```bash
git commit -m "bad commit message"

```

*Verifizierung:* Der Commit bricht sofort mit einer Fehlermeldung von Commitlint ab:

```text
✖   input: bad commit message
✖   subject may not be empty [subject-empty]
✖   type may not be empty [type-empty]

✖   found 2 errors, 0 warnings

```

Führe danach einen Commit mit einer **gültigen** nach Conventional Commits geregelten Nachricht aus:

```bash
git commit -m "feat(web-frontend): add user login button"

```

*Verifizierung:* Der Commit wird erfolgreich von Git erstellt.

---

### Optionale Ergänzung: Scopes auf Monorepo-Packages begrenzen

Um sicherzustellen, dass nur existierende Apps oder Packages als Scope verwendet werden (z. B. `feat(api-service): ...`), kannst du die Packages dynamisch in `commitlint.config.js` laden:

```javascript
// commitlint.config.js
const fs = require('fs');
const path = require('path');

// Liest automatisch Ordnernamen aus apps/ und packages/ aus
const getPackages = (dir) => {
  const fullPath = path.resolve(__dirname, dir);
  if (!fs.existsSync(fullPath)) return [];
  return fs.readdirSync(fullPath);
};

module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [
      2,
      'always',
      [
        ...getPackages('apps'),
        ...getPackages('packages'),
        'root',
        'deps',
        'release',
      ],
    ],
  },
};

```
Sowohl **Changesets** als auch **Semantic Release** automatisieren Versionierung, Changelogs und Releases im Monorepo.

Für **JS/TS-Monorepos (pnpm, Yarn, Turborepo, Nx)** ist **Changesets** der Goldstandard, da es explizite PR-basierte Release-Garantien bietet. **Semantic Release** eignet sich besonders für vollautomatische, kontinuierliche Releases direkt aus Commits.

---

## Option 1: Changesets einrichten (Empfohlen für Monorepos)

Changesets kombiniert **Entwickler-Intent** (Entwickler beschreiben Änderungen pro PR) mit **vollautomatischer Release-Ausführung** via CI.

### 1. Installation und Initialisierung im Root

Installiere das CLI im Wurzelverzeichnis deines Monorepos:

```bash
# pnpm
pnpm add -Dw @changesets/cli

# npm / yarn
npm install -D @changesets/cli

```

Initialisiere Changesets im Repo:

```bash
npx changeset init

```

*Was passiert dabei?* Es wird der Ordner `.changeset/` mit einer `config.json` erstellt.

### 2. `.changeset/config.json` anpassen

Stelle sicher, dass dein Package Manager und der Hauptbranch korrekt eingetragen sind:

```json
{
  "$schema": "https://unpkg.com/@changesets/config@3.0.0/schema.json",
  "changelog": "@changesets/cli/changelog",
  "commit": false,
  "fixed": [],
  "linked": [],
  "access": "public",
  "baseBranch": "main",
  "updateInternalDependents": "patch",
  "ignore": []
}

```

### 3. Entwickler-Workflow: Changeset erstellen

Wenn ein Entwickler ein Feature oder ein Bugfix fertiggestellt hat, führt er lokal vor dem Commit aus:

```bash
npx changeset

```

* **Ablauf:** Das CLI fragt interaktiv:
1. Welche Packages im Monorepo sind betroffen?
2. Ist es ein `major`, `minor` oder `patch` SemVer-Bump?
3. Gib eine kurze Zusammenfassung für das Changelog ein.


* **Ergebnis:** Es entsteht eine kleine Markdown-Datei unter `.changeset/my-cool-feature.md`. Diese Datei wird normal mit in den PR committet.

### 4. Automatisiertes Release per GitHub Actions

Erstelle die Workflow-Datei `.github/workflows/release.yml`:

```yaml
name: Release

on:
  push:
    branches:
      - main

concurrency: ${{ github.workflow }}-${{ github.ref }}

jobs:
  release:
    name: Release & Versioning
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20

      - name: Install Dependencies
        run: pnpm install --frozen-lockfile # Passe an dein npm/yarn an

      - name: Create Release PR or Publish
        id: changesets
        uses: changesets/action@v1
        with:
          publish: pnpm run release # Deaktivieren, falls keine npm-Publishing gewünscht ist
          version: pnpm run version-packages
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          NPM_TOKEN: ${{ secrets.NPM_TOKEN }}

```

Trage in deiner Root-`package.json` die entsprechenden Scripts ein:

```json
{
  "scripts": {
    "version-packages": "changeset version",
    "release": "turbo run build && changeset publish"
  }
}

```

* **Funktionsweise:**
1. Wenn Commits mit `.changeset/*.md`-Dateien in `main` gelandet sind, erstellt die Action automatisch einen **"Version Packages"-Pull-Request**.
2. Dieser PR fasst alle Changelogs zusammen und aktualisiert die `package.json`-Versionen aller betroffenen Monorepo-Packages.
3. Sobald dieser "Version Packages"-PR gemergt wird, führt Changesets den Release (npm publish & Git Tags) durch.



> **Verifizierung:** Führe `npx changeset` lokal aus, erstelle den Commit und pushe. Auf GitHub sollte die Action starten und den automatischen Release-PR erstellen.

---

## Option 2: Semantic Release einrichten (Vollautomatisch via Commit-Messages)

Wenn du keine interaktiven Changeset-Dateien nutzen möchtest, sondern die Versionen **rein aus den Commitlint / Conventional Commits** berechnet werden sollen, nutzt man `semantic-release` mit dem Monorepo-Plugin `multi-semantic-release` (oder `@semantic-release/monorepo`).

### 1. Pakete installieren

Installiere `semantic-release` und `multi-semantic-release` im Root:

```bash
# pnpm
pnpm add -Dw semantic-release multi-semantic-release @semantic-release/commit-analyzer @semantic-release/release-notes-generator @semantic-release/git @semantic-release/github

# npm
npm install -D semantic-release multi-semantic-release @semantic-release/commit-analyzer @semantic-release/release-notes-generator @semantic-release/git @semantic-release/github

```

### 2. `.releaserc.json` in den einzelnen Sub-Packages anlegen

Lege in jedem betroffenen Unterordner (z. B. `apps/web-frontend/.releaserc.json` oder `packages/ui-components/.releaserc.json`) eine eigene Konfiguration an:

```json
{
  "branches": ["main"],
  "plugins": [
    "@semantic-release/commit-analyzer",
    "@semantic-release/release-notes-generator",
    ["@semantic-release/changelog", {
      "changelogFile": "CHANGELOG.md"
    }],
    ["@semantic-release/git", {
      "assets": ["package.json", "CHANGELOG.md"],
      "message": "chore(release): ${nextRelease.version} [skip ci]\n\n${nextRelease.notes}"
    }],
    "@semantic-release/github"
  ]
}

```

### 3. Release Script in Root-`package.json` und GitHub Actions

Füge in der Root-`package.json` folgendes Script ein:

```json
{
  "scripts": {
    "release": "multi-semantic-release"
  }
}

```

Erstelle die GitHub Actions Workflow-Datei `.github/workflows/release-semantic.yml`:

```yaml
name: Semantic Release

on:
  push:
    branches:
      - main

jobs:
  release:
    name: Run Multi-Semantic-Release
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20

      - name: Install Dependencies
        run: pnpm install --frozen-lockfile

      - name: Run Release
        run: npx multi-semantic-release
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          NPM_TOKEN: ${{ secrets.NPM_TOKEN }}

```

* **Funktionsweise:**
1. `multi-semantic-release` analysiert die Commit-Historie seit dem letzten Tag für **jedes Package einzeln**.
2. Wenn ein Commit nach dem Muster `fix(ui-components): ...` gemacht wurde, erhöht sich nur bei `ui-components` die Patch-Version.
3. Git-Tags (`package-name@v1.0.1`), GitHub Releases und `CHANGELOG.md`-Dateien werden direkt im CI-Run erstellt.



---

## Vergleich: Changesets vs. Semantic Release

| Feature | Changesets | Semantic Release |
| --- | --- | --- |
| **Monorepo-Support** | Native & First-Class (pnpm/Yarn/Turborepo) | Über Community-Plugins (`multi-semantic-release`) |
| **Auslöser** | PR + Explizite `.changeset/*.md` Datei | Strikte Conventional Commits (`feat:`, `fix:`) |
| **Release-Kontrolle** | Erstellt erst einen **Release PR** vor dem Veröffentlichen | Releases werden **sofort bei Push auf `main**` getätigt |
| **Menschliche Kontrolle** | Hoch (Zusammenfassung der Release-Notes kann editiert werden) | Vollautomatisch |

---Changesets geht hervorragend mit internen Abhängigkeiten (*Internal Dependents*) in Monorepos um. Das Verhalten hängt davon ab, **welche Art von SemVer-Range** in den `package.json`-Dateien verwendet wird und wie Changesets konfiguriert ist.

Nehmen wir an: **Package A** hängt von **Package B** ab (`dependencies` oder `peerDependencies`).

---

### 1. Das Standardverhalten bei Version-Bumps

Wenn du für **Package B** ein Changeset mit einem **`minor`** oder **`major`** Bump anlegst (z. B. `0.1.0` ➔ `0.2.0` oder `1.0.0` ➔ `2.0.0`):

1. **Prüfung der SemVer-Range:** Changesets prüft, ob die neue Version von Package B noch in die in Package A definierte Version-Range passt (z. B. `"package-b": "^1.0.0"`).
2. **Automatischer Bump von Package A:**
* Fällt die neue Version von Package B **aus der Range** (oder bei jedem Major-Bump), führt Changesets **automatisch einen Patch-Bump auf Package A** aus.
* Der Grund: Package A muss aktualisiert und mit der neuen Version von Package B neu veröffentlicht/getestet werden.


3. **Changelog-Eintrag:** In das Changelog von Package A wird automatisch eine Notiz eingetragen:
> *Updated dependencies: `package-b@2.0.0*`



---

### 2. Konfiguration in `.changeset/config.json`

Du kannst das genaue Verhalten über das Feld **`updateInternalDependents`** in deiner `.changeset/config.json` steuern:

```json
{
  "$schema": "https://unpkg.com/@changesets/config@3.0.0/schema.json",
  "baseBranch": "main",
  "updateInternalDependents": "patch"
}

```

Mögliche Werte für `updateInternalDependents`:

* **`"patch"` (Standard & Empfohlen):** Wenn eine Abhängigkeit (Package B) erhöht wird und die Range von Package A gesprengt wird, erhält Package A automatisch einen **Patch-Bump** (`1.0.0` ➔ `1.0.1`).
* **`"out-of-range"`:** Erhöht Package A nur dann, wenn die neue Version von Package B die SemVer-Range in Package A verlässt.
* **`"always"`:** Erhöht Package A **immer**, wenn Package B gebumped wird – selbst bei einem kleinen Bugfix/Patch in Package B.

---

### 3. Exakte Kopplung ("Fixed" oder "Linked" Packages)

Manchmal sollen bestimmte Pakete im Monorepo **immer die exakt gleiche Versionsnummer** besitzen (z. B. `@my-org/core` und `@my-org/cli`). Dafür bietet Changesets zwei Modi in `.changeset/config.json`:

#### `fixed` (Synchroner Bump)

Alle Pakete in einer `fixed`-Gruppe werden **immer zusammen auf die jeweils höchste Versionsstufe gebumped**, sobald eines davon ein Changeset hat.

```json
{
  "fixed": [
    ["@my-org/package-a", "@my-org/package-b"]
  ]
}

```

*Ergebnis:* Ein `minor`-Bump in Package B führt automatisch auch zu einem `minor`-Bump in Package A, selbst wenn A gar nicht direkt geändert wurde.

#### `linked` (Gekoppelte Major-Bumps)

Die Pakete behalten ihre eigenen Versionen, aber wenn eines einen Major-Bump erfährt, werden die anderen mitgezogen.

```json
{
  "linked": [
    ["@my-org/package-a", "@my-org/package-b"]
  ]
}

```

---

### 4. Praxis-Beispiel für den Ablauf

1. **Änderung:** Du machst eine Breaking Change in `package-b`.
2. **Changeset erstellen:** Du führst `npx changeset` aus, wählst `package-b` und gibst `major` an.
3. **Release PR:** Wenn Changesets den "Version Packages" PR erstellt (`npx changeset version`), siehst du im Diff:
* `packages/package-b/package.json`: `1.2.0` ➔ `2.0.0`
* `packages/package-a/package.json`:
* Dependency auf `package-b`: `"^1.2.0"` ➔ `"^2.0.0"`
* Eigene Version: `1.0.0` ➔ `1.0.1` (Patch-Bump wegen abhängigem Release)


* `packages/package-a/CHANGELOG.md`: Enthält automatisch die Info über das Dependency-Update.Ja, auf GitHub und in Git-Repositorys gibt es sowohl für die **thematische Code-Kategorisierung** als auch für das **Einbinden von Patenten und eigenen Rechte-Hinweisen** erprobte Standards und Mechanismen.

---


---
*RK-041 · Teil V · Beginn S. 1260*
