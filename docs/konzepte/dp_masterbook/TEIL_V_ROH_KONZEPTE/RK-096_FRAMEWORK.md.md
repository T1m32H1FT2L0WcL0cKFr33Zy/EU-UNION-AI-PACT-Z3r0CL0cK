# RK-096 — FRAMEWORK.md

**Typ:** .md · **Umfang:** 438 Wörter (~1.3 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# Audit System — Framework (dokumentarisch, ohne Code)

Version 1.0 · 2026-09-24 · Geltungsbereich: EU-UNION-AI-PACT Finance Systems Compliance

Dieses Audit-System ist **rein dokumentarisch**: es definiert Kriterien, Schweregrade,
Beweisführung und den Audit-Prozess. Es enthält bewusst keinen ausführbaren Code —
Prüfungen werden manuell oder über die vorhandene Quality-Gate-Toolchain erhoben und
hier dokumentiert. Das codebasierte Gegenstück liegt separat in `src/audit/` (eigener PR).

## 1. Audit-Ziele

1. **Rückverfolgbarkeit** — jedes Konzept-Dokument ist einer Implementierung zugeordnet,
   jede Implementierung einer Quelle (siehe `docs/BUILD_ALL_CONCEPTS.md`).
2. **Vollständigkeit** — alle Module sind registriert (`CompleteBuild`), getestet und
   indiziert.
3. **Qualität** — die Quality-Gate-Chain (pytest, ruff, mypy, EU-Act-Check,
   Decouple-Check, Index, Provenance) ist nachweislich grün.
4. **Compliance** — regulatorische Abdeckung (MiCA, PSD2, DORA, GDPR, AML5, GoBD,
   MiCAR/eIDAS, SEC/CFTC, FINMA, ISO 27001) ist modelliert und prüfbar.
5. **Integrität** — Provenance-Merkle-Root stimmt mit dem Working Tree überein.

## 2. Kriterien-Katalog

| ID | Kriterium | Nachweis | Prüfmethode |
| --- | --- | --- | --- |
| A1 | Jede Quelle hat ein Modul | `docs/BUILD_ALL_CONCEPTS.md` Mapping-Tabelle | Dokumentenabgleich |
| A2 | Jedes Modul ist in `CompleteBuild` registriert | `docs/build_complete_report.json` | Report-Abgleich |
| A3 | Jedes Modul hat Tests | `tests/test_*.py` | Datei-Inventar |
| A4 | Quality Gate vollständig grün | `tools/health_check.py --json` | Tool-Lauf, Screenshot/Log |
| A5 | EU-Act-Check GREEN | `src/compliance/eu_act_check.py` Output | Tool-Lauf |
| A6 | Compliance-Landkarte deckt Ziel-Jurisdiktionen ab | `src/htktc/compliance_map.py`, `FinanceSystemKonzept.compliance` | Code/Docs-Abgleich |
| A7 | Provenance-Merkle verifiziert | `tools/provenance.py --verify` | Tool-Lauf |
| A8 | Keine Secrets im Repo | `.gitignore`, Datei-Inventar | Stichprobe + `git ls-files` |
| A9 | Risiken der Konzepte dokumentiert | Findings im Audit-Report | Report-Abgleich |
| A10 | Deploy-Artefakte aktuell | `deploy_complete/index.html`, `docs/index.json` | Frische-Abgleich |

## 3. Schweregrade

| Stufe | Bedeutung | Behandlung |
| --- | --- | --- |
| K0 | Blocker — Audit ungültig / System nicht benutzbar | Sofort beheben |
| K1 | Hoch — Sicherheits-, Compliance- oder Integritätsmangel | Vor Merge beheben |
| K2 | Mittel — Qualitäts- oder Dokumentationslücke | Issue/Follow-up |
| K3 | Niedrig — Verbesserungshinweis | Backlog |

## 4. Audit-Prozess

1. **Scope festlegen** — geprüft wird der Stand des jeweiligen Branches/PRs.
2. **Evidence sammeln** — Tool-Läufe werden mit Datum/Output dokumentiert;
   keine Behauptung ohne Quellenangabe (Datei, Log, Hash).
3. **Kriterien bewerten** — je Kriterium: PASS / FINDING(K1–K3) / FAIL(K0).
4. **Findings auflisten** — ID, Schweregrad, Fundstelle, empfohlene Maßnahme.
5. **Urteil** — GREEN (kein K0/K1), YELLOW (K2/K3 offen), RED (K0/K1 offen).

## 5. Berichtsformat

Der gefüllte Audit-Report liegt als `AUDIT_REPORT_<datum>.md` neben diesem
Framework. Er referenziert ausschließlich prüfbare Artefakte (Dateipfade,
Tool-Ausgaben, Merkle-Roots) — keine Screenshots, keine externen Behauptungen.


---
*RK-096 · Teil V · Beginn S. 1396*
