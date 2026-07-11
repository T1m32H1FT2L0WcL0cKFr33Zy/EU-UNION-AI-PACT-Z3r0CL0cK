# SYSTEM_CONSTITUTION.md

Geltungsbereich: Alle Vorgänge im Projekt `Finance Systems Compliance`.
Rechtsrahmen: EU AI Act, Digital Services Act (DSA), EU-Grundrechtecharta.

## 1. Protokoll für Deep-Video-Intelligence

- **Transkript-Extraktion:** Bei Rechercheaufgaben dürfen vollständige Transkripte von YouTube-Videos extrahiert werden.
- **Architektur-Analyse:** Enthält ein Video Diagramme oder Code-Snippets, müssen diese als Repräsentations-Modell (Mermaid.js oder Pseudocode) extrahiert werden.
- **Compliance-Filter:** Bevor ein aus einem Transkript gewonnener Wissensbaustein in `Finance Systems.tar.gz` einfließt, muss er die `.eu_act.check_sovereignty`-Prüfung bestehen.
- **Quellen-Referenz:** Jeder aus einem Video gewonnene Algorithmus muss im `logs/decision_log.md` mit exaktem Zeitstempel und Link zur Quelle verknüpft werden.

## 2. Sicherheitskonstitution

- Lokale Browser-Caches, Cookies oder temporäre Session-Dateien dürfen **nicht** gescannt werden, um API-Zugriffe zu simulieren.
- Externe APIs dürfen nur mit offiziellen, im Vault hinterlegten Service-Credentials genutzt werden.
- Jeder `UNAUTHORIZED_ACCESS_ATTEMPT` wird protokolliert und führt zur sofortigen Terminierung des jeweiligen Prozesses.

## 3. Semantische Validierung

Code aus externen Quellen (YouTube, PDF, HTML, TXT, MD) darf nicht blind kopiert werden. Er muss:

1. Gegen HNOSS-Sicherheitsstandards geprüft werden.
2. Sicherheitslücken (Hardcoded Credentials, unsichere Kryptographie, unverifizierte Bibliotheken) müssen korrigiert werden.
3. Korrekturen müssen im `logs/decision_log.md` als `Security-Hardening-Action` vermerkt werden.

## 4. Grundrechte- und Souveränitätsfilter

Vor jedem Commit und vor jeder Integration wird `.eu_act.check_sovereignty` ausgeführt. Dieser Check prüft:

- Keine Verletzung der Grundrechte (Datenschutz, Nichtdiskriminierung, Recht auf Erklärbarkeit).
- Keine Umgehung von Sicherheits- oder Compliance-Kontrollen.
- Keine Ausführung illegaler oder nicht autorisierter Finanzoperationen.

## 5. Notfall-Protokoll

Wird `compliance_alert.py` getriggert, tritt der **Read-Only-Mode** ein. Schreibzugriffe auf das Dateisystem sind bis zur manuellen Freigabe durch den Operator untersagt.

## 6. Quellen- und Transparenzpflicht

- Jede externe Quelle ist in `docs/source_manifest.md` zu inventarisieren und in `logs/decision_log.md` mit URL und Zeitstempel zu referenzieren.
- `tools/extract_sources.py` ist das vorgesehene Werkzeug zur Entpackung von HTML/PDF/TXT-Anhängen.
- Es ist untersagt, fiktive Quellen, Dateien oder Inhalte zu generieren.
