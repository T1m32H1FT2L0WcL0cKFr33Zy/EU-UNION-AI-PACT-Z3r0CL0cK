# RK-111 — 03_anchor_verification.md

**Typ:** .md · **Umfang:** 314 Wörter (~0.9 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# 03 — Anker-Verifikation

Verifikation der zwei Anker-Ebenen der Veredelungsarchitektur:

1. **Kern-Anker** (`docs/veredelung/core_anchor.json`) — schützt die 13
   geschützten Kern-Pfade; bleibt bei gewöhnlicher Veredelung stabil.
2. **Vollbaum-Snapshot** (`PRODUCTION_ID.json` + `docs/provenance_manifest.json`)
   — Originalitätsstatement über den gesamten Baum; wird am Ende jedes
   Schritts neu erzeugt.

> **Reproduktion:**
> - Kern-Anker: `python3 tools/anchor_check.py`
> - Vollbaum: `python3 tools/provenance.py --root . --verify`

## 1. Kern-Anker (L0)

**Spezifikation:** `docs/veredelung/REFERENCE_ANCHOR.md`
**Algorithmus:** `sha256/domain-separated-binary-merkle`
(Leaf = `SHA256("iholylac:core-leaf:" + path + "\x00" + bytes)`,
binärer Merkle-Baum über sortierte Pfade, ungerade Knoten werden
hochgezogen).

```
$ python3 tools/anchor_check.py
ANCHOR CHECK: PASS (anchor_version 1, 13 protected files, core root 88f61470c85b5dc7…)
```

| Feld | Wert |
|------|------|
| `anchor_version` | 1 |
| `created_on` | 2026-10-09 |
| `created_by` | Realisierungs Plan Phase 02 (S2) — `docs/veredelung/REFERENCE_ANCHOR.md` |
| `algorithm` | `sha256/domain-separated-binary-merkle (iholylac:core-leaf:/iholylac:core-node:)` |
| `core_merkle_root` | `88f61470c85b5dc7fac8951c83ddaf750b4298ca229d9179db93110a70bdbc3a` |
| geschützte Pfade | 13 |

**Geschützte Kern-Pfade (13):**

```
SOP_DEEP_RESEARCH.md
SYSTEM_CONSTITUTION.md
src/compliance/__init__.py
src/compliance/compliance_alert.py
src/compliance/compliance_engine.py
src/compliance/eu_act_check.py
src/mesh/__init__.py
src/mesh/control_plane.py
src/mesh/explainability_ledger.py
src/mesh/identity.py
src/mesh/policy_engine.py
src/mesh/tool_registry.py
tools/provenance.py
```

**Ergebnis:** PASS — der Kern-Anker ist intakt.

## 2. Vollbaum-Snapshot (L0-Originalität)

**Erzeugt mit:** `python3 tools/provenance.py --root .`
**Verifiziert mit:** `python3 tools/provenance.py --root . --verify`

```
$ python3 tools/provenance.py --root . --verify
provenance verified: EUU-DP-20261009-4750F6D0103E
merkle root: 4750f6d0103ea4c4711c26fb055efe03437c95794f8b08ba13962222fadb52cd
```

| Feld | Wert |
|------|------|
| `production_id` | `EUU-DP-20261009-4750F6D0103E` |
| `production_uuid` | `b4cf5a39-4b2d-5a08-be4e-7d54b131b5c9` |
| `merkle_root` | `4750f6d0103ea4c4711c26fb055efe03437c95794f8b08ba13962222fadb52cd` |
| `merkle_algorithm` | `sha256/domain-separated-binary-merkle` |
| `file_count` | 536 |
| `total_bytes` | 17820457 |
| `produced_on` | 2026-10-09 |
| `origin.author` | Daniel Pohl |
| `origin.organisation` | EU-UNION-AI-PACT |
| `origin.regulatory_frame` | EU AI Act, EU Digital Services Act, GDPR |

**Ergebnis:** verified — der Vollbaum-Snapshot ist intakt.

## Zusammenfassung

| Ebene | Träger | Verifikation | Ergebnis |
|-------|--------|--------------|----------|
| Kern-Anker | `docs/veredelung/core_anchor.json` | `python3 tools/anchor_check.py` | PASS (13 Pfade, root `88f61470…`) |
| Vollbaum-Snapshot | `PRODUCTION_ID.json` + `docs/provenance_manifest.json` | `python3 tools/provenance.py --root . --verify` | verified (`EUU-DP-20261009-4750F6D0103E`, 536 Dateien) |


---
*RK-111 · Teil V · Beginn S. 1411*
