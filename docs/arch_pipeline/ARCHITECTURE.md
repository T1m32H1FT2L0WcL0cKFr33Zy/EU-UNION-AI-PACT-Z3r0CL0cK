# Universeller Compliance-Orchestrierer (`src/arch_pipeline`)

Die Uebertragung einer offenen Architektur auf stark regulierte Bereiche
erfordert einen deklarativen Ansatz (Infrastructure-as-Code), bei dem
regulatorische Anforderungen als fundamentale Metadaten in der Pipeline
verankert werden. Dieses Modul ist der universelle Orchestrator: es liest
den zentralen Architektur-Katalog als Single Source of Truth aus und
generiert daraus vollautomatisch auditierbare, kryptografisch abgesicherte
Datenstroeme.

## 1. Der Architektur-Katalog als Compliance-Manifest

`catalog/architecture_catalog.yaml` beschreibt jeden Datenstrom vor seiner
Provisionierung mit dem vollstaendigen regulatorischen Profil:

| Dimension | Inhalt |
|---|---|
| `data_classification` | Sensibilitaetsstufe: `public`, `internal`, `confidential`, `strictly_confidential` (DSGVO-/DORA-Kritikalitaet) |
| `regulatory_framework` | Zugeordnete Richtlinien: `PSD2`, `MiCA`, `eIDAS2`, `AI_ACT`, `DORA`, `GDPR`, `DSA` |
| `identity_mapping` | Akteur (`human`/`machine`/`institution`) und Beweismittel (`eudi_wallet`, `qwac`, `eidas_seal`, `iso20022_clearing_id`, `api_key`, `public_unsigned`) |
| `connection` | Quellprotokoll, Endpunkt/Datei, Isolierungszone |
| `connectivity` | Transportklasse (`tls`/`mtls`), Zertifikat, DORA-Resilienz |
| `validation` | Eingangs-Schema (Feld/Typ/Pflicht) und benannte Policies |
| `production_id` | PID-Praefix und Schluesselfelder |
| `archive` | WORM-Schalter, Aufbewahrungsjahre, Registry-Anmeldung |
| `mcp` | Exponierung, Tool-Name, erlaubte Agenten-Rollen |

## 2. Sechs-Schichten-Kette (Chain of Custody)

```
Architektur-Katalog (Single Source of Truth)
  -> 1. Connection      Systembindung & Datenstrom-Isolierung
  -> 2. Connectivity    Zero-Trust, mTLS, eIDAS, DORA-Resilienz
  -> 3. Validation      Schema- & Policy-Check am Eingangspunkt
  -> 4. Production ID   Unveraenderliche PID je Datensatz
  -> 5. Archive & Registry  WORM-Speicherung & Directory-Anmeldung
  -> 6. MCP-Exposition  Agenten-Zugriff unter Audit-Traceability
```

### Schicht 1 — Connection (`connection.py`)

Lokale Quellen (`file`, `xlsx`) werden gelesen, gehasht und in eine
isolierte Arbeitszone (`work/arch_pipeline/streams/<id>`) gebunden.
Externe Protokolle (`rest`, `graphql`, `grpc`, `iso20022`, `event_stream`,
`sftp`) werden **deklariert, nicht aufgerufen** — Abruf erfordert eine
explizite Freigabe ausserhalb des Orchestrierers.

### Schicht 2 — Connectivity (`connectivity.py`)

Erzeugt das Zero-Trust-Transportprofil und prueft die regulatorische
Mindestsicherungsklasse:

- `strictly_confidential` erzwingt `mtls` + qualifiziertes Zertifikat
  (`qwac`/`eidas_seal`) + qualifiziertes Beweismittel.
- `confidential` erzwingt mindestens `tls`.
- `DORA` erzwingt mindestens eine Failover-Route.
- `PSD2`/`MiCA` erzwingen `qwac`- oder `iso20022_clearing_id`-Identitaet.
- `GDPR` erzwingt eine definierte Aufbewahrungsfrist.

Credential-Referenzen (`env:NAME`) werden auf Praesenz geprueft; Werte
werden niemals gelesen oder serialisiert.

### Schicht 3 — Validation (`validation.py`)

Jeder Datensatz wird gegen das katalogisierte Schema (Pflichtfelder,
Typen: `string`, `number`, `date`, `datetime`, `url`, `ipv4`, `boolean`)
und die benannten Policies geprueft:

- `require_source_url`, `require_https_url`, `require_license`,
  `require_region`, `pii_minimization`, `dora_resilience_required`

Verstoesse quarantaenisieren den einzelnen Datensatz (`quarantine/<id>.json`),
nicht den Strom.

### Schicht 4 — Production ID (`production_id.py`)

`EUU-<PREFIX>-<YYYYMMDD>-<SHA256[:12]>` plus `uuid5` — deterministisch,
ueber System- und Sektorengrenzen stabil, an den Datensatzinhalt gebunden.

### Schicht 5 — Archive & Registry (`archive.py`, `chain.py`)

Bestandene Datensaetze gehen schreibgeschuetzt (WORM, `FileExistsError`
bei Ueberschreibversuch) in `archive/<stream>/<pid>.json`. Jeder Schritt
landet in `chain.jsonl`, einer domaenen-getrennten Hash-Kette
(`entry_hash = sha256(prefix + prev_hash + canon(entry))`), die
`verify_chain` vollstaendig zurueckrechnet. `registry.json` ist das
oeffentliche PID-Verzeichnis.

### Schicht 6 — MCP-Exposition (`mcp_exposure.py`)

Pro exponiertem Strom wird ein Tool-Vertrag (`mcp_manifest.json`)
ausgegeben: Eingabe-Schema, erlaubte Rollen (kompatibel zu
`mesh.identity.AgentRole`), `audit_required: true`. Zugriffe werden in
`mcp_audit.jsonl` protokolliert; `grant_check` erzwingt Least Privilege.

## 3. Aufruf

```bash
# vollstaendiger Lauf (lokal, ohne Netzwerkzugriff)
PYTHONPATH=src python -m arch_pipeline run \
    --catalog catalog/architecture_catalog.yaml \
    --out work/arch_pipeline

# Rueckverifikation von Kette und WORM-Archiv
PYTHONPATH=src python -m arch_pipeline verify --dir work/arch_pipeline
```

Ergebnis-Artefakte je Lauf:

| Datei | Inhalt |
|---|---|
| `chain.jsonl` | Validierungskette (jedes Schicht-Ereignis) |
| `archive/<stream>/*.json` | WORM-Archiveintraege mit PID |
| `registry.json` | PID-Verzeichnis |
| `mcp_manifest.json` | Tool-Vertraege fuer Agenten |
| `mcp_audit.jsonl` | Expositions-/Zugriffs-Audit |
| `quarantine/*.json` | verworfene Datensaetze mit Begruendung |
| `report.json`, `EVIDENCE.md` | Laufbericht und Evidence |

## 4. Statusmodell

- `GREEN` — alle Stroeme konform, Kette verifiziert.
- `AMBER` — Datensaetze quarantaenisiert oder Warnungen (z. B. fehlende
  Credential-Umgebungsvariablen).
- `RED` — regulatorische Verletzung (z. B. `strictly_confidential` ohne
  mTLS) oder Kettenbruch; sicherer Fehlerzustand ohne Publikation.
