# DevinAI-Backup vom 24. November 2026

Sicherungszeit (UTC): `2026-11-24T04:20:58Z`. Dieser Ordner enthält die verfügbaren Daten zu den 123 Sessions aus den drei bereitgestellten Exporten, nicht eine vollständige Kopie aller jemals erzeugten Arbeitsdateien.

## Inhalt und Abdeckung

- **00_INDEX:** Session-Index als Markdown, CSV und offline lesbares HTML. `original-exports/` enthält die bytegleichen Originalexporte, sofern unten nicht anders vermerkt.
- **01_Sessions:** 90 Cloud-Sessions mit CSV- und verfügbaren Cloud-Metadaten, Chat, KI-Zusammenfassung (wenn im Export vorhanden) sowie Original-Badge. 33 CLI-Sessions enthalten nur CSV-Metadaten und Platzhalter. Ihre lokalen Daten können separat ergänzt werden; danach muss eine neue Prüfsumme erstellt werden.
- **Chat:** 1592 eindeutige Nachrichten aus den bereitgestellten paginierten Ausgaben. Rollen und Zeitpunkte sind als UTC-Überschriften formatiert. Paginierungshinweise wurden entfernt, doppelte Event-IDs pro Session nur einmal übernommen. Bereits in den Rohdaten gekürzte Nachrichten bleiben gekürzt.
- **Anhänge:** 531 von 536 gelisteten Dateivorkommen wurden bytegleich kopiert. Dieselbe Download-URL kann in mehreren Sessions vorkommen; die Kopie steht dann in jeder betreffenden Session. Nicht kopierte Einträge und Gründe stehen in den Session-Badges. Original-URLs können eine Anmeldung erfordern.
- **02_Repositories:** Git-Bundles aus den im Export gefundenen PR-Repositories; keine GitHub-Metadaten außerhalb von Git und keine externen LFS-Objekte. Details siehe dortiges README.
- **03_Pull-Requests:** 26 exportierte PR-Zuordnungen mit URL, Status und Session; CSV-Zählungen ohne URL sind getrennt ausgewiesen.

## Nicht enthalten und Umgang mit Zugangsdaten

Die alten VM-Dateisysteme sind nicht mehr existent. Dateien, die nur dort und nicht in Anhängen oder über Git verfügbar waren, konnten nicht wiederhergestellt werden. Diese Sicherung wurde in der Devin-VM erstellt, nicht auf einem anderen lokalen Rechner.

Offensichtliche Token und Passwortwerte wurden in erzeugten Texten maskiert (28 Chatblöcke betroffen). Klartext-Anhänge mit Treffern bei den verwendeten Zugangsdatenmustern und offensichtliche Zugangsdaten-Dateitypen wurden nicht kopiert, damit vorhandene Originalbytes nicht verändert oder Zugangsdaten neu abgelegt werden. Die Prüfung ist heuristisch: Binärdateien, eingebettete Archive, PDFs und Git-Historien wurden nicht vollständig auf Zugangsdaten geprüft. Vor einer Weitergabe separat prüfen; dieses Backup privat behandeln.

## Originalexporte

- `sessions-export-2026-11-24T04-09-02-268Z.csv`: Original, SHA-256 `23c449a7f38288e9198e17d81eaf4392ce25521afd78238e4c85f05d84106cf8`
- `sessions-export-2026-11-24T04-08-40-967Z.csv`: Original, SHA-256 `23c449a7f38288e9198e17d81eaf4392ce25521afd78238e4c85f05d84106cf8`
- `sessions-export-2026-11-24T04-08-12-372Z.csv`: Original, SHA-256 `70ac331a12eda18b25abb1c9cb87a31b78584faa61f493e6da36816631c2c9e0`

## Repository-Ergebnis

- `T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK`: Bundle verifiziert, 02_Repositories/T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK.bundle
- `T1m32H1FT2L0WcL0cKFr33Zy/R0cK3dR0cK3z-Infrastructure-auroriatodaviareorgalaxylights.premiumlights.statesflowwishes.eu`: Bundle verifiziert, 02_Repositories/T1m32H1FT2L0WcL0cKFr33Zy/R0cK3dR0cK3z-Infrastructure-auroriatodaviareorgalaxylights.premiumlights.statesflowwishes.eu.bundle
- `Z3r0CL0cK-R0cK2/Z3r0CL0cK.R0cK2`: Bundle verifiziert, 02_Repositories/Z3r0CL0cK-R0cK2/Z3r0CL0cK.R0cK2.bundle

## Integrität prüfen

Optional das Archiv **vor** dem Entpacken aus seinem übergeordneten Verzeichnis prüfen:

```sh
sha256sum -c DevinAI-Complete-Backup-2026-11-24.tar.gz.sha256
```

Danach im entpackten Hauptordner zuerst den Hash der Prüfliste mit dem Wert in `ORIGINAL-BADGE.md` vergleichen und dann alle gelisteten Dateien prüfen:

```sh
sha256sum SHA256SUMS.txt
sha256sum -c SHA256SUMS.txt
```

`SHA256SUMS.txt` und das Haupt-Badge stehen nicht in der Prüfliste: Die Prüfliste kann sich nicht selbst hashen, und das Haupt-Badge enthält den Hash der Prüfliste, sodass ein Eintrag einen Zirkel erzeugen würde. Session-Badges sind eingeschlossen. Die SHA-256-Werte prüfen Integrität, sind aber keine digitale Signatur.
