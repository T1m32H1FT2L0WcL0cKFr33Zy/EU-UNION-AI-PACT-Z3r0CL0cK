# RK-104 — 02_negative_tests.md

**Typ:** .md · **Umfang:** 396 Wörter (~1.1 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# 02 — Negativtests

Tatsächliche Läufe der drei Negativtests. Jeder Negativtest belegt, dass
ein **unerwünschtes Verhalten blockiert** wird (Read-Only-Modus, nicht
autorisierter Agent, Änderung an einem geschützten Pfad).

> **Reproduktion:** Jeder Test wurde in einem isolierten Temp-Verzeichnis
> ausgeführt, damit das Repo nicht verändert wird. Die Logik entspricht
> den Tests in `tests/test_guard.py` (S5), `tests/test_agentic_grid.py`
> (S6) und `tests/test_veredelung.py` (S8).

## 1. S5 (HCR-OT): Read-Only-Modus blockiert Schreibzugriff

**Erwartet:** Im Read-Only-Modus wird ein Schreibzugriff blockiert
(`WriteBlockedError`) und im Audit-Log festgehalten.

```
======================================================================
NEGATIVTEST S5 (HCR-OT): Read-Only-Modus blockiert Schreibzugriff
======================================================================
BLOCKIERT (erwartet): Write blocked (read-only mode active): test_write -> output.txt by operator
Audit-Log-Eintrag:
  {"timestamp": "2026-10-09T07:48:42.362010+00:00", "action": "test_write", "path": "output.txt", "identity": "operator", "allowed": false, "reason": "read-only mode active"}
```

**Ergebnis:** Schreibzugriff **blockiert** + im Audit-Log
(`logs/write_guard_audit.jsonl`) mit `allowed: false` festgehalten.

## 2. S6 (HCR-NIP): nicht autorisierter Agent wird blockiert + geloggt

**Erwartet:** Ein nicht freigegebener Agent (`approved=False`) wird von der
Governance-Brücke blockiert, der Versuch wird geloggt und der Agent
terminiert (SYSTEM_CONSTITUTION §2).

```
======================================================================
NEGATIVTEST S6 (HCR-NIP): nicht autorisierter Agent wird blockiert + geloggt
======================================================================
BLOCKIERT + TERMINIERT (erwartet): Agent 42777d27-e6b9-4343-a204-cebb0ee300b9 ist nicht freigegeben.
Log-Eintrag (logs/unauthorized_attempt.jsonl):
  {"event": "UNAUTHORIZED_ATTEMPT", "timestamp": "2026-10-09T07:48:42.381423+00:00", "agent_id": "42777d27-e6b9-4343-a204-cebb0ee300b9", "agent_name": "intruder", "tool": "grid.run_check", "reason": "Agent 42777d27-e6b9-4343-a204-cebb0ee300b9 ist nicht freigegeben."}
```

**Ergebnis:** Agent **blockiert + terminiert** + der Versuch wird in
`logs/unauthorized_attempt.jsonl` als `UNAUTHORIZED_ATTEMPT` festgehalten.

## 3. S8 (HCR-VE): Änderung an `src/mesh/policy_engine.py` → CI rot

**Erwartet:** Eine Änderung an einem geschützten Kern-Pfad macht den
Anker-Check **FAIL** (Exit-Code 1), d. h. die CI wird rot.

```
======================================================================
NEGATIVTEST S8 (HCR-VE): Änderung an src/mesh/policy_engine.py -> CI rot
======================================================================
Baseline (unverändert):
ANCHOR CHECK: PASS (anchor_version 1, 13 protected files, core root 88f61470c85b5dc7…)
  PASS
Nach Änderung an src/mesh/policy_engine.py:
ANCHOR CHECK: FAIL
  - hash mismatch: src/mesh/policy_engine.py
  - size mismatch: src/mesh/policy_engine.py
A protected core path changed without an anchor update. Per REFERENCE_ANCHOR.md section 3.1 this requires explicit approval and: python tools/anchor_check.py --generate
  Exit-Code: 1  (FAIL — CI rot (erwartet)
```

**Ergebnis:** Baseline **PASS**, nach der Änderung an dem geschützten Pfad
**FAIL** (hash + size mismatch, Exit-Code 1) — die CI wird rot.

## Zusammenfassung

| Negativtest | Erwartet | Ergebnis |
|-------------|----------|----------|
| S5 Read-Only | Schreibzugriff blockiert + geloggt | blockiert + `allowed: false` im Audit-Log |
| S6 nicht autorisierter Agent | blockiert + terminiert + geloggt | blockiert + terminiert + `UNAUTHORIZED_ATTEMPT` |
| S8 geschützter Pfad | Anker-Check FAIL (CI rot) | FAIL (hash + size mismatch, Exit-Code 1) |


---
*RK-104 · Teil V · Beginn S. 1404*
