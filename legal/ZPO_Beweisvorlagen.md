# ZPO-Beweisvorlagen — Gerichtliche Nutzung des Legal-as-Code-Stands

> **Zweck:** Vorlagen für die gerichtliche Nutzung des kryptografisch verankerten
> Code-Stands (Merkle-Root + eIDAS-Zeitstempel + PDF/A-3b-Dossier).
> **Rechtsrahmen:** ZPO, UrhG, eIDAS-Verordnung (VO (EU) Nr. 910/2014).
> **Urheber:** Daniel Pohl (EX2025D1218310) · **Lizenz:** EUPL-1.2

---

## 1. Beweisfestigungsverfahren — § 371a ZPO

**Antrag auf vorgerichtliche Beweissicherung**

Begründung: Der kryptografische Stand des Werks (Merkle-Root
`<MERKLE_ROOT>`, Zeitstempel `<TIMESTAMP>`) ist vor einer drohenden Veränderung
oder Zerstörung zu sichern. Der Stand ist aus `dist/law-registry.json` und dem
eIDAS-Zeitstempel-Token `timestamp.tsr` ersichtlich.

> *Antrag:* Es wird beantragt, den Stand des Werks zum Zeitpunkt
> `<TIMESTAMP>` durch Vorlage der LAW-Registry und des Zeitstempel-Tokens zu
> festigen.

---

## 2. Urkundenbeweis — § 371 ZPO

**Das PDF/A-3b-Dossier als Urkunde**

Das als `legal_dossier.pdf` überreichte Dossier ist eine Urkunde im Sinne des
§ 371 ZPO. Die als *Associated Files* eingebetteten `law-registry.json` und
`timestamp.tsr` sind Bestandteile der Urkunde und für die Beweiswürdigung
maßgeblich.

> *Beweismittel:* `legal_dossier.pdf` (PDF/A-3b) mit Associated Files
> `law-registry.json` (maschinenlesbare LAW-Registry) und `timestamp.tsr`
> (eIDAS-Zeitstempel).

---

## 3. Vergleich / Beweisantrag — § 402 ZPO

**Beweisantrag auf Urkundenvorlage / Augenschein**

> *Beweisantrag:* Zur Eröffnung des Beweisverfahrens wird beantragt, Beweis
> dahingehend zu erheben, dass der Werkstand zum Zeitpunkt `<TIMESTAMP>` dem
> in `legal_dossier.pdf` verankerten Stand entspricht, durch Vorlage der
> Urkunde `legal_dossier.pdf` und Augenschein auf die eingebetteten
> Associated Files.

---

## 4. Urheberrecht — § 10 UrhG

**Namensnennungsrecht / Urhebernachweis**

Der Urhebernachweis ergibt sich aus:
1. Dem Dateikopf-Header `Creation by Daniel Pohl` in allen Quelldateien.
2. Der LAW-Registry (`dist/law-registry.json`) mit Merkle-Root.
3. Dem eIDAS-Zeitstempel (`timestamp.tsr`).
4. Der `PRODUCTION_ID` (`PRODUCTION_ID.json`).

> *Nachweis:* Die Urheberschaft steht durch die kryptografische Verankerung
> (Merkle-Root + Zeitstempel) und die lückenlose Provenance-Kette fest.

---

## 5. eIDAS-Zeitstempel — eIDAS Art. 41/42

**Qualifizierter elektronischer Zeitstempel**

Der qualifizierte elektronische Zeitstempel gemäß Art. 41/42 eIDAS (RFC 3161)
verleihen dem Werkstand die Eigenschaft eines *vermutlich unveränderten*
Nachweises über Zeitpunkt und Inhalt. Der Zeitstempel-Token `timestamp.tsr`
ist als Associated File im Dossier eingebettet.

> *Bewirkung:* Der Zeitstempel belegt, dass der Werkstand (Merkle-Root
> `<MERKLE_ROOT>`) zum Zeitpunkt `<TIMESTAMP>` bereits existierte
> (Prior-Art-Nachweis).

---

## 6. Beweisantrag (Muster)

```
Beweisantrag

Beweisthema:
  Der Werkstand des Repositories EU-UNION-AI-PACT-Z3r0CL0cK zum Zeitpunkt
  <TIMESTAMP> entspricht dem kryptografisch verankerten Stand mit
  Merkle-Root <MERKLE_ROOT>.

Beweismittel:
  1. Urkunde: legal_dossier.pdf (PDF/A-3b)
  2. Associated File: law-registry.json (LAW-Registry)
  3. Associated File: timestamp.tsr (eIDAS-Zeitstempel, RFC 3161)
  4. PRODUCTION_ID.json (Produktions-Identität)

Beweisart:
  Urkundenbeweis (§ 371 ZPO) / Augenschein (§ 402 ZPO)

Begründung:
  Die kryptografische Verankerung (SHA-256 pro Zeile, Merkle-Root,
  eIDAS-Zeitstempel) stellt den Werkstand lückenlos und fälschungssicher
  dar. Eine nachträgliche Veränderung wäre an der Hash-Kette erkennbar.
```

---

## Anhang: Belegkette (Chain of Evidence)

```
Quelldateien (mit @law-Tags / IP-Header)
        │  (SHA-256 pro Zeile)
        ▼
dist/law-registry.json  (LAW-Registry + Merkle-Root)
        │  (RFC 3161 Zeitstempel über Merkle-Root)
        ▼
timestamp.tsr  (eIDAS-Zeitstempel-Token)
        │  (Einbettung als Associated Files)
        ▼
legal_dossier.pdf  (PDF/A-3b-Gerichtsdossier)
        │  (Release-Asset)
        ▼
GitHub Release  (legal_dossier.pdf + law-registry.json + timestamp.tsr)
```
