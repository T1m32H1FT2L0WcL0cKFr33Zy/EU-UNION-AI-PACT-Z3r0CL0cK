# RK-068 — REFERENCE_ANCHOR.md

**Typ:** .md · **Umfang:** 760 Wörter (~2.2 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# L0 — Fester Referenzanker (HCR-FA)

**Realisierungs Plan — Phase 02 (Referenzanker)**
Leitprinzip: *Veredeln, ergänzen, bewahren – niemals eigenmächtig überschreiben.*

Dieses Dokument ist die **Spezifikation** des festen Referenzankers von IHoLyCLaC.
Es definiert Identität, Versionsregeln, Kernregeln und Geltungsbereich. Die
**aktuellen Anker-Werte** (Merkle-Root, Produktions-ID, Einzel-Hashes) tragen
die maschinenlesbaren Artefakte — dieses Dokument wird von ihnen nicht
überschrieben und bindet sie nicht selbst.

---

## 1. Identität

| Feld | Wert |
|---|---|
| System | IHoLyCLaC — EU Union AI Pact (Unified AI Skill Fabric & Finance Systems Compliance) |
| Autor | Daniel Pohl |
| Organisation | EU-UNION-AI-PACT |
| Repository | `T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK` |
| Regulatorischer Rahmen | EU AI Act, EU Digital Services Act (DSA), GDPR |
| Werteträger (Baum-Snapshot) | `PRODUCTION_ID.json` + `docs/provenance_manifest.json` + `docs/PROVENANCE.md` |
| Werteträger (Kern-Anker) | `docs/veredelung/core_anchor.json` |
| Prüfwerkzeug (Baum) | `python tools/provenance.py --verify` |
| Prüfwerkzeug (Kern) | `python tools/anchor_check.py` (ab Phase 02/S3) |

## 2. Zwei Anker-Ebenen

| Ebene | Artefakt | Bindet | Ändert sich |
|---|---|---|---|
| **Baum-Snapshot** (Produktionsidentität) | `PRODUCTION_ID.json` | Alle 524+ Dateien des Arbeitsbaums (Merkle-Root, SHA-256, domain-separiert) | Bei jeder kontrollierten Freigabe (Phase 10) neu erzeugt; zwischen Freigaben ist der letzte Stand gültig |
| **Kern-Anker** (HCR-FA) | `docs/veredelung/core_anchor.json` | Nur die **geschützten Kern-Pfade** (Abschnitt 4) | **Nur** wenn ein geschützter Kern-Pfad selbst geändert wird — und das erfordert explizite Freigabe + Anker-Update im selben PR |

**Warum zwei Ebenen:** Der Baum-Snapshot ist eine Momentaufnahme (Originalitätserklärung).
Der Kern-Anker ist *fest* über gewöhnliche Veredelungsarbeit hinweg — er schützt
die Identität und Schutzlogik des Systems, auch wenn der Rest des Baums wächst.
Git-Versionierung allein schützt keinen Referenzanker; dieser Anker ergänzt sie
um kryptografische Integritätsprüfung, die in CI durchgesetzt wird (Phase 02/S4).

## 3. Versionsregeln

1. **Kern-Anker:** Eine Änderung an einem geschützten Pfad (Abschnitt 4) ist nur
   zulässig, wenn im selben PR `docs/veredelung/core_anchor.json` mit dem neuen
   Anker aktualisiert wird. Das ist im PR-Diff sichtbar und erfordert explizite
   Freigabe (Code-Review). `tools/anchor_check.py` (CI) blockiert jeden PR, der
   einen geschützten Pfad ändert, ohne den Anker zu aktualisieren.
2. **Baum-Snapshot:** `PRODUCTION_ID.json` wird bei jeder kontrollierten Freigabe
   (Phase 10) mit `python tools/provenance.py` neu erzeugt und mit
   `python tools/provenance.py --verify` (Exit 0) verifiziert. Die Freigabe wird
   als Git-Tag markiert.
3. **Anker-Version:** `core_anchor.json` trägt ein Feld `anchor_version`. Jede
   Änderung der Anker-Logik (z. B. neue geschützte Pfade, Algorithmus-Wechsel)
   erhöht die Version um 1 und wird in `logs/decision_log.md` dokumentiert.
4. **Kein stiller Anker-Wechsel:** Ein Anker-Update ohne dokumentierten Grund in
   `logs/decision_log.md` ist ein Verstoß gegen dieses Dokument.

## 4. Geschützte Kern-Pfade (unveränderlicher Kern)

Diese Pfade bilden die Identität und Schutzlogik des Systems. Sie dürfen nur
nach Abschnitt 3.1 geändert werden:

| # | Pfad | Rolle |
|---|---|---|
| 1 | `SYSTEM_CONSTITUTION.md` | Sicherheitskonstitution (Kernregeln) |
| 2 | `SOP_DEEP_RESEARCH.md` | Bindender Recherche-Workflow (Kernregeln) |
| 3 | `src/compliance/__init__.py` | Compliance-Paket-Identität |
| 4 | `src/compliance/compliance_alert.py` | Notfall-Read-Only-Modus |
| 5 | `src/compliance/compliance_engine.py` | Sicherheits-Muster-Check (`.compliance.check`) |
| 6 | `src/compliance/eu_act_check.py` | Souveränitäts-Check (`.eu_act.check_sovereignty`) |
| 7 | `src/mesh/__init__.py` | Mesh-Paket-Identität |
| 8 | `src/mesh/control_plane.py` | Zentrale Steuerung (Identität → Tool → Policy) |
| 9 | `src/mesh/explainability_ledger.py` | Unveränderliches Audit-Log |
| 10 | `src/mesh/identity.py` | Zero-Trust Agent Identity |
| 11 | `src/mesh/policy_engine.py` | Risiko-Policy-Engine |
| 12 | `src/mesh/tool_registry.py` | Governance-Tool-Registry |
| 13 | `tools/provenance.py` | Anker-Werkzeug selbst |

**Bewusst nicht geschützt (veredelbar):** `src/mesh/orchestrator.py`
(Workflow-Fähigkeit, keine Schutzlogik), `src/finance/` (Domain-Logik),
`pyproject.toml` (Build-Konfiguration — Änderungen erfordern Review, aber
keinen Anker-Update), `.env.example`, `deploy/`, `archives/`.

## 5. Kern-Anker-Algorithmus

- **Einzel-Hash:** `sha256(file_bytes)` pro geschütztem Pfad.
- **Blatt (domain-separiert):** `SHA256(b"iholylac:core-leaf:" + path + b"\x00" + file_bytes)`
- **Merkle-Root:** binärer Merkle-Baum über die Blätter (sortiert nach Pfad),
  interne Knoten `SHA256(b"iholylac:core-node:" + left + right)`, ungerade
  Knoten werden promoted — identisch zur Struktur in `tools/provenance.py`,
  aber mit eigenem Domain-Präfix (keine Verwechslung mit dem Baum-Snapshot).
- **Speicherung:** `docs/veredelung/core_anchor.json` mit `anchor_version`,
  `created_on`, `protected_paths[]`, `core_merkle_root`, `files[]`
  (path, bytes, sha256).

## 6. Geltungsbereich

- **Gültig für:** den gesamten Arbeitsbaum dieses Repositories (alle Zweige,
  alle Komponenten: Finance Core, Compliance, Mesh, Skill Fabric, Agentic Grid,
  Tinkerbell, FreeZy Cloud, NEIMO-Binding, Proof Tool, Research/Archives).
- **Nicht gültig für:** externe Systeme (neimo. API, Nextcloud, IONOS,
  Docker-Registry) — diese sind angebundene Systeme mit eigenen
  Berechtigungen (siehe Phase 09, HCR-IT).
- **Offene Frage F4** (FreeZy Cloud Bare-Metal): bis zur Klärung gilt der Anker
  für das Repository; `freezy-cloud/` ist Teil des Baums und damit
  snapshot-geschützt, aber nicht kern-geschützt.

## 7. Abweichungen

Abweichungen von diesem Dokument sind nur zulässig nach schriftlicher Freigabe
durch den Autor (Daniel Pohl) und werden in `logs/decision_log.md` mit
Zeitstempel dokumentiert — analog zu `SOP_DEEP_RESEARCH.md` §5.

---

**Anker-Stand:** `anchor_version` 1, erzeugt am 2026-10-09 (Phase 02/S2).
Aktuelle Werte: `docs/veredelung/core_anchor.json` (Kern) und
`PRODUCTION_ID.json` (Baum-Snapshot).


---
*RK-068 · Teil V · Beginn S. 1348*
