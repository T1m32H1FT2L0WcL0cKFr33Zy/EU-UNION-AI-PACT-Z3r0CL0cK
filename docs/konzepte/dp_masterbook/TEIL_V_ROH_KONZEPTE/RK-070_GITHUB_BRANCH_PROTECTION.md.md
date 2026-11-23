# RK-070 — GITHUB_BRANCH_PROTECTION.md

**Typ:** .md · **Umfang:** 742 Wörter (~2.1 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-main(4)

---

# GitHub Branch Protection & Rulesets — Konfigurations-Playbook

> **Status:** Dieses Repository ist **privat** und ohne GitHub-Pro-Plan sind
> Branch Protection Rules und Rulesets über die API gesperrt
> (`403 — Upgrade to GitHub Pro or make this repository public`).
>
> Sobald **GitHub Pro** aktiviert oder das Repository **öffentlich** gestellt
> wird, kann die folgende Konfiguration 1:1 angewendet werden.
> Die `.github/CODEOWNERS`-Datei ist bereits angelegt und wird dann automatisch
> wirksam.

---

## 1. Branch Protection Rule für `main`

**Pfad:** Settings → Code and automation → Branches → **Add branch ruleset**

| Einstellung | Wert |
| --- | --- |
| Ruleset name | `Main Protection` |
| Status | `Active` |
| Target branches | `Include default branch` (`main`) |
| Require a pull request before merging | ✅ aktiv |
| Require approvals | `1` (mindestens) |
| Dismiss stale pull request approvals when new commits are pushed | ✅ aktiv |
| Require status checks to pass before merging | ✅ aktiv → `Quality Gate: All Checks Passed` |
| Require branches to be up to date before merging | ✅ aktiv (optional) |
| Block force pushes | ✅ aktiv |
| Require signed commits | ✅ aktiv (optional, empfohlen) |
| Require review from Code Owners | ✅ aktiv (nutzt `.github/CODEOWNERS`) |

**Verifizierung:** Ein direkter Push auf `main` schlägt mit
`protected branch hook declined` fehl. Ein PR wird erst freigegeben, wenn der
Status Check `Quality Gate: All Checks Passed` erfolgreich durchgelaufen ist.

> **Voraussetzung für Status Checks:** Der Workflow
> `.github/workflows/quality-gate.yml` muss mindestens einmal erfolgreich
> ausgeführt worden sein, damit der Job-Name in den Einstellungen wählbar ist.
>
> **Wichtiger Hinweis (Matrix):** Der Job `Quality gate (per PR / push)` läuft
> als **Python-Matrix** (3.10 / 3.11 / 3.12) und erzeugt damit **drei**
> separate Check-Runs (`… (3.10)`, `… (3.11)`, `… (3.12)`). In der Branch
> Protection ist daher **nicht** der Matrix-Job einzutragen, sondern der
> **Sammel-Job `Quality Gate: All Checks Passed`**. Er aggregiert das Ergebnis
> aller Matrix-Beine zu **einem** Check und schlägt fehl, sobald **ein**
> Python-Version-Bein fehlschlägt. So muss die Protection Rule nicht pro
> Matrix-Parameter gepflegt werden (Methode 1, siehe
> `docs/GITHUB_SETTINGS_PLAYBOOK.md`).

---

## 2. Themenbasierte Rulesets (Target Matching)

Anstatt jeden Branch einzeln zu schützen, Regeln nach Namensmustern:

| Ruleset | Target branches (Include by pattern) | Status Checks | Bypass list |
| --- | --- | --- | --- |
| `Feature Branches` | `feature/*`, `feat/*` | `Quality Gate: All Checks Passed` | — |
| `Release Branches` | `release/v*` | `Release gate (full-tree verification)` | `@EU-UNION-AI-PACT` |
| `Hotfixes` | `hotfix/*` | `Quality Gate: All Checks Passed` | — |

**Beispiel `release/*`:**

1. Settings → Rulesets → **Create ruleset**
2. Target branches: `Include by pattern` → `release/*`
3. Bypass list: `@EU-UNION-AI-PACT` (nur dieser Account greift direkt in Release-Branches ein)
4. Status Checks: Release-Pipeline-Checks erzwingen

---

## 3. CI-Status-Checks (Job-Gruppierung)

Der Workflow `.github/workflows/quality-gate.yml` enthält:

- `Quality gate (per PR / push)` — läuft bei jedem Push/PR als **Python-Matrix**
  (3.10 / 3.11 / 3.12, Snapshot-unabhängig: Anchor, EU AI Act, Ruff, Mypy,
  Tests, Decouple Check)
- `Release gate (full-tree verification)` — läuft bei `workflow_dispatch` oder
  Tag-Push (`v*`); regeneriert Index + Provenance und verifiziert den ganzen Baum
- `Quality Gate: All Checks Passed` — **Sammel-Job** für die Branch Protection
  (aggregiert das Ergebnis des Quality-Gate-Jobs; bei Matrix-Builds ist nur
  dieser eine Job als Status Check einzutragen)

**Matrix-Builds:** Erzeugt GitHub für jede Parameter-Kombination einen eigenen
Status Check. Empfehlung: Sammel-Job nutzen (Methode 1 im
`docs/GITHUB_SETTINGS_PLAYBOOK.md`), damit die Protection Rule bei
Matrix-Änderungen nicht angepasst werden muss.

---

## 4. CODEOWNERS-Reviews erzwingen

1. Settings → Branches (oder Rulesets) → Regel für `main` → **Edit**
2. **Require a pull request before merging** aktiv
3. ✅ **Require review from Code Owners** setzen
4. **Save changes**

**Verifizierung:** Ein Test-PR mit Änderungen in `/src/compliance/` zeigt den
Owner `@EU-UNION-AI-PACT` automatisch unter *Reviewers* mit *Review required*.

**Lokale Validierung der CODEOWNERS-Datei:**

```bash
# GitHub CLI Extension
gh extension install dcyriller/gh-codeowners
gh codeowners src/compliance/eu_act_check.py   # Owner für eine Datei
gh codeowners                                  # alle Dateien + Owner

# Oder lokal per Validator
npx codeowners-validator --checks=syntax,files
```

---

## 5. Signed Commits (Voraussetzung für "Require signed commits")

```bash
# SSH-Schlüssel für Git-Commits aktivieren
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/<key>.pub
git config --global commit.gpgsign true
```

Danach den öffentlichen SSH-Schlüssel unter
*Settings → SSH and GPG keys* hochladen. Optional: **Vigilant Mode**
(*Flag unsigned commits as unverified*) aktivieren — nur wenn **alle**
Commits signiert werden.


---
*RK-070 · Teil V · Beginn S. 1352*
