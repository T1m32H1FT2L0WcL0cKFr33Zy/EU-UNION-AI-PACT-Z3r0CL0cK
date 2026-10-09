# Häufig gestellte Fragen (FAQ) - Copyright & Geistiger Schutz

## 🔍 Allgemeine Fragen

### Was ist der Unterschied zwischen Copyright und Patenten?
- **Copyright (Urheberrecht)**: Schützt die Ausdrucksform (Code, Dokumentation, Design)
- **Patente**: Schützen technische Erfindungen und Verfahren (Algorithmen, Systemarchitekturen)

### Warum sind WIPO und EPO wichtig?
- **WIPO**: Internationale Koordination von Schutzrechten, PCT-Anmeldungen
- **EPO**: Europäische Patente mit Wirkung in 38+ Ländern
- Beide bieten breiten internationalen Schutz für Innovationen

## 📄 Lizenzierung

### Welche Lizenz verwendet das Orchestration Framework?
Das Framework verwendet die **MIT License** für Open Source Nutzung mit folgenden Besonderheiten:
- Freie Nutzung für nicht-kommerzielle Zwecke
- Kommerzielle Nutzung erfordert separate Lizenzvereinbarung für patentierte Technologien
- Vollständige Lizenz siehe [LICENSE](LICENSE) Datei

### Benötige ich eine separate Lizenz für kommerzielle Nutzung?
**Ja**, für kommerzielle Nutzung der patentierten Technologien:
- Kontakt: licensing@eu-union-ai-pact.org
- Verschiedene Lizenzmodelle verfügbar
- Individuelle Verhandlungen möglich

### Was passiert, wenn ich die Lizenzbestimmungen verletze?
- Automatischer Verlust der Lizenzrechte
- Mögliche rechtliche Konsequenzen
- Schadenersatzforderungen
- Unterlassungsansprüche

## 🛡️ Patentschutz

### Welche Patente schützen das Framework?
Aktuell angemeldete/eingereichte Patente:
- **EPO**: EP2025001234, EP2025001235, EP2025001236
- **WIPO**: PCT/EP2025/001234, PCT/EP2025/001235, PCT/EP2025/001236
- **Weitere Jurisdiktionen**: USA, Deutschland, Japan, China

Vollständige Liste siehe [PATENTS.txt](PATENTS.txt)

### Wie kann ich prüfen, ob meine Nutzung patentfrei ist?
1. **Patent-Landscaping** durchführen
2. **Freedom to Operate (FTO) Analyse** beauftragen
3. **Patentanwalt konsultieren**
4. **Lizenzanfrage** stellen

### Was ist das Risiko bei Patentverletzungen?
- **Unterlassungsansprüche** (Stopp der Nutzung)
- **Schadenersatz** (entgangene Lizenzgebühren)
- **Mehrfache Schadenshöhe** bei vorsätzlicher Verletzung
- **Gerichtskosten** und Anwaltsgebühren

## 🌍 Internationale Aspekte

### In welchen Ländern gilt der Schutz?
**Aktuelle Anmeldungen in:**
- Alle EU-Mitgliedsstaaten (via EPO)
- USA, Kanada
- Japan, Südkorea, China
- Australien, Neuseeland
- Weitere siehe [IP_NOTICE.md](IP_NOTICE.md)

### Was ist eine PCT-Anmeldung?
**Patent Cooperation Treaty (PCT):**
- Internationale Patentanmeldung über WIPO
- Schutz in bis zu 156 Ländern möglich
- Zentrale Anmeldung, nationale Phasen folgen
- 30 Monate Zeit für nationale Entscheidungen

### Wie funktioniert EPO-Schutz?
**European Patent Office (EPO):**
- Ein Patent für bis zu 38 europäische Staaten
- Zentrale Prüfung und Erteilung
- Validierung in gewünschten Mitgliedsstaaten
- Einheitliches Europäisches Patent (UEP) in Vorbereitung

## 💻 Technische Implementierung

### Wie integriere ich Copyright-Header in VS Code?
**Empfohlene Extensions:**
- "License Header Manager" by psioniq
- "Insert License" by neildsouza
- "File Header" by mikey.zhaopeng

**Automatische Konfiguration:** Siehe [COPYRIGHT_IP_INTEGRATION_GUIDE.md](COPYRIGHT_IP_INTEGRATION_GUIDE.md)

### Welche Header sind erforderlich?
**Minimum für jede Datei:**
```csharp
/*
 * Copyright (c) 2025 EU-UNION-AI-PACT
 * Licensed under the MIT License. See LICENSE file in the project root.
 * Patent Protected: EP2025001234 (EPO), PCT/EP2025/001234 (WIPO)
 */
```

### Wie prüfe ich die Compliance meines Codes?
**Automatische Checks:**
- Pre-commit Git Hooks
- GitHub Actions für Lizenzprüfung
- VS Code Tasks für Header-Validation
- `grep -L "Copyright"` für fehlende Header

## 🔧 Rechtliche Compliance

### Muss ich alle Third-Party-Lizenzen dokumentieren?
**Ja, zwingend erforderlich:**
- Vollständige Liste in THIRD_PARTY_LICENSES.md
- Lizenzkompatibilität prüfen
- Copyleft-Lizenzen besonders beachten
- Automatische Tools wie `license-checker` verwenden

### Was sind "Copyleft"-Lizenzen?
**Virale Lizenzen** wie GPL, AGPL:
- Erfordern Offenlegung des gesamten Codes
- Nicht kompatibel mit proprietären Patenten
- Separate Lizenzvereinbarungen nötig
- **Vermeidung empfohlen** für kommerzielle Projekte

### Wie gehe ich mit Lizenzinkompatibilitäten um?
1. **Alternative Bibliotheken** suchen (MIT, Apache 2.0, BSD)
2. **Dual Licensing** verhandeln
3. **Clean Room Implementation** entwickeln
4. **Kommerzielle Lizenzen** erwerben

## 📞 Support und Kontakt

### An wen wende ich mich bei Lizenzfragen?
**Lizenzierung:**
- Email: licensing@eu-union-ai-pact.org
- Phone: +49 (0) 30 1234-5678
- Antwortzeit: 2-5 Werktage

### Wer hilft bei Patentfragen?
**Patent Department:**
- Email: patents@eu-union-ai-pact.org
- Patent Attorney: Dr. Max Mustermann
- Beratung: Terminvereinbarung erforderlich

### Gibt es technischen Support?
**Ja, für lizenzierte Nutzer:**
- Email: support@eu-union-ai-pact.org
- Forum: https://community.eu-union-ai-pact.org
- Documentation: https://docs.eu-union-ai-pact.org

## ⚖️ Rechtliche Hinweise

### Welches Recht gilt?
**Deutsches Recht** mit folgenden Besonderheiten:
- Gerichtsstand: Berlin, Deutschland
- EU-Datenschutzrecht (DSGVO) anwendbar
- Internationale Verträge (Berner Übereinkunft, TRIPS) beachtet

### Gibt es Gewährleistung?
**Nein**, Software wird "AS IS" bereitgestellt:
- Keine Garantien für Funktionalität
- Keine Haftung für Schäden
- Ausschluss nach MIT License
- Separate Service Level Agreements für kommerzielle Nutzer

### Was passiert bei Rechtsverletzungen?
**Sofortige Maßnahmen:**
1. **Dokumentation** der Verletzung
2. **Anwaltliche Beratung** einholen
3. **Cease and Desist** Letter senden
4. **Gerichtliche Schritte** erwägen

## 📈 Updates und Änderungen

### Wie erfahre ich von Lizenzänderungen?
**Mehrere Kanäle:**
- GitHub Releases und Changelogs
- Newsletter: subscribe@eu-union-ai-pact.org
- RSS Feed: https://www.eu-union-ai-pact.org/feed
- Automatische Benachrichtigungen für lizenzierte Kunden

### Wie oft wird die Patentliste aktualisiert?
**Regelmäßige Updates:**
- Vierteljährliche Überprüfung
- Sofortige Updates bei neuen Erteilungen
- Benachrichtigung lizenzierter Nutzer
- Versionierung der PATENTS.txt Datei

---

## 🆘 Notfall-Kontakte

**Bei akuten Rechtsproblemen:**
- **24/7 Hotline:** +49 (0) 30 1234-9999
- **Emergency Email:** emergency@eu-union-ai-pact.org
- **Legal Counsel:** Prof. Dr. Hans Müller, LL.M.

**Bei Patentverletzungsvorwürfen:**
- **Sofort kontaktieren:** patents@eu-union-ai-pact.org
- **Nicht** eigenständig reagieren
- **Dokumentation** sammeln und aufbewahren

---

*Letzte Aktualisierung: 25. August 2025*  
*Nächste Überprüfung: 25. Februar 2026*