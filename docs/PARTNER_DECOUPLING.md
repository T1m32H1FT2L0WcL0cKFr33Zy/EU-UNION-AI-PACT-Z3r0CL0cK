# [DEAKTIVIERT — partnerneutrale Marktinfrastruktur]-Abkopplung — Was es war, was entfernt wurde, wie Partnerunabhängigkeit erreicht wird

Status: **abgekoppelt / deaktiviert** — 2026-08-24
Anlass: Daniel Pohl ist **kein ISV-Partner der [DEAKTIVIERT — partnerneutrale Marktinfrastruktur] mehr**. Es dürfen
keine Daten, Tokens, Endpunkte oder Codepfade dieses Partners mehr aktiv sein.

---

## 1. Was war das eigentlich? (Bestandsaufnahme vor der Abkopplung)

Die [DEAKTIVIERT — partnerneutrale Marktinfrastruktur]-Kopplung war **keine produktive Marktanbindung**, sondern eine
Konfigurations- und Statusschicht aus der ISV-Partnerzeit: Sie hat Tokens aus einem
Secret-Bundle erkannt und daraus abgeleitet, welche Partner-Systeme „konfiguriert"
gelten. Es wurden zu keiner Zeit Orders geroutet oder Marktdaten bezogen.

### 1.1 Die drei Systemnamen

| Kürzel | Bedeutung | Rolle im Projekt |
| --- | --- | --- |
| **[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]** | TARGET2-Securities — Wertpapierabwicklung im Eurosystem (betrieben von der EZB, von der [DEAKTIVIERT — partnerneutrale Marktinfrastruktur] / [DEAKTIVIERT — partnerneutrale Marktinfrastruktur] als CSD genutzt) | Settlement-Konzept, „konfiguriert"-Flag |
| **[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]** | Handelsarchitektur der [DEAKTIVIERT — partnerneutrale Marktinfrastruktur] ([DEAKTIVIERT — partnerneutrale Marktinfrastruktur]/[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]-Handelsplattform) | Trading-Anbindungskonzept, „konfiguriert"-Flag |
| **[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]** | Post-Trade-/Digital-Securities-Plattform der [DEAKTIVIERT — partnerneutrale Marktinfrastruktur] | Post-Trade-Konzept, „konfiguriert"-Flag |

Wichtige Unterscheidung, die bei der Abkopplung berücksichtigt wurde:
**T2/[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]/TARGET2 sind Eurosystem-Infrastruktur der EZB, nicht Eigentum der
[DEAKTIVIERT — partnerneutrale Marktinfrastruktur].** Fachliche Eurosystem-Bezüge bleiben daher erhalten, aber
partnerneutral benannt; alles, was an den Partner [DEAKTIVIERT — partnerneutrale Marktinfrastruktur] gebunden war,
ist entfernt.

### 1.2 Die konkreten Pakete und was sie taten

| Ort | Was es tat |
| --- | --- |
| `src/finance/connectors/deutsche_boerse.py` | `DeutscheBoerseConnector` (Dataclass) mit den Feldern `t2s_configured`, `t7_configured`, `d7_configured`. `default()` las `ApiCredentials.default()` und setzte alle drei Flags auf den Wert von `omway_configured`, d. h. „Token-Bundle vorhanden = Partner konfiguriert". `summary()` gab z. B. „[DEAKTIVIERT — partnerneutrale Marktinfrastruktur], [DEAKTIVIERT — partnerneutrale Marktinfrastruktur], [DEAKTIVIERT — partnerneutrale Marktinfrastruktur]" aus. **Keine Netzwerkaufrufe, keine Endpunkt-URLs, keine Token-Werte im Code.** |
| `src/finance/connectors/__init__.py` | Re-Export von `DeutscheBoerseConnector` — machte den Partner zum Bestandteil der öffentlichen Connector-API. |
| `src/finance/__init__.py` | `from .connectors import DeutscheBoerseConnector` + Eintrag in `__all__` — der Partner war Teil der Paket-Oberfläche. |
| `src/finance/api_gateway.py` | Endpunkt-Eintrag `"deutsche_boerse": {"t2s": True, "t7": True, "d7": True, "configured": omway}` — der Partner war fest als erster Endpunkt in das Gateway einkodiert. |
| `src/finance/complete_universe.py` | Registrierung `("deutsche_boerse_connector", DeutscheBoerseConnector.default, ...)` — der Gesamt-Build (`CompleteBuild`) hat den Partner bei jedem Lauf instanziiert. |
| `tools/health_check.py` | Import-Check auf `finance.connectors.deutsche_boerse` — die Qualitätsprüfung ist fehlgeschlagen, wenn das Partnermodul fehlte. Damit war der Partner **strukturell erzwungen**. |
| `tools/build_complete.py` | Erzeugte Dokumentationstext/Tabellenzeile „[DEAKTIVIERT — partnerneutrale Marktinfrastruktur] | `src/finance/connectors/deutsche_boerse.py` | [DEAKTIVIERT — partnerneutrale Marktinfrastruktur]/[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]/[DEAKTIVIERT — partnerneutrale Marktinfrastruktur] settlement and trading connector". |
| `src/finance/api_credentials.py` | Dekodierte das Secret-Bundle `API_FINANCE_OMWAY` **vollständig** nach `.secrets/` — darin lag u. a. `Token Link [DEAKTIVIERT — partnerneutrale Marktinfrastruktur].txt`. Die Datei wurde also auf Platte geschrieben, sobald das Bundle gesetzt war. |
| `src/finance/nextcloud_index.py` | Indexierte die Ordnerliste `["Finance", "[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]", "API"]` des Nextcloud-Spiegels — der Partner-Ordner wurde als Datenquelle mitgeführt. |
| `src/finance/universe.py` | `instruments=[... "[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]" ...]`, `systems=[... "[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]" ...]` — fachlich Eurosystem, aber partnernah benannt. |
| `research/concepts/*.html`, `docs/*.html`, generierte Reports | Konzepttexte mit „[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]: Modellhafter [DEAKTIVIERT — partnerneutrale Marktinfrastruktur]-Settlement-, EOD-, SecLend-, A7-, Prisma-Margin-, [DEAKTIVIERT — partnerneutrale Marktinfrastruktur]- und Repo-Service", [DEAKTIVIERT — partnerneutrale Marktinfrastruktur]/Frankfurt-IPO-Bezüge, Provider-Hub-Listen. |
| Secrets `API_FINANCE_OMWAY`, `API_FINANCE_OMWAY_2` | Enthalten laut Beschreibung u. a. [DEAKTIVIERT — partnerneutrale Marktinfrastruktur]-[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]/[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]/[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]-Tokens. **Diese liegen außerhalb des Repositorys und müssen von Daniel gelöscht/rotiert werden — siehe Abschnitt 4.** |

### 1.3 Risikobewertung der Altkopplung

* **Kein Datenabfluss durch Code**: Es gab keine Partner-Endpunkt-URLs und keine
  Aufrufe; die Tokens wurden nur als „vorhanden/nicht vorhanden" ausgewertet.
* **Aber**: Das Token-Bundle wurde ungefiltert nach `.secrets/` entpackt, d. h. ein
  [DEAKTIVIERT — partnerneutrale Marktinfrastruktur]-Token konnte lokal materialisiert werden. Das ist der eigentliche
  Befund und wurde technisch abgestellt (Abschnitt 2, Punkt 4).
* **Strukturelle Abhängigkeit**: Health-Check und Gesamt-Build haben den Partner
  erzwungen — ohne Partnermodul war der Build rot. Genau das macht
  Partnerunabhängigkeit unmöglich und ist jetzt umgekehrt.

---

## 2. Was jetzt gilt (Maßnahmen)

1. **Connector gelöscht** — `src/finance/connectors/deutsche_boerse.py` entfernt,
   alle Importe/Exporte (`src/finance/__init__.py`, `connectors/__init__.py`,
   `complete_universe.py`) entfernt.
2. **Gateway partnerneutral** — der Endpunkt-Block `deutsche_boerse` (t2s/t7/d7)
   ist entfernt. `FinanceApiGateway` leitet seine Endpunkte jetzt aus der
   Partner-Registry ab und kann abgekoppelte Partner strukturell nicht mehr
   ausgeben.
3. **Partner-Registry** — `src/finance/partners.py` führt jeden Partner mit
   Status `ACTIVE` oder `DECOUPLED`. [DEAKTIVIERT — partnerneutrale Marktinfrastruktur] ist mit
   `status=DECOUPLED`, Grund („ISV-Partnerschaft beendet") und Datum eingetragen,
   damit die Abkopplung dokumentiert und maschinenlesbar ist.
4. **Token-Hygiene** — `api_credentials.py` filtert beim Dekodieren des Bundles
   alle Einträge heraus, deren Name auf einen abgekoppelten Partner passt
   (Begriffsliste siehe Abschnitt 2a). Solche Einträge werden **nicht**
   geschrieben und nur als Anzahl gemeldet, niemals mit Namen oder Wert.
5. **Daten deaktiviert** — Partnerbezüge in generierten Artefakten
   (`docs/*.html`, `docs/*.json`, `deploy_complete/*.html`, Manifeste, Logs) sind
   entfernt bzw. neu erzeugt; in den historischen Konzeptdokumenten unter
   `research/concepts/` sind die Stellen durch den neutralen Marker
   `[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]` ersetzt
   (re-ausführbar über `tools/redact_decoupled_partner.py`).
   Der Nextcloud-Indexer spiegelt den Partner-Ordner nicht mehr.
6. **Eurosystem-Bezug erhalten** — in `src/finance/universe.py` wurde die
   partnernahe Nennung durch neutrale Eurosystem-Begriffe ersetzt, die fachliche
   TARGET2-/EZB-Bedeutung bleibt bestehen.
7. **Rückfall verhindert** — `tools/decouple_check.py` prüft den gesamten Baum und
   bricht mit Exit-Code ≠ 0 ab, wenn ein Partnerbegriff außerhalb der
   dokumentierten Audit-Dateien wieder auftaucht. Der Check ist Teil von
   `tools/health_check.py` und `tools/build_complete.py`, läuft also in jedem
   Quality-Gate mit.

### 2a. Verbotene Begriffe (Prüf- und Filterliste)

| Begriff | verboten | Begründung |
| --- | --- | --- |
| `[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]`, `[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]`, `[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]` | ja | Partnername |
| `[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]` | ja | Settlement-Anbindung der Partnerzeit |
| `[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]` | ja | Handelsarchitektur des Partners |
| `[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]` | ja | Post-Trade-Plattform des Partners |
| `[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]`, `[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]`, `[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]` | ja | Konzerngesellschaften/Marken des Partners |
| `TARGET2`, `T2` | **nein** | Eurosystem-/EZB-Infrastruktur, nicht partnergebunden — fachlich weiter zulässig |
| `ISV` | **nein** | allgemeiner Branchenbegriff; ein Verbot erzeugt nur Falschtreffer in Lizenz- und Konzepttexten |
| `Deutsche` allein (z. B. Deutschland, Deutsche Bank) | **nein** | anderer Bezug; nur die Wortkombination mit Börse/Boerse benennt den Partner |

Prüfung und Redaktion arbeiten ausschließlich mit Wortgrenzen. Kurzcodes
(`[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]`, `[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]`, `[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]`) werden nur als eigenständige Großschreibungs-Token erkannt,
damit Hex-Farbwerte, UUIDs und Hashes, die zufällig `d7`/`t7` enthalten, nicht
verändert werden.

---

## 3. Partnerunabhängige Architektur (Ziel: Realisierung ohne einzelnen Partner)

```
                 ┌──────────────────────────────┐
                 │  FinanceApiGateway            │
                 │  (kennt nur die Registry)     │
                 └───────────────┬──────────────┘
                                 │ liest ACTIVE-Einträge
                 ┌───────────────▼──────────────┐
                 │  src/finance/partners.py      │
                 │  Partner(id, category,        │
                 │  capabilities, env_var,       │
                 │  status=ACTIVE|DECOUPLED)     │
                 └───────────────┬──────────────┘
                                 │ implementiert
   ┌──────────────┬──────────────▼──────────────┬──────────────┐
   │ Banking/AIS  │ Custody/Keys │ Settlement/  │ Payments     │
   │ (SaltEdge,   │ (DFNS,       │ Market-Infra │ (Swan,       │
   │  Plaid)      │  Turnkey)    │ (frei/offen) │  Rapyd)      │
   └──────────────┴──────────────┴──────────────┴──────────────┘
```

* Jede Fähigkeit ist über eine **generische, venue-neutrale Schnittstelle**
  beschrieben; kein Vendor-Name steckt in der Logik.
* Ein neuer Partner wird durch einen Registry-Eintrag plus Adapter angebunden —
  ohne Änderung an Gateway, Build oder Health-Check.
* Ein wegfallender Partner wird auf `DECOUPLED` gesetzt; das System bleibt grün.
  Genau das ist der Fall, den die [DEAKTIVIERT — partnerneutrale Marktinfrastruktur]-Abkopplung jetzt beweist.

---

## 4. Offen — nur von Daniel durchführbar (empfohlen)

1. **Secrets bereinigen/rotieren**: `API_FINANCE_OMWAY` und `API_FINANCE_OMWAY_2`
   enthalten laut Beschreibung [DEAKTIVIERT — partnerneutrale Marktinfrastruktur]-[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]/[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]/[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]-Tokens. Der Code liest sie
   nicht mehr, aber die Werte existieren weiterhin im Secret-Store. Empfehlung:
   die Partner-Token-Dateien aus dem Bundle entfernen und ein neues Bundle ohne
   Partner-Tokens hinterlegen; alte Tokens beim Partner widerrufen lassen.
2. **Nextcloud-Ordner**: Der Ordner `[DEAKTIVIERT — partnerneutrale Marktinfrastruktur]` im Nextcloud-Archiv wird
   nicht mehr indexiert; das Archiv selbst liegt außerhalb des Repositorys und
   sollte dort separat archiviert oder gelöscht werden.
3. **Git-Historie**: Frühere Commits enthalten die Partnerbezüge weiterhin. Der
   aktuelle Baum ist sauber; eine Historien-Bereinigung (Rewrite) ist nur nötig,
   wenn die Abkopplung auch rückwirkend nachweisbar frei von Partnerbezügen sein
   muss — das würde alle Commit-Hashes ändern und ist daher bewusst nicht
   automatisch erfolgt.
