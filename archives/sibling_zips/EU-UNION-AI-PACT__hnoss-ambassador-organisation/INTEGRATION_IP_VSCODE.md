# Copyright & Geistiger Schutz: Integration in VS Code Projekten

## 1. Lizenz- und Copyright-Dateien hinzufügen
- Erstelle eine `LICENSE`-Datei im Hauptverzeichnis (z.B. MIT, Apache 2.0 etc.).
- Füge eine `NOTICE.txt` oder `PATENTS.txt` hinzu, falls spezielle Schutzrechte, Patente oder Marken bestehen.

## 2. Copyright- und Lizenzhinweise in Quellcode-Dateien
- Ergänze in jeder wichtigen Datei einen Header, z.B.:
  ```js
  // Copyright (c) 2025 EU-UNION-AI-PACT
  // Licensed under the MIT License. See LICENSE file in the project root for full license information.
  ```
  > Tipp: In VS Code kannst du mit Multi-Cursor oder Snippets schnell mehrere Dateien ergänzen.

## 3. Automatisierung mit VS Code Extensions
- Verwende Extensions wie **"License Header Manager"** oder **"Insert License"**, um Copyright- und Lizenzheader automatisch hinzuzufügen.
- Suche im Extension Marketplace nach „license“ oder „copyright“.

## 4. Rechtliche Hinweise in der README.md
- Ergänze einen Abschnitt zu Copyright, Lizenzen und ggf. Patenten in deiner `README.md`:
  ```markdown
  ## Rechtlicher Hinweis
  Dieses Projekt ist urheberrechtlich geschützt. Details zur Nutzung finden sich in der LICENSE-Datei.
  Bestimmte Komponenten können weiteren Schutzrechten (Patente, Marken) unterliegen – siehe NOTICE.txt/PATENTS.txt.
  ```

## 5. Schutzrechte und Patente dokumentieren
- Nutze eine Datei wie `PATENTS.txt` oder `IP_NOTICE.md`, um explizit auf relevante Schutzrechte oder Patentnummern hinzuweisen.

## 6. Commit- und Review-Regeln mit Git/VSC
- Ergänze in deinem Team-Workflow Vorgaben, dass jeder neue Code entsprechende Copyright/Lizenzhinweise enthalten muss.
- Nutze GitHub Actions oder Pre-Commit Hooks zur Überprüfung (es gibt Plugins für Lizenzprüfung).

## 7. Beispiel für typische Projektstruktur
```text
/
├── LICENSE
├── NOTICE.txt
├── PATENTS.txt
├── README.md
├── src/
│   └── main.js
└── ...
```

## 8. Empfehlungen für internationale Projekte
- Bei internationaler Nutzung Hinweise auch auf Englisch verfassen.
- WIPO/EPO-Patente explizit benennen, wenn relevant.

---

**Tipp:**  
Mit VS Code kannst du durch Suchen & Ersetzen oder mit Hilfe von Extensions Header schnell in viele Dateien einfügen und so die Einhaltung des geistigen Schutzes sicherstellen.