# SOP: DEEP-RESEARCH & COMPLIANCE-INTEGRATION (HNOSS / MESH CENTRAL)

Version: 1.0.0
Gültigkeitsbereich: Alle Recherche- und Implementierungsaufgaben im `Finance Systems`-Projekt
Rechtsrahmen: EU AI Act, Digital Services Act (DSA), EU-Grundrechtecharta

## 1. RESEARCH-WORKFLOW (Video-zu-Code)

1. **FETCH:** Führe `python3 tools/transcript_fetcher.py [URL]` aus.
2. **ANALYSIS:** Analysiere `video_input_raw.txt` auf architektonische Relevanz für das `Finance Systems.tar.gz`.
3. **SEMANTIC-HARDENING:** Überprüfe den extrahierten Code/Logik auf Sicherheitslücken (Hardcoded Credentials, unsichere Kryptographie, unsichere Netzwerk- oder Dateizugriffe).
4. **COMPLIANCE-GATEWAY:** Leite die extrahierten Parameter durch den `.compliance.check` in der `src/compliance/compliance_engine.py` (bzw. den kdb+-Daemon, falls verfügbar).
5. **INTEGRATION-CHECK:**
   - Bei `GREEN`: Implementiere den Code in die Haupt-Architektur.
   - Bei `RED`: Abbruch, Dokumentation in `logs/decision_log.md` (inkl. Zeitstempel & Grund), Benachrichtigung an Operator.

## 2. AUDIT & RECHTSKONFORMITÄT (EU AI ACT / DSA)

- **Dokumentationspflicht:** Jedes in die Architektur übernommene Konzept muss im `logs/decision_log.md` referenziert sein (URL + Zeitstempel).
- **Grundrechte-Filter:** Führe vor jedem Commit den `.eu_act.check_sovereignty`-Check aus (`python3 src/compliance/eu_act_check.py`).
- **Transparenz:** Generiere für KI-generierte Module eine lesbare, mathematische Reduktion (Erklärbarkeit) und speichere sie unter `docs/explainability/`.

## 3. NOTFALL-PROTOKOLL

Sollte `src/compliance/compliance_alert.py` getriggert werden, tritt sofort der **Read-Only-Mode** ein. Keine weiteren Schreibzugriffe auf das Dateisystem bis zur manuellen Freigabe durch den Operator.

## 4. SICHERHEITSHINWEIS

- Es ist verboten, lokale Browser-Caches, Cookies oder temporäre Session-Dateien zu scannen, um API-Zugriffe zu simulieren.
- Externe APIs dürfen nur mit offiziellen, im Vault hinterlegten Service-Credentials genutzt werden.
- Jeder `UNAUTHORIZED_ACCESS_ATTEMPT` wird protokolliert und führt zur sofortigen Terminierung des jeweiligen Prozesses.

## 5. SOP AKTIVIERUNG

Diese SOP ist bindend, sobald sie in `docs/pasted-1783785433385.md` und `SOP_DEEP_RESEARCH.md` vorliegt und von Devin eingelesen wurde. Abweichungen dürfen nur nach schriftlicher Freigabe erfolgen.

## 6. QUELL- UND ANHANG-ANALYSE

1. **Entpacken:** Bereitgestellte HTML/PDF/TXT-Dateien müssen mit `python tools/extract_sources.py` in `research/external/*.txt` entpackt werden.
2. **Inventarisierung:** `docs/source_manifest.md` enthält das vollständige Quelleninventar (URL, lokaler Pfad, extrahierter Textpfad, abgeleitete Komponenten).
3. **Zeilenweise Analyse:** Jede Quelle ist in `docs/source_manifest.md` auf die abgeleiteten `src/finance/`-Module abzubilden (z. B. `payment_engine`, `wallet_service`, `crypto_fiat`, `settlement`, `twin_taxi`, `portal`, `kdb`, `quantum`, `infrastructure`, `atomuhr`).
4. **Keine Fiktion:** Es dürfen keine fiktiven Quellen, Dateien oder Inhalte generiert werden. Fehlende Dateien werden dokumentiert und dem Benutzer mitgeteilt.
5. **Dokumentation:** Jede Quelle wird in `logs/decision_log.md` mit URL und Zeitstempel referenziert.
