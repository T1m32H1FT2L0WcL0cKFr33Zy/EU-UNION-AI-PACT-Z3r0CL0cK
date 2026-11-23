# RK-081 — FUNCTIONAL_IDENTITIES.md

**Typ:** .md · **Umfang:** 582 Wörter (~1.7 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# FUNCTIONAL_IDENTITIES.md — Katalog geschützter Funktionen (HCR-HF)

Status: **aktiv** — Teil der Veredelungsarchitektur (S7 / HCR-HF).

## Zweck

Dieser Katalog verankert die **funktionalen Identitäten** der Kernkomponenten:
die beobachtbaren Verhaltensverträge, die bei jeder Veredelung **erhalten**
bleiben müssen. Eine Veredelung darf diese Identitäten nicht ändern — wer sie
bricht, bricht `tests/test_functional_identities.py` (CI-Gate, S4).

Leitprinzip: *Veredeln, ergänzen, bewahren — niemals eigenmächtig überschreiben.*

Eine **funktionale Identität** ist ein minimaler, testbarer Verhaltensvertrag:
*Welche Funktion, bei welchem Input, liefert welches beobachtbare Ergebnis?*
Sie ist bewusst kleiner als die Implementierung — interne Refactorings sind
erlaubt, solange die Identität stabil bleibt.

## Verankerung

Jede Identität hat:
- **ID** — stabiler Bezeichner (z. B. `FI-EUACT-GREEN`).
- **Komponente** — der geschützte Pfad (siehe `REFERENCE_ANCHOR.md`).
- **Vertrag** — der beobachtbare Verhaltensvertrag.
- **Test** — der Test in `tests/test_functional_identities.py`, der sie verankert.

Eine Änderung an einer Kernfunktion, die eine Identität bricht, **muss**
entweder die Identität hier aktualisieren (mit Begründung + Anchor-Update)
oder abgelehnt werden.

---

## Identitäten

### FI-EUACT-GREEN — Souveränitäts-Check bleibt grün

- **Komponente:** `src/compliance/eu_act_check.py` (geschützt)
- **Funktion:** `EUActSovereigntyCheck(project_root).check_project()`
- **Vertrag:** Für das aktuelle Projekt liefert der Check den Status
  `SovereigntyStatus.GREEN` — die erforderlichen Dokumente
  (`logs/decision_log.md`, `SYSTEM_CONSTITUTION.md`, `SOP_DEEP_RESEARCH.md`)
  sind vorhanden und kein Python-Modul (außer dem Checker selbst) enthält
  verbotene Muster (Mass-Surveillance, Social Scoring, Manipulation,
  Unauthorized Access, Self-Spreading).
- **Bedeutung:** Der Grundrechts- und Souveränitätsfilter (§4 der
  SYSTEM_CONSTITUTION) ist intakt. Ein ROT-Status wäre ein Compliance-Bruch.
- **Test:** `test_eu_act_check_is_green`

### FI-CP-DENY — ControlPlane verweigert nicht freigegebenen Agenten

- **Komponente:** `src/mesh/control_plane.py` (geschützt)
- **Funktion:** `ControlPlane.execute(tool_name, action, input_summary, context)`
- **Vertrag:** Ruft ein nicht freigegebener Agent (`identity.approved is False`)
  `execute()` auf, wird mit `PermissionError` abgewiesen — **bevor** jegliche
  Tool-Ausführung oder Policy-Bewertung stattfindet. Ein Agent, dem das Tool
  nicht zugewiesen ist (`can_use_tool` ist False), wird ebenfalls mit
  `PermissionError` abgewiesen.
- **Bedeutung:** Zero-Trust-Autorisierung ist intakt. Ohne diese Verweigerung
  könnten nicht autorisierte Agenten Tools ausführen.
- **Test:** `test_control_plane_denies_unapproved_agent`,
  `test_control_plane_denies_unassigned_tool`

### FI-RBAC-VERIFY — RBAC-Token-Verifikation

- **Komponente:** `src/finance/open_banking_platform.py`
- **Funktion:** `RoleTokenService(secret).verify(token)`
- **Vertrag:**
  - Für ein gültiges, nicht abgelaufenes Token (ausgestellt mit
    `RoleTokenService.issue()`) liefert `verify()` einen `Principal` mit dem
    korrekten `subject` und `role`.
  - Für ein manipuliertes Token (falsche Signatur) oder ein abgelaufenes Token
    wirft `verify()` `ValueError`.
  - Ein Signatur-Secret mit weniger als 32 Bytes wird bei der Konstruktion
    mit `ValueError` abgewiesen.
- **Bedeutung:** Die HMAC-basierte Rollen-Verifikation ist kryptographisch
  intakt. Ein Bruch würde unbefugte Rollenhöhung ermöglichen.
- **Test:** `test_rbac_token_roundtrip`, `test_rbac_token_rejects_tampered`,
  `test_rbac_token_rejects_expired`, `test_rbac_rejects_short_secret`

### FI-PROV-DETERMINISM — Provenanz-Determinismus

- **Komponente:** `tools/provenance.py` (geschützt)
- **Funktion:** `build_provenance(root)`
- **Vertrag:** Für denselben Dateibaum (gleiche Pfade + Inhalte) liefert
  `build_provenance()` **deterministisch** dasselbe `merkle_root` und dieselbe
  `production_id` (abgesehen vom Produktionsdatum). Zwei unabhängige Läufe über
  einen identischen Baum ergeben identische Merkle-Wurzeln.
- **Bedeutung:** Die Vollbaum-Anker (L0, `REFERENCE_ANCHOR.md`) sind
  reproduzierbar. Ohne Determinismus wäre die Provenanz-Aussage
  (`PRODUCTION_ID.json`) nicht überprüfbar.
- **Test:** `test_provenance_is_deterministic`

---

## Erweiterungsregeln

1. **Neue Identität:** Wird eine neue Kernfunktion geschützt, wird sie hier mit
   ID, Komponente, Vertrag und Test ergänzt — und der Test in
   `tests/test_functional_identities.py` ergänzt.
2. **Geänderte Identität:** Ändert sich ein Verhaltensvertrag (bewusst,
   dokumentiert), wird die Identität hier aktualisiert **und** der Anchor
   (`core_anchor.json`) im selben PR aktualisiert (siehe `REFERENCE_ANCHOR.md`
   §4).
3. **Keine stillen Änderungen:** Eine Änderung, die eine Identität bricht,
   ohne sie hier zu aktualisieren, wird vom CI-Gate (S4) abgelehnt.

## Abgrenzung

- **Funktionale Identität (dieses Dokument):** beobachtbarer
  Verhaltensvertrag, stabil über Refactorings.
- **Core Anchor (`core_anchor.json`):** byte-exakte Integrität der geschützten
  Pfade (S2/S3). Der Anchor ist strenger — er bricht bei *jeder* Byte-Änderung
  eines geschützten Pfads, auch bei harmlosen Refactorings.
- **Beziehung:** Der Core Anchor schützt die *Dateien*, die funktionalen
  Identitäten schützen das *Verhalten*. Eine Veredelung, die einen geschützten
  Pfad ändert, muss beide prüfen: Anchor-Update (Datei) + Identität (Verhalten).


---
*RK-081 · Teil V · Beginn S. 1374*
