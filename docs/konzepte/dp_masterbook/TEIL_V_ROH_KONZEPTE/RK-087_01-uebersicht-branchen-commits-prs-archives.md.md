# RK-087 — 01-uebersicht-branchen-commits-prs-archives.md

**Typ:** .md · **Umfang:** 532 Wörter (~1.5 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-main(4)

---

# Übersicht: Branches, Commits, Pull Requests & Archives

> Die grundlegenden Bausteine der Versionsverwaltung und Zusammenarbeit auf GitHub.
> Teil der [GitHub-Dokumentation](README.md) · EU-UNION-AI-PACT

---

Auf GitHub sind **Branches**, **Commits**, **Pull Requests** und **Archives** die grundlegenden Bausteine für die Versionsverwaltung und Zusammenarbeit an einem Projekt.

Hier ist die Übersicht aller relevanten Typen und Varianten:

---

## 1. Branches (Zweige)

Ein Branch ist ein isolierter Entwicklungspfad. Er erlaubt es, an neuen Features oder Bugfixes zu arbeiten, ohne den Hauptcode zu beeinträchtigen.

| Type / Bezeichnung | Zweck |
| --- | --- |
| **Main / Master** | Der Standard-Branch. Enthält den produktiven oder stabilen Quellcode. |
| **Feature Branches** | Für die Entwicklung neuer Funktionen (z. B. `feature/login-page`). |
| **Bugfix / Hotfix Branches** | Für dringende Fehlerbehebungen (z. B. `hotfix/security-patch`). |
| **Release Branches** | Vorbereitung einer neuen Version (z. B. `release/v1.2.0`). |
| **Protected Branches** | Spezielle Branch-Regeln auf GitHub: Verhindern direktes Pushen oder erzwingen Reviews. |

---

## 2. Commits (Speicherpunkte)

Ein Commit ist ein Schnappschuss (Snapshot) von Änderungen am Code zu einem bestimmten Zeitpunkt, versehen mit einer Nachricht (*Commit Message*) und einer eindeutigen ID (SHA-Hash).

| Type / Variante | Erklärung |
| --- | --- |
| **Standard Commit** | Normaler Speicherpunkt einzelner oder mehrerer Dateiänderungen. |
| **Signed Commit** | Mit einem GPG/SSH-Schlüssel digital signierter Commit zur Verifizierung der Identität. |
| **Verified Commit** | Von GitHub (z. B. über den Web-Editor oder als signed) als vertrauenswürdig markierter Commit. |
| **Merge Commit** | Ein spezieller Commit, der entsteht, wenn zwei Branches zusammengeführt werden. |
| **Squash Commit** | Ein zusammengefasster Commit, der aus mehreren einzelnen Commits entsteht (z. B. beim Mergen eines PRs). |

---

## 3. Pull Requests (PRs) & Pull Options

Ein **Pull Request** ist eine Aufforderung auf GitHub, Änderungen aus einem Branch in einen anderen (meist `main`) zu übernehmen (*zusammenzuführen / mergen*).

### Arten von Pull Requests

* **Standard Pull Request:** Für normale Reviews, Diskussionen und Code-Integrationen.
* **Draft Pull Request:** Ein Entwurf. Zeigt Arbeit im Prozess (*Work in Progress*) an; kann noch nicht gemergt werden.

### Merge-Arten für Pull Requests auf GitHub

Beim Abschließen eines PRs gibt es drei Arten, wie die Commits übertragen werden:

1. **Create a Merge Commit:** Alle Commits des Branches bleiben erhalten und werden über einen speziellen *Merge-Commit* mit dem Ziel-Branch verbunden.
2. **Squash and Merge:** Alle Commits des PRs werden zu **einem einzigen Commit** zusammengefasst. Der Ziel-Branch bleibt dadurch sehr übersichtlich.
3. **Rebase and Merge:** Die Commits werden einzeln an die Spitze des Ziel-Branches angehängt (*linearer Verlauf*), ohne einen Merge-Commit zu erzeugen.

---

## 4. Archives (Archive)

Archive sind gebündelte, komprimierte Dateien eines Repositorys zu einem bestimmten Stand. Sie dienen meist dem Export oder Bereitstellen von Software-Releases.

| Format / Typ | Verwendung |
| --- | --- |
| **Source Code Archives (`.zip` / `.tar.gz`)** | Automatisch von GitHub erzeugte Downloads des aktuellen Repository-Zustands oder spezifischer Branches/Tags. |
| **Release Assets** | Vom Entwickler manuell oder per CI/CD hochgeladene fertige Dateien (z. B. `.exe`, `.dmg`, `.apk`, erzeugte `.zip`-Dateien). |
| **Archived Repository** | Ein Repository, das auf **Read-Only** (schreibgeschützt) gestellt wurde. Es kann nicht mehr bearbeitet oder gepusht werden, bleibt aber als Archiv einsehbar. |


---
*RK-087 · Teil V · Beginn S. 1386*
