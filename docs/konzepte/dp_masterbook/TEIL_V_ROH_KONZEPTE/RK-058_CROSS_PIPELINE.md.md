# RK-058 — CROSS_PIPELINE.md

**Typ:** .md · **Umfang:** 957 Wörter (~2.7 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-main(4)

---

# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
# 🔁 CROSS PIPELINE — 3-Clone-Architektur & Automatische Pipeline

> **Zweck:** Das Repository wird **3× geklont** und über eine **Cross-Verbindung**
> zu einer automatischen Pipeline verbunden. Jeder Klon hat eine klare Rolle:
> **Settings**, **Push** und **Persistent**.

## 1. Architektur

```
                    ┌─────────────────────────────┐
                    │   origin (GitHub)           │
                    │   T1m32H1FT2L0WcL0cKFr33Zy/ │
                    │   EU-UNION-AI-PACT-…        │
                    └──────┬──────────────▲───────┘
                 fetch     │              │  push (fast-forward only)
                           ▼              │
        ┌─────────────────────────────────┴──────────────────────────┐
        │  persistent/   (no-checkout, ~2,3 GB)                      │
        │  • vollständiger Objekt-Store, KEIN Worktree               │
        │  • persistenter Backbone: alle Refs, alle Tags, alle       │
        │    Branches — überlebt Worktree-Neuanlagen                 │
        │  • Remote: origin → GitHub                                 │
        └──────────────────────────┬─────────────────────────────────┘
                                   │  lokale Quelle (schneller als GitHub)
                                   ▼
        ┌────────────────────────────────────────────────────────────┐
        │  push/   (voller Klon, ~1,1 GB)                            │
        │  • EINZIGER Klon, der nach origin/main pusht               │
        │  • Pipeline-Workfläche: Gates laufen hier                  │
        │  • Remotes: origin → GitHub, persistent → lokal            │
        └──────────────────────────┬─────────────────────────────────┘
                                   │  lokale Quelle
                                   ▼
        ┌────────────────────────────────────────────────────────────┐
        │  settings/   (voller Klon, ~1,1 GB)                        │
        │  • verwaltet .github/, CODEOWNERS, LICENSE, PATENT         │
        │  • Remotes: origin → GitHub, push → lokal                  │
        └────────────────────────────────────────────────────────────┘
```

**Cross-Verbindung (Remote-Kette):**

| Klon | origin | zusätzliche Remotes |
|---|---|---|
| `persistent/` | GitHub | — |
| `push/` | GitHub | `persistent` → lokaler persistent-Klon |
| `settings/` | GitHub | `push` → lokaler push-Klon |

Jeder Klon erreicht so sowohl GitHub als auch seinen Nachbarn in der Kette —
die Cross-Verbindung ist bidirektional nutzbar (fetch/push über lokale Remotes
ist deutlich schneller als über GitHub).

## 2. Rollen der Klone

| Klon | Rolle | Worktree | Pusht nach origin? |
|---|---|---|---|
| **persistent** | Persistenter Backbone — vollständiger Objekt-Store ohne Worktree. Überlebt Neuanlagen von Worktrees und Sessions; Quelle für schnelle lokale Rebuilds. | ❌ (`--no-checkout`) | ❌ |
| **push** | Pipeline-Workfläche. Einziger Klon mit Push-Recht nach `origin/main` (fast-forward only). Alle 5 Gates laufen hier. | ✅ | ✅ (fast-forward only) |
| **settings** | Verwaltet die GitHub-Einstellungen als Code: `.github/workflows/`, `CODEOWNERS`, `LICENSE`, `PATENT`. | ✅ | ❌ (nur über push) |

## 3. Pipeline-Phasen

`tools/cross_pipeline.py` führt die Phasen in dieser Reihenfolge aus:

| # | Phase | Aktion |
|---|---|---|
| 1 | **fetch** | `git fetch origin --prune` in allen drei Klonen |
| 2 | **mirror** | persistent ← origin: alle Branches + Tags spiegeln |
| 3 | **sync** | push/ und settings/ auf `origin/main` fast-forwarden (schmutziger Worktree blockiert) |
| 4 | **gates** | 5 Quality Gates im push-Klon (müssen grün sein) |
| 5 | **push** | push/main → origin/main, **nur wenn ahead** (fast-forward only, nie force) |

### Die 5 Gates

| Gate | Befehl | Prüft |
|---|---|---|
| 1. Index | `python3 tools/index_builder.py --check` | `docs/index.json` ist aktuell (10.055 Dateien) |
| 2. Provenanz | `python3 tools/provenance.py --verify` | Provenanz-Hash ist gültig |
| 3. EU AI Act | `python3 src/compliance/eu_act_check.py .` | Compliance mit EU AI Act |
| 4. Decoupling | `python3 tools/decouple_check.py .` | Keine gekoppelten Kurzcodes (Muster in `tools/decouple_check.py`) |
| 5. Core Anchor | `python3 tools/anchor_check.py` | 13 geschützte Dateien unverändert |

## 4. Bedienung

```bash
# Status aller drei Klone (HEAD, origin/main, ahead/behind, dirty)
python3 tools/cross_pipeline.py --status

# Vollständige Pipeline (fetch → mirror → sync → gates → push)
python3 tools/cross_pipeline.py

# Einzelne Phase
python3 tools/cross_pipeline.py --phase sync
python3 tools/cross_pipeline.py --phase gates

# Fehlende Klone neu aufbauen (persistent ← lokales Basis-Repo, push ← persistent, settings ← push)
python3 tools/cross_pipeline.py --rebuild

# Basis-Verzeichnis überschreiben
python3 tools/cross_pipeline.py --base /pfad/zu/cross
```

**Standort der Klone:** `~/.copilot/repos/EU-UNION-AI-PACT-Z3r0CL0cK/cross/`
(überschreibbar via `--base` oder Umgebungsvariable `CROSS_HOME`).

## 5. Automatische Pipeline

### GitHub-seitig: `.github/workflows/cross-pipeline.yml`

| Trigger | Wann |
|---|---|
| `schedule: cron "0 6 * * *"` | täglich 06:00 UTC — Health-Check des gesamten Baums |
| `workflow_dispatch` | manuell aus der GitHub-UI |
| `push` auf `main` | nur wenn sich Pipeline-Dateien ändern (tools/*, docs/CROSS_PIPELINE.md) |

Der Workflow läuft alle 5 Gates mit `fetch-depth: 0` (vollständige Historie)
und verifiziert zusätzlich, dass `tools/cross_pipeline.py` und diese
Dokumentation vorhanden und syntaktisch korrekt sind.

### Lokal: Session-Automation

Die lokale Pipeline wird zusätzlich per Session-Automation regelmäßig
ausgeführt (siehe Session-Einstellungen), damit der persistente Klon auch
zwischen GitHub-Runs aktuell bleibt.

## 6. Sicherheitsregeln

1. **Fast-forward only** — die Pipeline pusht nie mit `--force` und löscht nie
   Remote-Refs.
2. **Gates vor Push** — Phase 5 läuft nur, wenn alle 5 Gates grün sind.
3. **Schmutziger Worktree blockiert** — sync weigert sich, wenn push/ oder
   settings/ uncommittete Änderungen haben.
4. **persistent ist schreibgeschützt** — der no-checkout-Klon wird nur
   gespiegelt, nie als Workfläche benutzt.
5. **Divergenz-Handling** — wenn ein Work-Klon divergiert ist, wird er auf
   `origin/main` zurückgesetzt (die Klone sind Pipeline-Mirrors, keine
   Work-Surfaces; eigene Arbeit gehört in einen Worktree).

## 7. Rebuild

Falls ein Klon verloren geht:

```bash
python3 tools/cross_pipeline.py --rebuild
```

- `persistent` wird als `--no-checkout`-Klon aus dem lokalen Basis-Repo
  (`~/.copilot/repos/EU-UNION-AI-PACT-Z3r0CL0cK`) oder — falls dieses fehlt —
  von GitHub neu geklont.
- `push` wird aus `persistent` geklont (lokal, schnell).
- `settings` wird aus `push` geklont (lokal, schnell).
- Alle Remotes werden automatisch neu verdrahtet (Cross-Verbindung).

## 8. Zweite Implementierung (Koexistenz)

Es existiert eine zweite, komplementäre Cross-Pipeline-Implementierung:

| | Diese Implementierung | Zweite Implementierung |
|---|---|---|
| Skript | `tools/cross_pipeline.py` (Python) | `scripts/cross_pipeline.sh` (Bash) |
| Klone | `~/.copilot/repos/EU-UNION-AI-PACT-Z3r0CL0cK/cross/` | `/tmp/eu-ai-pact*` |
| Gates | 5 (Index, Provenanz, EU AI Act, Decoupling, Anchor) | 7 (+ ruff, mypy, pytest) |
| CI | `cross-pipeline-scheduled.yml` (täglich + on-demand) | `cross-pipeline.yml` (3 Lanes bei Push/PR) |
| Doku | `docs/CROSS_PIPELINE.md` (diese Datei) | `CROSS_PIPELINE.md` (Repo-Root) |

Beide bedienen dieselbe Anforderung (3 Klone: Settings / Push / Persistent +
automatische Pipeline) und können parallel betrieben werden.


---
*RK-058 · Teil V · Beginn S. 1325*
