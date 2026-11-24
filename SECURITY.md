# Security Policy — EU-UNION-AI-PACT-Z3r0CL0cK

## Sicherheitsmodell (`DENY → VERIFY → ISOLATE → PROVE`)

Dieses Repository verfolgt ein Fail-Closed-Sicherheitsmodell für Finanz- und Compliance-Workflows:

1. **DENY:** Statische Secret-/Pattern-Abwehr (`src/compliance/compliance_engine.py`), EU-AI-Act-Grundrechtsprüfung (`src/compliance/eu_act_check.py`), Secret- & IaC-Scanning in CI (Gitleaks, Trivy).
2. **VERIFY:** Agenten-Identität, Least-Privilege-Tool-Registry, Risk-Tier-Policy-Engine & Kill-Switch (`src/mesh/`), KYC-/AML-Prüfungen (`src/finance/`).
3. **ISOLATE:** Fail-Closed-Schreibschutz im Notfall-Read-Only-Modus und für geschützte Kernpfade (`src/compliance/guard.py`), L0-Referenz-Anchor für 13 Kern-Dateien (`tools/anchor_check.py`) und Partner-Neutralitätsprüfung (`tools/decouple_check.py`).
4. **PROVE:** Hash-verkettetes Double-Entry-Ledger (`src/finance/ledger_service.py`), 7-Schichten Chain of Custody (`src/chain_of_custody/custody.py`), JSONL-Explainability-Ledger, SHA-256-Prüfsummen (`AUDIT_SHA256SUMS.txt`), CycloneDX-SBOM und kryptografische Build-Provenance.

## Scope & Non-Goals (Transparente Systemgrenzen)

- **Im Scope:** Deterministische Policy-/Guard-Logik, statische Compliance-Checks, reproduzierbare Prüfsummen, Negativ- & Fail-Closed-Tests (`tests/test_security_negative_suite.py`) sowie CI-basierte Security- und Supply-Chain-Gates.
- **Außerhalb des Scopes:** Dieses Repository ist ein Konzept- und Architektur-Portfolio. Produktive Runtime-Sicherheit (HSM/KMS, Kernel-/Container-Sandboxing, TLS/mTLS-Terminierung, Netzsegmentierung, Betriebs-SOC) muss durch die jeweilige Ziel-Infrastruktur bereitgestellt und separat auditiert werden.
- **Keine ungeprüften Statuswerte:** Automatisierte Audit-Berichte (`docs/visual_trust_report.json`, `docs/images/audit-seal.svg`) melden nicht ausgeführte Scanner explizit als `NOT_RUN` und niemals pauschal als `PASS`.

## Schwachstellen melden (Responsible Disclosure)

Bitte melde Sicherheitslücken **nicht** über öffentliche GitHub-Issues, sondern vertraulich über:

1. **GitHub Security Advisories** (*Security → Advisories → Report a vulnerability* in diesem Repository), oder
2. Direkten Kontakt an den Projekt-Maintainer (Daniel Pohl).

Bitte füge nach Möglichkeit folgende Angaben bei:
- Betroffene Datei(en), Modul(e) oder Workflow(s)
- Reproduktionsschritte oder Proof-of-Concept
- Einschätzung der Auswirkung (Security oder Safety)

## Lokale Selbst-Verifikation

```bash
# 1. Integrität der Audit-Artefakte & SVG-Siegel prüfen
sha256sum -c AUDIT_SHA256SUMS.txt
python3 tools/generate_visual_trust.py --verify

# 2. Geschützten Kern (L0 Merkle-Anchor) prüfen
python3 tools/anchor_check.py

# 3. Negativ- & Fail-Closed-Sicherheits-Suite ausführen
PYTHONPATH=src python3 -m pytest -v tests/test_security_negative_suite.py

# 4. EU AI Act & Partner-Entkopplung prüfen
python3 src/compliance/eu_act_check.py .
python3 tools/decouple_check.py .
```
