# ZPO-Beweisvorlagen — Gerichtliche Nutzung des Legal-as-Code-Stands

**Quelle:** `legal/ZPO_Beweisvorlagen.md` · **Umfang:** 324 Wörter · **Kategorie:** Rechts-Konzept

---

> **Zweck:** Vorlagen für die gerichtliche Nutzung des kryptografisch verankerten
> Code-Stands (Merkle-Root + eIDAS-Zeitstempel + PDF/A-3b-Dossier).
> **Rechtsrahmen:** ZPO, UrhG, eIDAS-Verordnung (VO (EU) Nr. 910/2014).
> **Urheber:** Daniel Pohl (EX2025D1218310) · **Lizenz:** EUPL-1.2

---

## 1. Beweisfestigungsverfahren — § 371a ZPO

**Antrag auf vorgerichtliche Beweissicherung**

Begründung: Der kryptografische Stand des Werks (Merkle-Root
, Zeitstempel ) ist vor einer drohenden Veränderung
oder Zerstörung zu sichern. Der Stand ist aus  und dem
eIDAS-Zeitstempel-Token  ersichtlich.

> *Antrag:* Es wird beantragt, den Stand des Werks zum Zeitpunkt
>  durch Vorlage der LAW-Registry und des Zeitstempel-Tokens zu
> festigen.

---

## 2. Urkundenbeweis — § 371 ZPO

**Das PDF/A-3b-Dossier als Urkunde**

Das als  überreichte Dossier ist eine Urkunde im Sinne des
§ 371 ZPO. Die als *Associated Files* eingebetteten  und
 sind Bestandteile der Urkunde und für die Beweiswürdigung
maßgeblich.

> *Beweismittel:*  (PDF/A-3b) mit Associated Files
>  (maschinenlesbare LAW-Registry) und 
> (eIDAS-Zeitstempel).

---

## 3. Vergleich / Beweisantrag — § 402 ZPO

**Beweisantrag auf Urkundenvorlage / Augenschein**

> *Beweisantrag:* Zur Eröffnung des Beweisverfahrens wird beantragt, Beweis
> dahingehend zu erheben, dass der Werkstand zum Zeitpunkt  dem
> in  verankerten Stand entspricht, durch Vorlage der
> Urkunde  und Augenschein auf die eingebetteten
> Associated Files.

---

## 4. Urheberrecht — § 10 UrhG

**Namensnennungsrecht / Urhebernachweis**

Der Urhebernachweis ergibt sich aus:
1. Dem Dateikopf-Header  in allen Quelldateien.
2. Der LAW-Registry () mit Merkle-Root.
3. Dem eIDAS-Zeitstempel ().
4. Der  ().

> *Nachweis:* Die Urheberschaft steht durch die kryptografische Verankerung
> (Merkle-Root + Zeitstempel) und die lückenlose Provenance-Kette fest.

---

## 5. eIDAS-Zeitstempel — eIDAS Art. 41/42

**Qualifizierter elektronischer Zeitstempel**

Der qualifizierte elektronische Zeitstempel gemäß Art. 41/42 eIDAS (RFC 3161)
verleihen dem Werkstand die Eigenschaft eines *vermutlich unveränderten*
Nachweises über Zeitpunkt und Inhalt. Der Zeitstempel-Token 
ist als Associated File im Dossier eingebettet.

> *Bewirkung:* Der Zeitstempel belegt, dass der Werkstand (Merkle-Root
> ) zum Zeitpunkt  bereits existierte
> (Prior-Art-Nachweis).

---

## 6. Beweisantrag (Muster)

---

## Anhang: Belegkette (Chain of Evidence)