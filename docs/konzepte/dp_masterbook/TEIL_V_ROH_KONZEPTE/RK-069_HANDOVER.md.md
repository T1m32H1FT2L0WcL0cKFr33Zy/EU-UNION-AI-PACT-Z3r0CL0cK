# RK-069 — HANDOVER.md

**Typ:** .md · **Umfang:** 751 Wörter (~2.1 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# Übergabe-Protokoll (S11 — HCR-IT)

Dieses Dokument definiert **Rollen**, **Berechtigungen** und das
**Übergabe-Protokoll** für das Projekt. Es ist die Grundlage für eine
saubere, nachvollziehbare Übergabe an einen neuen Betreiber (Leitprinzip:
*Veredeln, ergänzen, bewahren*).

> **Rechtsrahmen:** EU AI Act, Digital Services Act (DSA),
> EU-Grundrechtecharta (s. `SYSTEM_CONSTITUTION.md`).

## 1. Rollen

### 1.1 Menschliche Rollen

| Rolle | Verantwortung | Berechtigung |
|-------|--------------|--------------|
| **Author / Originator** | Ursprünglicher Schöpfer des Werks (Daniel Pohl); trägt die Provenanz-Identität. | Vollständige Verfügung; Provenanz-Statement in `PRODUCTION_ID.json`. |
| **Operator** | Betreibt das System; gibt den Read-Only-Modus manuell frei; genehmigt Anker-Änderungen. | Manuelle Freigabe (s. `SYSTEM_CONSTITUTION.md` §5), Anker-Regeneration (`tools/anchor_check.py --generate`). |
| **Reviewer** | Prüft Veredelungs-PRs gegen die Gates und die Add-on-only-Regel. | Review-/Merge-Berechtigung (keine Kern-Änderung). |

### 1.2 Agenten-Rollen (Mesh, `src/mesh/identity.py`)

`AgentRole` (Least-Privilege, Zero-Trust):

| Rolle | Wert | Typische Nutzung |
|-------|------|------------------|
| `READ_ONLY` | `read_only` | Standard; nur Lesezugriff. |
| `ANALYST` | `analyst` | Analyse, keine Schreibaktionen. |
| `OPERATOR` | `operator` | Operative Aktionen (z. B. Grid-Phasen). |
| `ADMIN` | `admin` | Verwaltung; höchste Agenten-Berechtigung. |

Eine `AgentIdentity` ist nur dann handlungsfähig, wenn **alle** drei
Bedingungen erfüllt sind (s. `AgentIdentity.can_use_tool`):

1. `approved == True` (explizite Freigabe),
2. `allowed_tool_patterns` ist nicht leer,
3. mindestens ein Muster ist Teilstring des Tool-Namens.

> **Negativtest (S6):** Ein nicht freigegebener Agent (`approved=False`)
> wird blockiert, terminiert und in `logs/unauthorized_attempt.jsonl`
> protokolliert (s. `docs/veredelung/evidence/02_negative_tests.md`).

### 1.3 RBAC-Rollen (Finance, `src/finance/open_banking_platform.py`)

`Role` mit `ROLE_PERMISSIONS` (HMAC-signierte Tokens via
`RoleTokenService`):

| Rolle | Berechtigungen |
|-------|----------------|
| `VIEWER` | `catalog:read`, `monitor:read`, `risk:read`, `settlement:read` |
| `OPERATOR` | `catalog:read`, `monitor:read`, `monitor:run`, `alerts:read`, `oauth:connect`, `settlement:read` |
| `RISK_ANALYST` | `catalog:read`, `monitor:read`, `risk:read`, `risk:review`, `alerts:read`, `settlement:read` |
| `ADMINISTRATOR` | `*` (alle) |

> **Sicherheit:** Das RBAC-Signierungsgeheimnis muss **mindestens 32 Byte**
> lang sein (`RoleTokenService` wirft sonst `ValueError`). Es wird **nicht**
> im Repo abgelegt, sondern über einen sicheren Kanal übergeben (s. §3.2).

## 2. Berechtigungen (Zusammenfassung)

| Ebene | Mechanismus | Schutz |
|-------|-------------|--------|
| Agent (Mesh) | `approved` + `allowed_tool_patterns` + `ControlPlane.execute()` | Nicht freigegebene Agenten werden blockiert + terminiert + geloggt. |
| RBAC (Finance) | HMAC-signierte Role-Tokens + `ROLE_PERMISSIONS` | Tamper-/Ablaufprüfung (`RoleTokenService.verify`). |
| Kern (L0) | `tools/anchor_check.py` (13 geschützte Pfade) | Änderung an einem geschützten Pfad → CI rot (Negativtest S8). |
| Dateisystem | `src/compliance/guard.py` (Read-Only-Modus) | Im Read-Only-Modus werden Schreibzugriffe blockiert + auditiert (Negativtest S5). |
| Provenanz | `tools/provenance.py` (Vollbaum-Snapshot) | Jede Datei ist an die `production_id` gebunden. |

## 3. Übergabe-Protokoll

### 3.1 Vor der Übergabe (abgebende Seite)

1. **Working Tree sauber stellen:** Alle Änderungen committen
   (`git status` muss leer sein).
2. **Gates laufen lassen** (alle müssen PASS/GREEN/verified melden):
   ```bash
   python3 tools/anchor_check.py
   PYTHONPATH=src python3 src/compliance/eu_act_check.py .
   python3 tools/decouple_check.py
   python3 tools/provenance.py --root . --verify
   ```
3. **Provenanz-Snapshot neu erzeugen** (bindet den finalen Baum):
   ```bash
   python3 tools/provenance.py --root .
   ```
4. **Git-Bundle erstellen** (portabler, integritätsgesicherter Archiv):
   ```bash
   git bundle create iholylac.bundle --all
   git bundle verify iholylac.bundle
   ```
5. **Übergabe im Decision-Log dokumentieren** (`logs/decision_log.md`):
   Datum, abgebende Person, empfangende Person, `production_id`,
   Bundle-Prüfsumme (`sha256sum iholylac.bundle`).

### 3.2 Während der Übergabe

- **Git-Bundle** + **Provenanz-Snapshot** (`PRODUCTION_ID.json`,
  `docs/provenance_manifest.json`) übergeben.
- **RBAC-Signierungsgeheimnis** und **Vault-Credentials** über einen
  **sicheren Kanal** übergeben (NIE im Repo, NIE im Bundle).
- **Berechtigungszuweisungen** dokumentieren (welche Agenten freigegeben
  sind, welche RBAC-Rollen vergeben wurden).

### 3.3 Nach der Übergabe (empfangende Seite)

1. **Wiederherstellen** aus dem Bundle (s.
   `docs/veredelung/INSTALL_RESTORE.md`):
   ```bash
   git clone iholylac.bundle iholylac-restored
   cd iholylac-restored
   pip install -e ".[dev]"
   ```
2. **Integrität verifizieren:**
   ```bash
   python3 tools/anchor_check.py                 # muss PASS melden
   python3 tools/provenance.py --root . --verify # muss "provenance verified" melden
   ```
3. **Restore-Test laufen lassen:**
   ```bash
   python3 tests/test_restore.py
   ```
4. **Übergabe-Abschluss im Decision-Log dokumentieren**
   (`logs/decision_log.md`): Datum, empfangende Person, verifizierte
   `production_id`, Ergebnis der Gates.

## 4. Übergabe-Checkliste

| # | Punkt | Status |
|---|-------|--------|
| 1 | Working Tree sauber (alle Änderungen committed) | ☐ |
| 2 | Alle vier Gates PASS/GREEN/verified | ☐ |
| 3 | Provenanz-Snapshot neu erzeugt + committed | ☐ |
| 4 | Git-Bundle erstellt + verifiziert | ☐ |
| 5 | Bundle-Prüfsumme (sha256) dokumentiert | ☐ |
| 6 | RBAC-Geheimnis + Vault-Credentials über sicheren Kanal übergeben | ☐ |
| 7 | Berechtigungszuweisungen dokumentiert | ☐ |
| 8 | Übergabe im Decision-Log dokumentiert | ☐ |
| 9 | Empfangende Seite: Restore + Gates + Restore-Test verifiziert | ☐ |
| 10 | Übergabe-Abschluss im Decision-Log dokumentiert | ☐ |

## 5. Referenzen

- `SYSTEM_CONSTITUTION.md` — Sicherheitskonstitution, Notfall-Protokoll.
- `docs/veredelung/INSTALL_RESTORE.md` — Installation & Wiederherstellung.
- `docs/veredelung/evidence/` — Evidenz (Gate-Läufe, Negativtests, Anker).
- `docs/veredelung/FUNCTIONAL_IDENTITIES.md` — geschützte Funktionen.
- `docs/veredelung/06_VEREDELUNGSREGEL.md` — Add-on-only-Regel.


---
*RK-069 · Teil V · Beginn S. 1350*
