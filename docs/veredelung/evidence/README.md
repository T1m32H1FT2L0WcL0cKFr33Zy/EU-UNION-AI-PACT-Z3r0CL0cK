# Evidenz-Reports (S9 — HCR-SM/CT)

Diese Verzeichnis enthält die **Evidenz** für die Veredelungsarchitektur:
die tatsächlichen Läufe der Quality-Gates, der Negativtests und der
Anker-Verifikation. Die Evidenz liegt **im Repo**, damit sie nachvollziehbar
und reproduzierbar ist (Leitprinzip: *Veredeln, ergänzen, bewahren*).

> **Zweck:** Für die Wissenschaft — jeder Claim der Veredelungsarchitektur
> (Schutz des Kerns, Add-on-only, Governance, Provenienz) ist hier mit
> tatsächlichem, reproduzierbarem Output belegt.

## Index

| Report | Inhalt | Reproduktion |
|--------|--------|--------------|
| [01_gate_runs.md](01_gate_runs.md) | Läufe der Quality-Gates (Anker, EU-Akt, Decoupling, Provenienz) | `python tools/anchor_check.py` u. a. |
| [02_negative_tests.md](02_negative_tests.md) | Negativtests (Read-Only-Block, nicht autorisierter Agent, geschützter Pfad) | s. je Report |
| [03_anchor_verification.md](03_anchor_verification.md) | Anker-Verifikation (Kern-Anker + Vollbaum-Snapshot) | `python tools/anchor_check.py`, `python tools/provenance.py --root . --verify` |

## Wie die Evidenz erzeugt wurde

Alle Outputs wurden **tatsächlich ausgeführt** und wörtlich übernommen
(inkl. Zeitstempel). Die Reproduktion ist in jedem Report angegeben.

- **Gate-Läufe:** Die vier Gates, die in der CI (`.github/workflows/quality-gate.yml`)
  pro PR laufen, wurden lokal ausgeführt und der Output festgehalten.
- **Negativtests:** Die drei Negativtests (S5 Read-Only, S6 nicht autorisierter
  Agent, S8 geschützter Pfad) wurden in isolierten Temp-Verzeichnissen
  ausgeführt, damit das Repo nicht verändert wird.
- **Anker-Verifikation:** Der Kern-Anker (13 geschützte Pfade) und der
  Vollbaum-Snapshot (Provenienz) wurden verifiziert.

## Status

Alle Gates **PASS**, alle Negativtests **verhalten sich wie erwartet**
(blockiert / rot), Anker-Verifikation **PASS**.
