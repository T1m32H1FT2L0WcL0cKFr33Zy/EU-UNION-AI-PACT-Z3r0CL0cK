# CODEX_LAW — Gesetz des EU-UNION-AI-PACT (Legal-as-Code)

> **Rechtsnatur:** Dieses Dokument ist das *Gesetz im Code* (Legal-as-Code) des
> Projekts `EU-UNION-AI-PACT-Z3r0CL0cK`. Es wird vom LAW-INDEXER
> (`tools/law_tracer.py`) zeilenweise eingelesen, gehasht und merkle-verankert.
>
> **Tag-Syntax:** Jede normative Zeile trägt am Zeilenende ein Tag der Form
> `@law <Artikel> <Status>`. Status ∈ {`active`, `amended`, `repealed`}.
> Nicht-getaggte Zeilen sind Präambel, Erläuterung oder Kommentar und werden
> **nicht** in die LAW-Registry aufgenommen.
>
> **Urheber:** Daniel Pohl (EX2025D1218310) · **Lizenz:** EUPL-1.2 / Exclusive Sole Use
> **Änderungsdisziplin:** Jede Änderung an einer `@law`-Zeile ändert den Merkle-Root
> und damit die `PRODUCTION_ID` (siehe `docs/PROVENANCE.md`).

---

## Präambel

Dieser CODEX regelt die geistigen Eigentumsrechte, das IP-Clearing-Verfahren und die
Streitbeilegung für alle im Repository `EU-UNION-AI-PACT-Z3r0CL0cK` enthaltenen
Module, Algorithmen, Build-Pipelines und Dokumente. Er ist anwendbares Recht im
Sinne der Projekt-Governance und wird durch die CI-Gates `verify-laws.yml` und
`clearing-gate.yml` durchgesetzt.

---

## Abschnitt 1 — Allgemeine Bestimmungen

**§ 1 Geltungsbereich**
Dieser CODEX gilt für alle Quelldateien, Dokumente, Konfigurationen und Artefakte in diesem Repository. @law §1 active

**§ 2 Urheberschaft**
Urheber und Inhaber der ausschließlichen Rechte an allen Werken dieses Repositories ist Daniel Pohl. @law §2 active

**§ 3 Lizenz**
Die Werke sind lizenziert unter EUPL-1.2 bzw. der Exclusive-Sole-Use-Klausel gemäß `LICENSE` und `PATENT.md`. @law §3 active

**§ 4 Dateikopf-Header**
Jede Quelldatei trägt einen IP-Header mit der Kern-Klausel `Creation by Daniel Pohl` und dem Lizenzverweis `EUPL-1.2`. @law §4 active

**§ 5 Kryptografische Verankerung**
Der Stand des Gesetzes wird zeilenweise per SHA-256 und als Merkle-Root in `dist/law-registry.json` verankert. @law §5 active

---

## Abschnitt 2 — IP-Clearing-Verfahren

**§ 6 IP-Clearing**
(1) Bei Verdacht auf eine Kollision mit fremden Rechten (Marke, Patent, Urheberrecht) ist ein Clearing-Fall zu eröffnen. @law §6 active
(2) Der betroffene Pfad wird in `dist/clearing_cases/<case-id>/` in Quarantäne genommen. @law §6 active
(3) Solange ein Fall den Status `OPEN` hat, ist das Mergen in `main` gesperrt. @law §6 active
(4) Die Prüfung erfolgt gegen die Register von EUIPO, WIPO oder EPO. @law §6 active
(5) Der Fall wird mit `cleared`, `removed` oder `licensed` abgeschlossen und begründet. @law §6 active
(6) Erst nach Abschluss aller offenen Fälle ist ein Merge wieder zulässig. @law §6 active

---

## Abschnitt 3 — Streitbeilegung (Med-Arb)

**§ 6a Med-Arb-Klausel**
(1) Aus dem Verhältnis der Parteien entstehende Streitigkeiten werden zunächst dem EUIPO Mediation Centre (alternativ UPC PMAC) zur Mediation unterbreitet. @law §6a active
(2) Die Mediationsfrist beträgt 60 Tage ab Einleitung. @law §6a active
(3) Bleibt die Mediation ergebnislos, unterwerfen sich die Parteien dem WIPO Expedited Arbitration-Verfahren. @law §6a active
(4) Schiedsort ist Frankfurt am Main (DE) oder Alicante (ES). @law §6a active
(5) Es gilt deutsches Recht unter Ausschluss des UN-Kaufrechts (CISG). @law §6a active
(6) Die Einleitung von Verfahren auf vorläufigen Rechtsschutz bei staatlichen Gerichten bleibt ausdrücklich vorbehalten. @law §6a active
(7) Die Schiedssprache ist Deutsch; für das WIPO-Verfahren ist eine englische Übersetzung zulässig. @law §6a active

---

## Abschnitt 4 — Schlussbestimmungen

**§ 7 Nachweisbarkeit**
Der Merkle-Root der LAW-Registry ist Bestandteil der Produktions-Identität (`PRODUCTION_ID`). @law §7 active

**§ 8 Gerichtsdossier**
Der Stand des Gesetzes wird als PDF/A-3b-Dossier mit eIDAS-Zeitstempel (RFC 3161) herausgegeben. @law §8 active

**§ 9 Trennbarkeit**
Sollte eine Bestimmung unwirksam sein, bleibt die Wirksamkeit der übrigen Bestimmungen unberührt. @law §9 active

**§ 10 Änderungen**
Änderungen dieses CODEX erfolgen nur durch Änderung der `@law`-getaggten Zeilen und Neugenerierung der LAW-Registry. @law §10 active

---

*Ende des CODEX. Normative Zeilen sind per `@law`-Tag markiert; der LAW-INDEXER
(`tools/law_tracer.py`) erzeugt daraus `dist/law-registry.json` mit Merkle-Root.*
