# RK-112 — 06_VEREDELUNGSREGEL.md

**Typ:** .md · **Umfang:** 307 Wörter (~0.9 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# 06_VEREDELUNGSREGEL.md — Add-on-only-Regel für Veredelungsmodule (HCR-VE)

Status: **aktiv** — Teil der Veredelungsarchitektur (S8 / HCR-VE).

## Regel

Veredelungsmodule (Refinements) sind **nur als Add-on** zulässig:

1. **Ort:** Ein Veredelungsmodul lebt **ausschließlich** in `src/veredelung/`.
   Es gibt keinen anderen Ort, an dem ein Refinement-Modul definiert werden
   darf.
2. **Additiv:** Ein Modul darf nur **beitragen** (hinzufügen) — es darf den
   geschützten Kern **niemals ändern**. Jede Änderung an einem geschützten
   Pfad wird von `tools/anchor_check.py` (CI-Gate, S3/S4) abgelehnt.
3. **Explizite Schnittstelle:** Jedes Modul implementiert
   `veredelung.base.VeredelungModule` und wird von
   `veredelung.discover_modules()` entdeckt. Die Schnittstelle ist bewusst
   *additiv*: sie bietet `contributes()` (was das Modul hinzufügt) und
   `validate()` (Selbstprüfung). Es gibt **keine** `modify()`/`override()`-
   Oberfläche — die Add-on-only-Regel ist im Typsystem verankert.

Leitprinzip: *Veredeln, ergänzen, bewahren — niemals eigenmächtig
überschreiben.*

## Durchsetzung

| Ebene | Mechanismus |
|---|---|
| **Ort** | `veredelung.discover_modules()` scannt nur `src/veredelung/`. Ein Modul außerhalb wird nicht als Veredelung erkannt. |
| **Additiv** | `tools/anchor_check.py` (CI) verifiziert, dass die geschützten Pfade unverändert sind. Eine Änderung → CI rot. |
| **Schnittstelle** | `VeredelungModule` (ABC) erzwingt `contributes()` + Identität. `validate()` prüft die Gutgeformtheit. |
| **Negativtest** | `tests/test_veredelung.py`: eine Änderung an `src/mesh/policy_engine.py` → `anchor_check` FAIL (CI rot). |

## Geschützte Pfade

Die geschützten Pfade sind in `docs/veredelung/core_anchor.json`
(`protected_paths`) festgehalten und werden von `tools/anchor_check.py`
verifiziert. Sie umfassen u. a. `SYSTEM_CONSTITUTION.md`,
`SOP_DEEP_RESEARCH.md`, `src/compliance/*`, `src/mesh/*` und
`tools/provenance.py`. Ein Veredelungsmodul darf diese Pfade **nicht**
berühren.

## Beispiel

`src/veredelung/anchor_status.py` ist ein minimales, rein additives
Beispielmodul: Es trägt einen read-only-Report zum Status des Core-Ankers bei
(`Contribution(kind="report", name="core_anchor_status")`) und ändert nichts
am Kern.

## Erweiterungsregeln

1. **Neues Modul:** In `src/veredelung/` anlegen, `VeredelungModule`
   implementieren, ein modulseitiges `MODULE`-Objekt exportieren. Es wird
   automatisch von `discover_modules()` gefunden.
2. **Kein Kernzugriff:** Ein Modul darf keine geschützten Pfade importieren
   und *ändern*. Read-only-Zugriff (z. B. zum Lesen des Ankers) ist erlaubt.
3. **Dokumentation:** Jede neue Veredelung wird in `logs/decision_log.md`
   vermerkt (Zeitstempel + Zweck), konsistent mit der Anker-Regel
   (`REFERENCE_ANCHOR.md` §3.4).


---
*RK-112 · Teil V · Beginn S. 1412*
