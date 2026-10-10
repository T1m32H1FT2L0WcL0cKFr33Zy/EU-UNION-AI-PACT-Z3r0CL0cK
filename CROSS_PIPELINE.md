# 🔗 Cross Pipeline — 3-Clone-Verbindung (Settings / Push / Persistent)

Dieses Repo wird **dreifach geklont**; jeder Clone hat eine eigene Rolle.
Eine **automatische Pipeline** verbindet sie zu einer Cross-Verbindung:

```
   Settings  ──►  Push  ──►  origin  ──►  Persistent
   (Konfig)     (Arbeit)   (GitHub)     (Backup)
```

## Die 3 Clones

| Rolle | Pfad (Default) | Zweck |
|---|---|---|
| **Settings** | `/tmp/eu-ai-pact-settings` | Quelle der Wahrheit für den Settings-/Governance-Layer (`.github/`, `LICENSE`, `NOTICE`, `PATENT.md`, `SYSTEM_CONSTITUTION.md`, …). Hier werden Konfig-Änderungen gemacht. |
| **Push** | `/tmp/eu-ai-pact` | Aktiver Arbeits-Clone. Hier laufen die 7 Quality Gates und der Push nach `origin/main`. |
| **Persistent** | `/tmp/eu-ai-pact-persistent` | Dauerhafter Mirror/Backup. Wird nach jedem Push auf `origin/main` gespiegelt — bleibt als verifizierter Stand erhalten. |

> Alle drei Clones zeigen mit `origin` auf
> `https://github.com/T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK.git`.

## Lokale automatische Pipeline

**Skript:** `scripts/cross_pipeline.sh`

```bash
# Normaler Lauf (idempotent, fail-fast):
./scripts/cross_pipeline.sh

# Dry-Run (nichts schreiben/pushen, nur anzeigen):
CROSS_DRY_RUN=1 ./scripts/cross_pipeline.sh

# Pfade/Branch überschreiben:
CROSS_PUSH_CLONE=/tmp/eu-ai-pact \
CROSS_SETTINGS_CLONE=/tmp/eu-ai-pact-settings \
CROSS_PERSISTENT_CLONE=/tmp/eu-ai-pact-persistent \
CROSS_BRANCH=main ./scripts/cross_pipeline.sh
```

### Stages

| # | Stage | Aktion |
|---|---|---|
| 0 | **preflight** | Prüft, dass alle 3 Clones + `rsync` vorhanden sind. |
| 1 | **sync-settings** | Kopiert den Settings-Layer aus dem Settings-Clone in den Push-Clone (`rsync`/`cp`, **ohne `--delete`** — es wird nie gelöscht). |
| 2 | **gates** | Läuft die **7 Quality Gates** im Push-Clone (fail-fast). |
| 3 | **regenerate** | Generiert `index` + `provenance` neu und verifiziert die Provenienz. |
| 4 | **push** | Commit + Push des Push-Clones nach `origin/main` — **nur wenn sich etwas geändert hat** (sonst No-Op). |
| 5 | **persistent** | Spielt den Persistent-Clone auf `origin/main` (dauerafter Backup). |

**Eigenschaften:** idempotent (mehrfaches Ausführen sicher), fail-fast (ein
fehlgeschlagenes Gate stoppt die Pipeline), dry-run-fähig.

### Die 7 Quality Gates

1. `python tools/anchor_check.py`
2. `python src/compliance/eu_act_check.py .`
3. `python -m ruff check src tests tools`
4. `python -m ruff format --check src tests tools`
5. `python -m mypy src`
6. `python -m pytest -q`
7. `python tools/decouple_check.py`

## CI-Pipeline (GitHub Actions)

**Workflow:** `.github/workflows/cross-pipeline.yml`
**Name:** `🔗 Cross Pipeline (Settings / Push / Persistent)`

Läuft bei jedem **Push nach `main`** und jedem **Pull Request** — mit drei Lanes:

| Lane | Job | Wann | Aktion |
|---|---|---|---|
| **1** | `settings-validate` | immer | Validiert CODEOWNERS (syntax+files), LICENSE (EUPL-1.2) und die Governance-Dateien. |
| **2** | `push-gate` | immer | Läuft die 7 Quality Gates (Gatekeeper). |
| **3** | `persistent-backup` | nur Push nach `main`, **wenn Lane 1+2 grün** | Verifiziert die Provenienz und lädt ein persistentes Backup-Artefakt hoch (`provenance_manifest.json`, `PRODUCTION_ID.json`, `ip-manifest.json`, 90 Tage). |

**Die Cross-Verbindung in CI:** `persistent-backup` hängt an
`needs: [settings-validate, push-gate]`. Ein persistentes Snapshot entsteht
also **nur**, wenn der Settings-Layer validiert ist **und** alle 7 Gates grün
sind — die drei Lanes sind damit zu einem verifizierten, persistenten Stand
verkettet.

> Die CI-Pipeline **ergänzt** das bestehende `quality-gate.yml` (dort läuft das
> Python-Matrix 3.10/3.11/3.12). Hier zählt die Orchestrierung der drei Lanes.

## Neue Clones anlegen (einmalig)

```bash
# Settings-Clone
git clone /tmp/eu-ai-pact /tmp/eu-ai-pact-settings
git -C /tmp/eu-ai-pact-settings remote set-url origin \
  https://github.com/T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK.git

# Persistent-Clone
git clone /tmp/eu-ai-pact /tmp/eu-ai-pact-persistent
git -C /tmp/eu-ai-pact-persistent remote set-url origin \
  https://github.com/T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK.git
```

## Daten-Schutz

Die Pipeline **löscht keine Daten**: der Settings-Sync verwendet kein
`--delete`, und der Persistent-Clone wird nur auf `origin/main` gespiegelt
(Commits bleiben in `main` erhalten).
