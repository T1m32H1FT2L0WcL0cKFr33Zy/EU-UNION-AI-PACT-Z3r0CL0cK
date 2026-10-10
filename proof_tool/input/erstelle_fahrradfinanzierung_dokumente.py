#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Erzeugt die ausführliche und die tabellarische Fassung aus einem Gemini-Markdown-Export.

Aufruf:
    python3 erstelle_fahrradfinanzierung_dokumente.py [quelle.md] [ausgabeordner]

Die PDF-Konvertierung erfolgt anschließend mit manus-md-to-pdf.
"""
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import urlparse

DEFAULT_SOURCE = Path('/home/ubuntu/upload/Fahrradfinanzierung-im-Überblick.md')
DEFAULT_OUTPUT = Path('/home/ubuntu')


def collect_urls(text: str):
    raw = re.findall(r'https?://[^\s)\]}>"“”]+', text)
    urls, seen = [], set()
    for url in raw:
        url = url.rstrip('.,;:')
        if url not in seen:
            seen.add(url)
            urls.append(url)
    return urls


def context_for(url, lines):
    for i, line in enumerate(lines):
        if url in line:
            block = ' '.join(x.strip() for x in lines[max(0, i - 4):i + 3] if x.strip())
            match = re.search(r'Beschreibung\s*:\s*([^\n]+)', block, re.I)
            if match:
                return match.group(1).strip()
            if '|' in line:
                cells = [x.strip() for x in line.strip('|').split('|')]
                if len(cells) >= 3:
                    return cells[2].strip()
            return block[:220]
    return 'Im Export referenzierte Webadresse.'


def domain(url):
    return urlparse(url).netloc.lower().removeprefix('www.')


def url_table(urls, lines):
    rows = []
    for number, url in enumerate(urls, 1):
        rows.append(
            f'| {number} | [{url}]({url}) | {domain(url)} | '
            f'{context_for(url, lines).replace("|", "/").replace(chr(10), " ")} |'
        )
    return '\n'.join(rows)


DETAILED_INTRO = r'''# MONEYFLUSS – Credit Rotation & Cashflow-Strategie

## Ausführliches Konzeptdokument und quellengetreue Dokumentation

**Erstellt auf Grundlage des bereitgestellten Gemini-Exports**  
**Dokumentstatus:** Arbeits- und Prüfkonzept, keine Finanz-, Rechts- oder Steuerberatung  
**Autor:** Manus AI

> **Wichtiger Einordnungshinweis:** Die nachfolgende Darstellung übernimmt die im Export enthaltenen Gedanken vollständig als dokumentierten Ausgangspunkt. Sie stellt die dort behaupteten Wirkungen jedoch nicht als erwiesene Tatsachen dar. Ein Kredit kann durch das Aufnehmen eines weiteren Kredits nicht „verschwinden“. Eine Rotation kann Zahlungszeitpunkte verschieben, aber keine Verbindlichkeit, Kosten oder Ausfallrisiken beseitigen. Die konkrete Umsetzung eines solchen Modells muss vor jeder Handlung von zugelassenen Finanz-, Rechts- und Steuerfachleuten geprüft werden.

## 1. Management-Zusammenfassung

Der Ausgangstext beschreibt ein Modell, das mehrere Unternehmens-Kreditkarten, umsatzabhängige Finanzierungen und weitere Kreditlinien miteinander kombiniert. Die Grundannahme lautet, dass eine neue Kreditlinie die fällige Verbindlichkeit einer vorherigen Linie begleicht. Dieses Verfahren wird als „Credit Rotation“, „Credit Loop“ oder „Unlimited Cashflow“ bezeichnet. Im Export werden als Zielgrößen unter anderem zehn oder mehr Kreditkarten mit jeweils 500.000 Euro Limit, zusätzliche Soft-Credit-Linien und ein Gesamtvolumen von bis zu 10 Millionen Euro genannt.

Als Konzeptidee lässt sich das Modell in drei Ebenen gliedern. Erstens soll eine Kreditbasis aus mehreren Karten und Finanzierungsquellen aufgebaut werden. Zweitens sollen Fälligkeiten zeitlich versetzt und durch die jeweils nächste Quelle bedient werden. Drittens soll der dadurch scheinbar verfügbare Liquiditätsrahmen für operative Ausgaben, Investitionen oder weitere Finanzierungsbausteine eingesetzt werden. Ergänzend führt der Export technische, institutionelle und teilweise blockchainbasierte Portale und APIs auf.

Die zentrale fachliche Schlussfolgerung lautet: **Ohne einen positiven externen Cashflow aus realen Umsätzen, ausreichenden Sicherheiten oder einer nachweisbaren Wertsteigerung entsteht kein selbsttragender Cashflow.** Die Umschichtung zwischen Kreditgebern verändert die Gläubigerstruktur, nicht die wirtschaftliche Gesamtverschuldung. Zinsen, Gebühren, Rückzahlungsquoten, Nutzungsbeschränkungen, Kündigungsrechte, Bonitätsprüfungen und Fälligkeitsrisiken können die Gesamtbelastung erhöhen.

## 2. Zielbild und Abgrenzung

Das im Export formulierte Zielbild ist ein skalierbares Liquiditätssystem für ein Unternehmen. Es soll kurzfristige Zahlungsfähigkeit herstellen, Finanzierungskosten kontrollieren und mehrere Quellen gegen Ausfall oder Ablehnung einer einzelnen Quelle absichern. Als ambitionierte Zielwerte werden ein Kreditvolumen von 5 bis 10 Millionen Euro, ein monatlicher Mittelumschlag von 1 bis 2 Millionen Euro und Zinserträge von bis zu 600.000 Euro jährlich genannt.

Diese Werte sind im Konzept als **Szenarioannahmen** zu behandeln. Ein Kreditlimit ist kein frei verfügbares Eigenkapital. Ein monatlicher Cashflow ist nicht automatisch ein Gewinn. Zinserträge setzen eine zulässige, tatsächlich erzielbare und ausreichend liquide Anlage oder Geschäftstätigkeit voraus. Außerdem darf keine Finanzierung zweckwidrig, irreführend oder zur Verschleierung der wahren Verschuldung eingesetzt werden.

## 3. Funktionsmodell der Credit Rotation

Im vereinfachten Ausgangsbeispiel verwendet Karte A eine Kreditlinie zur Bezahlung von Rechnungen. Vor dem Fälligkeitstermin von Karte A wird Karte B eingesetzt, um den offenen Betrag zu begleichen. Danach soll Karte C die Verbindlichkeit von Karte B übernehmen. Soft Credit soll dabei als Zwischenpuffer dienen.

Buchhalterisch entstehen bei jedem Schritt mindestens zwei getrennte Vorgänge: eine neue Mittelaufnahme und eine Tilgung einer alten Verbindlichkeit. Der Vorgang erzeugt nur dann einen wirtschaftlichen Überschuss, wenn zwischen Aufnahme und Rückzahlung ein realer positiver Netto-Cashflow entsteht. Dieser Cashflow muss alle Finanzierungskosten, Steuern, Rückzahlungen, Ausfälle und Liquiditätsreserven übersteigen.

Eine einfache Bilanzlogik verdeutlicht die Grenze des Modells:

> **Neue Gesamtverschuldung = alte Gesamtverschuldung + neue Gebühren + neue Zinsen + sonstige Kosten − echte Tilgung aus externem Cashflow.**

Wird eine alte Schuld vollständig durch eine neue Schuld bezahlt, sinkt die Gesamtverschuldung nicht. Sie bleibt ungefähr gleich oder steigt. Ein rechnerischer Vorteil kann nur aus einer echten Zinsdifferenz, einem zulässigen Zahlungsziel, einer profitablen operativen Tätigkeit oder einer werthaltigen Besicherung entstehen. Auch dann bleibt das Modell von Markt-, Vertrags- und Refinanzierungsrisiken abhängig.

## 4. Geplante Finanzierungsbausteine

Der Export nennt als erste Ebene verschiedene Business-Karten, darunter Brex, Ramp, American Express Business, Capital on Tap, N26 Business, Moss, Pleo, Soldo, Qonto und Wise. Die im Ausgangstext genannten Limits und Zinssätze dürfen nicht als zugesagte Konditionen verstanden werden. Kreditgeber legen Limits individuell fest. Konditionen, Länderzulässigkeit, persönliche Haftung, Abrechnungslogik und Gebühren müssen jeweils direkt beim Anbieter verifiziert werden.

Als zweite Ebene nennt der Export umsatzbasierte oder kurzfristige Finanzierungen wie Stripe Capital, PayPal Working Capital, Klarna Business Financing, Square Capital und Revenue-Based Financing. Diese Produkte sind nicht austauschbar. Sie können unterschiedliche Rückzahlungsmechanismen haben, etwa einen prozentualen Anteil am Umsatz, tägliche Einzüge, feste Laufzeiten oder variable Gebühren. Eine umsatzabhängige Rückzahlung kann die Liquidität gerade in einer Wachstumsphase erheblich belasten.

## 5. Finanzielle und operative Prüfung

Die im Export genannten Szenarien sind als Bruttoszenarien zu lesen, nicht als belastbare Ergebnisrechnung. Eine belastbare Planung benötigt tatsächlich genehmigte Kreditlinien, effektive Jahreszinsen, Transaktionsgebühren, Rückzahlungsquoten, Umsatzvolatilität, Steuern, Betriebskosten, Reservebedarf, Ausfallwahrscheinlichkeiten und die Dauer bis zur nächsten Refinanzierung.

Die entscheidende Kennzahl ist der **freie operative Cashflow nach allen Kosten und Tilgungen**. Für jeden Finanzierungsbaustein sollte ein eigener Zahlungsplan erstellt werden. Ein Stressfall muss annehmen, dass mindestens eine große Linie nicht verlängert, sofort gekürzt oder vorzeitig fällig gestellt wird. Ein System, das nur funktioniert, wenn sämtliche Anbieter jederzeit neue Mittel bereitstellen, ist nicht resilient.

## 6. Implementierungs-, Risiko- und Compliance-Rahmen

Vor jeder Kreditbeantragung sind Gesellschaft, wirtschaftlich Berechtigte, Geschäftszweck, Buchhaltung, Steuerstruktur, Bankkonten und interne Freigabeprozesse zu klären. Die Kreditwürdigkeit darf nur durch korrekte und vollständige Angaben dargestellt werden. Ein Pilot sollte mit einer einzigen, transparent dokumentierten Finanzierung beginnen. Weitere Linien dürfen erst nach Vertrags-, Kosten- und Liquiditätsprüfung ergänzt werden.

Das Monitoring muss Fälligkeiten, verfügbare Limits, Auslastungen, Rückzahlungsquoten, Kontostände, Gebühren, Covenants, Kündigungsrechte und externe Cashflows erfassen. Automatisierung darf keine neue Kreditaufnahme ohne menschliche Freigabe auslösen. Derivate, Tokenisierung, Verbriefung und die Verwaltung fremder Gelder können erlaubnispflichtig sein und benötigen eine gesonderte Prüfung durch zugelassene Fachleute.

## 7. Schlussfolgerung

Der Export enthält eine weitreichende Vision eines kreditbasierten, rotierenden Liquiditätssystems. Als Ideenskizze beschreibt er die Kombination mehrerer Kreditlinien, Soft-Credit-Produkte, Zahlungspläne, Risikopuffer und technischer Portale. Als reale Finanzstrategie ist die Behauptung eines „selbstheilenden“ oder unbegrenzt skalierbaren Systems jedoch nicht belegt. Die wirtschaftliche Tragfähigkeit hängt von realen Einnahmen, rechtmäßiger Nutzung, belastbaren Verträgen, ausreichenden Reserven und professioneller Risikosteuerung ab.

## 8. Quellen- und URL-Verzeichnis

Die folgende Tabelle enthält sämtliche im Export erkannten eindeutigen URLs in der Reihenfolge ihres ersten Auftretens. Die Links sind anklickbar. Die Information beschreibt den im Export erkennbaren Zweck und stellt keine Bestätigung aktueller Produkte, Konditionen oder Verfügbarkeit dar.

| Nr. | URL / Hyperlink | Domain | Information aus dem Export |
|---:|---|---|---|
'''

TABULAR_INTRO = r'''# MONEYFLUSS – Credit Rotation & Cashflow-Strategie

## Tabellarische Konzeptfassung

**Grundlage:** bereitgestellter Gemini-Export „Fahrradfinanzierung im Überblick“  
**Status:** strukturierte Arbeitsfassung; keine Finanz-, Rechts- oder Steuerberatung  
**Autor:** Manus AI

> Die Tabellen geben die im Export enthaltenen Aussagen geordnet wieder. Die Spalte „Einordnung / Prüfpunkt“ ergänzt die notwendige kritische Prüfung. Kreditrotation verschiebt Verbindlichkeiten und beseitigt sie nicht.

## 1. Gesamtübersicht

| Bereich | Inhalt des Ausgangskonzepts | Einordnung / Prüfpunkt |
|---|---|---|
| Zielbild | Aufbau eines großen Liquiditätsrahmens aus mehreren Kreditkarten und Soft-Credit-Quellen | Kreditlimits sind kein Eigenkapital und keine garantierte Auszahlung. |
| Mechanismus | Neue Karte oder Finanzierung begleicht die vorherige Verbindlichkeit | Die Gesamtschuld bleibt bestehen oder steigt durch Zinsen und Gebühren. |
| Skalierung | 10 oder mehr Karten mit jeweils 500.000 € sowie zusätzliche Finanzierungen | Solche Limits sind nicht standardmäßig verfügbar und müssen individuell verifiziert werden. |
| Ertragserwartung | Zinserträge und positiver Netto-Cashflow durch Rotation und Zinsdifferenzen | Erträge setzen echten externen Cashflow, zulässige Anlagen und belastbare Verträge voraus. |
| Sicherheitsidee | Diversifikation, Soft Credit und Notfallreserve | Mehr Kreditgeber erhöhen auch die Komplexität und die Zahl der Fälligkeiten. |
| Grundvoraussetzung | Operative Einnahmen sollen Tilgung und Kosten tragen | Ohne externe Wertschöpfung handelt es sich nur um Umschuldung. |

## 2. Mechanismus der Credit Rotation

| Schritt | Vorgang | Wirtschaftliche Wirkung | Kontrollfrage |
|---:|---|---|---|
| 1 | Karte A finanziert Rechnungen oder Betriebsausgaben | Verbindlichkeit gegenüber Anbieter A entsteht | Ist die Verwendung vertraglich erlaubt? |
| 2 | Karte B wird vor Fälligkeit von A eingesetzt | Schuld wird zu Anbieter B verschoben | Entstehen Gebühren oder Cash-Advance-Kosten? |
| 3 | Karte C soll B ablösen | Weitere Refinanzierungsabhängigkeit entsteht | Gibt es einen echten externen Zahlungseingang? |
| 4 | Soft Credit überbrückt eine Lücke | Kurzfristige Liquidität wird gekauft | Welche Umsatz- oder Tilgungsquote gilt? |
| 5 | Rotation wird wiederholt | Fälligkeiten und Risiken kumulieren | Was geschieht bei Limitkürzung oder Kündigung? |

## 3. Finanzierungsbausteine

| Kategorie | Im Export genannte Beispiele | Vorgesehene Funktion | Zentrale Prüfung |
|---|---|---|---|
| Business-Kreditkarten | Brex, Ramp, American Express Business, Capital on Tap, N26 Business, Moss, Pleo, Soldo, Qonto, Wise | Zahlungs- und Kreditlinien | Land, Bonität, Limit, Haftung, Zins, Gebühren, Abrechnung und zulässige Mittelverwendung |
| Umsatzbasierte Finanzierung | Stripe Capital, PayPal Working Capital, Klarna Business Financing, Square Capital | Brückenfinanzierung und flexible Rückzahlung | Effektive Gesamtkosten, Umsatzbindung, tägliche Einzüge und Ausfallfolgen |
| Revenue-Based Financing | Umsatzabhängige Wachstumsfinanzierung | Kapital gegen Anteil am künftigen Umsatz | Mindestumsatz, Rückzahlungsobergrenze und Einfluss auf operative Liquidität |
| Technische Plattformen | Open-Banking-, Blockchain- und API-Portale aus dem Export | Datenzugriff, Automatisierung oder Liquiditätsintegration | Berechtigungen, Datenschutz, Vertragsstatus, Auditierbarkeit und tatsächliche Verfügbarkeit |

## 4. Finanzszenarien aus dem Export

| Szenario | Angegebenes Kreditvolumen | Angegebener Monats-Cashflow | Angegebene Jahreserträge | Angegebener Netto-Cashflow | Realistische Mindestprüfung |
|---|---:|---:|---:|---:|---|
| Basis | 5.000.000 € | 1.000.000 € | 300.000 € | 700.000 € | Tatsächlich genehmigte und verfügbare Linien sowie realer Umsatz |
| Optimiert | 10.000.000 € | 2.000.000 € | 600.000 € | 1.400.000 € | Kosten, Tilgungsquoten, Steuern, Reserven und Refinanzierungsrisiko |
| Aggressiv | 20.000.000 € | 4.000.000 € | 1.200.000 € | 2.800.000 € | Stress-Test bei Ausfall mehrerer Linien und fallenden Umsätzen |

## 5. Phasen- und Kontrollplan

| Phase | Zeitfenster | Vorgesehene Aktivitäten | Abnahme- und Stop-Kriterien |
|---|---|---|---|
| Grundlagen | Monat 1 | Gesellschaft, Buchhaltung, Credit Score, erste Finanzierungsprüfung | Vollständige und wahrheitsgemäße Unterlagen; keine ungeklärten Verbindlichkeiten |
| Pilot | Monat 1–2 | Eine Finanzierung transparent testen und einen vollständigen Tilgungszyklus dokumentieren | Nur fortsetzen, wenn externer Cashflow die Rückzahlung trägt |
| Expansion | Monat 2–3 | Weitere Anbieter nur nach Vertrags- und Kostenprüfung | Keine neue Linie bei unklarer Mittelverwendung oder fehlender Reserve |
| Monitoring | laufend | Fälligkeiten, Limits, Auslastung, Gebühren, Umsätze und Reserven überwachen | Sofortige Eskalation bei Limitkürzung, Zahlungsverzug oder Reserveunterschreitung |
| Optimierung | Monat 4–6 | Kosten senken, Cashflow stabilisieren, keine automatische Überdehnung | Skalierung nur bei positivem Stress-Test und unabhängiger Prüfung |

## 6. Risiko- und Compliance-Matrix

| Risiko | Ursache | Mögliche Folge | Gegenmaßnahme |
|---|---|---|---|
| Liquiditäts-Deadlock | Alle Linien werden zur Ablösung alter Schulden verwendet | Keine Mittel für echte Rechnungen | Reserve, Fälligkeitskalender und Tilgung aus operativem Cashflow |
| Bonitätsrisiko | Zu viele Anträge oder hohe Auslastung | Ablehnung, Limitkürzung oder Sperre | Konservative Verschuldungsgrenze und zentrale Kreditübersicht |
| Zins- und Gebührenrisiko | Sollzinsen, Transaktions- und Plattformgebühren | Gesamtverschuldung steigt | Effektivkosten je Produkt berechnen |
| Vertragsrisiko | Zweckwidrige oder untersagte Zahlungen | Kündigung, Rückforderung oder Rechtsstreit | Verträge vor Nutzung fachlich prüfen |
| Umsatzrisiko | Einnahmen bleiben hinter Erwartungen zurück | Rückzahlung belastet Betrieb | Stress-Szenarien und Liquiditätsreserve |
| Rechts- und Regulierungsrisiko | Vermittlung, Derivate, Tokenisierung oder Verbriefung | Erlaubnispflichten und Sanktionen | Zugelassene Rechts- und Finanzberatung |
| Technisches Risiko | Fehlerhafte Automatisierung oder API-Ausfall | Falsche Zahlung oder verpasste Fälligkeit | Vier-Augen-Freigabe, Audit-Logs und manuelle Notfallprozesse |

## 7. Go-/No-Go-Entscheidung

| Go nur wenn | No-Go beziehungsweise Abbruch wenn |
|---|---|
| Positiver externer Cashflow nachweisbar ist | Rückzahlungen nur durch neue Kredite möglich sind |
| Jede Finanzierung vertraglich zulässig ist | Kosten oder Rückzahlungsquoten unbekannt sind |
| Eine ausreichende Reserve besteht | Eine Linie gekürzt, gesperrt oder vorzeitig fällig gestellt wird |
| Fachliche Prüfung durch geeignete Berater erfolgt ist | Angaben gegenüber Kreditgebern unvollständig oder irreführend wären |
| Ein unabhängiges Monitoring eingerichtet ist | Das Modell nur bei permanenter Refinanzierung funktioniert |

## 8. URLs und Hyperlinks aus dem vollständigen Export

Die folgende Tabelle enthält alle eindeutig erkannten URLs in der Reihenfolge ihres ersten Auftretens. Die Angaben dienen der Orientierung und bestätigen weder aktuelle Angebote noch Konditionen.

| Nr. | Hyperlink | Domain | Information / Kontext aus dem Export |
|---:|---|---|---|
'''


def main():
    source = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_SOURCE
    output = Path(sys.argv[2]) if len(sys.argv) > 2 else DEFAULT_OUTPUT
    output.mkdir(parents=True, exist_ok=True)
    text = source.read_text(encoding='utf-8')
    lines = text.splitlines()
    urls = collect_urls(text)
    table = url_table(urls, lines)

    detailed = DETAILED_INTRO + table + r'''

---

# Anhang A – Vollständige 1:1-Übernahme des bereitgestellten Exports

Nachfolgend wird der bereitgestellte Export unverändert als Dokumentationsanhang eingefügt. Die ursprüngliche Markdown-Struktur, Formulierungen, Wiederholungen und im Ausgangstext enthaltenen Aussagen bleiben erhalten.

```text
''' + text + '\n```\n'
    tabular = TABULAR_INTRO + table + r'''

## 9. Dokumentationshinweis

Die vollständige 1:1-Übernahme des bereitgestellten Exports befindet sich in der ausführlichen Langfassung „Fahrradfinanzierung-Konzept“. Diese tabellarische Fassung ist als übersichtliche Arbeits- und Prüfversion gedacht.
'''

    detailed_md = output / 'Fahrradfinanzierung-Konzept.md'
    tabular_md = output / 'Fahrradfinanzierung-Tabellarische-Fassung.md'
    detailed_pdf = output / 'Fahrradfinanzierung-Konzept.pdf'
    tabular_pdf = output / 'Fahrradfinanzierung-Tabellarische-Fassung.pdf'
    detailed_md.write_text(detailed, encoding='utf-8')
    tabular_md.write_text(tabular, encoding='utf-8')

    for md, pdf in [(detailed_md, detailed_pdf), (tabular_md, tabular_pdf)]:
        subprocess.run(['manus-md-to-pdf', str(md), str(pdf)], check=True)
    print(f'Quelle: {source}')
    print(f'Eindeutige URLs: {len(urls)}')
    print(f'Erzeugt: {detailed_md}, {detailed_pdf}, {tabular_md}, {tabular_pdf}')


if __name__ == '__main__':
    main()
