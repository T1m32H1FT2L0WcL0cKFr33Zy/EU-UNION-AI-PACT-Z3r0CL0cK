# INDEX PARY SKALE PACE PEACE SPHEREN WITHIN SPEREN by. Daniel Pohl-komprimiert

**Quelle:** INDEX PARY SKALE PACE PEACE SPHEREN WITHIN SPEREN by. Daniel Pohl-komprimiert.pdf · **Umfang:** 21,117 Wörter · **Original:** 611,382 B · **Duplikate:** 1

---

Ich würde den Kern des Vorhabens als Global Spatio-Temporal Research &
Resource Mosaic beschreiben. Die folgende Fassung ist so angelegt, dass ein
technisch versierter Dritter nachvollziehen kann, was das System ist, aus welchen
Schichten es besteht, wie Daten hineinkommen, wie sie historisiert werden und
wie daraus Cross-Domain-Analysen und Finanzindikatoren entstehen.

Global Spatio-Temporal Research &
Resource Mosaic
Ein historisches, quellengebundenes, räumlichzeitliches Forschungs-, Beobachtungs-, Ressourcenund Signalanalysesystem für physische, digitale,
wissenschaftliche und ökonomische Daten
Konzeptpapier / Technical Research Paper
Autor: Daniel Pohl
Status: Konzept / Forschungs- und Architekturrahmen
Zweck: Beschreibung einer technischen Gesamtarchitektur ohne
Implementierungscode

1. Abstract
Dieses Konzept beschreibt eine Forschungsinfrastruktur zur langfristigen Erfassung,
Archivierung, Indexierung, zeitlichen und räumlichen Zuordnung sowie
fachübergreifenden Analyse heterogener Datenquellen.
Das System ist nicht als klassischer Web-Crawler konzipiert. Es soll vielmehr bekannte
und wissenschaftlich bzw. institutionell zugängliche Quellen — beispielsweise APIs,
Datensätze, Archive, Datenkataloge, Messsysteme, wissenschaftliche Repositorien,
historische Aufzeichnungen und strukturierte Dateien — gezielt erfassen und deren
Zustände historisch nachvollziehbar speichern.
Der zentrale Grundgedanke lautet:

Quelle → Evidenz → Beobachtung → Entität → Beziehung → Zeit → Raum →
Mosaik → Analyse
Dabei wird die ursprüngliche Quelle unverändert bzw. unverfälscht als Evidence
Layer erhalten. Alle Normalisierungen, Ableitungen, Aggregationen, statistischen
Kennzahlen und Frequenzanalysen werden davon getrennt gespeichert.
Das System soll Daten aus sehr unterschiedlichen Domänen in einer gemeinsamen
Forschungsstruktur abbilden können. Hierzu gehören unter anderem:
• Astronomie und Kosmologie
• Erde und Umwelt
• Atmosphäre und Wasser
• Geologie und Seismik
• Infrastruktur
• Verkehr und Mobilität
• Internet und digitale Infrastruktur
• Storage und Compute
• Software und Quellcode
• APIs, Connectoren, MCP-Server und Skills
• Radio, Fernsehen, Musik und Video
• Unternehmen und Produkte
• Finanzmärkte und Banken
• Kryptowährungen und digitale Assets
• Energie und Materialströme

Das eigentliche Ziel ist nicht die Herstellung einer vermeintlich vollständigen Kopie
der Welt, sondern eine historisch nachvollziehbare Beobachtungs- und
Beziehungsstruktur, die offenlegt, welche Information aus welcher Quelle zu
welchem Zeitpunkt mit welcher Auflösung, Methodik und Unsicherheit vorliegt.

2. Ausgangsproblem
Heute existieren gewaltige Mengen spezialisierter Informationssysteme.
Einige katalogisieren Sterne, andere Flugzeuge, andere Schiffe, andere IP-Adressen,
Datenbanken, Softwarepakete, Unternehmen, Aktien, Produkte, Umweltmessungen,
Radio- und TV-Sender oder Satellitendaten.
Diese Systeme besitzen jedoch typischerweise:
• unterschiedliche IDs,
• unterschiedliche Datenmodelle,
• unterschiedliche Zeitauflösungen,
• unterschiedliche räumliche Referenzen,
• unterschiedliche Definitionen,
• unterschiedliche Aktualisierungszyklen,
• unterschiedliche Lizenzbedingungen,
• unterschiedliche Provenienzmodelle.
Dadurch entsteht das Problem der Fragmentierung.
Ein Sternkatalog kennt beispielsweise astronomische Koordinaten. Ein Teleskoparchiv
kennt eine Beobachtung. Ein Spektraldatensatz enthält Messwerte. Ein
wissenschaftlicher Artikel interpretiert diese Daten. Diese Objekte stehen aber häufig
nicht in einer einheitlichen übergeordneten Forschungsstruktur.

Dasselbe Problem existiert außerhalb der Astronomie:
Ein Flugzeug ist eine physische Entität.
Ein ADS-B-Signal ist eine Beobachtung.
Ein Flughafen ist eine Infrastrukturentität.
Ein Flug ist ein Ereignis.
Eine Fluggesellschaft ist eine Organisation.
Ein Datensatz ist eine Quelle.
Ein API-Aufruf ist ein technischer Zugriff.
Eine universelle Forschungsarchitektur muss deshalb zwischen Objekt,
Beobachtung, Ereignis, Quelle und Ableitung unterscheiden.

3. Grundprinzip
Das System basiert auf sechs Primärprinzipien.

3.1 Provenienz
Jede Information muss auf ihre Quelle zurückführbar sein.

3.2 Unveränderlichkeit der Evidence
Originale Forschungsdaten werden nicht durch spätere Normalisierung
überschrieben.

3.3 Zeitliche Versionierung
Jeder Datenzustand kann historisch rekonstruiert werden.

3.4 Räumliche Referenzierung
Daten können auf globale Regionen, Länder, Städte, Raster, Koordinaten, Höhen und
Tiefen referenziert werden.

3.5 Semantische Trennung
Beobachtung, Berechnung, Modellierung und Schätzung werden nicht miteinander
vermischt.

3.6 Cross-Domain-Verknüpfung
Unterschiedliche Domänen können über gemeinsame Entitäten, Relationen, Zeit und
Raum miteinander verbunden werden.

4. Forschungsarchitektur
Die Gesamtarchitektur besteht aus folgenden Schichten:
SOURCE REGISTRY
↓
ACQUISITION
↓
EVIDENCE ARCHIVE
↓
PARSING / VALIDATION
↓
OBSERVATION MODEL
↓
ENTITY MODEL
↓
RELATION GRAPH
↓
TEMPORAL INDEX
↓
SPATIAL INDEX
↓
MOSAIC ENGINE
↓
SEARCH / ANALYTICS
↓
SIGNAL / FREQUENCY ANALYSIS
↓
DOMAIN INDICATORS

Die einzelnen Schichten haben unterschiedliche Verantwortlichkeiten.

5. Source Registry
Jede bekannte Datenquelle wird zunächst als Source Entity registriert.
Ein Source Record sollte mindestens enthalten:
Feld
Bedeutung
Source ID
eindeutige Quellenidentität
Name
Name der Quelle
Publisher
Herausgeber
Source Type
API, Dataset, Archive, Repository etc.
Canonical URL
kanonische Adresse
Endpoint
ggf. API-Endpunkt
License
Nutzungsrecht
Update Policy
erwarteter Aktualisierungszyklus
Historical Coverage historische Abdeckung
Geographic Coverageräumliche Abdeckung
Temporal Resolution zeitliche Auflösung
Status
aktiv, archiviert, beendet etc.
First Known Date
frühester bekannter Datenstand
Provenance
Herkunftsinformation
Die Source Registry beantwortet damit:
Was ist die Quelle?
Sie beantwortet noch nicht:
Welche Daten wurden zu einem bestimmten Zeitpunkt tatsächlich
übernommen?
Dafür wird die Evidence-Schicht benötigt.

6. Evidence Layer
Der Evidence Layer bildet den unveränderten oder möglichst originalgetreuen
Zustand einer erfassten Quelle ab.
Ein Evidence Object kann sein:
• JSON

• XML
• CSV
• Parquet
• Datenbankexport
• PDF
• Bild
• Audio
• Video
• Spektraldaten
• Messzeitreihe
• Archivdatei
• API-Antwort
• Metadatensatz
Jeder Snapshot erhält:
• Evidence ID
• Source ID
• Retrieval Timestamp
• Original URL
• Dateigröße
• Medientyp

• Hash
• Versionsinformation
• ggf. digitale Signatur
• Archivpfad
• Erfassungsstatus
Der Evidence Layer stellt damit die Frage:
Was lag zu diesem Zeitpunkt tatsächlich vor?

7. Hashing und Integrität
Jede gespeicherte Datei bzw. jeder geeignete Datenblob sollte einen
kryptografischen Fingerabdruck erhalten.
Beispielhaft:
• SHA-256
• BLAKE3
Dadurch können folgende Fälle unterschieden werden:
gleiche URL
+ gleicher Hash
= gleicher Inhalt

oder:
gleiche URL
+ anderer Hash
= neuer Datenstand

oder:

verschiedene URLs
+ gleicher Hash
= möglicherweise identischer Dateninhalt

Die Quellreferenzen bleiben trotzdem separat erhalten.

8. URL- und File-History
URL und Datei sind zwei verschiedene Objekte.
Eine URL kann über Jahre denselben Namen behalten, während deren Inhalt
mehrfach ersetzt wird.
Daher:
URL
├── Snapshot A
├── Snapshot B
├── Snapshot C
└── Snapshot D

Analog:
FILE
├── Version 1
├── Version 2
├── Version 3
└── Version 4

Damit kann das System eine vollständige Content History erhalten.

9. Observation Layer
Aus der Evidence werden fachlich strukturierte Beobachtungen abgeleitet.
Beispiele:
temperature = 17.3 °C
aircraft_count = 421

sea_level = X mm
BPM = 128
stellar_flux = X

Eine Observation benötigt mindestens:
Observation ID
Entity ID
Metric ID
Value
Unit
Valid Time
Acquisition Time
Source ID
Evidence ID
Method
Quality
Uncertainty
Spatial Reference

10. Vier Wissensebenen
Das System unterscheidet explizit:

RAW
Originale Datenquelle.

OBSERVED
Direkt aus der Quelle übernommene bzw. gemessene Information.

DERIVED
Mathematisch oder statistisch aus vorhandenen Beobachtungen berechnete
Information.

ESTIMATED / MODELED
Schätzungen und modellbasierte Ergebnisse.
Beispiel:
RAW
→ satellite radiance
OBSERVED
→ measured radiance
DERIVED
→ illuminated-area indicator
ESTIMATED
→ estimated number of light sources

Damit ist immer nachvollziehbar, welchen epistemischen Status eine Aussage besitzt.

11. Zeitmodell
Das System erhält eine eigene mehrdimensionale Zeitontologie.
Die minimale Struktur besteht aus:
Human Calendar Time
UTC
TAI
Julian Date
Observation Time
Emission Time
Archive Time
Acquisition Time
Cosmological Time

Für jede Beobachtung werden nach Möglichkeit getrennt gespeichert:
• valid_from
• valid_to
• observed_at

• published_at
• retrieved_at
• first_seen
• last_seen
Dadurch wird eine bitemporale bzw. erweiterte temporale Modellierung möglich.

12. Zeitauflösung
Die Daten können unterschiedliche Auflösungen besitzen:
millisecond
second
minute
hour
day
week
month
quarter
year

Die zentrale Regel lautet:
Die ursprüngliche Datenauflösung wird niemals künstlich verfeinert.
Eine Quelle, die nur Jahresdaten liefert, wird als YEAR gekennzeichnet.
Eine Messquelle mit Millisekunden wird als MILLISECOND gespeichert.
Darüber können Aggregationen erzeugt werden.

13. Zeitaggregation
Die feinste vorhandene Zeitauflösung bildet die Rohbasis.
Darüber werden berechenbare Zeitansichten erstellt:

MILLISECOND
↓
SECOND
↓
MINUTE
↓
HOUR
↓
DAY
↓
WEEK
↓
MONTH
↓
QUARTER
↓
YEAR
↓
ALL TIME

Es handelt sich dabei nicht um acht unabhängige Datenwahrheiten.
Es handelt sich um:
eine Evidenzbasis + mehrere zeitliche Projektionen.

14. Spatial Index
Analog zur Zeit wird der Raum hierarchisch und zugleich flexibel adressierbar.
Mögliche Ebenen:
WORLD
CONTINENT
COUNTRY
STATE/PROVINCE
REGION
CITY
GRID
LAT/LON
ELEVATION
DEPTH
GEOMETRY

Zusätzlich können standardisierte Rasterreferenzen und räumliche Zellensysteme
verwendet werden.

15. Das globale Mosaik
Das Mosaik bildet die zentrale Cross-Domain-Schicht.
Eine Mosaic Cell besitzt beispielsweise:
Spatial Cell
Time Interval
Domain
Metrics
Entities
Sources
Quality
Provenance

Ein Mosaik-Tile kann beispielsweise bedeuten:
Germany
North Rhine-Westphalia
Grid Cell X
2026-09-05
18:31:00–18:31:59

Innerhalb derselben Zelle können anschließend unterschiedliche Datenbereiche
liegen:
weather
water
air
traffic
rail
aircraft
shipping
energy
internet
night-light
noise
emergency activity

16. Multidimensionales Mosaik
Die grundlegende Darstellung kann als
M=(x,y,z,t,d,e,m)M = (x,y,z,t,d,e,m)
verstanden werden.
Dabei:
• x,yx,y = geografische Position
• zz = Höhe/Tiefe
• tt = Zeit
• dd = Domäne
• ee = Entität
• mm = Messgröße
Für Spektraldaten kann eine weitere Dimension hinzukommen:
M=(x,y,z,t,λ,d,e,m)M = (x,y,z,t,\lambda,d,e,m)
wobei λ\lambda beispielsweise eine Wellenlänge repräsentiert.

17. Entity Graph
Jedes unterscheidbare Objekt wird als Entity modelliert.
Mögliche Entitätstypen:
STAR
PLANET
GALAXY
QUASAR
TELESCOPE
AIRCRAFT
SHIP

TRAIN
VEHICLE
MINE
CAVE
HOTEL
DATACENTER
SERVER
GPU
STORAGE
WEBSITE
DOMAIN
SOFTWARE
FUNCTION
API
MCP SERVER
SKILL
COMPANY
PRODUCT
BANK
EXCHANGE
TOKEN
WALLET
SATELLITE

Eine Entity besitzt:
• ID
• Typ
• Untertyp
• Namen
• Aliase
• externe IDs
• Ort
• Eigenschaften
• Status
• Zeitgeschichte

• Quellen

18. Relation Graph
Zwischen Entitäten werden gerichtete oder ungerichtete Beziehungen geführt.
Beispiele:
AIRCRAFT
→ OPERATED_BY
AIRLINE
AIRLINE
→ FLIES_TO
AIRPORT
AIRPORT
→ CONNECTED_TO
FIBER
FIBER
→ TERMINATES_AT
DATACENTER
SOFTWARE
→ DEPENDS_ON
PACKAGE
AGENT
→ USES
MCP_SERVER
MCP_SERVER
→ PROVIDES
TOOL
SKILL
→ USES
TOOL
COMPANY
→ PRODUCES
PRODUCT
PRODUCT
→ PURCHASED_IN
TRANSACTION

19. Das System wird dadurch ein Graph
statt eines Baumes
Ein streng hierarchischer Baum reicht nicht aus.
Ein Flugzeug kann gleichzeitig:
• einer Fluggesellschaft gehören,
• auf einem Flughafen stehen,
• über einem anderen Staat fliegen,
• ADS-B-Daten liefern,
• Teil eines Fluges sein,
• mit Wetterdaten zusammenfallen,
• einem zeitlichen Mosaik zugeordnet werden.
Daher ist die korrekte Grundstruktur ein:

Graph mit hierarchischen und
querliegenden Beziehungen
20. Forschungsfunktionen als eigene
Entitäten
Die vom Projekt verwendeten Analysefunktionen werden selbst indexiert.
Beispielsweise:

Function/empirical_analysis_flightradar24
Function/analyse_flightradar24
Function/analyse_flightradar24_full
Function/detect_objects
Function/live_cam_integration
Function/telemetry_pipeline
Function/evidence_matrix
Function/link_budget_analysis
Function/berechnung_akustik
Function/berechnung_quanten_radar
Function/build_index

Eine Research Function erhält:
Function ID
Name
Language
Repository
File
Version
Input
Output
Dependencies
Execution History
Evidence
Results

Damit wird eine Forschungsfunktion selbst zu einem dokumentierbaren
Forschungsobjekt.

21. Research Execution Graph
Eine Analyse kann modelliert werden als:
SOURCE
↓
DATASET
↓
FILE

↓
FUNCTION
↓
EXECUTION
↓
RESULT
↓
INDEX
↓
MOSAIC

Dadurch kann jederzeit die Rückfrage beantwortet werden:
Welche Eingangsdaten wurden für dieses Ergebnis verwendet?
Und umgekehrt:
Welche Ergebnisse wurden aus diesem Datensatz erzeugt?

22. Automatische Aktualisierung
Jede Quelle besitzt einen Update-Vertrag.
Beispielsweise:
UPDATE MODE
├── DELTA API
├── ETAG/LAST-MODIFIED
├── VERSION CHECK
├── HASH CHECK
├── SNAPSHOT
└── MANUAL/RELEASE BASED

Ein Scheduler entscheidet anhand der Quellenmetadaten, wann eine Quelle geprüft
werden muss.

23. Cron und Systemdienst
Das System kann mit periodischer Ausführung betrieben werden.
Mögliche Frequenzen:

sub-minute
minute
hour
day
week
month
quarter
year

Cron kann dafür als klassischer Scheduler verwendet werden.
Für systemnahe Linux-Integration kann zusätzlich systemd timer eingesetzt werden.
Die eigentliche Planung sollte jedoch innerhalb einer Source-Scheduler-Schicht
stattfinden, damit nicht für jede neue Quelle eine neue Betriebssystem-Konfiguration
erforderlich ist.

24. Änderungsdetektion
Jeder Aktualisierungslauf erhält eine eindeutige Run ID.
Beispielhafte Zustände:
UNCHANGED
ADDED
CHANGED
REMOVED
SCHEMA_CHANGED
SOURCE_UNAVAILABLE
VALIDATION_FAILED

Zusätzlich wird ein Change Ledger geführt.
Beispiel:
Timestamp
Source
Entity
Field
Previous Value
New Value
Evidence

Run ID

Damit entsteht eine vollständige Änderungshistorie.

25. Automatische Dokumentation
Nach jedem erfolgreichen oder fehlgeschlagenen Lauf erzeugt das System
automatisch Dokumentation.
Beispielsweise:
Research Run
Source Report
Snapshot Manifest
Change Report
Validation Report
Index Report
Mosaic Report
Error Report

Aus denselben Daten können verschiedene Formate erzeugt werden:
• JSON für Maschinen
• CSV/Parquet für Analyse
• Markdown für Forschung
• HTML für Menschen
• Datenbankeinträge für Abfragen

26. Desktop-Signalisierung
Unter Linux kann ein Änderungssystem Desktop-Benachrichtigungen verwenden.
Beispiele:

SOURCE UPDATED
INDEX UPDATED
MOSAIC UPDATED
SCHEMA CHANGED
SOURCE ERROR

Die Benachrichtigung sollte nur signalisieren, was passiert ist.
Die eigentliche vollständige Information bleibt im Research Log.

27. Source Health
Jede Quelle erhält einen eigenen Gesundheitsstatus:
ACTIVE
HEALTHY
DEGRADED
STALE
FAILED
RETIRED

Zusätzliche Kennzahlen:
• letzter erfolgreicher Lauf
• letzter Fehler
• Fehlerrate
• Antwortzeit
• Datenmenge
• Record Count
• Schema Version
• Hash

• Änderungsrate
Damit kann das System selbst überwachen, ob sein Forschungsnetz noch zuverlässig
funktioniert.

28. Benchmark- und Ranking-Layer
Ein zusätzlicher Index kann bereits vorhandene externe Rankings und Benchmarks
aufnehmen.
Beispielsweise:
DATABASE BENCHMARK
CPU BENCHMARK
GPU BENCHMARK
HPC BENCHMARK
STORAGE BENCHMARK
NETWORK BENCHMARK
WEB BENCHMARK
ENERGY EFFICIENCY
SOFTWARE RANKING
MARKET RANKING

Auch diese Daten werden als zeitlich versionierte Quellen behandelt.
Ein Ranking ist dabei nicht die Wahrheit über ein Objekt, sondern eine
Mess-/Bewertungsansicht einer bestimmten Quelle und Methodik.

29. Signal Layer
Die bisherige Datenstruktur kann um eine Signalebene erweitert werden.
Ein Signal wird als Funktion
x(t)x(t)
behandelt.
Beispiele:

sound
seismicity
ocean waves
air pressure
electricity demand
network traffic
market activity
transaction volume
media activity

Das bedeutet nicht, dass diese Systeme dieselbe physikalische Ursache besitzen.
Gemeinsam ist ihnen zunächst nur, dass zeitabhängige Messreihen mathematisch
analysiert werden können.

30. Frequenzanalyse
Eine zeitabhängige Datenreihe kann in Frequenzanteile transformiert werden.
Vereinfacht:
X(f)=F{x(t)}X(f)=\mathcal{F}\{x(t)\}
Dadurch können untersucht werden:
• Grundfrequenz
• Harmonische
• Oberwellen
• Periodizität
• Energieverteilung
• Phasenbeziehungen
• spektrale Peaks
• zeitvariable Frequenzen

31. BPM als spezielle
Zeit-/Frequenzdarstellung
Bei Musik:
fbeat=BPM60f_{\text{beat}}=\frac{\text{BPM}}{60}
Beispiel:
120 BPM=2 Hz120\ \text{BPM}=2\ \text{Hz}
Ein Musikstück kann deshalb als:
Audio
→ Beat Detection
→ Tempo
→ BPM Time Series

analysiert werden.
Der Katalogwert eines Tracks und der tatsächlich analysierte BPM-Verlauf eines LiveSets bleiben dabei getrennt.

32. Akustik
Für akustische Forschung können beispielsweise gespeichert werden:
LAeq
LAFmax
LAFmin
Lpeak
frequency spectrum
octave bands
third-octave bands
duration
location
timestamp

Damit können einzelne Events, Städte, Verkehrsräume und langfristige
Umweltlärmmuster miteinander verglichen werden.

33. Resonanz und Synchronisation
Synchronisation wird im System als beobachtbare bzw. mathematisch analysierbare
Beziehung zwischen zeitabhängigen Signalen behandelt.
Mögliche Größen:
frequency difference
phase difference
cross-correlation
coherence
coupling estimate
periodicity

Ein Beispiel:
Signal A

↘
↗

comparison

Signal B

Ein System kann feststellen, ob zwei Zeitreihen ähnliche Periodizitäten oder eine
statistisch signifikante Kopplung aufweisen.
Das bedeutet ausdrücklich nicht, dass eine solche Korrelation automatisch eine
gemeinsame physikalische Ursache beweist.

34. Referenzfrequenzen
Das Konzept kann zusätzlich Referenzfrequenzen zulassen.
Dabei muss unterschieden werden zwischen:
PHYSICAL REFERENCE

und
SYMBOLIC / CULTURAL REFERENCE

Eine symbolisch als „göttliche Frequenz“ bezeichnete Frequenz kann als
Referenzparameter für Visualisierung oder explorative Analyse verwendet
werden.
Sie darf jedoch nicht ohne experimentellen Nachweis als fundamentale physikalische
Eigenschaft des Universums bezeichnet werden.
Damit bleibt das System offen für symbolische Modelle, ohne Wissenschaft und
Interpretation zu vermischen.

35. Finanzielle Transformationsschicht
Jetzt kommt der Finanzteil des Konzepts.
Der globale Forschungsgraph kann aggregierte wirtschaftliche Zeitreihen als
zusätzliche Beobachtungsebene aufnehmen.
Wichtige Gruppen sind:
BANKING
PAYMENTS
SECURITIES MARKETS
STOCK EXCHANGES
BONDS
DERIVATIVES
FOREIGN EXCHANGE
CRYPTO
RETAIL
HOUSEHOLDS
COMPANIES
GOVERNMENT
TRADE

36. Finanzdaten sind ebenfalls
Zeitreihen
Beispielsweise:

transaction count
transaction value
payment volume
market volume
market capitalization
turnover
deposits
credit
debt
income
consumption
saving
government revenue
government expenditure

Diese Größen können je nach Quelle monatlich, vierteljährlich, täglich oder noch
feiner vorliegen.
Das System speichert immer die tatsächliche Quellauflösung.

37. Der Kassensturz als aggregierter
Event Layer
Der Begriff „Kassensturz“ kann technisch in einen:

TRANSACTION / ECONOMIC ACTIVITY
INDEX
übersetzt werden.
Ein anonymisierter Transaktionsdatensatz könnte beispielsweise enthalten:
timestamp
product/category
quantity
value
merchant class
region
payment type
source

aber nicht zwingend die Identität eines einzelnen Kunden.

38. Weihnachtszeit und saisonale
Wirtschaft
Saisonale Zeiträume werden als Ereignisse bzw. Zeitfenster modelliert.
Beispielsweise:
November
→ Black Friday period
December
→ Christmas retail period

Dann können folgende Größen untersucht werden:
transaction count
retail turnover
units sold
average basket
category volume
vehicle purchases
luxury consumption
digital commerce
payment volume

Die Zeitachse erlaubt anschließend Vergleiche:
Christmas 2024
Christmas 2025
Christmas 2026

39. Sparen, Ausgaben und Einkommen
Hier müssen verschiedene volkswirtschaftliche Größen getrennt bleiben:
income
consumption
expenditure

saving
financial assets
liabilities
net wealth

Besonders wichtig:
Saving
≠
Bank Deposits
≠
Net Wealth

Eine korrekte Forschungsplattform speichert deshalb die Fachdefinition jeder
Kennzahl zusammen mit Quelle und Methodik.

40. Staatsfinanzen
Der Government Layer enthält beispielsweise:
tax revenue
social contributions
other revenue
government expenditure
investment
interest
deficit/surplus
public debt
assets
liabilities

Daraus können Zeitreihen entstehen:
DAY*
WEEK*
MONTH
QUARTER
YEAR

wobei DAY und WEEK nur dann verwendet werden sollten, wenn die Quelle oder eine
wissenschaftlich vertretbare Ableitung diese Auflösung tatsächlich unterstützt.

41. Finanzgraph
Der Finanzbereich kann als Graph dargestellt werden:
HOUSEHOLD
│
├── income
├── consumption
├── saving
└── debt
│
▼
BANKING
│
├── deposits
├── credit
└── payments
│
▼
MARKETS
│
├── equities
├── bonds
├── derivatives
└── FX
│
▼
GOVERNMENT
│
├── revenue
├── spending
└── debt

42. Physische Wirtschaftskette
Die Finanzwelt kann anschließend mit dem physischen Ressourcengraph verbunden
werden.
Beispiel:
MINE
↓
RAW MATERIAL
↓
FACTORY
↓
PRODUCT
↓

LOGISTICS
↓
RETAIL
↓
PURCHASE
↓
PAYMENT
↓
BANK
↓
FINANCIAL SYSTEM

Damit wird eine wirtschaftliche Wertschöpfungskette technisch modellierbar.

43. Umwelt-/Wirtschaftskopplung
Die physische Ebene kann ebenfalls verbunden werden:
MINE
↓
MATERIAL
↓
PRODUCTION
↓
ENERGY
↓
EMISSION
↓
ATMOSPHERE

Parallel:
PRODUCT
↓
SALES
↓
CONSUMPTION
↓
REVENUE
↓
COMPANY
↓
FINANCIAL MARKET

Dadurch können Umwelt- und Wirtschaftsindikatoren in einem gemeinsamen
Datenraum untersucht werden.

Eine solche Verbindung ist jedoch zunächst eine analytische Relation, kein Beweis
einer kausalen Wirkung.

44. Cosmic Layer
Der gleiche Mechanismus funktioniert für astronomische Beobachtungen.
TELESCOPE
↓
INSTRUMENT
↓
OBSERVATION
↓
IMAGE / SPECTRUM / LIGHT CURVE
↓
SOURCE
↓
OBJECT
↓
CATALOG
↓
ARCHIVE

Ein astronomisches Objekt kann gleichzeitig:
• in Gaia auftauchen,
• von Hubble beobachtet werden,
• von JWST beobachtet werden,
• in einem X-Ray-Katalog erscheinen,
• ein Radio-Gegenstück besitzen,
• in wissenschaftlichen Publikationen beschrieben werden.

45. Kosmische Zeit
Astronomische Datensätze benötigen mehrere Zeitsysteme:

Human observation date
UTC
Julian Date
Cosmic age
Lookback time
Emission epoch
Redshift

Dadurch können Beobachtungen korrekt eingeordnet werden.
Beispielsweise kann eine JWST-Beobachtung im menschlichen Kalenderjahr 2026
stattfinden, während das beobachtete Licht aus einer kosmischen Epoche stammt, in
der das Universum nur einige hundert Millionen Jahre alt war.

46. First Observation Registry
Besonders wichtig ist eine eigene historische Registry:
FIRST_KNOWN
FIRST_RECORDED
FIRST_DIRECTLY_OBSERVED
FIRST_ARCHIVED
FIRST_DIGITIZED
FIRST_AVAILABLE
FIRST_ACQUIRED

Beispiel:
historical photographic plate
→ first recorded
digital scan
→ first digitized
research archive
→ first available
own system
→ first acquired

Dadurch kann eine historische Datenquelle übernommen werden, ohne
vorzutäuschen, das eigene System habe sie bereits zum ursprünglichen Zeitpunkt
beobachtet.

47. Cosmological Beginning vs. Human
Calendar
Der Big Bang wird im System nicht als „Jahr 1“ eines zivilen Kalenders modelliert.
Stattdessen:
COSMIC TIME

und:
HUMAN CALENDAR TIME

bleiben getrennte Zeitdomänen.
Das System kann beide über einen gemeinsamen Beobachtungsdatensatz verbinden.

48. Mosaik als universelle
Forschungsoberfläche
Das endgültige Mosaik kann damit beispielsweise folgende Ebenen enthalten:
COSMOS
EARTH
ATMOSPHERE
WATER
GEOLOGY
INFRASTRUCTURE
MOBILITY
INTERNET
COMPUTE
STORAGE
MEDIA
SOFTWARE
AI
FINANCE
CRYPTO
BIOLOGY

ENERGY
MATERIAL

Jede Domäne verwendet dieselben Grundachsen:
ENTITY
TIME
SPACE
METRIC
SOURCE
PROVENANCE
RELATION

49. Cross-Domain Query Model
Eine Suchanfrage kann dadurch mehrere Domänen gleichzeitig adressieren.
Beispielsweise:
Finde Regionen,
in denen
nighttime light intensity
+
electricity demand
+
road traffic
+
air pollution
im gleichen Monatszeitraum
signifikant verändert wurden.

Oder:
Finde Flugzeuge,
die während eines Zeitfensters
in einer Region beobachtet wurden,
in der gleichzeitig
bestimmte Wetterund Flughafenparameter
vorlagen.

Oder:

Finde Softwarekomponenten,
deren Abhängigkeiten,
MCP-Verbindungen,
Datensätze und Ausführungsereignisse
innerhalb eines definierten Zeitraums
verändert wurden.

50. Kein universeller „Wahrheitswert“
Ein solches System darf nicht so tun, als gäbe es für jede Größe eine einzige objektive
Zahl.
Stattdessen:
VALUE
SOURCE
METHOD
TIME
COVERAGE
UNCERTAINTY
CONFIDENCE

Beispiel:
aircraft_observed = 12,421

bedeutet:
12.421 beobachtete Objekte innerhalb der angegebenen Quelle, Region und
Zeit.
Es bedeutet nicht automatisch:
12.421 Flugzeuge existieren weltweit.

51. Beobachtete Population vs.
Gesamtpopulation
Das System führt daher getrennt:

KNOWN_COUNT
OBSERVED_COUNT
ESTIMATED_COUNT
REGISTERED_COUNT
ACTIVE_COUNT

Das ist für:
• Fahrzeuge
• Flugzeuge
• Schiffe
• Computer
• Internet Hosts
• Hotelgäste
• Lichtquellen
• Tiere
• industrielle Anlagen
besonders wichtig.

52. Datenqualität
Jede Observation kann eine Qualitätsbeschreibung erhalten:
source_quality
measurement_quality
spatial_accuracy
temporal_accuracy
coverage
uncertainty
completeness
freshness

Dadurch können spätere Analysen beispielsweise nur Daten oberhalb eines
bestimmten Qualitätsniveaus verwenden.

53. Aktualität / Freshness
Für einen Live-orientierten Index ist freshness eine eigene Kennzahl.
Beispielsweise:
LIVE
< 1 min old
NEAR_REAL_TIME
1–15 min
RECENT
15 min–24 h
STALE
> 24 h

Die konkreten Grenzen können je nach Datenklasse angepasst werden.

54. Research Lineage
Jeder Wert sollte eine vollständige Lineage besitzen:
RESULT
↓
ANALYSIS RUN
↓
FUNCTION / MODEL
↓
OBSERVATION
↓
EVIDENCE
↓
SOURCE
↓
URL/API/DATASET

Damit ist das System auditierbar.

55. Reproduzierbarkeit
Eine Analyse sollte zusammen mit:
input snapshot
algorithm version
parameter set
software version
data version
execution timestamp
output hash

gespeichert werden.
Damit kann dieselbe Analyse später erneut durchgeführt und mit einem früheren
Ergebnis verglichen werden.

56. Immutable Research + Mutable
Index
Das System besitzt dadurch zwei unterschiedliche Charaktere:
IMMUTABLE
Evidence
Snapshots
Hashes
Source records
Research runs

und:
REBUILDABLE
Search index
Aggregations
Mosaics
Derived metrics
Views
Rankings

Wenn ein Index beschädigt wird, kann er aus der Evidence-Ebene erneut aufgebaut
werden.

57. Das ist der wesentliche
Architekturvorteil
Die Daten müssen nicht mehrfach als unabhängige Wahrheiten gespeichert werden.
Ein Rohdatensatz wird einmal als Evidence verwahrt.
Darüber entstehen:
Entity View
Time View
Spatial View
Domain View
Mosaic View
Search View
Analytical View
Financial View

58. Gesamtmodell
Das gesamte System lässt sich schließlich auf neun Primärobjekte reduzieren:
SOURCE
EVIDENCE
ENTITY
OBSERVATION
EVENT
RELATION
METRIC
TIME
SPACE

Darüber existieren:
INDEX
MOSAIC
ANALYSIS
REPORT

59. Universelles Datenmodell
Die abstrakte Beziehung lautet:
SOURCE
↓
EVIDENCE
↓
OBSERVATION
↓
ENTITY
↓
RELATION
↓
TIME + SPACE
↓
MOSAIC
↓
ANALYSIS
↓
INDICATOR

Das ist die Kernformel des gesamten Systems.

60. Signalform des Systems
Für zeitabhängige Daten kann zusätzlich gelten:
OBSERVATION
↓
TIME SERIES
↓
SIGNAL
↓
SPECTRUM
↓
FEATURES
↓
CORRELATION
↓
INDICATOR

Dieser Weg ist besonders relevant für:
• Akustik
• Seismik

• Luftdruck
• Ozeanwellen
• Licht
• Energie
• Netzwerktraffic
• Transaktionen
• Marktaktivität
• Mediennutzung

61. Finanzindikatoren aus dem Mosaik
Ein Finanzindikator darf nicht unmittelbar aus beliebigen Rohdaten „magisch“
erzeugt werden.
Stattdessen:
RAW SOURCES
↓
OBSERVATIONS
↓
NORMALIZATION
↓
FEATURE ENGINEERING
↓
STATISTICAL MODEL
↓
INDICATOR
↓
VALIDATION

Beispiele für Features:
trend
volatility
seasonality

correlation
frequency component
growth rate
anomaly score
moving average
change point

62. Beispiel eines möglichen
Weltindikators
Eine mögliche Forschungsgröße könnte sein:
GLOBAL INFRASTRUCTURE ACTIVITY INDEX

aus:
electricity
internet activity
transport
shipping
aviation
industrial activity
data center activity

Ein anderer:
GLOBAL ENVIRONMENTAL STATE INDEX

aus:
air
water
noise
light
land cover
forest
emissions
weather

Ein anderer:
GLOBAL DIGITAL ACTIVITY INDEX

aus:
hosts
services
traffic
cloud
software
API activity
AI activity

Diese Namen bezeichnen abgeleitete Forschungsindikatoren, nicht bereits
existierende offizielle Weltkennzahlen.

63. Wissenschaftliche Validierung
Jeder neue Indikator benötigt:
Definition
Input Variables
Source Set
Sampling
Normalization
Formula
Uncertainty
Sensitivity
Validation
Limitations
Version

Dadurch kann ein Dritter nachvollziehen, wie der Indikator entstanden ist.

64. Datenschutzarchitektur
Das System soll nach dem Prinzip arbeiten:
RESOURCE EXISTS
≠
RESOURCE CONTENT IS INSPECTED

Bei privaten oder geschützten Bereichen sollen nur zulässige aggregierte
Informationen verwendet werden.

Beispielsweise:
10.000 active devices

kann eine zulässige aggregierte Kennzahl sein.
Dagegen:
private file content
private account transaction
personal medical record
private communication

gehört nicht in einen solchen öffentlichen Forschungsindex.

65. Lizenz- und Nutzungsmodell
Eine Quelle sollte immer zusammen mit ihrer Lizenz gespeichert werden.
Mögliche Zustände:
PUBLIC
OPEN
ATTRIBUTION_REQUIRED
NON_COMMERCIAL
LICENSED
RESTRICTED
REFERENCE_ONLY

Der Index muss technisch zwischen:
DATA STORED
DATA CACHED
DATA REFERENCED
DATA DERIVED

unterscheiden.
Dadurch kann eine geschützte Quelle beispielsweise nur als Metadaten-/ReferenceLayer integriert werden.

66. Zielarchitektur des Speichers
Eine mögliche technische Aufteilung:
OBJECT STORAGE
→ Evidence / raw / archive
RELATIONAL + SPATIAL DATABASE
→ Entities / metadata / geography
TIME-SERIES STORAGE
→ telemetry / high-frequency measurements
SEARCH ENGINE
→ full text / faceted search
GRAPH LAYER
→ relations / traversal
ANALYTICAL STORAGE
→ large-scale aggregates
VECTOR LAYER
→ semantic similarity

Die konkrete Produktauswahl ist eine spätere Implementierungsentscheidung.

67. Speicherprinzip
Das System soll nicht acht Kopien derselben Datei anlegen, nur weil sie in:
• Tagesindex
• Monatsindex
• Jahresindex
• Spatial Index
• Domain Index

auftaucht.
Stattdessen:
ONE EVIDENCE OBJECT
+
MANY INDEX REFERENCES

Dies reduziert Redundanz und erhält trotzdem flexible Suchbarkeit.

68. Automatischer Lifecycle
Der gesamte Prozess kann autonom ablaufen:
1. Source discovered
2. Source registered
3. Schedule determined
4. Source checked
5. Snapshot acquired
6. Hash generated
7. Evidence stored
8. Data validated
9. Observation extracted
10. Entities updated
11. Relations updated
12. Temporal index updated
13. Spatial index updated
14. Mosaic rebuilt
15. Change report generated
16. Research documentation generated
17. Notification emitted

Fehler werden als eigene Ereignisse gespeichert.

69. Endgültige Gesamtform
GLOBAL RESEARCH MOSAIC
│
┌───────────────────┼───────────────────┐
│
│
│
COSMOS
EARTH
DIGITAL
│
│
│
astronomy
environment
internet

radiation
galaxies
planets
stars

water
software
air
APIs
geology
MCP
infrastructure
AI
│
│
│
└───────────────────┼───────────────────┘
│
ECONOMY
│
finance / trade
banking / markets
products / purchases
companies / government
│
▼
TIME + SPACE
│
SIGNAL LAYER
│
FREQUENCY / PHASE /
PERIODICITY / TRENDS
│
▼
ANALYTICS
│
▼
INDICATORS

70. Die zentrale wissenschaftliche
Aussage
Das vorgeschlagene System behauptet nicht, dass alle Daten der Welt vollständig
verfügbar oder beobachtbar sind.
Es behauptet vielmehr:
Heterogene wissenschaftliche, technische, wirtschaftliche und
infrastrukturelle Informationsquellen können in einem gemeinsamen,
versionierten, quellengebundenen und räumlich-zeitlichen Datenmodell
organisiert werden, ohne ihre ursprüngliche Herkunft oder ihre
unterschiedlichen Messqualitäten zu verlieren.
Damit wird eine technische Grundlage geschaffen, auf der:
• historische Forschung,

• Cross-Domain-Analyse,
• Zeitreihenanalyse,
• räumliche Analyse,
• Spektralanalyse,
• Netzwerk-/Graphanalyse,
• Mosaikdarstellung,
• Benchmarking,
• Monitoring,
• Änderungsverfolgung
und daraus abgeleitete Indikatoren möglich werden.

71. Forschungsziel
Das langfristige Ziel besteht in einem:

GLOBAL SPATIO-TEMPORAL RESEARCH & RESOURCE
MOSAIC
mit den Eigenschaften:
Historical
Versioned
Provenance-aware
Spatial
Temporal
Multi-domain
Searchable
Graph-based
Signal-aware
Reproducible

Privacy-aware
License-aware
Automatically maintained

Der zentrale Datenfluss lautet:
Source→Evidence→Observation→Entity→Relation→Time→Space→Mosaic→Analysis→I
ndicator\boxed{ Source \rightarrow Evidence \rightarrow Observation \rightarrow
Entity \rightarrow Relation \rightarrow Time \rightarrow Space \rightarrow Mosaic
\rightarrow Analysis \rightarrow Indicator }
und der wissenschaftliche Rückweg lautet:
Indicator→Analysis→Observation→Evidence→Source\boxed{ Indicator \rightarrow
Analysis \rightarrow Observation \rightarrow Evidence \rightarrow Source }
Damit ist jede abgeleitete Aussage grundsätzlich wieder auf ihre ursprüngliche
Datengrundlage zurückführbar.

72. Schluss
Die wesentliche Innovation dieses Konzeptes liegt nicht darin, möglichst viele
Datenquellen zu kopieren.
Die Innovation liegt in der gemeinsamen semantischen, temporalen, räumlichen
und provenance-basierten Struktur, durch die sehr unterschiedliche
Informationswelten zusammengeführt werden können.
Eine Galaxie, ein Flugzeug, eine Eisenbahnstrecke, eine IP-Adresse, eine Funktion im
Quellcode, ein Musikstück, ein Token, ein Hotel, ein Stromverbrauchswert, eine
seismische Messung oder ein staatlicher Finanzindikator sind fachlich vollkommen
unterschiedliche Dinge.
Auf der Metaebene besitzen sie jedoch Gemeinsamkeiten:
WHAT?
WHEN?
WHERE?
HOW MEASURED?
FROM WHICH SOURCE?
IN WHICH VERSION?
WITH WHICH UNCERTAINTY?

RELATED TO WHAT?

Genau diese gemeinsame Metaebene bildet die Grundlage des vorgeschlagenen
Global Research Mosaic.
Das System wird damit zu einer historischen Forschungs- und
Beobachtungsinfrastruktur, in der Daten nicht nur gespeichert, sondern in ihrer
Entwicklung, Beziehung, Herkunft, räumlichen Verteilung und zeitlichen Struktur
nachvollziehbar gemacht werden.
Die daraus erzeugten Frequenz-, Resonanz-, Wirtschafts- und Finanzindikatoren sind
dabei ausdrücklich als analytische Modelle zu behandeln. Eine beobachtete
Korrelation oder eine symbolische Referenzfrequenz ist nicht automatisch eine
fundamentale physikalische Gesetzmäßigkeit. Die Architektur erlaubt jedoch, solche
Hypothesen reproduzierbar zu formulieren, zu messen und gegen Daten zu testen.
Ende des technischen Konzeptpapiers.
Ich habe eine klare Management-Zusammenfassung direkt nach dem Abstract
ergänzt und den restlichen Aufbau unverändert gelassen.

Global Spatio-Temporal Research &
Resource Mosaic
Ein historisches, quellengebundenes, räumlichzeitliches Forschungs-, Beobachtungs-, Ressourcenund Signalanalysesystem für physische, digitale,
wissenschaftliche und ökonomische Daten
Konzeptpapier / Technical Research Paper
Autor: Daniel Pohl
Status: Konzept / Forschungs- und Architekturrahmen
Zweck: Beschreibung einer technischen Gesamtarchitektur ohne
Implementierungscode

1. Abstract
Dieses Konzept beschreibt eine Forschungsinfrastruktur zur langfristigen Erfassung,
Archivierung, Indexierung, zeitlichen und räumlichen Zuordnung sowie
fachübergreifenden Analyse heterogener Datenquellen.
Das System ist nicht als klassischer Web-Crawler konzipiert. Es soll vielmehr bekannte
und wissenschaftlich bzw. institutionell zugängliche Quellen — beispielsweise APIs,
Datensätze, Archive, Datenkataloge, Messsysteme, wissenschaftliche Repositorien,
historische Aufzeichnungen und strukturierte Dateien — gezielt erfassen und deren
Zustände historisch nachvollziehbar speichern.
Der zentrale Grundgedanke lautet:
Quelle → Evidenz → Beobachtung → Entität → Beziehung → Zeit → Raum →
Mosaik → Analyse
Dabei wird die ursprüngliche Quelle unverändert bzw. unverfälscht als Evidence
Layer erhalten. Alle Normalisierungen, Ableitungen, Aggregationen, statistischen
Kennzahlen und Frequenzanalysen werden davon getrennt gespeichert.
Das System soll Daten aus sehr unterschiedlichen Domänen in einer gemeinsamen
Forschungsstruktur abbilden können. Hierzu gehören unter anderem:
• Astronomie und Kosmologie
• Erde und Umwelt
• Atmosphäre und Wasser
• Geologie und Seismik
• Infrastruktur
• Verkehr und Mobilität
• Internet und digitale Infrastruktur
• Storage und Compute

• Software und Quellcode
• APIs, Connectoren, MCP-Server und Skills
• Radio, Fernsehen, Musik und Video
• Unternehmen und Produkte
• Finanzmärkte und Banken
• Kryptowährungen und digitale Assets
• Energie und Materialströme
Das eigentliche Ziel ist nicht die Herstellung einer vermeintlich vollständigen Kopie
der Welt, sondern eine historisch nachvollziehbare Beobachtungs- und
Beziehungsstruktur, die offenlegt, welche Information aus welcher Quelle zu
welchem Zeitpunkt mit welcher Auflösung, Methodik und Unsicherheit vorliegt.

2. Management-Zusammenfassung
2.1 Zielbild
Das Vorhaben entwickelt eine gemeinsame Forschungsinfrastruktur für sehr
unterschiedliche Informationswelten. Sie soll nicht „alles kopieren“, sondern
beobachtbare, veröffentlichte und rechtmäßig zugängliche Informationen in
einer gemeinsamen, historisch nachvollziehbaren Struktur organisieren.
Das Zielbild ist ein:

Global Spatio-Temporal Research &
Resource Mosaic
ein mehrdimensionales Forschungs-Mosaik, das Informationen über Objekte,
Ereignisse, Messungen, Ressourcen, Beziehungen und Zustände über Raum und
Zeit miteinander verbindet.

2.2 Welches Problem wird gelöst?
Heute liegen Daten in voneinander getrennten Systemen vor:
Astronomie
→ Teleskope / Kataloge / Archive
Umwelt
→ Satelliten / Sensoren / Messnetze
Internet
→ IP / DNS / BGP / IXPs
Software
→ Repositories / Pakete / Dependencies
Medien
→ Radio / TV / Musik / Video
Wirtschaft
→ Unternehmen / Handel / Banken
Finanzen
→ Börsen / Zahlungsverkehr / Märkte
Infrastruktur → Verkehr / Energie / Datacenter

Diese Systeme unterscheiden sich bei:
• Identifikatoren
• Zeitformaten
• räumlichen Referenzen
• Datenmodellen
• Auflösungen
• Versionierungen
• Lizenzbedingungen
• Messmethoden
• Provenienz
Das zentrale Problem ist daher Datenfragmentierung, nicht fehlende Datenmenge.

2.3 Die vorgeschlagene Lösung
Die Lösung besteht aus einer übergeordneten Metaarchitektur:

SOURCE
↓
EVIDENCE
↓
OBSERVATION
↓
ENTITY
↓
RELATION
↓
TIME + SPACE
↓
MOSAIC
↓
ANALYSIS
↓
INDICATOR

Dadurch können unterschiedliche Datenquellen denselben grundlegenden
Strukturprinzipien folgen, ohne ihre fachspezifischen Eigenschaften zu verlieren.

2.4 Historische Nachvollziehbarkeit ist ein
Kernmerkmal
Das System speichert nicht nur den aktuellen Zustand.
Es bewahrt:
FIRST KNOWN
FIRST RECORDED
FIRST OBSERVED
FIRST PUBLISHED
FIRST ARCHIVED
FIRST DIGITIZED
FIRST ACQUIRED
LAST KNOWN

Damit kann beispielsweise unterschieden werden zwischen:
Wann wurde eine Information ursprünglich veröffentlicht?
und:

Wann wurde sie erstmals in das eigene Forschungssystem übernommen?
Das verhindert falsche historische Aussagen und ermöglicht eine belastbare Zeitreise
durch Datenbestände.

2.5 Originaldaten und Ableitungen werden strikt
getrennt
Vier Ebenen sind fundamental:
RAW
OBSERVED
DERIVED
ESTIMATED / MODELED

Damit ist klar, ob ein Wert:
• direkt aus einer Quelle stammt,
• eine Messung darstellt,
• mathematisch berechnet wurde,
• oder aus einem Modell bzw. einer Schätzung stammt.
Diese Trennung ist Voraussetzung für wissenschaftliche Reproduzierbarkeit.

2.6 Zeit wird als eigene Dimension behandelt
Das System unterstützt unterschiedliche zeitliche Auflösungen:
millisecond
second
minute
hour
day
week
month

quarter
year

Zusätzlich werden wissenschaftliche und astronomische Zeitsysteme berücksichtigt.
Wichtig ist dabei:
Es wird keine künstliche Genauigkeit erzeugt.
Ein Jahreswert bleibt ein Jahreswert. Eine Millisekundenmessung kann dagegen auf
Millisekundenebene gespeichert werden.
Über der ursprünglichen Auflösung entstehen aggregierte Ansichten.

2.7 Raum wird mit Zeit kombiniert
Jede geeignete Beobachtung kann räumlich referenziert werden:
World
Continent
Country
Region
City
Grid Cell
Latitude / Longitude
Elevation
Depth
Geometry

Dadurch entsteht eine gemeinsame räumlich-zeitliche Struktur.
Beispielsweise kann dieselbe Zelle gleichzeitig Informationen zu:
• Luft
• Wasser
• Licht
• Verkehr
• Flugzeugen

• Schiffen
• Energie
• Internet
• Lärm
• Wetter
enthalten.

2.8 Das Mosaik ist keine einfache Karte
Das Mosaik ist multidimensional.
Vereinfacht:
M=(x,y,z,t,d,e,m)M=(x,y,z,t,d,e,m)
und bei spektralen Daten zusätzlich:
M=(x,y,z,t,λ,d,e,m)M=(x,y,z,t,\lambda,d,e,m)
Damit können Raum, Zeit, Domäne, Entität, Messgröße und gegebenenfalls
Wellenlänge gemeinsam betrachtet werden.
Das ermöglicht Cross-Domain Research.

2.9 Cross-Domain-Analyse
Der besondere Mehrwert entsteht durch Beziehungen zwischen vorher getrennten
Welten.
Beispielsweise:
MINE
↓
RAW MATERIAL

↓
FACTORY
↓
PRODUCT
↓
LOGISTICS
↓
RETAIL
↓
PURCHASE
↓
PAYMENT
↓
BANK

Parallel:
MINE
↓
ENERGY
↓
EMISSIONS
↓
ATMOSPHERE

Oder:
AIRCRAFT
↓
AIRPORT
↓
FIBER
↓
DATACENTER
↓
NETWORK

Die Infrastruktur schafft damit eine gemeinsame Forschungsbasis für physische,
digitale und ökonomische Zusammenhänge.

2.10 Automatische Aktualisierung
Quellen werden nicht manuell als einfache Listen gepflegt.
Jede Quelle erhält einen eigenen Aktualisierungsvertrag:
DELTA API
ETAG / LAST-MODIFIED

VERSION CHECK
HASH CHECK
SNAPSHOT
RELEASE-BASED

Ein Scheduler entscheidet anhand der Quellenregeln, wann eine erneute Erfassung
notwendig ist.
Der Ablauf lautet:
CHECK
↓
ACQUIRE
↓
HASH
↓
VERIFY
↓
DIFF
↓
INDEX
↓
MOSAIC
↓
DOCUMENT
↓
NOTIFY

2.11 Automatische Dokumentation
Jeder Verarbeitungslauf erzeugt maschinen- und menschenlesbare Dokumentation.
Beispielsweise:
Research Run
Source Report
Snapshot Manifest
Change Report
Validation Report
Index Report
Mosaic Report
Error Report

Damit wird nicht nur der Datenbestand gepflegt, sondern auch die Entwicklung des
Forschungssystems selbst dokumentiert.

2.12 Benachrichtigungen
Änderungen können automatisch signalisiert werden:
SOURCE UPDATED
INDEX UPDATED
MOSAIC UPDATED
SCHEMA CHANGED
SOURCE ERROR

Unter Linux kann hierfür der Desktop-Notification-Mechanismus verwendet werden.
Die Benachrichtigung ist dabei nur das Signal. Die vollständige Information bleibt im
Forschungsjournal.

2.13 Software und Forschungsfunktionen werden
selbst indexiert
Auch Analysefunktionen sind Forschungsobjekte.
Beispielsweise:
Function/empirical_analysis_flightradar24
Function/build_orchestrator
Function/detect_objects
Function/evidence_matrix
Function/telemetry_pipeline
Function/build_index

Diese erhalten eigene Identitäten, Versionen, Abhängigkeiten, Eingaben, Ausgaben
und Ausführungshistorien.
Damit entsteht ein:

Research Execution Graph
SOURCE
↓
DATASET
↓
FILE
↓

FUNCTION
↓
EXECUTION
↓
RESULT
↓
INDEX
↓
MOSAIC

2.14 Signal- und Frequenzanalyse
Zeitabhängige Daten können als Signale betrachtet werden:
x(t)x(t)
und hinsichtlich ihrer Frequenzstruktur untersucht werden.
Mögliche Anwendungsbereiche:
• Akustik
• Seismik
• Infraschall
• Ozeanwellen
• Luftdruck
• Energie
• Netzwerkverkehr
• Transaktionsvolumen
• Marktaktivität
• Medienaktivität
Die Frequenzanalyse wird dabei als mathematische Analyse zeitabhängiger
Messwerte behandelt.

Korrelation, Resonanz oder Synchronisation werden als zu untersuchende
Eigenschaften betrachtet und nicht ohne Nachweis als gemeinsame physikalische
Ursache interpretiert.

2.15 Finanz- und Wirtschaftsintegration
Das System kann aggregierte Finanz- und Wirtschaftsdaten integrieren:
BANKING
PAYMENTS
STOCK EXCHANGES
BONDS
DERIVATIVES
FX
CRYPTO
RETAIL
HOUSEHOLDS
COMPANIES
GOVERNMENT
TRADE

Daraus können beispielsweise entstehen:
transaction count
transaction value
payment volume
market volume
turnover
income
consumption
saving
debt
government revenue
government expenditure

Diese Werte bleiben an ihre Quelle, Definition, Methodik und Zeitauflösung
gebunden.

2.16 Datenschutz
Das System ist ausdrücklich nicht als Instrument zum Eindringen in private
Datenbestände gedacht.

Der zentrale Grundsatz lautet:

Resource existence ≠ resource content
inspection
Wo nur aggregierte oder anonymisierte Informationen verfügbar bzw. zulässig sind,
wird ausschließlich diese Ebene verwendet.
Individuelle:
• Kontobewegungen
• persönliche Dateien
• private Kommunikation
• medizinische Informationen
• private Aktivitätsprofile
gehören nicht in den allgemeinen Forschungsindex.

2.17 Technische Resilienz
Ein wesentliches Ziel ist die Trennung zwischen:

Immutable Layer
Evidence
Snapshots
Hashes
Source Records
Research Runs

und:

Rebuildable Layer
Search Index
Aggregations
Mosaics
Derived Metrics
Views
Rankings

Fällt ein Such- oder Analyseindex aus, kann er aus der Evidence-Schicht rekonstruiert
werden.

2.18 Erwarteter Nutzen
Das System ermöglicht unter anderem:
Historische Forschung:
Entwicklung einer Quelle oder eines Objekts über Jahre oder Jahrzehnte.
Cross-Domain Research:
Gemeinsame Analyse von bislang getrennten Datenwelten.
Provenienz:
Jeder Wert kann auf seine Herkunft zurückgeführt werden.
Reproduzierbarkeit:
Analysen können mit exakt definierten Datenständen wiederholt werden.
Monitoring:
Automatische Überwachung aktueller Datenquellen.
Mosaikdarstellung:
Raum, Zeit und Fachdomänen können gemeinsam visualisiert und analysiert werden.
Indikatorenbildung:
Abgeleitete Kennzahlen können transparent und versioniert erzeugt werden.

2.19 Was das System nicht behauptet
Das Projekt behauptet nicht:

• dass sämtliche Daten der Welt öffentlich verfügbar sind,
• dass jede physische Ressource exakt gezählt werden kann,
• dass beobachtete Populationen Gesamtpopulationen darstellen,
• dass jede Korrelation eine Kausalität beweist,
• dass modellierte Werte direkte Messungen sind,
• dass ein einziger Datensatz die gesamte Welt repräsentiert.
Stattdessen dokumentiert das System jeweils:
WHAT
WHEN
WHERE
SOURCE
METHOD
COVERAGE
RESOLUTION
UNCERTAINTY
PROVENANCE

2.20 Management-Fazit
Das Vorhaben ist am besten als Meta-Forschungsinfrastruktur zu verstehen.
Es kombiniert:
Data Archive
+
Knowledge Graph
+
Temporal Database
+
Spatial Data Infrastructure
+
Search Engine
+
Mosaic Engine
+

Telemetry / Signal Layer
+
Research Lineage
+
Automated Source Monitoring

Der Kernvorteil liegt nicht darin, mehr Daten als andere Systeme zu besitzen.
Der Kernvorteil liegt darin, dass heterogene Datenquellen in einer gemeinsamen
historischen, räumlichen, zeitlichen und provenance-basierten Struktur
miteinander vergleichbar werden, ohne ihre unterschiedlichen wissenschaftlichen
Bedeutungen zu verlieren.
Das langfristige Ziel ist damit eine Forschungsplattform, die von:
historischen Beobachtungen
über
aktuelle Messungen
bis zu
zukünftigen und geplanten Datenquellen
reicht und daraus ein ständig aktualisierbares, nachvollziehbares Global Research
Mosaic erzeugt.

3. Ausgangsproblem
Heute existieren gewaltige Mengen spezialisierter Informationssysteme.
Einige katalogisieren Sterne, andere Flugzeuge, andere Schiffe, andere IP-Adressen,
Datenbanken, Softwarepakete, Unternehmen, Aktien, Produkte, Umweltmessungen,
Radio- und TV-Sender oder Satellitendaten.
Diese Systeme besitzen jedoch typischerweise:
• unterschiedliche IDs,

• unterschiedliche Datenmodelle,
• unterschiedliche Zeitauflösungen,
• unterschiedliche räumliche Referenzen,
• unterschiedliche Definitionen,
• unterschiedliche Aktualisierungszyklen,
• unterschiedliche Lizenzbedingungen,
• unterschiedliche Provenienzmodelle.
Dadurch entsteht das Problem der Fragmentierung.
Ein Sternkatalog kennt beispielsweise astronomische Koordinaten. Ein Teleskoparchiv
kennt eine Beobachtung. Ein Spektraldatensatz enthält Messwerte. Ein
wissenschaftlicher Artikel interpretiert diese Daten. Diese Objekte stehen aber häufig
nicht in einer einheitlichen übergeordneten Forschungsstruktur.
Dasselbe Problem existiert außerhalb der Astronomie:
Ein Flugzeug ist eine physische Entität.
Ein ADS-B-Signal ist eine Beobachtung.
Ein Flughafen ist eine Infrastrukturentität.
Ein Flug ist ein Ereignis.
Eine Fluggesellschaft ist eine Organisation.
Ein Datensatz ist eine Quelle.
Ein API-Aufruf ist ein technischer Zugriff.
Eine universelle Forschungsarchitektur muss deshalb zwischen Objekt,
Beobachtung, Ereignis, Quelle und Ableitung unterscheiden.

4. Grundprinzip
Das System basiert auf sechs Primärprinzipien.

4.1 Provenienz
Jede Information muss auf ihre Quelle zurückführbar sein.

4.2 Unveränderlichkeit der Evidence
Originale Forschungsdaten werden nicht durch spätere Normalisierung
überschrieben.

4.3 Zeitliche Versionierung
Jeder Datenzustand kann historisch rekonstruiert werden.

4.4 Räumliche Referenzierung
Daten können auf globale Regionen, Länder, Städte, Raster, Koordinaten, Höhen und
Tiefen referenziert werden.

4.5 Semantische Trennung
Beobachtung, Berechnung, Modellierung und Schätzung werden nicht miteinander
vermischt.

4.6 Cross-Domain-Verknüpfung
Unterschiedliche Domänen können über gemeinsame Entitäten, Relationen, Zeit und
Raum miteinander verbunden werden.

5. Forschungsarchitektur
Die Gesamtarchitektur besteht aus folgenden Schichten:
SOURCE REGISTRY
↓
ACQUISITION
↓
EVIDENCE ARCHIVE

↓
PARSING / VALIDATION
↓
OBSERVATION MODEL
↓
ENTITY MODEL
↓
RELATION GRAPH
↓
TEMPORAL INDEX
↓
SPATIAL INDEX
↓
MOSAIC ENGINE
↓
SEARCH / ANALYTICS
↓
SIGNAL / FREQUENCY ANALYSIS
↓
DOMAIN INDICATORS

Die einzelnen Schichten haben unterschiedliche Verantwortlichkeiten.

6. Source Registry
Jede bekannte Datenquelle wird zunächst als Source Entity registriert.
Ein Source Record sollte mindestens enthalten:
Feld
Bedeutung
Source ID
eindeutige Quellenidentität
Name
Name der Quelle
Publisher
Herausgeber
Source Type
API, Dataset, Archive, Repository etc.
Canonical URL
kanonische Adresse
Endpoint
ggf. API-Endpunkt
License
Nutzungsrecht
Update Policy
erwarteter Aktualisierungszyklus
Historical Coverage historische Abdeckung
Geographic Coverageräumliche Abdeckung
Temporal Resolution zeitliche Auflösung
Status
aktiv, archiviert, beendet etc.
First Known Date
frühester bekannter Datenstand
Provenance
Herkunftsinformation
Die Source Registry beantwortet damit:
Was ist die Quelle?

Sie beantwortet noch nicht:
Welche Daten wurden zu einem bestimmten Zeitpunkt tatsächlich
übernommen?
Dafür wird die Evidence-Schicht benötigt.

7. Evidence Layer
Der Evidence Layer bildet den unveränderten oder möglichst originalgetreuen
Zustand einer erfassten Quelle ab.
Ein Evidence Object kann sein:
• JSON
• XML
• CSV
• Parquet
• Datenbankexport
• PDF
• Bild
• Audio
• Video
• Spektraldaten
• Messzeitreihe
• Archivdatei

• API-Antwort
• Metadatensatz
Jeder Snapshot erhält:
• Evidence ID
• Source ID
• Retrieval Timestamp
• Original URL
• Dateigröße
• Medientyp
• Hash
• Versionsinformation
• ggf. digitale Signatur
• Archivpfad
• Erfassungsstatus
Der Evidence Layer stellt damit die Frage:
Was lag zu diesem Zeitpunkt tatsächlich vor?

8. Hashing und Integrität
Jede gespeicherte Datei bzw. jeder geeignete Datenblob sollte einen
kryptografischen Fingerabdruck erhalten.
Beispielhaft:

• SHA-256
• BLAKE3
Dadurch können folgende Fälle unterschieden werden:
gleiche URL
+ gleicher Hash
= gleicher Inhalt

oder:
gleiche URL
+ anderer Hash
= neuer Datenstand

oder:
verschiedene URLs
+ gleicher Hash
= möglicherweise identischer Dateninhalt

Die Quellreferenzen bleiben trotzdem separat erhalten.

9. URL- und File-History
URL und Datei sind zwei verschiedene Objekte.
Eine URL kann über Jahre denselben Namen behalten, während deren Inhalt
mehrfach ersetzt wird.
Daher:
URL
├── Snapshot A
├── Snapshot B
├── Snapshot C
└── Snapshot D

Analog:

FILE
├── Version 1
├── Version 2
├── Version 3
└── Version 4

Damit kann das System eine vollständige Content History erhalten.

10. Observation Layer
Aus der Evidence werden fachlich strukturierte Beobachtungen abgeleitet.
Beispiele:
temperature = 17.3 °C
aircraft_count = 421
sea_level = X mm
BPM = 128
stellar_flux = X

Eine Observation benötigt mindestens:
Observation ID
Entity ID
Metric ID
Value
Unit
Valid Time
Acquisition Time
Source ID
Evidence ID
Method
Quality
Uncertainty
Spatial Reference

11. Vier Wissensebenen
Das System unterscheidet explizit:

RAW
Originale Datenquelle.

OBSERVED
Direkt aus der Quelle übernommene bzw. gemessene Information.

DERIVED
Mathematisch oder statistisch aus vorhandenen Beobachtungen berechnete
Information.

ESTIMATED / MODELED
Schätzungen und modellbasierte Ergebnisse.
Beispiel:
RAW
→ satellite radiance
OBSERVED
→ measured radiance
DERIVED
→ illuminated-area indicator
ESTIMATED
→ estimated number of light sources

Damit ist immer nachvollziehbar, welchen epistemischen Status eine Aussage besitzt.

12. Zeitmodell
Das System erhält eine eigene mehrdimensionale Zeitontologie.
Die minimale Struktur besteht aus:
Human Calendar Time
UTC
TAI
Julian Date
Observation Time
Emission Time
Archive Time
Acquisition Time
Cosmological Time

Für jede Beobachtung werden nach Möglichkeit getrennt gespeichert:
• valid_from
• valid_to
• observed_at
• published_at
• retrieved_at
• first_seen
• last_seen
Dadurch wird eine bitemporale bzw. erweiterte temporale Modellierung möglich.

13. Zeitauflösung
Die Daten können unterschiedliche Auflösungen besitzen:
millisecond
second

minute
hour
day
week
month
quarter
year

Die zentrale Regel lautet:
Die ursprüngliche Datenauflösung wird niemals künstlich verfeinert.
Eine Quelle, die nur Jahresdaten liefert, wird als YEAR gekennzeichnet.
Eine Messquelle mit Millisekunden wird als MILLISECOND gespeichert.
Darüber können Aggregationen erzeugt werden.

14. Zeitaggregation
Die feinste vorhandene Zeitauflösung bildet die Rohbasis.
Darüber werden berechenbare Zeitansichten erstellt:
MILLISECOND
↓
SECOND
↓
MINUTE
↓
HOUR
↓
DAY
↓
WEEK
↓
MONTH
↓
QUARTER
↓
YEAR
↓
ALL TIME

Es handelt sich dabei nicht um acht unabhängige Datenwahrheiten.

Es handelt sich um:
eine Evidenzbasis + mehrere zeitliche Projektionen.

15. Spatial Index
Analog zur Zeit wird der Raum hierarchisch und zugleich flexibel adressierbar.
Mögliche Ebenen:
WORLD
CONTINENT
COUNTRY
STATE/PROVINCE
REGION
CITY
GRID
LAT/LON
ELEVATION
DEPTH
GEOMETRY

Zusätzlich können standardisierte Rasterreferenzen und räumliche Zellensysteme
verwendet werden.

16. Das globale Mosaik
Das Mosaik bildet die zentrale Cross-Domain-Schicht.
Eine Mosaic Cell besitzt beispielsweise:
Spatial Cell
Time Interval
Domain
Metrics
Entities
Sources
Quality
Provenance

Ein Mosaik-Tile kann beispielsweise bedeuten:

Germany
North Rhine-Westphalia
Grid Cell X
2026-09-05
18:31:00–18:31:59

Innerhalb derselben Zelle können anschließend unterschiedliche Datenbereiche
liegen:
weather
water
air
traffic
rail
aircraft
shipping
energy
internet
night-light
noise
emergency activity

17. Multidimensionales Mosaik
Die grundlegende Darstellung kann als
M=(x,y,z,t,d,e,m)M = (x,y,z,t,d,e,m)
verstanden werden.
Dabei:
• x,yx,y = geografische Position
• zz = Höhe/Tiefe
• tt = Zeit
• dd = Domäne
• ee = Entität

• mm = Messgröße
Für Spektraldaten kann eine weitere Dimension hinzukommen:
M=(x,y,z,t,λ,d,e,m)M = (x,y,z,t,\lambda,d,e,m)
wobei λ\lambda beispielsweise eine Wellenlänge repräsentiert.

18. Entity Graph
Jedes unterscheidbare Objekt wird als Entity modelliert.
Mögliche Entitätstypen:
STAR
PLANET
GALAXY
QUASAR
TELESCOPE
AIRCRAFT
SHIP
TRAIN
VEHICLE
MINE
CAVE
HOTEL
DATACENTER
SERVER
GPU
STORAGE
WEBSITE
DOMAIN
SOFTWARE
FUNCTION
API
MCP SERVER
SKILL
COMPANY
PRODUCT
BANK
EXCHANGE
TOKEN
WALLET
SATELLITE

Eine Entity besitzt:

• ID
• Typ
• Untertyp
• Namen
• Aliase
• externe IDs
• Ort
• Eigenschaften
• Status
• Zeitgeschichte
• Quellen

19. Relation Graph
Zwischen Entitäten werden gerichtete oder ungerichtete Beziehungen geführt.
Beispiele:
AIRCRAFT
→ OPERATED_BY
AIRLINE
AIRLINE
→ FLIES_TO
AIRPORT
AIRPORT
→ CONNECTED_TO
FIBER

FIBER
→ TERMINATES_AT
DATACENTER
SOFTWARE
→ DEPENDS_ON
PACKAGE
AGENT
→ USES
MCP_SERVER
MCP_SERVER
→ PROVIDES
TOOL
SKILL
→ USES
TOOL
COMPANY
→ PRODUCES
PRODUCT
PRODUCT
→ PURCHASED_IN
TRANSACTION

20. Das System wird dadurch ein Graph
statt eines Baumes
Ein streng hierarchischer Baum reicht nicht aus.
Ein Flugzeug kann gleichzeitig:
• einer Fluggesellschaft gehören,
• auf einem Flughafen stehen,
• über einem anderen Staat fliegen,
• ADS-B-Daten liefern,
• Teil eines Fluges sein,

• mit Wetterdaten zusammenfallen,
• einem zeitlichen Mosaik zugeordnet werden.
Daher ist die korrekte Grundstruktur ein:

Graph mit hierarchischen und
querliegenden Beziehungen
21. Forschungsfunktionen als eigene
Entitäten
Die vom Projekt verwendeten Analysefunktionen werden selbst indexiert.
Beispielsweise:
Function/empirical_analysis_flightradar24
Function/analyse_flightradar24
Function/analyse_flightradar24_full
Function/detect_objects
Function/live_cam_integration
Function/telemetry_pipeline
Function/evidence_matrix
Function/link_budget_analysis
Function/berechnung_akustik
Function/berechnung_quanten_radar
Function/build_index

Eine Research Function erhält:

Function ID
Name
Language
Repository
File
Version
Input
Output
Dependencies
Execution History
Evidence
Results

Damit wird eine Forschungsfunktion selbst zu einem dokumentierbaren
Forschungsobjekt.

22. Research Execution Graph
Eine Analyse kann modelliert werden als:
SOURCE
↓
DATASET
↓
FILE
↓
FUNCTION
↓
EXECUTION
↓
RESULT
↓
INDEX
↓
MOSAIC

Dadurch kann jederzeit die Rückfrage beantwortet werden:
Welche Eingangsdaten wurden für dieses Ergebnis verwendet?
Und umgekehrt:
Welche Ergebnisse wurden aus diesem Datensatz erzeugt?

23. Automatische Aktualisierung
Jede Quelle besitzt einen Update-Vertrag.
Beispielsweise:
UPDATE MODE
├── DELTA API
├── ETAG/LAST-MODIFIED
├── VERSION CHECK
├── HASH CHECK
├── SNAPSHOT
└── MANUAL/RELEASE BASED

Ein Scheduler entscheidet anhand der Quellenmetadaten, wann eine Quelle geprüft
werden muss.

24. Cron und Systemdienst
Das System kann mit periodischer Ausführung betrieben werden.
Mögliche Frequenzen:
sub-minute
minute
hour
day
week
month
quarter
year

Cron kann dafür als klassischer Scheduler verwendet werden.
Für systemnahe Linux-Integration kann zusätzlich systemd timer eingesetzt werden.
Die eigentliche Planung sollte jedoch innerhalb einer Source-Scheduler-Schicht
stattfinden, damit nicht für jede neue Quelle eine neue Betriebssystem-Konfiguration
erforderlich ist.

25. Änderungsdetektion
Jeder Aktualisierungslauf erhält eine eindeutige Run ID.
Beispielhafte Zustände:
UNCHANGED
ADDED
CHANGED
REMOVED
SCHEMA_CHANGED
SOURCE_UNAVAILABLE
VALIDATION_FAILED

Zusätzlich wird ein Change Ledger geführt.
Beispiel:
Timestamp
Source
Entity
Field
Previous Value
New Value
Evidence
Run ID

Damit entsteht eine vollständige Änderungshistorie.

26. Automatische Dokumentation
Nach jedem erfolgreichen oder fehlgeschlagenen Lauf erzeugt das System
automatisch Dokumentation.
Beispielsweise:
Research Run
Source Report
Snapshot Manifest
Change Report
Validation Report
Index Report
Mosaic Report

Error Report

Aus denselben Daten können verschiedene Formate erzeugt werden:
• JSON für Maschinen
• CSV/Parquet für Analyse
• Markdown für Forschung
• HTML für Menschen
• Datenbankeinträge für Abfragen

27. Desktop-Signalisierung
Unter Linux kann ein Änderungssystem Desktop-Benachrichtigungen verwenden.
Beispiele:
SOURCE UPDATED
INDEX UPDATED
MOSAIC UPDATED
SCHEMA CHANGED
SOURCE ERROR

Die Benachrichtigung sollte nur signalisieren, was passiert ist.
Die eigentliche vollständige Information bleibt im Research Log.

28. Source Health
Jede Quelle erhält einen eigenen Gesundheitsstatus:

ACTIVE
HEALTHY
DEGRADED
STALE
FAILED
RETIRED

Zusätzliche Kennzahlen:
• letzter erfolgreicher Lauf
• letzter Fehler
• Fehlerrate
• Antwortzeit
• Datenmenge
• Record Count
• Schema Version
• Hash
• Änderungsrate
Damit kann das System selbst überwachen, ob sein Forschungsnetz noch zuverlässig
funktioniert.

29. Benchmark- und Ranking-Layer
Ein zusätzlicher Index kann bereits vorhandene externe Rankings und Benchmarks
aufnehmen.
Beispielsweise:
DATABASE BENCHMARK
CPU BENCHMARK
GPU BENCHMARK

HPC BENCHMARK
STORAGE BENCHMARK
NETWORK BENCHMARK
WEB BENCHMARK
ENERGY EFFICIENCY
SOFTWARE RANKING
MARKET RANKING

Auch diese Daten werden als zeitlich versionierte Quellen behandelt.
Ein Ranking ist dabei nicht die Wahrheit über ein Objekt, sondern eine
Mess-/Bewertungsansicht einer bestimmten Quelle und Methodik.

30. Signal Layer
Die bisherige Datenstruktur kann um eine Signalebene erweitert werden.
Ein Signal wird als Funktion
x(t)x(t)
behandelt.
Beispiele:
sound
seismicity
ocean waves
air pressure
electricity demand
network traffic
market activity
transaction volume
media activity

Das bedeutet nicht, dass diese Systeme dieselbe physikalische Ursache besitzen.
Gemeinsam ist ihnen zunächst nur, dass zeitabhängige Messreihen mathematisch
analysiert werden können.

31. Frequenzanalyse
Eine zeitabhängige Datenreihe kann in Frequenzanteile transformiert werden.
Vereinfacht:
X(f)=F{x(t)}X(f)=\mathcal{F}\{x(t)\}
Dadurch können untersucht werden:
• Grundfrequenz
• Harmonische
• Oberwellen
• Periodizität
• Energieverteilung
• Phasenbeziehungen
• spektrale Peaks
• zeitvariable Frequenzen

32. BPM als spezielle
Zeit-/Frequenzdarstellung
Bei Musik:
fbeat=BPM60f_{\text{beat}}=\frac{\text{BPM}}{60}
Beispiel:
120 BPM=2 Hz120\ \text{BPM}=2\ \text{Hz}
Ein Musikstück kann deshalb als:
Audio

→ Beat Detection
→ Tempo
→ BPM Time Series

analysiert werden.
Der Katalogwert eines Tracks und der tatsächlich analysierte BPM-Verlauf eines LiveSets bleiben dabei getrennt.

33. Akustik
Für akustische Forschung können beispielsweise gespeichert werden:
LAeq
LAFmax
LAFmin
Lpeak
frequency spectrum
octave bands
third-octave bands
duration
location
timestamp

Damit können einzelne Events, Städte, Verkehrsräume und langfristige
Umweltlärmmuster miteinander verglichen werden.

34. Resonanz und Synchronisation
Synchronisation wird im System als beobachtbare bzw. mathematisch analysierbare
Beziehung zwischen zeitabhängigen Signalen behandelt.
Mögliche Größen:
frequency difference
phase difference
cross-correlation
coherence
coupling estimate
periodicity

Ein Beispiel:
Signal A

↘
↗

comparison

Signal B

Ein System kann feststellen, ob zwei Zeitreihen ähnliche Periodizitäten oder eine
statistisch signifikante Kopplung aufweisen.
Das bedeutet ausdrücklich nicht, dass eine solche Korrelation automatisch eine
gemeinsame physikalische Ursache beweist.

35. Referenzfrequenzen
Das Konzept kann zusätzlich Referenzfrequenzen zulassen.
Dabei muss unterschieden werden zwischen:
PHYSICAL REFERENCE

und
SYMBOLIC / CULTURAL REFERENCE

Eine symbolisch als „göttliche Frequenz“ bezeichnete Frequenz kann als
Referenzparameter für Visualisierung oder explorative Analyse verwendet
werden.
Sie darf jedoch nicht ohne experimentellen Nachweis als fundamentale physikalische
Eigenschaft des Universums bezeichnet werden.
Damit bleibt das System offen für symbolische Modelle, ohne Wissenschaft und
Interpretation zu vermischen.

36. Finanzielle Transformationsschicht
Jetzt kommt der Finanzteil des Konzepts.
Der globale Forschungsgraph kann aggregierte wirtschaftliche Zeitreihen als
zusätzliche Beobachtungsebene aufnehmen.
Wichtige Gruppen sind:
BANKING
PAYMENTS
SECURITIES MARKETS
STOCK EXCHANGES
BONDS
DERIVATIVES
FOREIGN EXCHANGE
CRYPTO
RETAIL
HOUSEHOLDS
COMPANIES
GOVERNMENT
TRADE

37. Finanzdaten sind ebenfalls
Zeitreihen
Beispielsweise:
transaction count
transaction value
payment volume
market volume
market capitalization
turnover
deposits
credit
debt
income
consumption
saving
government revenue
government expenditure

Diese Größen können je nach Quelle monatlich, vierteljährlich, täglich oder noch
feiner vorliegen.
Das System speichert immer die tatsächliche Quellauflösung.

38. Der Kassensturz als aggregierter
Event Layer
Der Begriff „Kassensturz“ kann technisch in einen:

TRANSACTION / ECONOMIC ACTIVITY
INDEX
übersetzt werden.
Ein anonymisierter Transaktionsdatensatz könnte beispielsweise enthalten:
timestamp
product/category
quantity
value
merchant class
region
payment type
source

aber nicht zwingend die Identität eines einzelnen Kunden.

39. Weihnachtszeit und saisonale
Wirtschaft
Saisonale Zeiträume werden als Ereignisse bzw. Zeitfenster modelliert.
Beispielsweise:

November
→ Black Friday period
December
→ Christmas retail period

Dann können folgende Größen untersucht werden:
transaction count
retail turnover
units sold
average basket
category volume
vehicle purchases
luxury consumption
digital commerce
payment volume

Die Zeitachse erlaubt anschließend Vergleiche:
Christmas 2024
Christmas 2025
Christmas 2026

40. Sparen, Ausgaben und Einkommen
Hier müssen verschiedene volkswirtschaftliche Größen getrennt bleiben:
income
consumption
expenditure
saving
financial assets
liabilities
net wealth

Besonders wichtig:
Saving
≠
Bank Deposits
≠
Net Wealth

Eine korrekte Forschungsplattform speichert deshalb die Fachdefinition jeder
Kennzahl zusammen mit Quelle und Methodik.

41. Staatsfinanzen
Der Government Layer enthält beispielsweise:
tax revenue
social contributions
other revenue
government expenditure
investment
interest
deficit/surplus
public debt
assets
liabilities

Daraus können Zeitreihen entstehen:
DAY*
WEEK*
MONTH
QUARTER
YEAR

wobei DAY und WEEK nur dann verwendet werden sollten, wenn die Quelle oder eine
wissenschaftlich vertretbare Ableitung diese Auflösung tatsächlich unterstützt.

42. Finanzgraph
Der Finanzbereich kann als Graph dargestellt werden:
HOUSEHOLD
│
├── income
├── consumption
├── saving
└── debt
│
▼
BANKING

│
├── deposits
├── credit
└── payments
│
▼
MARKETS
│
├── equities
├── bonds
├── derivatives
└── FX
│
▼
GOVERNMENT
│
├── revenue
├── spending
└── debt

43. Physische Wirtschaftskette
Die Finanzwelt kann anschließend mit dem physischen Ressourcengraph verbunden
werden.
Beispiel:
MINE
↓
RAW MATERIAL
↓
FACTORY
↓
PRODUCT
↓
LOGISTICS
↓
RETAIL
↓
PURCHASE
↓
PAYMENT
↓
BANK
↓
FINANCIAL SYSTEM

Damit wird eine wirtschaftliche Wertschöpfungskette technisch modellierbar.

44. Umwelt-/Wirtschaftskopplung
Die physische Ebene kann ebenfalls verbunden werden:
MINE
↓
MATERIAL
↓
PRODUCTION
↓
ENERGY
↓
EMISSION
↓
ATMOSPHERE

Parallel:
PRODUCT
↓
SALES
↓
CONSUMPTION
↓
REVENUE
↓
COMPANY
↓
FINANCIAL MARKET

Dadurch können Umwelt- und Wirtschaftsindikatoren in einem gemeinsamen
Datenraum untersucht werden.
Eine solche Verbindung ist jedoch zunächst eine analytische Relation, kein Beweis
einer kausalen Wirkung.

45. Cosmic Layer
Der gleiche Mechanismus funktioniert für astronomische Beobachtungen.
TELESCOPE
↓
INSTRUMENT
↓
OBSERVATION
↓

IMAGE / SPECTRUM / LIGHT CURVE
↓
SOURCE
↓
OBJECT
↓
CATALOG
↓
ARCHIVE

Ein astronomisches Objekt kann gleichzeitig:
• in Gaia auftauchen,
• von Hubble beobachtet werden,
• von JWST beobachtet werden,
• in einem X-Ray-Katalog erscheinen,
• ein Radio-Gegenstück besitzen,
• in wissenschaftlichen Publikationen beschrieben werden.

46. Kosmische Zeit
Astronomische Datensätze benötigen mehrere Zeitsysteme:
Human observation date
UTC
Julian Date
Cosmic age
Lookback time
Emission epoch
Redshift

Dadurch können Beobachtungen korrekt eingeordnet werden.
Beispielsweise kann eine JWST-Beobachtung im menschlichen Kalenderjahr 2026
stattfinden, während das beobachtete Licht aus einer kosmischen Epoche stammt, in
der das Universum nur einige hundert Millionen Jahre alt war.

47. First Observation Registry
Besonders wichtig ist eine eigene historische Registry:
FIRST_KNOWN
FIRST_RECORDED
FIRST_DIRECTLY_OBSERVED
FIRST_ARCHIVED
FIRST_DIGITIZED
FIRST_AVAILABLE
FIRST_ACQUIRED

Beispiel:
historical photographic plate
→ first recorded
digital scan
→ first digitized
research archive
→ first available
own system
→ first acquired

Dadurch kann eine historische Datenquelle übernommen werden, ohne
vorzutäuschen, das eigene System habe sie bereits zum ursprünglichen Zeitpunkt
beobachtet.

48. Cosmological Beginning vs. Human
Calendar
Der Big Bang wird im System nicht als „Jahr 1“ eines zivilen Kalenders modelliert.
Stattdessen:
COSMIC TIME

und:
HUMAN CALENDAR TIME

bleiben getrennte Zeitdomänen.
Das System kann beide über einen gemeinsamen Beobachtungsdatensatz verbinden.

49. Mosaik als universelle
Forschungsoberfläche
Das endgültige Mosaik kann damit beispielsweise folgende Ebenen enthalten:
COSMOS
EARTH
ATMOSPHERE
WATER
GEOLOGY
INFRASTRUCTURE
MOBILITY
INTERNET
COMPUTE
STORAGE
MEDIA
SOFTWARE
AI
FINANCE
CRYPTO
BIOLOGY
ENERGY
MATERIAL

Jede Domäne verwendet dieselben Grundachsen:
ENTITY
TIME
SPACE
METRIC
SOURCE
PROVENANCE
RELATION

50. Cross-Domain Query Model
Eine Suchanfrage kann dadurch mehrere Domänen gleichzeitig adressieren.

Beispielsweise:
Finde Regionen,
in denen
nighttime light intensity
+
electricity demand
+
road traffic
+
air pollution
im gleichen Monatszeitraum
signifikant verändert wurden.

Oder:
Finde Flugzeuge,
die während eines Zeitfensters
in einer Region beobachtet wurden,
in der gleichzeitig
bestimmte Wetterund Flughafenparameter
vorlagen.

Oder:
Finde Softwarekomponenten,
deren Abhängigkeiten,
MCP-Verbindungen,
Datensätze und Ausführungsereignisse
innerhalb eines definierten Zeitraums
verändert wurden.

51. Kein universeller „Wahrheitswert“
Ein solches System darf nicht so tun, als gäbe es für jede Größe eine einzige objektive
Zahl.
Stattdessen:
VALUE
SOURCE

METHOD
TIME
COVERAGE
UNCERTAINTY
CONFIDENCE

Beispiel:
aircraft_observed = 12,421

bedeutet:
12.421 beobachtete Objekte innerhalb der angegebenen Quelle, Region und
Zeit.
Es bedeutet nicht automatisch:
12.421 Flugzeuge existieren weltweit.

52. Beobachtete Population vs.
Gesamtpopulation
Das System führt daher getrennt:
KNOWN_COUNT
OBSERVED_COUNT
ESTIMATED_COUNT
REGISTERED_COUNT
ACTIVE_COUNT

Das ist für:
• Fahrzeuge
• Flugzeuge
• Schiffe
• Computer

• Internet Hosts
• Hotelgäste
• Lichtquellen
• Tiere
• industrielle Anlagen
besonders wichtig.

53. Datenqualität
Jede Observation kann eine Qualitätsbeschreibung erhalten:
source_quality
measurement_quality
spatial_accuracy
temporal_accuracy
coverage
uncertainty
completeness
freshness

Dadurch können spätere Analysen beispielsweise nur Daten oberhalb eines
bestimmten Qualitätsniveaus verwenden.

54. Aktualität / Freshness
Für einen Live-orientierten Index ist freshness eine eigene Kennzahl.
Beispielsweise:
LIVE
< 1 min old
NEAR_REAL_TIME
1–15 min

RECENT
15 min–24 h
STALE
> 24 h

Die konkreten Grenzen können je nach Datenklasse angepasst werden.

55. Research Lineage
Jeder Wert sollte eine vollständige Lineage besitzen:
RESULT
↓
ANALYSIS RUN
↓
FUNCTION / MODEL
↓
OBSERVATION
↓
EVIDENCE
↓
SOURCE
↓
URL/API/DATASET

Damit ist das System auditierbar.

56. Reproduzierbarkeit
Eine Analyse sollte zusammen mit:
input snapshot
algorithm version
parameter set
software version
data version
execution timestamp
output hash

gespeichert werden.

Damit kann dieselbe Analyse später erneut durchgeführt und mit einem früheren
Ergebnis verglichen werden.

57. Immutable Research + Mutable
Index
Das System besitzt dadurch zwei unterschiedliche Charaktere:
IMMUTABLE
Evidence
Snapshots
Hashes
Source records
Research runs

und:
REBUILDABLE
Search index
Aggregations
Mosaics
Derived metrics
Views
Rankings

Wenn ein Index beschädigt wird, kann er aus der Evidence-Ebene erneut aufgebaut
werden.

58. Das ist der wesentliche
Architekturvorteil
Die Daten müssen nicht mehrfach als unabhängige Wahrheiten gespeichert werden.
Ein Rohdatensatz wird einmal als Evidence verwahrt.
Darüber entstehen:

Entity View
Time View
Spatial View
Domain View
Mosaic View
Search View
Analytical View
Financial View

59. Gesamtmodell
Das gesamte System lässt sich schließlich auf neun Primärobjekte reduzieren:
SOURCE
EVIDENCE
ENTITY
OBSERVATION
EVENT
RELATION
METRIC
TIME
SPACE

Darüber existieren:
INDEX
MOSAIC
ANALYSIS
REPORT

60. Universelles Datenmodell
Die abstrakte Beziehung lautet:
SOURCE
↓
EVIDENCE
↓
OBSERVATION
↓
ENTITY
↓
RELATION
↓

TIME + SPACE
↓
MOSAIC
↓
ANALYSIS
↓
INDICATOR

Das ist die Kernformel des gesamten Systems.

61. Signalform des Systems
Für zeitabhängige Daten kann zusätzlich gelten:
OBSERVATION
↓
TIME SERIES
↓
SIGNAL
↓
SPECTRUM
↓
FEATURES
↓
CORRELATION
↓
INDICATOR

Dieser Weg ist besonders relevant für:
• Akustik
• Seismik
• Luftdruck
• Ozeanwellen
• Licht
• Energie
• Netzwerktraffic

• Transaktionen
• Marktaktivität
• Mediennutzung

62. Finanzindikatoren aus dem Mosaik
Ein Finanzindikator darf nicht unmittelbar aus beliebigen Rohdaten „magisch“
erzeugt werden.
Stattdessen:
RAW SOURCES
↓
OBSERVATIONS
↓
NORMALIZATION
↓
FEATURE ENGINEERING
↓
STATISTICAL MODEL
↓
INDICATOR
↓
VALIDATION

Beispiele für Features:
trend
volatility
seasonality
correlation
frequency component
growth rate
anomaly score
moving average
change point

63. Beispiel eines möglichen
Weltindikators
Eine mögliche Forschungsgröße könnte sein:
GLOBAL INFRASTRUCTURE ACTIVITY INDEX

aus:
electricity
internet activity
transport
shipping
aviation
industrial activity
data center activity

Ein anderer:
GLOBAL ENVIRONMENTAL STATE INDEX

aus:
air
water
noise
light
land cover
forest
emissions
weather

Ein anderer:
GLOBAL DIGITAL ACTIVITY INDEX

aus:
hosts
services
traffic
cloud
software
API activity

AI activity

Diese Namen bezeichnen abgeleitete Forschungsindikatoren, nicht bereits
existierende offizielle Weltkennzahlen.

64. Wissenschaftliche Validierung
Jeder neue Indikator benötigt:
Definition
Input Variables
Source Set
Sampling
Normalization
Formula
Uncertainty
Sensitivity
Validation
Limitations
Version

Dadurch kann ein Dritter nachvollziehen, wie der Indikator entstanden ist.

65. Datenschutzarchitektur
Das System soll nach dem Prinzip arbeiten:
RESOURCE EXISTS
≠
RESOURCE CONTENT IS INSPECTED

Bei privaten oder geschützten Bereichen sollen nur zulässige aggregierte
Informationen verwendet werden.
Beispielsweise:
10.000 active devices

kann eine zulässige aggregierte Kennzahl sein.

Dagegen:
private file content
private account transaction
personal medical record
private communication

gehört nicht in einen solchen öffentlichen Forschungsindex.

66. Lizenz- und Nutzungsmodell
Eine Quelle sollte immer zusammen mit ihrer Lizenz gespeichert werden.
Mögliche Zustände:
PUBLIC
OPEN
ATTRIBUTION_REQUIRED
NON_COMMERCIAL
LICENSED
RESTRICTED
REFERENCE_ONLY

Der Index muss technisch zwischen:
DATA STORED
DATA CACHED
DATA REFERENCED
DATA DERIVED

unterscheiden.
Dadurch kann eine geschützte Quelle beispielsweise nur als Metadaten-/ReferenceLayer integriert werden.

67. Zielarchitektur des Speichers
Eine mögliche technische Aufteilung:

OBJECT STORAGE
→ Evidence / raw / archive
RELATIONAL + SPATIAL DATABASE
→ Entities / metadata / geography
TIME-SERIES STORAGE
→ telemetry / high-frequency measurements
SEARCH ENGINE
→ full text / faceted search
GRAPH LAYER
→ relations / traversal
ANALYTICAL STORAGE
→ large-scale aggregates
VECTOR LAYER
→ semantic similarity

Die konkrete Produktauswahl ist eine spätere Implementierungsentscheidung.

68. Speicherprinzip
Das System soll nicht acht Kopien derselben Datei anlegen, nur weil sie in:
• Tagesindex
• Monatsindex
• Jahresindex
• Spatial Index
• Domain Index
auftaucht.
Stattdessen:
ONE EVIDENCE OBJECT
+
MANY INDEX REFERENCES

Dies reduziert Redundanz und erhält trotzdem flexible Suchbarkeit.

69. Automatischer Lifecycle
Der gesamte Prozess kann autonom ablaufen:
1. Source discovered
2. Source registered
3. Schedule determined
4. Source checked
5. Snapshot acquired
6. Hash generated
7. Evidence stored
8. Data validated
9. Observation extracted
10. Entities updated
11. Relations updated
12. Temporal index updated
13. Spatial index updated
14. Mosaic rebuilt
15. Change report generated
16. Research documentation generated
17. Notification emitted

Fehler werden als eigene Ereignisse gespeichert.

70. Endgültige Gesamtform
GLOBAL RESEARCH MOSAIC
│
┌───────────────────┼───────────────────┐
│
│
│
COSMOS
EARTH
DIGITAL
│
│
│
astronomy
environment
internet
radiation
water
software
galaxies
air
APIs
planets
geology
MCP
stars
infrastructure
AI
│
│
│
└───────────────────┼───────────────────┘
│
ECONOMY
│
finance / trade

banking / markets
products / purchases
companies / government
│
▼
TIME + SPACE
│
SIGNAL LAYER
│
FREQUENCY / PHASE /
PERIODICITY / TRENDS
│
▼
ANALYTICS
│
▼
INDICATORS

71. Die zentrale wissenschaftliche
Aussage
Das vorgeschlagene System behauptet nicht, dass alle Daten der Welt vollständig
verfügbar oder beobachtbar sind.
Es behauptet vielmehr:
Heterogene wissenschaftliche, technische, wirtschaftliche und
infrastrukturelle Informationsquellen können in einem gemeinsamen,
versionierten, quellengebundenen und räumlich-zeitlichen Datenmodell
organisiert werden, ohne ihre ursprüngliche Herkunft oder ihre
unterschiedlichen Messqualitäten zu verlieren.
Damit wird eine technische Grundlage geschaffen, auf der:
• historische Forschung,
• Cross-Domain-Analyse,
• Zeitreihenanalyse,
• räumliche Analyse,

• Spektralanalyse,
• Netzwerk-/Graphanalyse,
• Mosaikdarstellung,
• Benchmarking,
• Monitoring,
• Änderungsverfolgung
und daraus abgeleitete Indikatoren möglich werden.

72. Forschungsziel
Das langfristige Ziel besteht in einem:

GLOBAL SPATIO-TEMPORAL RESEARCH & RESOURCE
MOSAIC
mit den Eigenschaften:
Historical
Versioned
Provenance-aware
Spatial
Temporal
Multi-domain
Searchable
Graph-based
Signal-aware
Reproducible
Privacy-aware
License-aware
Automatically maintained

Der zentrale Datenfluss lautet:

Source→Evidence→Observation→Entity→Relation→Time→Space→Mosaic→Analysis→I
ndicator\boxed{ Source \rightarrow Evidence \rightarrow Observation \rightarrow
Entity \rightarrow Relation \rightarrow Time \rightarrow Space \rightarrow Mosaic
\rightarrow Analysis \rightarrow Indicator }
und der wissenschaftliche Rückweg lautet:
Indicator→Analysis→Observation→Evidence→Source\boxed{ Indicator \rightarrow
Analysis \rightarrow Observation \rightarrow Evidence \rightarrow Source }
Damit ist jede abgeleitete Aussage grundsätzlich wieder auf ihre ursprüngliche
Datengrundlage zurückführbar.

73. Schluss
Die wesentliche Innovation dieses Konzeptes liegt nicht darin, möglichst viele
Datenquellen zu kopieren.
Die Innovation liegt in der gemeinsamen semantischen, temporalen, räumlichen
und provenance-basierten Struktur, durch die sehr unterschiedliche
Informationswelten zusammengeführt werden können.
Eine Galaxie, ein Flugzeug, eine Eisenbahnstrecke, eine IP-Adresse, eine Funktion im
Quellcode, ein Musikstück, ein Token, ein Hotel, ein Stromverbrauchswert, eine
seismische Messung oder ein staatlicher Finanzindikator sind fachlich vollkommen
unterschiedliche Dinge.
Auf der Metaebene besitzen sie jedoch Gemeinsamkeiten:
WHAT?
WHEN?
WHERE?
HOW MEASURED?
FROM WHICH SOURCE?
IN WHICH VERSION?
WITH WHICH UNCERTAINTY?
RELATED TO WHAT?

Genau diese gemeinsame Metaebene bildet die Grundlage des vorgeschlagenen
Global Research Mosaic.

Das System wird damit zu einer historischen Forschungs- und
Beobachtungsinfrastruktur, in der Daten nicht nur gespeichert, sondern in ihrer
Entwicklung, Beziehung, Herkunft, räumlichen Verteilung und zeitlichen Struktur
nachvollziehbar gemacht werden.
Die daraus erzeugten Frequenz-, Resonanz-, Wirtschafts- und Finanzindikatoren sind
dabei ausdrücklich als analytische Modelle zu behandeln. Eine beobachtete
Korrelation oder eine symbolische Referenzfrequenz ist nicht automatisch eine
fundamentale physikalische Gesetzmäßigkeit. Die Architektur erlaubt jedoch, solche
Hypothesen reproduzierbar zu formulieren, zu messen und gegen Daten zu testen.
Ende des technischen Konzeptpapiers.
Ich würde den Kern des Vorhabens als Global Spatio-Temporal Research &
Resource Mosaic beschreiben. Die folgende Fassung ist so angelegt, dass ein
technisch versierter Dritter nachvollziehen kann, was das System ist, aus welchen
Schichten es besteht, wie Daten hineinkommen, wie sie historisiert werden und
wie daraus Cross-Domain-Analysen und Finanzindikatoren entstehen.

Global Spatio-Temporal Research &
Resource Mosaic
Ein historisches, quellengebundenes, räumlichzeitliches Forschungs-, Beobachtungs-, Ressourcenund Signalanalysesystem für physische, digitale,
wissenschaftliche und ökonomische Daten
Konzeptpapier / Technical Research Paper
Autor: Daniel Pohl
Status: Konzept / Forschungs- und Architekturrahmen
Zweck: Beschreibung einer technischen Gesamtarchitektur ohne
Implementierungscode

1. Abstract
Dieses Konzept beschreibt eine Forschungsinfrastruktur zur langfristigen Erfassung,
Archivierung, Indexierung, zeitlichen und räumlichen Zuordnung sowie
fachübergreifenden Analyse heterogener Datenquellen.
Das System ist nicht als klassischer Web-Crawler konzipiert. Es soll vielmehr bekannte
und wissenschaftlich bzw. institutionell zugängliche Quellen — beispielsweise APIs,
Datensätze, Archive, Datenkataloge, Messsysteme, wissenschaftliche Repositorien,
historische Aufzeichnungen und strukturierte Dateien — gezielt erfassen und deren
Zustände historisch nachvollziehbar speichern.
Der zentrale Grundgedanke lautet:
Quelle → Evidenz → Beobachtung → Entität → Beziehung → Zeit → Raum →
Mosaik → Analyse
Dabei wird die ursprüngliche Quelle unverändert bzw. unverfälscht als Evidence
Layer erhalten. Alle Normalisierungen, Ableitungen, Aggregationen, statistischen
Kennzahlen und Frequenzanalysen werden davon getrennt gespeichert.
Das System soll Daten aus sehr unterschiedlichen Domänen in einer gemeinsamen
Forschungsstruktur abbilden können. Hierzu gehören unter anderem:
• Astronomie und Kosmologie
• Erde und Umwelt
• Atmosphäre und Wasser
• Geologie und Seismik
• Infrastruktur
• Verkehr und Mobilität
• Internet und digitale Infrastruktur
• Storage und Compute

• Software und Quellcode
• APIs, Connectoren, MCP-Server und Skills
• Radio, Fernsehen, Musik und Video
• Unternehmen und Produkte
• Finanzmärkte und Banken
• Kryptowährungen und digitale Assets
• Energie und Materialströme
Das eigentliche Ziel ist nicht die Herstellung einer vermeintlich vollständigen Kopie
der Welt, sondern eine historisch nachvollziehbare Beobachtungs- und
Beziehungsstruktur, die offenlegt, welche Information aus welcher Quelle zu
welchem Zeitpunkt mit welcher Auflösung, Methodik und Unsicherheit vorliegt.

2. Ausgangsproblem
Heute existieren gewaltige Mengen spezialisierter Informationssysteme.
Einige katalogisieren Sterne, andere Flugzeuge, andere Schiffe, andere IP-Adressen,
Datenbanken, Softwarepakete, Unternehmen, Aktien, Produkte, Umweltmessungen,
Radio- und TV-Sender oder Satellitendaten.
Diese Systeme besitzen jedoch typischerweise:
• unterschiedliche IDs,
• unterschiedliche Datenmodelle,
• unterschiedliche Zeitauflösungen,
• unterschiedliche räumliche Referenzen,
• unterschiedliche Definitionen,

• unterschiedliche Aktualisierungszyklen,
• unterschiedliche Lizenzbedingungen,
• unterschiedliche Provenienzmodelle.
Dadurch entsteht das Problem der Fragmentierung.
Ein Sternkatalog kennt beispielsweise astronomische Koordinaten. Ein Teleskoparchiv
kennt eine Beobachtung. Ein Spektraldatensatz enthält Messwerte. Ein
wissenschaftlicher Artikel interpretiert diese Daten. Diese Objekte stehen aber häufig
nicht in einer einheitlichen übergeordneten Forschungsstruktur.
Dasselbe Problem existiert außerhalb der Astronomie:
Ein Flugzeug ist eine physische Entität.
Ein ADS-B-Signal ist eine Beobachtung.
Ein Flughafen ist eine Infrastrukturentität.
Ein Flug ist ein Ereignis.
Eine Fluggesellschaft ist eine Organisation.
Ein Datensatz ist eine Quelle.
Ein API-Aufruf ist ein technischer Zugriff.
Eine universelle Forschungsarchitektur muss deshalb zwischen Objekt,
Beobachtung, Ereignis, Quelle und Ableitung unterscheiden.

3. Grundprinzip
Das System basiert auf sechs Primärprinzipien.

3.1 Provenienz
Jede Information muss auf ihre Quelle zurückführbar sein.

3.2 Unveränderlichkeit der Evidence
Originale Forschungsdaten werden nicht durch spätere Normalisierung
überschrieben.

3.3 Zeitliche Versionierung
Jeder Datenzustand kann historisch rekonstruiert werden.

3.4 Räumliche Referenzierung
Daten können auf globale Regionen, Länder, Städte, Raster, Koordinaten, Höhen und
Tiefen referenziert werden.

3.5 Semantische Trennung
Beobachtung, Berechnung, Modellierung und Schätzung werden nicht miteinander
vermischt.

3.6 Cross-Domain-Verknüpfung
Unterschiedliche Domänen können über gemeinsame Entitäten, Relationen, Zeit und
Raum miteinander verbunden werden.

4. Forschungsarchitektur
Die Gesamtarchitektur besteht aus folgenden Schichten:
SOURCE REGISTRY
↓
ACQUISITION
↓
EVIDENCE ARCHIVE
↓
PARSING / VALIDATION
↓
OBSERVATION MODEL
↓
ENTITY MODEL

↓
RELATION GRAPH
↓
TEMPORAL INDEX
↓
SPATIAL INDEX
↓
MOSAIC ENGINE
↓
SEARCH / ANALYTICS
↓
SIGNAL / FREQUENCY ANALYSIS
↓
DOMAIN INDICATORS

Die einzelnen Schichten haben unterschiedliche Verantwortlichkeiten.

5. Source Registry
Jede bekannte Datenquelle wird zunächst als Source Entity registriert.
Ein Source Record sollte mindestens enthalten:
Feld
Bedeutung
Source ID
eindeutige Quellenidentität
Name
Name der Quelle
Publisher
Herausgeber
Source Type
API, Dataset, Archive, Repository etc.
Canonical URL
kanonische Adresse
Endpoint
ggf. API-Endpunkt
License
Nutzungsrecht
Update Policy
erwarteter Aktualisierungszyklus
Historical Coverage historische Abdeckung
Geographic Coverageräumliche Abdeckung
Temporal Resolution zeitliche Auflösung
Status
aktiv, archiviert, beendet etc.
First Known Date
frühester bekannter Datenstand
Provenance
Herkunftsinformation
Die Source Registry beantwortet damit:
Was ist die Quelle?
Sie beantwortet noch nicht:

Welche Daten wurden zu einem bestimmten Zeitpunkt tatsächlich
übernommen?
Dafür wird die Evidence-Schicht benötigt.

6. Evidence Layer
Der Evidence Layer bildet den unveränderten oder möglichst originalgetreuen
Zustand einer erfassten Quelle ab.
Ein Evidence Object kann sein:
• JSON
• XML
• CSV
• Parquet
• Datenbankexport
• PDF
• Bild
• Audio
• Video
• Spektraldaten
• Messzeitreihe
• Archivdatei
• API-Antwort
• Metadatensatz

Jeder Snapshot erhält:
• Evidence ID
• Source ID
• Retrieval Timestamp
• Original URL
• Dateigröße
• Medientyp
• Hash
• Versionsinformation
• ggf. digitale Signatur
• Archivpfad
• Erfassungsstatus
Der Evidence Layer stellt damit die Frage:
Was lag zu diesem Zeitpunkt tatsächlich vor?

7. Hashing und Integrität
Jede gespeicherte Datei bzw. jeder geeignete Datenblob sollte einen
kryptografischen Fingerabdruck erhalten.
Beispielhaft:
• SHA-256

• BLAKE3
Dadurch können folgende Fälle unterschieden werden:
gleiche URL
+ gleicher Hash
= gleicher Inhalt

oder:
gleiche URL
+ anderer Hash
= neuer Datenstand

oder:
verschiedene URLs
+ gleicher Hash
= möglicherweise identischer Dateninhalt

Die Quellreferenzen bleiben trotzdem separat erhalten.

8. URL- und File-History
URL und Datei sind zwei verschiedene Objekte.
Eine URL kann über Jahre denselben Namen behalten, während deren Inhalt
mehrfach ersetzt wird.
Daher:
URL
├── Snapshot A
├── Snapshot B
├── Snapshot C
└── Snapshot D

Analog:
FILE
├── Version 1

├── Version 2
├── Version 3
└── Version 4

Damit kann das System eine vollständige Content History erhalten.

9. Observation Layer
Aus der Evidence werden fachlich strukturierte Beobachtungen abgeleitet.
Beispiele:
temperature = 17.3 °C
aircraft_count = 421
sea_level = X mm
BPM = 128
stellar_flux = X

Eine Observation benötigt mindestens:
Observation ID
Entity ID
Metric ID
Value
Unit
Valid Time
Acquisition Time
Source ID
Evidence ID
Method
Quality
Uncertainty
Spatial Reference

10. Vier Wissensebenen
Das System unterscheidet explizit:

RAW
Originale Datenquelle.

OBSERVED
Direkt aus der Quelle übernommene bzw. gemessene Information.

DERIVED
Mathematisch oder statistisch aus vorhandenen Beobachtungen berechnete
Information.

ESTIMATED / MODELED
Schätzungen und modellbasierte Ergebnisse.
Beispiel:
RAW
→ satellite radiance
OBSERVED
→ measured radiance
DERIVED
→ illuminated-area indicator
ESTIMATED
→ estimated number of light sources

Damit ist immer nachvollziehbar, welchen epistemischen Status eine Aussage besitzt.

11. Zeitmodell
Das System erhält eine eigene mehrdimensionale Zeitontologie.
Die minimale Struktur besteht aus:
Human Calendar Time

UTC
TAI
Julian Date
Observation Time
Emission Time
Archive Time
Acquisition Time
Cosmological Time

Für jede Beobachtung werden nach Möglichkeit getrennt gespeichert:
• valid_from
• valid_to
• observed_at
• published_at
• retrieved_at
• first_seen
• last_seen
Dadurch wird eine bitemporale bzw. erweiterte temporale Modellierung möglich.

12. Zeitauflösung
Die Daten können unterschiedliche Auflösungen besitzen:
millisecond
second
minute
hour
day
week
month
quarter
year

Die zentrale Regel lautet:

Die ursprüngliche Datenauflösung wird niemals künstlich verfeinert.
Eine Quelle, die nur Jahresdaten liefert, wird als YEAR gekennzeichnet.
Eine Messquelle mit Millisekunden wird als MILLISECOND gespeichert.
Darüber können Aggregationen erzeugt werden.

13. Zeitaggregation
Die feinste vorhandene Zeitauflösung bildet die Rohbasis.
Darüber werden berechenbare Zeitansichten erstellt:
MILLISECOND
↓
SECOND
↓
MINUTE
↓
HOUR
↓
DAY
↓
WEEK
↓
MONTH
↓
QUARTER
↓
YEAR
↓
ALL TIME

Es handelt sich dabei nicht um acht unabhängige Datenwahrheiten.
Es handelt sich um:
eine Evidenzbasis + mehrere zeitliche Projektionen.

14. Spatial Index
Analog zur Zeit wird der Raum hierarchisch und zugleich flexibel adressierbar.
Mögliche Ebenen:
WORLD
CONTINENT
COUNTRY
STATE/PROVINCE
REGION
CITY
GRID
LAT/LON
ELEVATION
DEPTH
GEOMETRY

Zusätzlich können standardisierte Rasterreferenzen und räumliche Zellensysteme
verwendet werden.

15. Das globale Mosaik
Das Mosaik bildet die zentrale Cross-Domain-Schicht.
Eine Mosaic Cell besitzt beispielsweise:
Spatial Cell
Time Interval
Domain
Metrics
Entities
Sources
Quality
Provenance

Ein Mosaik-Tile kann beispielsweise bedeuten:
Germany
North Rhine-Westphalia
Grid Cell X
2026-09-05
18:31:00–18:31:59

Innerhalb derselben Zelle können anschließend unterschiedliche Datenbereiche
liegen:
weather
water
air
traffic
rail
aircraft
shipping
energy
internet
night-light
noise
emergency activity

16. Multidimensionales Mosaik
Die grundlegende Darstellung kann als
M=(x,y,z,t,d,e,m)M = (x,y,z,t,d,e,m)
verstanden werden.
Dabei:
• x,yx,y = geografische Position
• zz = Höhe/Tiefe
• tt = Zeit
• dd = Domäne
• ee = Entität
• mm = Messgröße
Für Spektraldaten kann eine weitere Dimension hinzukommen:
M=(x,y,z,t,λ,d,e,m)M = (x,y,z,t,\lambda,d,e,m)
wobei λ\lambda beispielsweise eine Wellenlänge repräsentiert.

17. Entity Graph
Jedes unterscheidbare Objekt wird als Entity modelliert.
Mögliche Entitätstypen:
STAR
PLANET
GALAXY
QUASAR
TELESCOPE
AIRCRAFT
SHIP
TRAIN
VEHICLE
MINE
CAVE
HOTEL
DATACENTER
SERVER
GPU
STORAGE
WEBSITE
DOMAIN
SOFTWARE
FUNCTION
API
MCP SERVER
SKILL
COMPANY
PRODUCT
BANK
EXCHANGE
TOKEN
WALLET
SATELLITE

Eine Entity besitzt:
• ID
• Typ
• Untertyp

• Namen
• Aliase
• externe IDs
• Ort
• Eigenschaften
• Status
• Zeitgeschichte
• Quellen

18. Relation Graph
Zwischen Entitäten werden gerichtete oder ungerichtete Beziehungen geführt.
Beispiele:
AIRCRAFT
→ OPERATED_BY
AIRLINE
AIRLINE
→ FLIES_TO
AIRPORT
AIRPORT
→ CONNECTED_TO
FIBER
FIBER
→ TERMINATES_AT
DATACENTER
SOFTWARE
→ DEPENDS_ON
PACKAGE

AGENT
→ USES
MCP_SERVER
MCP_SERVER
→ PROVIDES
TOOL
SKILL
→ USES
TOOL
COMPANY
→ PRODUCES
PRODUCT
PRODUCT
→ PURCHASED_IN
TRANSACTION

19. Das System wird dadurch ein Graph
statt eines Baumes
Ein streng hierarchischer Baum reicht nicht aus.
Ein Flugzeug kann gleichzeitig:
• einer Fluggesellschaft gehören,
• auf einem Flughafen stehen,
• über einem anderen Staat fliegen,
• ADS-B-Daten liefern,
• Teil eines Fluges sein,
• mit Wetterdaten zusammenfallen,
• einem zeitlichen Mosaik zugeordnet werden.
Daher ist die korrekte Grundstruktur ein:

Graph mit hierarchischen und
querliegenden Beziehungen
20. Forschungsfunktionen als eigene
Entitäten
Die vom Projekt verwendeten Analysefunktionen werden selbst indexiert.
Beispielsweise:
Function/empirical_analysis_flightradar24
Function/analyse_flightradar24
Function/analyse_flightradar24_full
Function/detect_objects
Function/live_cam_integration
Function/telemetry_pipeline
Function/evidence_matrix
Function/link_budget_analysis
Function/berechnung_akustik
Function/berechnung_quanten_radar
Function/build_index

Eine Research Function erhält:
Function ID
Name
Language
Repository
File
Version
Input
Output

Dependencies
Execution History
Evidence
Results

Damit wird eine Forschungsfunktion selbst zu einem dokumentierbaren
Forschungsobjekt.

21. Research Execution Graph
Eine Analyse kann modelliert werden als:
SOURCE
↓
DATASET
↓
FILE
↓
FUNCTION
↓
EXECUTION
↓
RESULT
↓
INDEX
↓
MOSAIC

Dadurch kann jederzeit die Rückfrage beantwortet werden:
Welche Eingangsdaten wurden für dieses Ergebnis verwendet?
Und umgekehrt:
Welche Ergebnisse wurden aus diesem Datensatz erzeugt?

22. Automatische Aktualisierung
Jede Quelle besitzt einen Update-Vertrag.
Beispielsweise:

UPDATE MODE
├── DELTA API
├── ETAG/LAST-MODIFIED
├── VERSION CHECK
├── HASH CHECK
├── SNAPSHOT
└── MANUAL/RELEASE BASED

Ein Scheduler entscheidet anhand der Quellenmetadaten, wann eine Quelle geprüft
werden muss.

23. Cron und Systemdienst
Das System kann mit periodischer Ausführung betrieben werden.
Mögliche Frequenzen:
sub-minute
minute
hour
day
week
month
quarter
year

Cron kann dafür als klassischer Scheduler verwendet werden.
Für systemnahe Linux-Integration kann zusätzlich systemd timer eingesetzt werden.
Die eigentliche Planung sollte jedoch innerhalb einer Source-Scheduler-Schicht
stattfinden, damit nicht für jede neue Quelle eine neue Betriebssystem-Konfiguration
erforderlich ist.

24. Änderungsdetektion
Jeder Aktualisierungslauf erhält eine eindeutige Run ID.
Beispielhafte Zustände:

UNCHANGED
ADDED
CHANGED
REMOVED
SCHEMA_CHANGED
SOURCE_UNAVAILABLE
VALIDATION_FAILED

Zusätzlich wird ein Change Ledger geführt.
Beispiel:
Timestamp
Source
Entity
Field
Previous Value
New Value
Evidence
Run ID

Damit entsteht eine vollständige Änderungshistorie.

25. Automatische Dokumentation
Nach jedem erfolgreichen oder fehlgeschlagenen Lauf erzeugt das System
automatisch Dokumentation.
Beispielsweise:
Research Run
Source Report
Snapshot Manifest
Change Report
Validation Report
Index Report
Mosaic Report
Error Report

Aus denselben Daten können verschiedene Formate erzeugt werden:
• JSON für Maschinen
• CSV/Parquet für Analyse

• Markdown für Forschung
• HTML für Menschen
• Datenbankeinträge für Abfragen

26. Desktop-Signalisierung
Unter Linux kann ein Änderungssystem Desktop-Benachrichtigungen verwenden.
Beispiele:
SOURCE UPDATED
INDEX UPDATED
MOSAIC UPDATED
SCHEMA CHANGED
SOURCE ERROR

Die Benachrichtigung sollte nur signalisieren, was passiert ist.
Die eigentliche vollständige Information bleibt im Research Log.

27. Source Health
Jede Quelle erhält einen eigenen Gesundheitsstatus:
ACTIVE
HEALTHY
DEGRADED
STALE
FAILED
RETIRED

Zusätzliche Kennzahlen:

• letzter erfolgreicher Lauf
• letzter Fehler
• Fehlerrate
• Antwortzeit
• Datenmenge
• Record Count
• Schema Version
• Hash
• Änderungsrate
Damit kann das System selbst überwachen, ob sein Forschungsnetz noch zuverlässig
funktioniert.

28. Benchmark- und Ranking-Layer
Ein zusätzlicher Index kann bereits vorhandene externe Rankings und Benchmarks
aufnehmen.
Beispielsweise:
DATABASE BENCHMARK
CPU BENCHMARK
GPU BENCHMARK
HPC BENCHMARK
STORAGE BENCHMARK
NETWORK BENCHMARK
WEB BENCHMARK
ENERGY EFFICIENCY
SOFTWARE RANKING
MARKET RANKING

Auch diese Daten werden als zeitlich versionierte Quellen behandelt.

Ein Ranking ist dabei nicht die Wahrheit über ein Objekt, sondern eine
Mess-/Bewertungsansicht einer bestimmten Quelle und Methodik.

29. Signal Layer
Die bisherige Datenstruktur kann um eine Signalebene erweitert werden.
Ein Signal wird als Funktion
x(t)x(t)
behandelt.
Beispiele:
sound
seismicity
ocean waves
air pressure
electricity demand
network traffic
market activity
transaction volume
media activity

Das bedeutet nicht, dass diese Systeme dieselbe physikalische Ursache besitzen.
Gemeinsam ist ihnen zunächst nur, dass zeitabhängige Messreihen mathematisch
analysiert werden können.

30. Frequenzanalyse
Eine zeitabhängige Datenreihe kann in Frequenzanteile transformiert werden.
Vereinfacht:
X(f)=F{x(t)}X(f)=\mathcal{F}\{x(t)\}
Dadurch können untersucht werden:

• Grundfrequenz
• Harmonische
• Oberwellen
• Periodizität
• Energieverteilung
• Phasenbeziehungen
• spektrale Peaks
• zeitvariable Frequenzen

31. BPM als spezielle
Zeit-/Frequenzdarstellung
Bei Musik:
fbeat=BPM60f_{\text{beat}}=\frac{\text{BPM}}{60}
Beispiel:
120 BPM=2 Hz120\ \text{BPM}=2\ \text{Hz}
Ein Musikstück kann deshalb als:
Audio
→ Beat Detection
→ Tempo
→ BPM Time Series

analysiert werden.
Der Katalogwert eines Tracks und der tatsächlich analysierte BPM-Verlauf eines LiveSets bleiben dabei getrennt.

32. Akustik
Für akustische Forschung können beispielsweise gespeichert werden:
LAeq
LAFmax
LAFmin
Lpeak
frequency spectrum
octave bands
third-octave bands
duration
location
timestamp

Damit können einzelne Events, Städte, Verkehrsräume und langfristige
Umweltlärmmuster miteinander verglichen werden.

33. Resonanz und Synchronisation
Synchronisation wird im System als beobachtbare bzw. mathematisch analysierbare
Beziehung zwischen zeitabhängigen Signalen behandelt.
Mögliche Größen:
frequency difference
phase difference
cross-correlation
coherence
coupling estimate
periodicity

Ein Beispiel:
Signal A

↘
↗

comparison

Signal B

Ein System kann feststellen, ob zwei Zeitreihen ähnliche Periodizitäten oder eine
statistisch signifikante Kopplung aufweisen.

Das bedeutet ausdrücklich nicht, dass eine solche Korrelation automatisch eine
gemeinsame physikalische Ursache beweist.

34. Referenzfrequenzen
Das Konzept kann zusätzlich Referenzfrequenzen zulassen.
Dabei muss unterschieden werden zwischen:
PHYSICAL REFERENCE

und
SYMBOLIC / CULTURAL REFERENCE

Eine symbolisch als „göttliche Frequenz“ bezeichnete Frequenz kann als
Referenzparameter für Visualisierung oder explorative Analyse verwendet
werden.
Sie darf jedoch nicht ohne experimentellen Nachweis als fundamentale physikalische
Eigenschaft des Universums bezeichnet werden.
Damit bleibt das System offen für symbolische Modelle, ohne Wissenschaft und
Interpretation zu vermischen.

35. Finanzielle Transformationsschicht
Jetzt kommt der Finanzteil des Konzepts.
Der globale Forschungsgraph kann aggregierte wirtschaftliche Zeitreihen als
zusätzliche Beobachtungsebene aufnehmen.
Wichtige Gruppen sind:
BANKING
PAYMENTS
SECURITIES MARKETS

STOCK EXCHANGES
BONDS
DERIVATIVES
FOREIGN EXCHANGE
CRYPTO
RETAIL
HOUSEHOLDS
COMPANIES
GOVERNMENT
TRADE

36. Finanzdaten sind ebenfalls
Zeitreihen
Beispielsweise:
transaction count
transaction value
payment volume
market volume
market capitalization
turnover
deposits
credit
debt
income
consumption
saving
government revenue
government expenditure

Diese Größen können je nach Quelle monatlich, vierteljährlich, täglich oder noch
feiner vorliegen.
Das System speichert immer die tatsächliche Quellauflösung.

37. Der Kassensturz als aggregierter
Event Layer
Der Begriff „Kassensturz“ kann technisch in einen:

TRANSACTION / ECONOMIC ACTIVITY
INDEX
übersetzt werden.
Ein anonymisierter Transaktionsdatensatz könnte beispielsweise enthalten:
timestamp
product/category
quantity
value
merchant class
region
payment type
source

aber nicht zwingend die Identität eines einzelnen Kunden.

38. Weihnachtszeit und saisonale
Wirtschaft
Saisonale Zeiträume werden als Ereignisse bzw. Zeitfenster modelliert.
Beispielsweise:
November
→ Black Friday period
December
→ Christmas retail period

Dann können folgende Größen untersucht werden:
transaction count
retail turnover
units sold
average basket
category volume
vehicle purchases
luxury consumption
digital commerce

payment volume

Die Zeitachse erlaubt anschließend Vergleiche:
Christmas 2024
Christmas 2025
Christmas 2026

39. Sparen, Ausgaben und Einkommen
Hier müssen verschiedene volkswirtschaftliche Größen getrennt bleiben:
income
consumption
expenditure
saving
financial assets
liabilities
net wealth

Besonders wichtig:
Saving
≠
Bank Deposits
≠
Net Wealth

Eine korrekte Forschungsplattform speichert deshalb die Fachdefinition jeder
Kennzahl zusammen mit Quelle und Methodik.

40. Staatsfinanzen
Der Government Layer enthält beispielsweise:
tax revenue
social contributions
other revenue
government expenditure
investment
interest

deficit/surplus
public debt
assets
liabilities

Daraus können Zeitreihen entstehen:
DAY*
WEEK*
MONTH
QUARTER
YEAR

wobei DAY und WEEK nur dann verwendet werden sollten, wenn die Quelle oder eine
wissenschaftlich vertretbare Ableitung diese Auflösung tatsächlich unterstützt.

41. Finanzgraph
Der Finanzbereich kann als Graph dargestellt werden:
HOUSEHOLD
│
├── income
├── consumption
├── saving
└── debt
│
▼
BANKING
│
├── deposits
├── credit
└── payments
│
▼
MARKETS
│
├── equities
├── bonds
├── derivatives
└── FX
│
▼
GOVERNMENT
│
├── revenue
├── spending
└── debt

42. Physische Wirtschaftskette
Die Finanzwelt kann anschließend mit dem physischen Ressourcengraph verbunden
werden.
Beispiel:
MINE
↓
RAW MATERIAL
↓
FACTORY
↓
PRODUCT
↓
LOGISTICS
↓
RETAIL
↓
PURCHASE
↓
PAYMENT
↓
BANK
↓
FINANCIAL SYSTEM

Damit wird eine wirtschaftliche Wertschöpfungskette technisch modellierbar.

43. Umwelt-/Wirtschaftskopplung
Die physische Ebene kann ebenfalls verbunden werden:
MINE
↓
MATERIAL
↓
PRODUCTION
↓
ENERGY
↓
EMISSION
↓
ATMOSPHERE

Parallel:
PRODUCT
↓
SALES
↓
CONSUMPTION
↓
REVENUE
↓
COMPANY
↓
FINANCIAL MARKET

Dadurch können Umwelt- und Wirtschaftsindikatoren in einem gemeinsamen
Datenraum untersucht werden.
Eine solche Verbindung ist jedoch zunächst eine analytische Relation, kein Beweis
einer kausalen Wirkung.

44. Cosmic Layer
Der gleiche Mechanismus funktioniert für astronomische Beobachtungen.
TELESCOPE
↓
INSTRUMENT
↓
OBSERVATION
↓
IMAGE / SPECTRUM / LIGHT CURVE
↓
SOURCE
↓
OBJECT
↓
CATALOG
↓
ARCHIVE

Ein astronomisches Objekt kann gleichzeitig:
• in Gaia auftauchen,
• von Hubble beobachtet werden,

• von JWST beobachtet werden,
• in einem X-Ray-Katalog erscheinen,
• ein Radio-Gegenstück besitzen,
• in wissenschaftlichen Publikationen beschrieben werden.

45. Kosmische Zeit
Astronomische Datensätze benötigen mehrere Zeitsysteme:
Human observation date
UTC
Julian Date
Cosmic age
Lookback time
Emission epoch
Redshift

Dadurch können Beobachtungen korrekt eingeordnet werden.
Beispielsweise kann eine JWST-Beobachtung im menschlichen Kalenderjahr 2026
stattfinden, während das beobachtete Licht aus einer kosmischen Epoche stammt, in
der das Universum nur einige hundert Millionen Jahre alt war.

46. First Observation Registry
Besonders wichtig ist eine eigene historische Registry:
FIRST_KNOWN
FIRST_RECORDED
FIRST_DIRECTLY_OBSERVED
FIRST_ARCHIVED
FIRST_DIGITIZED
FIRST_AVAILABLE
FIRST_ACQUIRED

Beispiel:

historical photographic plate
→ first recorded
digital scan
→ first digitized
research archive
→ first available
own system
→ first acquired

Dadurch kann eine historische Datenquelle übernommen werden, ohne
vorzutäuschen, das eigene System habe sie bereits zum ursprünglichen Zeitpunkt
beobachtet.

47. Cosmological Beginning vs. Human
Calendar
Der Big Bang wird im System nicht als „Jahr 1“ eines zivilen Kalenders modelliert.
Stattdessen:
COSMIC TIME

und:
HUMAN CALENDAR TIME

bleiben getrennte Zeitdomänen.
Das System kann beide über einen gemeinsamen Beobachtungsdatensatz verbinden.

48. Mosaik als universelle
Forschungsoberfläche
Das endgültige Mosaik kann damit beispielsweise folgende Ebenen enthalten:

COSMOS
EARTH
ATMOSPHERE
WATER
GEOLOGY
INFRASTRUCTURE
MOBILITY
INTERNET
COMPUTE
STORAGE
MEDIA
SOFTWARE
AI
FINANCE
CRYPTO
BIOLOGY
ENERGY
MATERIAL

Jede Domäne verwendet dieselben Grundachsen:
ENTITY
TIME
SPACE
METRIC
SOURCE
PROVENANCE
RELATION

49. Cross-Domain Query Model
Eine Suchanfrage kann dadurch mehrere Domänen gleichzeitig adressieren.
Beispielsweise:
Finde Regionen,
in denen
nighttime light intensity
+
electricity demand
+
road traffic
+
air pollution

im gleichen Monatszeitraum
signifikant verändert wurden.

Oder:
Finde Flugzeuge,
die während eines Zeitfensters
in einer Region beobachtet wurden,
in der gleichzeitig
bestimmte Wetterund Flughafenparameter
vorlagen.

Oder:
Finde Softwarekomponenten,
deren Abhängigkeiten,
MCP-Verbindungen,
Datensätze und Ausführungsereignisse
innerhalb eines definierten Zeitraums
verändert wurden.

50. Kein universeller „Wahrheitswert“
Ein solches System darf nicht so tun, als gäbe es für jede Größe eine einzige objektive
Zahl.
Stattdessen:
VALUE
SOURCE
METHOD
TIME
COVERAGE
UNCERTAINTY
CONFIDENCE

Beispiel:
aircraft_observed = 12,421

bedeutet:

12.421 beobachtete Objekte innerhalb der angegebenen Quelle, Region und
Zeit.
Es bedeutet nicht automatisch:
12.421 Flugzeuge existieren weltweit.

51. Beobachtete Population vs.
Gesamtpopulation
Das System führt daher getrennt:
KNOWN_COUNT
OBSERVED_COUNT
ESTIMATED_COUNT
REGISTERED_COUNT
ACTIVE_COUNT

Das ist für:
• Fahrzeuge
• Flugzeuge
• Schiffe
• Computer
• Internet Hosts
• Hotelgäste
• Lichtquellen
• Tiere
• industrielle Anlagen
besonders wichtig.

52. Datenqualität
Jede Observation kann eine Qualitätsbeschreibung erhalten:
source_quality
measurement_quality
spatial_accuracy
temporal_accuracy
coverage
uncertainty
completeness
freshness

Dadurch können spätere Analysen beispielsweise nur Daten oberhalb eines
bestimmten Qualitätsniveaus verwenden.

53. Aktualität / Freshness
Für einen Live-orientierten Index ist freshness eine eigene Kennzahl.
Beispielsweise:
LIVE
< 1 min old
NEAR_REAL_TIME
1–15 min
RECENT
15 min–24 h
STALE
> 24 h

Die konkreten Grenzen können je nach Datenklasse angepasst werden.

54. Research Lineage
Jeder Wert sollte eine vollständige Lineage besitzen:
RESULT
↓
ANALYSIS RUN
↓
FUNCTION / MODEL
↓
OBSERVATION
↓
EVIDENCE
↓
SOURCE
↓
URL/API/DATASET

Damit ist das System auditierbar.

55. Reproduzierbarkeit
Eine Analyse sollte zusammen mit:
input snapshot
algorithm version
parameter set
software version
data version
execution timestamp
output hash

gespeichert werden.
Damit kann dieselbe Analyse später erneut durchgeführt und mit einem früheren
Ergebnis verglichen werden.

56. Immutable Research + Mutable
Index
Das System besitzt dadurch zwei unterschiedliche Charaktere:

IMMUTABLE
Evidence
Snapshots
Hashes
Source records
Research runs

und:
REBUILDABLE
Search index
Aggregations
Mosaics
Derived metrics
Views
Rankings

Wenn ein Index beschädigt wird, kann er aus der Evidence-Ebene erneut aufgebaut
werden.

57. Das ist der wesentliche
Architekturvorteil
Die Daten müssen nicht mehrfach als unabhängige Wahrheiten gespeichert werden.
Ein Rohdatensatz wird einmal als Evidence verwahrt.
Darüber entstehen:
Entity View
Time View
Spatial View
Domain View
Mosaic View
Search View
Analytical View
Financial View

58. Gesamtmodell
Das gesamte System lässt sich schließlich auf neun Primärobjekte reduzieren:
SOURCE
EVIDENCE
ENTITY
OBSERVATION
EVENT
RELATION
METRIC
TIME
SPACE

Darüber existieren:
INDEX
MOSAIC
ANALYSIS
REPORT

59. Universelles Datenmodell
Die abstrakte Beziehung lautet:
SOURCE
↓
EVIDENCE
↓
OBSERVATION
↓
ENTITY
↓
RELATION
↓
TIME + SPACE
↓
MOSAIC
↓
ANALYSIS
↓
INDICATOR

Das ist die Kernformel des gesamten Systems.

60. Signalform des Systems
Für zeitabhängige Daten kann zusätzlich gelten:
OBSERVATION
↓
TIME SERIES
↓
SIGNAL
↓
SPECTRUM
↓
FEATURES
↓
CORRELATION
↓
INDICATOR

Dieser Weg ist besonders relevant für:
• Akustik
• Seismik
• Luftdruck
• Ozeanwellen
• Licht
• Energie
• Netzwerktraffic
• Transaktionen
• Marktaktivität
• Mediennutzung

61. Finanzindikatoren aus dem Mosaik
Ein Finanzindikator darf nicht unmittelbar aus beliebigen Rohdaten „magisch“
erzeugt werden.
Stattdessen:
RAW SOURCES
↓
OBSERVATIONS
↓
NORMALIZATION
↓
FEATURE ENGINEERING
↓
STATISTICAL MODEL
↓
INDICATOR
↓
VALIDATION

Beispiele für Features:
trend
volatility
seasonality
correlation
frequency component
growth rate
anomaly score
moving average
change point

62. Beispiel eines möglichen
Weltindikators
Eine mögliche Forschungsgröße könnte sein:
GLOBAL INFRASTRUCTURE ACTIVITY INDEX

aus:
electricity

internet activity
transport
shipping
aviation
industrial activity
data center activity

Ein anderer:
GLOBAL ENVIRONMENTAL STATE INDEX

aus:
air
water
noise
light
land cover
forest
emissions
weather

Ein anderer:
GLOBAL DIGITAL ACTIVITY INDEX

aus:
hosts
services
traffic
cloud
software
API activity
AI activity

Diese Namen bezeichnen abgeleitete Forschungsindikatoren, nicht bereits
existierende offizielle Weltkennzahlen.

63. Wissenschaftliche Validierung
Jeder neue Indikator benötigt:

Definition
Input Variables
Source Set
Sampling
Normalization
Formula
Uncertainty
Sensitivity
Validation
Limitations
Version

Dadurch kann ein Dritter nachvollziehen, wie der Indikator entstanden ist.

64. Datenschutzarchitektur
Das System soll nach dem Prinzip arbeiten:
RESOURCE EXISTS
≠
RESOURCE CONTENT IS INSPECTED

Bei privaten oder geschützten Bereichen sollen nur zulässige aggregierte
Informationen verwendet werden.
Beispielsweise:
10.000 active devices

kann eine zulässige aggregierte Kennzahl sein.
Dagegen:
private file content
private account transaction
personal medical record
private communication

gehört nicht in einen solchen öffentlichen Forschungsindex.

65. Lizenz- und Nutzungsmodell
Eine Quelle sollte immer zusammen mit ihrer Lizenz gespeichert werden.
Mögliche Zustände:
PUBLIC
OPEN
ATTRIBUTION_REQUIRED
NON_COMMERCIAL
LICENSED
RESTRICTED
REFERENCE_ONLY

Der Index muss technisch zwischen:
DATA STORED
DATA CACHED
DATA REFERENCED
DATA DERIVED

unterscheiden.
Dadurch kann eine geschützte Quelle beispielsweise nur als Metadaten-/ReferenceLayer integriert werden.

66. Zielarchitektur des Speichers
Eine mögliche technische Aufteilung:
OBJECT STORAGE
→ Evidence / raw / archive
RELATIONAL + SPATIAL DATABASE
→ Entities / metadata / geography
TIME-SERIES STORAGE
→ telemetry / high-frequency measurements
SEARCH ENGINE
→ full text / faceted search
GRAPH LAYER
→ relations / traversal

ANALYTICAL STORAGE
→ large-scale aggregates
VECTOR LAYER
→ semantic similarity

Die konkrete Produktauswahl ist eine spätere Implementierungsentscheidung.

67. Speicherprinzip
Das System soll nicht acht Kopien derselben Datei anlegen, nur weil sie in:
• Tagesindex
• Monatsindex
• Jahresindex
• Spatial Index
• Domain Index
auftaucht.
Stattdessen:
ONE EVIDENCE OBJECT
+
MANY INDEX REFERENCES

Dies reduziert Redundanz und erhält trotzdem flexible Suchbarkeit.

68. Automatischer Lifecycle
Der gesamte Prozess kann autonom ablaufen:
1. Source discovered
2. Source registered

3. Schedule determined
4. Source checked
5. Snapshot acquired
6. Hash generated
7. Evidence stored
8. Data validated
9. Observation extracted
10. Entities updated
11. Relations updated
12. Temporal index updated
13. Spatial index updated
14. Mosaic rebuilt
15. Change report generated
16. Research documentation generated
17. Notification emitted

Fehler werden als eigene Ereignisse gespeichert.

69. Endgültige Gesamtform
GLOBAL RESEARCH MOSAIC
│
┌───────────────────┼───────────────────┐
│
│
│
COSMOS
EARTH
DIGITAL
│
│
│
astronomy
environment
internet
radiation
water
software
galaxies
air
APIs
planets
geology
MCP
stars
infrastructure
AI
│
│
│
└───────────────────┼───────────────────┘
│
ECONOMY
│
finance / trade
banking / markets
products / purchases
companies / government
│
▼
TIME + SPACE
│
SIGNAL LAYER
│
FREQUENCY / PHASE /
PERIODICITY / TRENDS
│
▼
ANALYTICS

│
▼
INDICATORS

70. Die zentrale wissenschaftliche
Aussage
Das vorgeschlagene System behauptet nicht, dass alle Daten der Welt vollständig
verfügbar oder beobachtbar sind.
Es behauptet vielmehr:
Heterogene wissenschaftliche, technische, wirtschaftliche und
infrastrukturelle Informationsquellen können in einem gemeinsamen,
versionierten, quellengebundenen und räumlich-zeitlichen Datenmodell
organisiert werden, ohne ihre ursprüngliche Herkunft oder ihre
unterschiedlichen Messqualitäten zu verlieren.
Damit wird eine technische Grundlage geschaffen, auf der:
• historische Forschung,
• Cross-Domain-Analyse,
• Zeitreihenanalyse,
• räumliche Analyse,
• Spektralanalyse,
• Netzwerk-/Graphanalyse,
• Mosaikdarstellung,
• Benchmarking,
• Monitoring,

• Änderungsverfolgung
und daraus abgeleitete Indikatoren möglich werden.

71. Forschungsziel
Das langfristige Ziel besteht in einem:

GLOBAL SPATIO-TEMPORAL RESEARCH & RESOURCE
MOSAIC
mit den Eigenschaften:
Historical
Versioned
Provenance-aware
Spatial
Temporal
Multi-domain
Searchable
Graph-based
Signal-aware
Reproducible
Privacy-aware
License-aware
Automatically maintained

Der zentrale Datenfluss lautet:
Source→Evidence→Observation→Entity→Relation→Time→Space→Mosaic→Analysis→I
ndicator\boxed{ Source \rightarrow Evidence \rightarrow Observation \rightarrow
Entity \rightarrow Relation \rightarrow Time \rightarrow Space \rightarrow Mosaic
\rightarrow Analysis \rightarrow Indicator }
und der wissenschaftliche Rückweg lautet:
Indicator→Analysis→Observation→Evidence→Source\boxed{ Indicator \rightarrow
Analysis \rightarrow Observation \rightarrow Evidence \rightarrow Source }
Damit ist jede abgeleitete Aussage grundsätzlich wieder auf ihre ursprüngliche
Datengrundlage zurückführbar.

72. Schluss
Die wesentliche Innovation dieses Konzeptes liegt nicht darin, möglichst viele
Datenquellen zu kopieren.
Die Innovation liegt in der gemeinsamen semantischen, temporalen, räumlichen
und provenance-basierten Struktur, durch die sehr unterschiedliche
Informationswelten zusammengeführt werden können.
Eine Galaxie, ein Flugzeug, eine Eisenbahnstrecke, eine IP-Adresse, eine Funktion im
Quellcode, ein Musikstück, ein Token, ein Hotel, ein Stromverbrauchswert, eine
seismische Messung oder ein staatlicher Finanzindikator sind fachlich vollkommen
unterschiedliche Dinge.
Auf der Metaebene besitzen sie jedoch Gemeinsamkeiten:
WHAT?
WHEN?
WHERE?
HOW MEASURED?
FROM WHICH SOURCE?
IN WHICH VERSION?
WITH WHICH UNCERTAINTY?
RELATED TO WHAT?

Genau diese gemeinsame Metaebene bildet die Grundlage des vorgeschlagenen
Global Research Mosaic.
Das System wird damit zu einer historischen Forschungs- und
Beobachtungsinfrastruktur, in der Daten nicht nur gespeichert, sondern in ihrer
Entwicklung, Beziehung, Herkunft, räumlichen Verteilung und zeitlichen Struktur
nachvollziehbar gemacht werden.
Die daraus erzeugten Frequenz-, Resonanz-, Wirtschafts- und Finanzindikatoren sind
dabei ausdrücklich als analytische Modelle zu behandeln. Eine beobachtete
Korrelation oder eine symbolische Referenzfrequenz ist nicht automatisch eine
fundamentale physikalische Gesetzmäßigkeit. Die Architektur erlaubt jedoch, solche
Hypothesen reproduzierbar zu formulieren, zu messen und gegen Daten zu testen.
Ende des technischen Konzeptpapiers.

Ich habe eine klare Management-Zusammenfassung direkt nach dem Abstract
ergänzt und den restlichen Aufbau unverändert gelassen.

Global Spatio-Temporal Research &
Resource Mosaic
Ein historisches, quellengebundenes, räumlichzeitliches Forschungs-, Beobachtungs-, Ressourcenund Signalanalysesystem für physische, digitale,
wissenschaftliche und ökonomische Daten
Konzeptpapier / Technical Research Paper
Autor: Daniel Pohl
Status: Konzept / Forschungs- und Architekturrahmen
Zweck: Beschreibung einer technischen Gesamtarchitektur ohne
Implementierungscode

1. Abstract
Dieses Konzept beschreibt eine Forschungsinfrastruktur zur langfristigen Erfassung,
Archivierung, Indexierung, zeitlichen und räumlichen Zuordnung sowie
fachübergreifenden Analyse heterogener Datenquellen.
Das System ist nicht als klassischer Web-Crawler konzipiert. Es soll vielmehr bekannte
und wissenschaftlich bzw. institutionell zugängliche Quellen — beispielsweise APIs,
Datensätze, Archive, Datenkataloge, Messsysteme, wissenschaftliche Repositorien,
historische Aufzeichnungen und strukturierte Dateien — gezielt erfassen und deren
Zustände historisch nachvollziehbar speichern.
Der zentrale Grundgedanke lautet:
Quelle → Evidenz → Beobachtung → Entität → Beziehung → Zeit → Raum →
Mosaik → Analyse

Dabei wird die ursprüngliche Quelle unverändert bzw. unverfälscht als Evidence
Layer erhalten. Alle Normalisierungen, Ableitungen, Aggregationen, statistischen
Kennzahlen und Frequenzanalysen werden davon getrennt gespeichert.
Das System soll Daten aus sehr unterschiedlichen Domänen in einer gemeinsamen
Forschungsstruktur abbilden können. Hierzu gehören unter anderem:
• Astronomie und Kosmologie
• Erde und Umwelt
• Atmosphäre und Wasser
• Geologie und Seismik
• Infrastruktur
• Verkehr und Mobilität
• Internet und digitale Infrastruktur
• Storage und Compute
• Software und Quellcode
• APIs, Connectoren, MCP-Server und Skills
• Radio, Fernsehen, Musik und Video
• Unternehmen und Produkte
• Finanzmärkte und Banken
• Kryptowährungen und digitale Assets
• Energie und Materialströme
Das eigentliche Ziel ist nicht die Herstellung einer vermeintlich vollständigen Kopie
der Welt, sondern eine historisch nachvollziehbare Beobachtungs- und

Beziehungsstruktur, die offenlegt, welche Information aus welcher Quelle zu
welchem Zeitpunkt mit welcher Auflösung, Methodik und Unsicherheit vorliegt.

2. Management-Zusammenfassung
2.1 Zielbild
Das Vorhaben entwickelt eine gemeinsame Forschungsinfrastruktur für sehr
unterschiedliche Informationswelten. Sie soll nicht „alles kopieren“, sondern
beobachtbare, veröffentlichte und rechtmäßig zugängliche Informationen in
einer gemeinsamen, historisch nachvollziehbaren Struktur organisieren.
Das Zielbild ist ein:

Global Spatio-Temporal Research &
Resource Mosaic
ein mehrdimensionales Forschungs-Mosaik, das Informationen über Objekte,
Ereignisse, Messungen, Ressourcen, Beziehungen und Zustände über Raum und
Zeit miteinander verbindet.

2.2 Welches Problem wird gelöst?
Heute liegen Daten in voneinander getrennten Systemen vor:
Astronomie
→ Teleskope / Kataloge / Archive
Umwelt
→ Satelliten / Sensoren / Messnetze
Internet
→ IP / DNS / BGP / IXPs
Software
→ Repositories / Pakete / Dependencies
Medien
→ Radio / TV / Musik / Video
Wirtschaft
→ Unternehmen / Handel / Banken
Finanzen
→ Börsen / Zahlungsverkehr / Märkte
Infrastruktur → Verkehr / Energie / Datacenter

Diese Systeme unterscheiden sich bei:

• Identifikatoren
• Zeitformaten
• räumlichen Referenzen
• Datenmodellen
• Auflösungen
• Versionierungen
• Lizenzbedingungen
• Messmethoden
• Provenienz
Das zentrale Problem ist daher Datenfragmentierung, nicht fehlende Datenmenge.

2.3 Die vorgeschlagene Lösung
Die Lösung besteht aus einer übergeordneten Metaarchitektur:
SOURCE
↓
EVIDENCE
↓
OBSERVATION
↓
ENTITY
↓
RELATION
↓
TIME + SPACE
↓
MOSAIC
↓
ANALYSIS
↓
INDICATOR

Dadurch können unterschiedliche Datenquellen denselben grundlegenden
Strukturprinzipien folgen, ohne ihre fachspezifischen Eigenschaften zu verlieren.

2.4 Historische Nachvollziehbarkeit ist ein
Kernmerkmal
Das System speichert nicht nur den aktuellen Zustand.
Es bewahrt:
FIRST KNOWN
FIRST RECORDED
FIRST OBSERVED
FIRST PUBLISHED
FIRST ARCHIVED
FIRST DIGITIZED
FIRST ACQUIRED
LAST KNOWN

Damit kann beispielsweise unterschieden werden zwischen:
Wann wurde eine Information ursprünglich veröffentlicht?
und:
Wann wurde sie erstmals in das eigene Forschungssystem übernommen?
Das verhindert falsche historische Aussagen und ermöglicht eine belastbare Zeitreise
durch Datenbestände.

2.5 Originaldaten und Ableitungen werden strikt
getrennt
Vier Ebenen sind fundamental:
RAW
OBSERVED
DERIVED
ESTIMATED / MODELED

Damit ist klar, ob ein Wert:
• direkt aus einer Quelle stammt,
• eine Messung darstellt,
• mathematisch berechnet wurde,
• oder aus einem Modell bzw. einer Schätzung stammt.
Diese Trennung ist Voraussetzung für wissenschaftliche Reproduzierbarkeit.

2.6 Zeit wird als eigene Dimension behandelt
Das System unterstützt unterschiedliche zeitliche Auflösungen:
millisecond
second
minute
hour
day
week
month
quarter
year

Zusätzlich werden wissenschaftliche und astronomische Zeitsysteme berücksichtigt.
Wichtig ist dabei:
Es wird keine künstliche Genauigkeit erzeugt.
Ein Jahreswert bleibt ein Jahreswert. Eine Millisekundenmessung kann dagegen auf
Millisekundenebene gespeichert werden.
Über der ursprünglichen Auflösung entstehen aggregierte Ansichten.

2.7 Raum wird mit Zeit kombiniert
Jede geeignete Beobachtung kann räumlich referenziert werden:
World
Continent
Country
Region
City
Grid Cell
Latitude / Longitude
Elevation
Depth
Geometry

Dadurch entsteht eine gemeinsame räumlich-zeitliche Struktur.
Beispielsweise kann dieselbe Zelle gleichzeitig Informationen zu:
• Luft
• Wasser
• Licht
• Verkehr
• Flugzeugen
• Schiffen
• Energie
• Internet
• Lärm
• Wetter
enthalten.

2.8 Das Mosaik ist keine einfache Karte
Das Mosaik ist multidimensional.
Vereinfacht:
M=(x,y,z,t,d,e,m)M=(x,y,z,t,d,e,m)
und bei spektralen Daten zusätzlich:
M=(x,y,z,t,λ,d,e,m)M=(x,y,z,t,\lambda,d,e,m)
Damit können Raum, Zeit, Domäne, Entität, Messgröße und gegebenenfalls
Wellenlänge gemeinsam betrachtet werden.
Das ermöglicht Cross-Domain Research.

2.9 Cross-Domain-Analyse
Der besondere Mehrwert entsteht durch Beziehungen zwischen vorher getrennten
Welten.
Beispielsweise:
MINE
↓
RAW MATERIAL
↓
FACTORY
↓
PRODUCT
↓
LOGISTICS
↓
RETAIL
↓
PURCHASE
↓
PAYMENT
↓
BANK

Parallel:
MINE
↓
ENERGY

↓
EMISSIONS
↓
ATMOSPHERE

Oder:
AIRCRAFT
↓
AIRPORT
↓
FIBER
↓
DATACENTER
↓
NETWORK

Die Infrastruktur schafft damit eine gemeinsame Forschungsbasis für physische,
digitale und ökonomische Zusammenhänge.

2.10 Automatische Aktualisierung
Quellen werden nicht manuell als einfache Listen gepflegt.
Jede Quelle erhält einen eigenen Aktualisierungsvertrag:
DELTA API
ETAG / LAST-MODIFIED
VERSION CHECK
HASH CHECK
SNAPSHOT
RELEASE-BASED

Ein Scheduler entscheidet anhand der Quellenregeln, wann eine erneute Erfassung
notwendig ist.
Der Ablauf lautet:
CHECK
↓
ACQUIRE
↓
HASH
↓
VERIFY
↓

DIFF
↓
INDEX
↓
MOSAIC
↓
DOCUMENT
↓
NOTIFY

2.11 Automatische Dokumentation
Jeder Verarbeitungslauf erzeugt maschinen- und menschenlesbare Dokumentation.
Beispielsweise:
Research Run
Source Report
Snapshot Manifest
Change Report
Validation Report
Index Report
Mosaic Report
Error Report

Damit wird nicht nur der Datenbestand gepflegt, sondern auch die Entwicklung des
Forschungssystems selbst dokumentiert.

2.12 Benachrichtigungen
Änderungen können automatisch signalisiert werden:
SOURCE UPDATED
INDEX UPDATED
MOSAIC UPDATED
SCHEMA CHANGED
SOURCE ERROR

Unter Linux kann hierfür der Desktop-Notification-Mechanismus verwendet werden.
Die Benachrichtigung ist dabei nur das Signal. Die vollständige Information bleibt im
Forschungsjournal.

2.13 Software und Forschungsfunktionen werden
selbst indexiert
Auch Analysefunktionen sind Forschungsobjekte.
Beispielsweise:
Function/empirical_analysis_flightradar24
Function/build_orchestrator
Function/detect_objects
Function/evidence_matrix
Function/telemetry_pipeline
Function/build_index

Diese erhalten eigene Identitäten, Versionen, Abhängigkeiten, Eingaben, Ausgaben
und Ausführungshistorien.
Damit entsteht ein:

Research Execution Graph
SOURCE
↓
DATASET
↓
FILE
↓
FUNCTION
↓
EXECUTION
↓
RESULT
↓
INDEX
↓
MOSAIC

2.14 Signal- und Frequenzanalyse
Zeitabhängige Daten können als Signale betrachtet werden:
x(t)x(t)
und hinsichtlich ihrer Frequenzstruktur untersucht werden.

Mögliche Anwendungsbereiche:
• Akustik
• Seismik
• Infraschall
• Ozeanwellen
• Luftdruck
• Energie
• Netzwerkverkehr
• Transaktionsvolumen
• Marktaktivität
• Medienaktivität
Die Frequenzanalyse wird dabei als mathematische Analyse zeitabhängiger
Messwerte behandelt.
Korrelation, Resonanz oder Synchronisation werden als zu untersuchende
Eigenschaften betrachtet und nicht ohne Nachweis als gemeinsame physikalische
Ursache interpretiert.

2.15 Finanz- und Wirtschaftsintegration
Das System kann aggregierte Finanz- und Wirtschaftsdaten integrieren:
BANKING
PAYMENTS
STOCK EXCHANGES
BONDS
DERIVATIVES
FX
CRYPTO

RETAIL
HOUSEHOLDS
COMPANIES
GOVERNMENT
TRADE

Daraus können beispielsweise entstehen:
transaction count
transaction value
payment volume
market volume
turnover
income
consumption
saving
debt
government revenue
government expenditure

Diese Werte bleiben an ihre Quelle, Definition, Methodik und Zeitauflösung
gebunden.

2.16 Datenschutz
Das System ist ausdrücklich nicht als Instrument zum Eindringen in private
Datenbestände gedacht.
Der zentrale Grundsatz lautet:

Resource existence ≠ resource content
inspection
Wo nur aggregierte oder anonymisierte Informationen verfügbar bzw. zulässig sind,
wird ausschließlich diese Ebene verwendet.
Individuelle:
• Kontobewegungen
• persönliche Dateien

• private Kommunikation
• medizinische Informationen
• private Aktivitätsprofile
gehören nicht in den allgemeinen Forschungsindex.

2.17 Technische Resilienz
Ein wesentliches Ziel ist die Trennung zwischen:

Immutable Layer
Evidence
Snapshots
Hashes
Source Records
Research Runs

und:

Rebuildable Layer
Search Index
Aggregations
Mosaics
Derived Metrics
Views
Rankings

Fällt ein Such- oder Analyseindex aus, kann er aus der Evidence-Schicht rekonstruiert
werden.

2.18 Erwarteter Nutzen
Das System ermöglicht unter anderem:

Historische Forschung:
Entwicklung einer Quelle oder eines Objekts über Jahre oder Jahrzehnte.
Cross-Domain Research:
Gemeinsame Analyse von bislang getrennten Datenwelten.
Provenienz:
Jeder Wert kann auf seine Herkunft zurückgeführt werden.
Reproduzierbarkeit:
Analysen können mit exakt definierten Datenständen wiederholt werden.
Monitoring:
Automatische Überwachung aktueller Datenquellen.
Mosaikdarstellung:
Raum, Zeit und Fachdomänen können gemeinsam visualisiert und analysiert werden.
Indikatorenbildung:
Abgeleitete Kennzahlen können transparent und versioniert erzeugt werden.

2.19 Was das System nicht behauptet
Das Projekt behauptet nicht:
• dass sämtliche Daten der Welt öffentlich verfügbar sind,
• dass jede physische Ressource exakt gezählt werden kann,
• dass beobachtete Populationen Gesamtpopulationen darstellen,
• dass jede Korrelation eine Kausalität beweist,
• dass modellierte Werte direkte Messungen sind,
• dass ein einziger Datensatz die gesamte Welt repräsentiert.
Stattdessen dokumentiert das System jeweils:

WHAT
WHEN
WHERE
SOURCE
METHOD
COVERAGE
RESOLUTION
UNCERTAINTY
PROVENANCE

2.20 Management-Fazit
Das Vorhaben ist am besten als Meta-Forschungsinfrastruktur zu verstehen.
Es kombiniert:
Data Archive
+
Knowledge Graph
+
Temporal Database
+
Spatial Data Infrastructure
+
Search Engine
+
Mosaic Engine
+
Telemetry / Signal Layer
+
Research Lineage
+
Automated Source Monitoring

Der Kernvorteil liegt nicht darin, mehr Daten als andere Systeme zu besitzen.
Der Kernvorteil liegt darin, dass heterogene Datenquellen in einer gemeinsamen
historischen, räumlichen, zeitlichen und provenance-basierten Struktur
miteinander vergleichbar werden, ohne ihre unterschiedlichen wissenschaftlichen
Bedeutungen zu verlieren.
Das langfristige Ziel ist damit eine Forschungsplattform, die von:
historischen Beobachtungen

über
aktuelle Messungen
bis zu
zukünftigen und geplanten Datenquellen
reicht und daraus ein ständig aktualisierbares, nachvollziehbares Global Research
Mosaic erzeugt.

3. Ausgangsproblem
Heute existieren gewaltige Mengen spezialisierter Informationssysteme.
Einige katalogisieren Sterne, andere Flugzeuge, andere Schiffe, andere IP-Adressen,
Datenbanken, Softwarepakete, Unternehmen, Aktien, Produkte, Umweltmessungen,
Radio- und TV-Sender oder Satellitendaten.
Diese Systeme besitzen jedoch typischerweise:
• unterschiedliche IDs,
• unterschiedliche Datenmodelle,
• unterschiedliche Zeitauflösungen,
• unterschiedliche räumliche Referenzen,
• unterschiedliche Definitionen,
• unterschiedliche Aktualisierungszyklen,
• unterschiedliche Lizenzbedingungen,
• unterschiedliche Provenienzmodelle.
Dadurch entsteht das Problem der Fragmentierung.

Ein Sternkatalog kennt beispielsweise astronomische Koordinaten. Ein Teleskoparchiv
kennt eine Beobachtung. Ein Spektraldatensatz enthält Messwerte. Ein
wissenschaftlicher Artikel interpretiert diese Daten. Diese Objekte stehen aber häufig
nicht in einer einheitlichen übergeordneten Forschungsstruktur.
Dasselbe Problem existiert außerhalb der Astronomie:
Ein Flugzeug ist eine physische Entität.
Ein ADS-B-Signal ist eine Beobachtung.
Ein Flughafen ist eine Infrastrukturentität.
Ein Flug ist ein Ereignis.
Eine Fluggesellschaft ist eine Organisation.
Ein Datensatz ist eine Quelle.
Ein API-Aufruf ist ein technischer Zugriff.
Eine universelle Forschungsarchitektur muss deshalb zwischen Objekt,
Beobachtung, Ereignis, Quelle und Ableitung unterscheiden.

4. Grundprinzip
Das System basiert auf sechs Primärprinzipien.

4.1 Provenienz
Jede Information muss auf ihre Quelle zurückführbar sein.

4.2 Unveränderlichkeit der Evidence
Originale Forschungsdaten werden nicht durch spätere Normalisierung
überschrieben.

4.3 Zeitliche Versionierung
Jeder Datenzustand kann historisch rekonstruiert werden.

4.4 Räumliche Referenzierung
Daten können auf globale Regionen, Länder, Städte, Raster, Koordinaten, Höhen und
Tiefen referenziert werden.

4.5 Semantische Trennung
Beobachtung, Berechnung, Modellierung und Schätzung werden nicht miteinander
vermischt.

4.6 Cross-Domain-Verknüpfung
Unterschiedliche Domänen können über gemeinsame Entitäten, Relationen, Zeit und
Raum miteinander verbunden werden.

5. Forschungsarchitektur
Die Gesamtarchitektur besteht aus folgenden Schichten:
SOURCE REGISTRY
↓
ACQUISITION
↓
EVIDENCE ARCHIVE
↓
PARSING / VALIDATION
↓
OBSERVATION MODEL
↓
ENTITY MODEL
↓
RELATION GRAPH
↓
TEMPORAL INDEX
↓
SPATIAL INDEX
↓
MOSAIC ENGINE
↓
SEARCH / ANALYTICS
↓
SIGNAL / FREQUENCY ANALYSIS
↓
DOMAIN INDICATORS

Die einzelnen Schichten haben unterschiedliche Verantwortlichkeiten.

6. Source Registry
Jede bekannte Datenquelle wird zunächst als Source Entity registriert.
Ein Source Record sollte mindestens enthalten:
Feld
Bedeutung
Source ID
eindeutige Quellenidentität
Name
Name der Quelle
Publisher
Herausgeber
Source Type
API, Dataset, Archive, Repository etc.
Canonical URL
kanonische Adresse
Endpoint
ggf. API-Endpunkt
License
Nutzungsrecht
Update Policy
erwarteter Aktualisierungszyklus
Historical Coverage historische Abdeckung
Geographic Coverageräumliche Abdeckung
Temporal Resolution zeitliche Auflösung
Status
aktiv, archiviert, beendet etc.
First Known Date
frühester bekannter Datenstand
Provenance
Herkunftsinformation
Die Source Registry beantwortet damit:
Was ist die Quelle?
Sie beantwortet noch nicht:
Welche Daten wurden zu einem bestimmten Zeitpunkt tatsächlich
übernommen?
Dafür wird die Evidence-Schicht benötigt.

7. Evidence Layer
Der Evidence Layer bildet den unveränderten oder möglichst originalgetreuen
Zustand einer erfassten Quelle ab.

Ein Evidence Object kann sein:
• JSON
• XML
• CSV
• Parquet
• Datenbankexport
• PDF
• Bild
• Audio
• Video
• Spektraldaten
• Messzeitreihe
• Archivdatei
• API-Antwort
• Metadatensatz
Jeder Snapshot erhält:
• Evidence ID
• Source ID
• Retrieval Timestamp
• Original URL

• Dateigröße
• Medientyp
• Hash
• Versionsinformation
• ggf. digitale Signatur
• Archivpfad
• Erfassungsstatus
Der Evidence Layer stellt damit die Frage:
Was lag zu diesem Zeitpunkt tatsächlich vor?

8. Hashing und Integrität
Jede gespeicherte Datei bzw. jeder geeignete Datenblob sollte einen
kryptografischen Fingerabdruck erhalten.
Beispielhaft:
• SHA-256
• BLAKE3
Dadurch können folgende Fälle unterschieden werden:
gleiche URL
+ gleicher Hash
= gleicher Inhalt

oder:
gleiche URL
+ anderer Hash

= neuer Datenstand

oder:
verschiedene URLs
+ gleicher Hash
= möglicherweise identischer Dateninhalt

Die Quellreferenzen bleiben trotzdem separat erhalten.

9. URL- und File-History
URL und Datei sind zwei verschiedene Objekte.
Eine URL kann über Jahre denselben Namen behalten, während deren Inhalt
mehrfach ersetzt wird.
Daher:
URL
├── Snapshot A
├── Snapshot B
├── Snapshot C
└── Snapshot D

Analog:
FILE
├── Version 1
├── Version 2
├── Version 3
└── Version 4

Damit kann das System eine vollständige Content History erhalten.

10. Observation Layer
Aus der Evidence werden fachlich strukturierte Beobachtungen abgeleitet.
Beispiele:

temperature = 17.3 °C
aircraft_count = 421
sea_level = X mm
BPM = 128
stellar_flux = X

Eine Observation benötigt mindestens:
Observation ID
Entity ID
Metric ID
Value
Unit
Valid Time
Acquisition Time
Source ID
Evidence ID
Method
Quality
Uncertainty
Spatial Reference

11. Vier Wissensebenen
Das System unterscheidet explizit:

RAW
Originale Datenquelle.

OBSERVED
Direkt aus der Quelle übernommene bzw. gemessene Information.

DERIVED
Mathematisch oder statistisch aus vorhandenen Beobachtungen berechnete
Information.

ESTIMATED / MODELED
Schätzungen und modellbasierte Ergebnisse.
Beispiel:
RAW
→ satellite radiance
OBSERVED
→ measured radiance
DERIVED
→ illuminated-area indicator
ESTIMATED
→ estimated number of light sources

Damit ist immer nachvollziehbar, welchen epistemischen Status eine Aussage besitzt.

12. Zeitmodell
Das System erhält eine eigene mehrdimensionale Zeitontologie.
Die minimale Struktur besteht aus:
Human Calendar Time
UTC
TAI
Julian Date
Observation Time
Emission Time
Archive Time
Acquisition Time
Cosmological Time

Für jede Beobachtung werden nach Möglichkeit getrennt gespeichert:

• valid_from
• valid_to
• observed_at
• published_at
• retrieved_at
• first_seen
• last_seen
Dadurch wird eine bitemporale bzw. erweiterte temporale Modellierung möglich.

13. Zeitauflösung
Die Daten können unterschiedliche Auflösungen besitzen:
millisecond
second
minute
hour
day
week
month
quarter
year

Die zentrale Regel lautet:
Die ursprüngliche Datenauflösung wird niemals künstlich verfeinert.
Eine Quelle, die nur Jahresdaten liefert, wird als YEAR gekennzeichnet.
Eine Messquelle mit Millisekunden wird als MILLISECOND gespeichert.
Darüber können Aggregationen erzeugt werden.

14. Zeitaggregation
Die feinste vorhandene Zeitauflösung bildet die Rohbasis.
Darüber werden berechenbare Zeitansichten erstellt:
MILLISECOND
↓
SECOND
↓
MINUTE
↓
HOUR
↓
DAY
↓
WEEK
↓
MONTH
↓
QUARTER
↓
YEAR
↓
ALL TIME

Es handelt sich dabei nicht um acht unabhängige Datenwahrheiten.
Es handelt sich um:
eine Evidenzbasis + mehrere zeitliche Projektionen.

15. Spatial Index
Analog zur Zeit wird der Raum hierarchisch und zugleich flexibel adressierbar.
Mögliche Ebenen:
WORLD
CONTINENT
COUNTRY
STATE/PROVINCE
REGION
CITY
GRID

LAT/LON
ELEVATION
DEPTH
GEOMETRY

Zusätzlich können standardisierte Rasterreferenzen und räumliche Zellensysteme
verwendet werden.

16. Das globale Mosaik
Das Mosaik bildet die zentrale Cross-Domain-Schicht.
Eine Mosaic Cell besitzt beispielsweise:
Spatial Cell
Time Interval
Domain
Metrics
Entities
Sources
Quality
Provenance

Ein Mosaik-Tile kann beispielsweise bedeuten:
Germany
North Rhine-Westphalia
Grid Cell X
2026-09-05
18:31:00–18:31:59

Innerhalb derselben Zelle können anschließend unterschiedliche Datenbereiche
liegen:
weather
water
air
traffic
rail
aircraft
shipping
energy
internet
night-light
noise

emergency activity

17. Multidimensionales Mosaik
Die grundlegende Darstellung kann als
M=(x,y,z,t,d,e,m)M = (x,y,z,t,d,e,m)
verstanden werden.
Dabei:
• x,yx,y = geografische Position
• zz = Höhe/Tiefe
• tt = Zeit
• dd = Domäne
• ee = Entität
• mm = Messgröße
Für Spektraldaten kann eine weitere Dimension hinzukommen:
M=(x,y,z,t,λ,d,e,m)M = (x,y,z,t,\lambda,d,e,m)
wobei λ\lambda beispielsweise eine Wellenlänge repräsentiert.

18. Entity Graph
Jedes unterscheidbare Objekt wird als Entity modelliert.
Mögliche Entitätstypen:
STAR
PLANET
GALAXY

QUASAR
TELESCOPE
AIRCRAFT
SHIP
TRAIN
VEHICLE
MINE
CAVE
HOTEL
DATACENTER
SERVER
GPU
STORAGE
WEBSITE
DOMAIN
SOFTWARE
FUNCTION
API
MCP SERVER
SKILL
COMPANY
PRODUCT
BANK
EXCHANGE
TOKEN
WALLET
SATELLITE

Eine Entity besitzt:
• ID
• Typ
• Untertyp
• Namen
• Aliase
• externe IDs
• Ort
• Eigenschaften
• Status

• Zeitgeschichte
• Quellen

19. Relation Graph
Zwischen Entitäten werden gerichtete oder ungerichtete Beziehungen geführt.
Beispiele:
AIRCRAFT
→ OPERATED_BY
AIRLINE
AIRLINE
→ FLIES_TO
AIRPORT
AIRPORT
→ CONNECTED_TO
FIBER
FIBER
→ TERMINATES_AT
DATACENTER
SOFTWARE
→ DEPENDS_ON
PACKAGE
AGENT
→ USES
MCP_SERVER
MCP_SERVER
→ PROVIDES
TOOL
SKILL
→ USES
TOOL
COMPANY
→ PRODUCES
PRODUCT

PRODUCT
→ PURCHASED_IN
TRANSACTION

20. Das System wird dadurch ein Graph
statt eines Baumes
Ein streng hierarchischer Baum reicht nicht aus.
Ein Flugzeug kann gleichzeitig:
• einer Fluggesellschaft gehören,
• auf einem Flughafen stehen,
• über einem anderen Staat fliegen,
• ADS-B-Daten liefern,
• Teil eines Fluges sein,
• mit Wetterdaten zusammenfallen,
• einem zeitlichen Mosaik zugeordnet werden.
Daher ist die korrekte Grundstruktur ein:

Graph mit hierarchischen und
querliegenden Beziehungen

21. Forschungsfunktionen als eigene
Entitäten
Die vom Projekt verwendeten Analysefunktionen werden selbst indexiert.
Beispielsweise:
Function/empirical_analysis_flightradar24
Function/analyse_flightradar24
Function/analyse_flightradar24_full
Function/detect_objects
Function/live_cam_integration
Function/telemetry_pipeline
Function/evidence_matrix
Function/link_budget_analysis
Function/berechnung_akustik
Function/berechnung_quanten_radar
Function/build_index

Eine Research Function erhält:
Function ID
Name
Language
Repository
File
Version
Input
Output
Dependencies
Execution History
Evidence
Results

Damit wird eine Forschungsfunktion selbst zu einem dokumentierbaren
Forschungsobjekt.

22. Research Execution Graph
Eine Analyse kann modelliert werden als:
SOURCE
↓
DATASET
↓
FILE
↓
FUNCTION
↓
EXECUTION
↓
RESULT
↓
INDEX
↓
MOSAIC

Dadurch kann jederzeit die Rückfrage beantwortet werden:
Welche Eingangsdaten wurden für dieses Ergebnis verwendet?
Und umgekehrt:
Welche Ergebnisse wurden aus diesem Datensatz erzeugt?

23. Automatische Aktualisierung
Jede Quelle besitzt einen Update-Vertrag.
Beispielsweise:
UPDATE MODE
├── DELTA API
├── ETAG/LAST-MODIFIED
├── VERSION CHECK
├── HASH CHECK
├── SNAPSHOT
└── MANUAL/RELEASE BASED

Ein Scheduler entscheidet anhand der Quellenmetadaten, wann eine Quelle geprüft
werden muss.

24. Cron und Systemdienst
Das System kann mit periodischer Ausführung betrieben werden.
Mögliche Frequenzen:
sub-minute
minute
hour
day
week
month
quarter
year

Cron kann dafür als klassischer Scheduler verwendet werden.
Für systemnahe Linux-Integration kann zusätzlich systemd timer eingesetzt werden.
Die eigentliche Planung sollte jedoch innerhalb einer Source-Scheduler-Schicht
stattfinden, damit nicht für jede neue Quelle eine neue Betriebssystem-Konfiguration
erforderlich ist.

25. Änderungsdetektion
Jeder Aktualisierungslauf erhält eine eindeutige Run ID.
Beispielhafte Zustände:
UNCHANGED
ADDED
CHANGED
REMOVED
SCHEMA_CHANGED
SOURCE_UNAVAILABLE
VALIDATION_FAILED

Zusätzlich wird ein Change Ledger geführt.

Beispiel:
Timestamp
Source
Entity
Field
Previous Value
New Value
Evidence
Run ID

Damit entsteht eine vollständige Änderungshistorie.

26. Automatische Dokumentation
Nach jedem erfolgreichen oder fehlgeschlagenen Lauf erzeugt das System
automatisch Dokumentation.
Beispielsweise:
Research Run
Source Report
Snapshot Manifest
Change Report
Validation Report
Index Report
Mosaic Report
Error Report

Aus denselben Daten können verschiedene Formate erzeugt werden:
• JSON für Maschinen
• CSV/Parquet für Analyse
• Markdown für Forschung
• HTML für Menschen
• Datenbankeinträge für Abfragen

27. Desktop-Signalisierung
Unter Linux kann ein Änderungssystem Desktop-Benachrichtigungen verwenden.
Beispiele:
SOURCE UPDATED
INDEX UPDATED
MOSAIC UPDATED
SCHEMA CHANGED
SOURCE ERROR

Die Benachrichtigung sollte nur signalisieren, was passiert ist.
Die eigentliche vollständige Information bleibt im Research Log.

28. Source Health
Jede Quelle erhält einen eigenen Gesundheitsstatus:
ACTIVE
HEALTHY
DEGRADED
STALE
FAILED
RETIRED

Zusätzliche Kennzahlen:
• letzter erfolgreicher Lauf
• letzter Fehler
• Fehlerrate
• Antwortzeit

• Datenmenge
• Record Count
• Schema Version
• Hash
• Änderungsrate
Damit kann das System selbst überwachen, ob sein Forschungsnetz noch zuverlässig
funktioniert.

29. Benchmark- und Ranking-Layer
Ein zusätzlicher Index kann bereits vorhandene externe Rankings und Benchmarks
aufnehmen.
Beispielsweise:
DATABASE BENCHMARK
CPU BENCHMARK
GPU BENCHMARK
HPC BENCHMARK
STORAGE BENCHMARK
NETWORK BENCHMARK
WEB BENCHMARK
ENERGY EFFICIENCY
SOFTWARE RANKING
MARKET RANKING

Auch diese Daten werden als zeitlich versionierte Quellen behandelt.
Ein Ranking ist dabei nicht die Wahrheit über ein Objekt, sondern eine
Mess-/Bewertungsansicht einer bestimmten Quelle und Methodik.

30. Signal Layer
Die bisherige Datenstruktur kann um eine Signalebene erweitert werden.

Ein Signal wird als Funktion
x(t)x(t)
behandelt.
Beispiele:
sound
seismicity
ocean waves
air pressure
electricity demand
network traffic
market activity
transaction volume
media activity

Das bedeutet nicht, dass diese Systeme dieselbe physikalische Ursache besitzen.
Gemeinsam ist ihnen zunächst nur, dass zeitabhängige Messreihen mathematisch
analysiert werden können.

31. Frequenzanalyse
Eine zeitabhängige Datenreihe kann in Frequenzanteile transformiert werden.
Vereinfacht:
X(f)=F{x(t)}X(f)=\mathcal{F}\{x(t)\}
Dadurch können untersucht werden:
• Grundfrequenz
• Harmonische
• Oberwellen
• Periodizität
• Energieverteilung

• Phasenbeziehungen
• spektrale Peaks
• zeitvariable Frequenzen

32. BPM als spezielle
Zeit-/Frequenzdarstellung
Bei Musik:
fbeat=BPM60f_{\text{beat}}=\frac{\text{BPM}}{60}
Beispiel:
120 BPM=2 Hz120\ \text{BPM}=2\ \text{Hz}
Ein Musikstück kann deshalb als:
Audio
→ Beat Detection
→ Tempo
→ BPM Time Series

analysiert werden.
Der Katalogwert eines Tracks und der tatsächlich analysierte BPM-Verlauf eines LiveSets bleiben dabei getrennt.

33. Akustik
Für akustische Forschung können beispielsweise gespeichert werden:
LAeq
LAFmax
LAFmin
Lpeak
frequency spectrum

octave bands
third-octave bands
duration
location
timestamp

Damit können einzelne Events, Städte, Verkehrsräume und langfristige
Umweltlärmmuster miteinander verglichen werden.

34. Resonanz und Synchronisation
Synchronisation wird im System als beobachtbare bzw. mathematisch analysierbare
Beziehung zwischen zeitabhängigen Signalen behandelt.
Mögliche Größen:
frequency difference
phase difference
cross-correlation
coherence
coupling estimate
periodicity

Ein Beispiel:
Signal A

↘
↗

comparison

Signal B

Ein System kann feststellen, ob zwei Zeitreihen ähnliche Periodizitäten oder eine
statistisch signifikante Kopplung aufweisen.
Das bedeutet ausdrücklich nicht, dass eine solche Korrelation automatisch eine
gemeinsame physikalische Ursache beweist.

35. Referenzfrequenzen
Das Konzept kann zusätzlich Referenzfrequenzen zulassen.

Dabei muss unterschieden werden zwischen:
PHYSICAL REFERENCE

und
SYMBOLIC / CULTURAL REFERENCE

Eine symbolisch als „göttliche Frequenz“ bezeichnete Frequenz kann als
Referenzparameter für Visualisierung oder explorative Analyse verwendet
werden.
Sie darf jedoch nicht ohne experimentellen Nachweis als fundamentale physikalische
Eigenschaft des Universums bezeichnet werden.
Damit bleibt das System offen für symbolische Modelle, ohne Wissenschaft und
Interpretation zu vermischen.

36. Finanzielle Transformationsschicht
Jetzt kommt der Finanzteil des Konzepts.
Der globale Forschungsgraph kann aggregierte wirtschaftliche Zeitreihen als
zusätzliche Beobachtungsebene aufnehmen.
Wichtige Gruppen sind:
BANKING
PAYMENTS
SECURITIES MARKETS
STOCK EXCHANGES
BONDS
DERIVATIVES
FOREIGN EXCHANGE
CRYPTO
RETAIL
HOUSEHOLDS
COMPANIES
GOVERNMENT
TRADE

37. Finanzdaten sind ebenfalls
Zeitreihen
Beispielsweise:
transaction count
transaction value
payment volume
market volume
market capitalization
turnover
deposits
credit
debt
income
consumption
saving
government revenue
government expenditure

Diese Größen können je nach Quelle monatlich, vierteljährlich, täglich oder noch
feiner vorliegen.
Das System speichert immer die tatsächliche Quellauflösung.

38. Der Kassensturz als aggregierter
Event Layer
Der Begriff „Kassensturz“ kann technisch in einen:

TRANSACTION / ECONOMIC ACTIVITY
INDEX
übersetzt werden.
Ein anonymisierter Transaktionsdatensatz könnte beispielsweise enthalten:

timestamp
product/category
quantity
value
merchant class
region
payment type
source

aber nicht zwingend die Identität eines einzelnen Kunden.

39. Weihnachtszeit und saisonale
Wirtschaft
Saisonale Zeiträume werden als Ereignisse bzw. Zeitfenster modelliert.
Beispielsweise:
November
→ Black Friday period
December
→ Christmas retail period

Dann können folgende Größen untersucht werden:
transaction count
retail turnover
units sold
average basket
category volume
vehicle purchases
luxury consumption
digital commerce
payment volume

Die Zeitachse erlaubt anschließend Vergleiche:
Christmas 2024
Christmas 2025
Christmas 2026

40. Sparen, Ausgaben und Einkommen
Hier müssen verschiedene volkswirtschaftliche Größen getrennt bleiben:
income
consumption
expenditure
saving
financial assets
liabilities
net wealth

Besonders wichtig:
Saving
≠
Bank Deposits
≠
Net Wealth

Eine korrekte Forschungsplattform speichert deshalb die Fachdefinition jeder
Kennzahl zusammen mit Quelle und Methodik.

41. Staatsfinanzen
Der Government Layer enthält beispielsweise:
tax revenue
social contributions
other revenue
government expenditure
investment
interest
deficit/surplus
public debt
assets
liabilities

Daraus können Zeitreihen entstehen:
DAY*
WEEK*
MONTH
QUARTER

YEAR

wobei DAY und WEEK nur dann verwendet werden sollten, wenn die Quelle oder eine
wissenschaftlich vertretbare Ableitung diese Auflösung tatsächlich unterstützt.

42. Finanzgraph
Der Finanzbereich kann als Graph dargestellt werden:
HOUSEHOLD
│
├── income
├── consumption
├── saving
└── debt
│
▼
BANKING
│
├── deposits
├── credit
└── payments
│
▼
MARKETS
│
├── equities
├── bonds
├── derivatives
└── FX
│
▼
GOVERNMENT
│
├── revenue
├── spending
└── debt

43. Physische Wirtschaftskette
Die Finanzwelt kann anschließend mit dem physischen Ressourcengraph verbunden
werden.
Beispiel:

MINE
↓
RAW MATERIAL
↓
FACTORY
↓
PRODUCT
↓
LOGISTICS
↓
RETAIL
↓
PURCHASE
↓
PAYMENT
↓
BANK
↓
FINANCIAL SYSTEM

Damit wird eine wirtschaftliche Wertschöpfungskette technisch modellierbar.

44. Umwelt-/Wirtschaftskopplung
Die physische Ebene kann ebenfalls verbunden werden:
MINE
↓
MATERIAL
↓
PRODUCTION
↓
ENERGY
↓
EMISSION
↓
ATMOSPHERE

Parallel:
PRODUCT
↓
SALES
↓
CONSUMPTION
↓
REVENUE
↓
COMPANY
↓

FINANCIAL MARKET

Dadurch können Umwelt- und Wirtschaftsindikatoren in einem gemeinsamen
Datenraum untersucht werden.
Eine solche Verbindung ist jedoch zunächst eine analytische Relation, kein Beweis
einer kausalen Wirkung.

45. Cosmic Layer
Der gleiche Mechanismus funktioniert für astronomische Beobachtungen.
TELESCOPE
↓
INSTRUMENT
↓
OBSERVATION
↓
IMAGE / SPECTRUM / LIGHT CURVE
↓
SOURCE
↓
OBJECT
↓
CATALOG
↓
ARCHIVE

Ein astronomisches Objekt kann gleichzeitig:
• in Gaia auftauchen,
• von Hubble beobachtet werden,
• von JWST beobachtet werden,
• in einem X-Ray-Katalog erscheinen,
• ein Radio-Gegenstück besitzen,
• in wissenschaftlichen Publikationen beschrieben werden.

46. Kosmische Zeit
Astronomische Datensätze benötigen mehrere Zeitsysteme:
Human observation date
UTC
Julian Date
Cosmic age
Lookback time
Emission epoch
Redshift

Dadurch können Beobachtungen korrekt eingeordnet werden.
Beispielsweise kann eine JWST-Beobachtung im menschlichen Kalenderjahr 2026
stattfinden, während das beobachtete Licht aus einer kosmischen Epoche stammt, in
der das Universum nur einige hundert Millionen Jahre alt war.

47. First Observation Registry
Besonders wichtig ist eine eigene historische Registry:
FIRST_KNOWN
FIRST_RECORDED
FIRST_DIRECTLY_OBSERVED
FIRST_ARCHIVED
FIRST_DIGITIZED
FIRST_AVAILABLE
FIRST_ACQUIRED

Beispiel:
historical photographic plate
→ first recorded
digital scan
→ first digitized
research archive
→ first available
own system
→ first acquired

Dadurch kann eine historische Datenquelle übernommen werden, ohne
vorzutäuschen, das eigene System habe sie bereits zum ursprünglichen Zeitpunkt
beobachtet.

48. Cosmological Beginning vs. Human
Calendar
Der Big Bang wird im System nicht als „Jahr 1“ eines zivilen Kalenders modelliert.
Stattdessen:
COSMIC TIME

und:
HUMAN CALENDAR TIME

bleiben getrennte Zeitdomänen.
Das System kann beide über einen gemeinsamen Beobachtungsdatensatz verbinden.

49. Mosaik als universelle
Forschungsoberfläche
Das endgültige Mosaik kann damit beispielsweise folgende Ebenen enthalten:
COSMOS
EARTH
ATMOSPHERE
WATER
GEOLOGY
INFRASTRUCTURE
MOBILITY
INTERNET
COMPUTE
STORAGE
MEDIA

SOFTWARE
AI
FINANCE
CRYPTO
BIOLOGY
ENERGY
MATERIAL

Jede Domäne verwendet dieselben Grundachsen:
ENTITY
TIME
SPACE
METRIC
SOURCE
PROVENANCE
RELATION

50. Cross-Domain Query Model
Eine Suchanfrage kann dadurch mehrere Domänen gleichzeitig adressieren.
Beispielsweise:
Finde Regionen,
in denen
nighttime light intensity
+
electricity demand
+
road traffic
+
air pollution
im gleichen Monatszeitraum
signifikant verändert wurden.

Oder:
Finde Flugzeuge,
die während eines Zeitfensters
in einer Region beobachtet wurden,
in der gleichzeitig
bestimmte Wetterund Flughafenparameter

vorlagen.

Oder:
Finde Softwarekomponenten,
deren Abhängigkeiten,
MCP-Verbindungen,
Datensätze und Ausführungsereignisse
innerhalb eines definierten Zeitraums
verändert wurden.

51. Kein universeller „Wahrheitswert“
Ein solches System darf nicht so tun, als gäbe es für jede Größe eine einzige objektive
Zahl.
Stattdessen:
VALUE
SOURCE
METHOD
TIME
COVERAGE
UNCERTAINTY
CONFIDENCE

Beispiel:
aircraft_observed = 12,421

bedeutet:
12.421 beobachtete Objekte innerhalb der angegebenen Quelle, Region und
Zeit.
Es bedeutet nicht automatisch:
12.421 Flugzeuge existieren weltweit.

52. Beobachtete Population vs.
Gesamtpopulation
Das System führt daher getrennt:
KNOWN_COUNT
OBSERVED_COUNT
ESTIMATED_COUNT
REGISTERED_COUNT
ACTIVE_COUNT

Das ist für:
• Fahrzeuge
• Flugzeuge
• Schiffe
• Computer
• Internet Hosts
• Hotelgäste
• Lichtquellen
• Tiere
• industrielle Anlagen
besonders wichtig.

53. Datenqualität
Jede Observation kann eine Qualitätsbeschreibung erhalten:
source_quality

measurement_quality
spatial_accuracy
temporal_accuracy
coverage
uncertainty
completeness
freshness

Dadurch können spätere Analysen beispielsweise nur Daten oberhalb eines
bestimmten Qualitätsniveaus verwenden.

54. Aktualität / Freshness
Für einen Live-orientierten Index ist freshness eine eigene Kennzahl.
Beispielsweise:
LIVE
< 1 min old
NEAR_REAL_TIME
1–15 min
RECENT
15 min–24 h
STALE
> 24 h

Die konkreten Grenzen können je nach Datenklasse angepasst werden.

55. Research Lineage
Jeder Wert sollte eine vollständige Lineage besitzen:
RESULT
↓
ANALYSIS RUN
↓
FUNCTION / MODEL
↓
OBSERVATION
↓

EVIDENCE
↓
SOURCE
↓
URL/API/DATASET

Damit ist das System auditierbar.

56. Reproduzierbarkeit
Eine Analyse sollte zusammen mit:
input snapshot
algorithm version
parameter set
software version
data version
execution timestamp
output hash

gespeichert werden.
Damit kann dieselbe Analyse später erneut durchgeführt und mit einem früheren
Ergebnis verglichen werden.

57. Immutable Research + Mutable
Index
Das System besitzt dadurch zwei unterschiedliche Charaktere:
IMMUTABLE
Evidence
Snapshots
Hashes
Source records
Research runs

und:
REBUILDABLE

Search index
Aggregations
Mosaics
Derived metrics
Views
Rankings

Wenn ein Index beschädigt wird, kann er aus der Evidence-Ebene erneut aufgebaut
werden.

58. Das ist der wesentliche
Architekturvorteil
Die Daten müssen nicht mehrfach als unabhängige Wahrheiten gespeichert werden.
Ein Rohdatensatz wird einmal als Evidence verwahrt.
Darüber entstehen:
Entity View
Time View
Spatial View
Domain View
Mosaic View
Search View
Analytical View
Financial View

59. Gesamtmodell
Das gesamte System lässt sich schließlich auf neun Primärobjekte reduzieren:
SOURCE
EVIDENCE
ENTITY
OBSERVATION
EVENT
RELATION
METRIC
TIME
SPACE

Darüber existieren:
INDEX
MOSAIC
ANALYSIS
REPORT

60. Universelles Datenmodell
Die abstrakte Beziehung lautet:
SOURCE
↓
EVIDENCE
↓
OBSERVATION
↓
ENTITY
↓
RELATION
↓
TIME + SPACE
↓
MOSAIC
↓
ANALYSIS
↓
INDICATOR

Das ist die Kernformel des gesamten Systems.

61. Signalform des Systems
Für zeitabhängige Daten kann zusätzlich gelten:
OBSERVATION
↓
TIME SERIES
↓
SIGNAL
↓
SPECTRUM
↓
FEATURES
↓

CORRELATION
↓
INDICATOR

Dieser Weg ist besonders relevant für:
• Akustik
• Seismik
• Luftdruck
• Ozeanwellen
• Licht
• Energie
• Netzwerktraffic
• Transaktionen
• Marktaktivität
• Mediennutzung

62. Finanzindikatoren aus dem Mosaik
Ein Finanzindikator darf nicht unmittelbar aus beliebigen Rohdaten „magisch“
erzeugt werden.
Stattdessen:
RAW SOURCES
↓
OBSERVATIONS
↓
NORMALIZATION
↓
FEATURE ENGINEERING
↓

STATISTICAL MODEL
↓
INDICATOR
↓
VALIDATION

Beispiele für Features:
trend
volatility
seasonality
correlation
frequency component
growth rate
anomaly score
moving average
change point

63. Beispiel eines möglichen
Weltindikators
Eine mögliche Forschungsgröße könnte sein:
GLOBAL INFRASTRUCTURE ACTIVITY INDEX

aus:
electricity
internet activity
transport
shipping
aviation
industrial activity
data center activity

Ein anderer:
GLOBAL ENVIRONMENTAL STATE INDEX

aus:
air
water

noise
light
land cover
forest
emissions
weather

Ein anderer:
GLOBAL DIGITAL ACTIVITY INDEX

aus:
hosts
services
traffic
cloud
software
API activity
AI activity

Diese Namen bezeichnen abgeleitete Forschungsindikatoren, nicht bereits
existierende offizielle Weltkennzahlen.

64. Wissenschaftliche Validierung
Jeder neue Indikator benötigt:
Definition
Input Variables
Source Set
Sampling
Normalization
Formula
Uncertainty
Sensitivity
Validation
Limitations
Version

Dadurch kann ein Dritter nachvollziehen, wie der Indikator entstanden ist.

65. Datenschutzarchitektur
Das System soll nach dem Prinzip arbeiten:
RESOURCE EXISTS
≠
RESOURCE CONTENT IS INSPECTED

Bei privaten oder geschützten Bereichen sollen nur zulässige aggregierte
Informationen verwendet werden.
Beispielsweise:
10.000 active devices

kann eine zulässige aggregierte Kennzahl sein.
Dagegen:
private file content
private account transaction
personal medical record
private communication

gehört nicht in einen solchen öffentlichen Forschungsindex.

66. Lizenz- und Nutzungsmodell
Eine Quelle sollte immer zusammen mit ihrer Lizenz gespeichert werden.
Mögliche Zustände:
PUBLIC
OPEN
ATTRIBUTION_REQUIRED
NON_COMMERCIAL
LICENSED
RESTRICTED
REFERENCE_ONLY

Der Index muss technisch zwischen:

DATA STORED
DATA CACHED
DATA REFERENCED
DATA DERIVED

unterscheiden.
Dadurch kann eine geschützte Quelle beispielsweise nur als Metadaten-/ReferenceLayer integriert werden.

67. Zielarchitektur des Speichers
Eine mögliche technische Aufteilung:
OBJECT STORAGE
→ Evidence / raw / archive
RELATIONAL + SPATIAL DATABASE
→ Entities / metadata / geography
TIME-SERIES STORAGE
→ telemetry / high-frequency measurements
SEARCH ENGINE
→ full text / faceted search
GRAPH LAYER
→ relations / traversal
ANALYTICAL STORAGE
→ large-scale aggregates
VECTOR LAYER
→ semantic similarity

Die konkrete Produktauswahl ist eine spätere Implementierungsentscheidung.

68. Speicherprinzip
Das System soll nicht acht Kopien derselben Datei anlegen, nur weil sie in:
• Tagesindex

• Monatsindex
• Jahresindex
• Spatial Index
• Domain Index
auftaucht.
Stattdessen:
ONE EVIDENCE OBJECT
+
MANY INDEX REFERENCES

Dies reduziert Redundanz und erhält trotzdem flexible Suchbarkeit.

69. Automatischer Lifecycle
Der gesamte Prozess kann autonom ablaufen:
1. Source discovered
2. Source registered
3. Schedule determined
4. Source checked
5. Snapshot acquired
6. Hash generated
7. Evidence stored
8. Data validated
9. Observation extracted
10. Entities updated
11. Relations updated
12. Temporal index updated
13. Spatial index updated
14. Mosaic rebuilt
15. Change report generated
16. Research documentation generated
17. Notification emitted

Fehler werden als eigene Ereignisse gespeichert.

70. Endgültige Gesamtform
GLOBAL RESEARCH MOSAIC
│
┌───────────────────┼───────────────────┐
│
│
│
COSMOS
EARTH
DIGITAL
│
│
│
astronomy
environment
internet
radiation
water
software
galaxies
air
APIs
planets
geology
MCP
stars
infrastructure
AI
│
│
│
└───────────────────┼───────────────────┘
│
ECONOMY
│
finance / trade
banking / markets
products / purchases
companies / government
│
▼
TIME + SPACE
│
SIGNAL LAYER
│
FREQUENCY / PHASE /
PERIODICITY / TRENDS
│
▼
ANALYTICS
│
▼
INDICATORS

71. Die zentrale wissenschaftliche
Aussage
Das vorgeschlagene System behauptet nicht, dass alle Daten der Welt vollständig
verfügbar oder beobachtbar sind.
Es behauptet vielmehr:
Heterogene wissenschaftliche, technische, wirtschaftliche und
infrastrukturelle Informationsquellen können in einem gemeinsamen,

versionierten, quellengebundenen und räumlich-zeitlichen Datenmodell
organisiert werden, ohne ihre ursprüngliche Herkunft oder ihre
unterschiedlichen Messqualitäten zu verlieren.
Damit wird eine technische Grundlage geschaffen, auf der:
• historische Forschung,
• Cross-Domain-Analyse,
• Zeitreihenanalyse,
• räumliche Analyse,
• Spektralanalyse,
• Netzwerk-/Graphanalyse,
• Mosaikdarstellung,
• Benchmarking,
• Monitoring,
• Änderungsverfolgung
und daraus abgeleitete Indikatoren möglich werden.

72. Forschungsziel
Das langfristige Ziel besteht in einem:

GLOBAL SPATIO-TEMPORAL RESEARCH & RESOURCE
MOSAIC
mit den Eigenschaften:

Historical
Versioned
Provenance-aware
Spatial
Temporal
Multi-domain
Searchable
Graph-based
Signal-aware
Reproducible
Privacy-aware
License-aware
Automatically maintained

Der zentrale Datenfluss lautet:
Source→Evidence→Observation→Entity→Relation→Time→Space→Mosaic→Analysis→I
ndicator\boxed{ Source \rightarrow Evidence \rightarrow Observation \rightarrow
Entity \rightarrow Relation \rightarrow Time \rightarrow Space \rightarrow Mosaic
\rightarrow Analysis \rightarrow Indicator }
und der wissenschaftliche Rückweg lautet:
Indicator→Analysis→Observation→Evidence→Source\boxed{ Indicator \rightarrow
Analysis \rightarrow Observation \rightarrow Evidence \rightarrow Source }
Damit ist jede abgeleitete Aussage grundsätzlich wieder auf ihre ursprüngliche
Datengrundlage zurückführbar.

73. Schluss
Die wesentliche Innovation dieses Konzeptes liegt nicht darin, möglichst viele
Datenquellen zu kopieren.
Die Innovation liegt in der gemeinsamen semantischen, temporalen, räumlichen
und provenance-basierten Struktur, durch die sehr unterschiedliche
Informationswelten zusammengeführt werden können.
Eine Galaxie, ein Flugzeug, eine Eisenbahnstrecke, eine IP-Adresse, eine Funktion im
Quellcode, ein Musikstück, ein Token, ein Hotel, ein Stromverbrauchswert, eine
seismische Messung oder ein staatlicher Finanzindikator sind fachlich vollkommen
unterschiedliche Dinge.

Auf der Metaebene besitzen sie jedoch Gemeinsamkeiten:
WHAT?
WHEN?
WHERE?
HOW MEASURED?
FROM WHICH SOURCE?
IN WHICH VERSION?
WITH WHICH UNCERTAINTY?
RELATED TO WHAT?

Genau diese gemeinsame Metaebene bildet die Grundlage des vorgeschlagenen
Global Research Mosaic.
Das System wird damit zu einer historischen Forschungs- und
Beobachtungsinfrastruktur, in der Daten nicht nur gespeichert, sondern in ihrer
Entwicklung, Beziehung, Herkunft, räumlichen Verteilung und zeitlichen Struktur
nachvollziehbar gemacht werden.
Die daraus erzeugten Frequenz-, Resonanz-, Wirtschafts- und Finanzindikatoren sind
dabei ausdrücklich als analytische Modelle zu behandeln. Eine beobachtete
Korrelation oder eine symbolische Referenzfrequenz ist nicht automatisch eine
fundamentale physikalische Gesetzmäßigkeit. Die Architektur erlaubt jedoch, solche
Hypothesen reproduzierbar zu formulieren, zu messen und gegen Daten zu testen.
Ende des technischen Konzeptpapiers.
Ja — jetzt ist der Kern noch klarer. Die Finanzschicht ist nur eine von vielen Domänen. Dein
eigentliches System ist eine flache, horizontal wachsende Infrastruktur, in der Finance,
Compute, Storage, Network, Data, Research und physische Ressourcen auf derselben Grundebene
miteinander verbunden werden.
Der entscheidende Begriff wäre für mich:

Flat Multi-Domain Resource & Research
Mosaic
Nicht:
Finanzdaten
↓
andere Daten

sondern:
FLAT RESOURCE PLANE

────────────────────────────────────────────────────────
CPU | GPU | RAM | STORAGE | NETWORK | INTERNET | CLOUD
DC | HPC | AI | APIs
| MCP
| SOFTWARE | DATA
AIR | WATER | ENERGY | LIGHT | SOUND | RAIL | AIRCRAFT
SHIPS | EARTH | SPACE | STARS | GALAXIES | FINANCE
CRYPTO | PRODUCTS | COMPANIES | TRANSACTIONS | ...
────────────────────────────────────────────────────────
↑
↑
↑
↑
TIME
SPACE
SIGNAL STATE

1. „Flach“ bedeutet hier etwas sehr Bestimmtes
Die Domänen besitzen keine starre Rangordnung.
Ein GPU-Cluster ist nicht grundsätzlich „unter“ einem Finanzsystem.
Eine Banktransaktion ist nicht grundsätzlich „über“ einem Datacenter.
Ein Satellit ist nicht grundsätzlich „außerhalb“ des Internets.
Stattdessen sind alle Entities im selben universellen Graphraum:
ENTITY
├── type
├── state
├── capacity
├── location
├── time
├── signals
└── relations

Darüber entstehen nur unterschiedliche Ansichten.

2. Finance wird dann eine weitere
Signal-/Aktivitätsschicht
Nicht:
„Alles wird in Finanzen umgewandelt.“
Sondern:
WORLD OBSERVATIONS
↓
TIME SERIES
↓
FEATURES
↓
DOMAIN INDICATORS

Eine Datenreihe aus:
traffic
energy
storage utilization
internet traffic

GPU utilization
transactions
weather
shipping
aviation

kann jeweils eigene Indikatoren erzeugen.
Eine bestimmte Auswahl davon kann anschließend in ökonomische oder finanzielle Modelle
einfließen.
Damit bleibt die Architektur neutral.

3. CPU/GPU/RAM/Storage werden echte
Ressourcen-Entities
Beispielsweise:
DATACENTER
│
├── COMPUTE
│
├── CPU
│
├── GPU
│
├── accelerator
│
└── HPC
│
├── MEMORY
│
├── RAM
│
└── HBM
│
├── STORAGE
│
├── NVMe
│
├── HDD
│
├── Object
│
├── Block
│
└── Virtual Volume
│
├── NETWORK
│
├── NIC
│
├── switch
│
├── router
│
├── bandwidth
│
└── peering
│
├── POWER
│
└── COOLING

Das Datacenter ist dabei kein Endpunkt.
Es ist selbst mit anderen Entities verbunden.

4. Genau dort kommt deine 42.zip-Idee hinein
Hier würde ich aber eine wichtige technische Grenze explizit machen:
42.zip erzeugt keine reale physische Speicherkapazität.
Die enorme Expansion ist eine logische Entpackungs-/Dekompressionsstruktur.
Deine frühere Idee kann jedoch daraus eine virtuelle Adressierungs-/Containerlogik ableiten:
LOGICAL ADDRESS SPACE
↓
CHUNK / BLOCK
↓
INDEX
↓
COMPRESSED REPRESENTATION
↓
CONTAINER
↓
PHYSICAL STORAGE

Dadurch kann ein System einen großen logischen Adressraum darstellen, ohne diese logische
Kapazität physisch materialisieren zu müssen.
Das ist der entscheidende Unterschied:
LOGICAL CAPACITY
≠
PHYSICAL CAPACITY

Und gerade dadurch wird deine Idee für eine Ressourcenschicht interessant.

5. Dein virtuelles Storage-Konzept wird dann
Teil desselben Graphen
VIRTUAL STORAGE RESOURCE
│
├── logical_capacity
├── physical_capacity
├── allocated
├── compressed
├── indexed
├── mapped
├── replicated
├── integrity
└── physical_backing[]

Dann:
VIRTUAL VOLUME
↓
STORAGE CLUSTER
↓
DATACENTER
↓

POWER
↓
NETWORK
↓
INTERNET

und gleichzeitig:
VIRTUAL VOLUME
↓
APPLICATION
↓
API
↓
MCP
↓
AGENT

6. „Skaliert sich von selbst“ würde ich
technisch als declarative auto-scaling / selfexpanding topology definieren
Das bedeutet nicht, dass Daten spontan neue Hardware erzeugen.
Sondern:
RESOURCE DEMAND
↓
RESOURCE DISCOVERY
↓
CAPACITY EVALUATION
↓
PLACEMENT
↓
ATTACHMENT
↓
INDEX UPDATE
↓
MOSAIC UPDATE

Neue Ressourcen werden erkannt und automatisch in das bestehende Modell integriert.
Beispielsweise:
GPU NODE +1
↓
CLUSTER CAPACITY +1
↓
COMPUTE INDEX UPDATED
↓
MOSAIC UPDATED
↓
AVAILABILITY UPDATED

7. Und genau dort wird dein „Rainbow“Gedanke interessant
Ich würde Rainbow nicht als technische Hierarchie verwenden, sondern als visuelle bzw.
semantische Dimensionierung.
Beispielsweise:
RED
ORANGE
YELLOW
GREEN
BLUE
INDIGO
VIOLET

= physical infrastructure
= energy
= compute
= storage
= network
= software/data
= AI/research

Oder eine völlig andere Zuordnung.
Die Farben wären dann Darstellungsmetadaten, keine physikalische Behauptung.
So kann dasselbe Objekt gleichzeitig mehrere Farben besitzen, abhängig von der Ansicht.

8. Multi-Room Access
Ja — das passt direkt dazu.
Ich würde nicht einfach „mehrere Räume“ als Webseiten-Tabs betrachten.
Sondern:

RESOURCE ROOM
Ein Room ist eine isolierte Sicht auf denselben Graphen.
Zum Beispiel:
ROOM A
Finance
ROOM B
Compute
ROOM C
Storage
ROOM D
Research
ROOM E
Cosmos
ROOM F
Infrastructure

Alle greifen auf dieselbe zugrunde liegende Entity-/Relation-Struktur zu.

9. Multi-Room bedeutet dadurch nicht
Datenkopie
GLOBAL GRAPH
│
┌──────────────┼──────────────┐
│
│
│
ROOM A
ROOM B
ROOM C
Finance
Compute
Research
│
│
│
└──────────────┼──────────────┘
│
ENTITIES

Eine Entity kann in mehreren Rooms sichtbar sein.
Aber der Zugriff wird durch Policies kontrolliert.

10. Security Layer darüber
Genau hier würde ich deine bisherige Security-Idee einsetzen:
IDENTITY
↓
AUTHENTICATION
↓
AUTHORIZATION
↓
ROOM POLICY
↓
RESOURCE POLICY
↓
CAPABILITY
↓
ACTION

Damit ist die Grundregel:
Ein Benutzer erhält nicht automatisch Zugriff auf den gesamten Graphen, nur
weil er einen Room sehen darf.

11. Das passt zu deiner bisherigen Gate-ChainIdee
REQUEST
↓

IDENTITY
↓
POLICY
↓
CAPABILITY
↓
GATE 1
↓
GATE 2
↓
GATE 3
↓
ACTION

und:
ALL_GATES_PASS
↓
TRUE_COMPLETE

Das kann für:
• Storage attach
• Room access
• API access
• MCP tool access
• Research data
• administrative operations
gleich verwendet werden.

12. „Flach“ bedeutet also nicht „unsicher“
Ganz im Gegenteil.
Du kannst:
FLAT DATA PLANE

und
STRICT SECURITY PLANE

voneinander trennen.

Datenebene
alles miteinander verknüpft

Sicherheitsebene
wer darf was sehen?

wer darf was ändern?
wer darf welches Tool benutzen?

Das ist eine sehr saubere Architektur.

13. Dein System könnte deshalb fünf große
Planes besitzen
GLOBAL SYSTEM
│
───────────────────────┼───────────────────────
│
RESOURCE PLANE
CPU GPU RAM STORAGE NETWORK
EARTH SPACE FINANCE MEDIA ...
│
───────────────────────┼───────────────────────
│
TIME PLANE
ms s min h day week month year
│
───────────────────────┼───────────────────────
│
KNOWLEDGE PLANE
Entity / Relation / Provenance
│
───────────────────────┼───────────────────────
│
SIGNAL PLANE
Frequency / Phase / Spectrum / Events
│
───────────────────────┼───────────────────────
│
SECURITY PLANE
Identity / Policy / Capability / Gates

Das ist für mich inzwischen die sauberste Fassung deines „Flat Rainbow“-Gedankens.

14. Und die Skalierung erfolgt horizontal
Nicht:
ROOT
↓
SUBROOT
↓
SUBSUBROOT

sondern:
NODE
NODE
NODE
NODE

NODE
NODE
NODE
↕
RELATIONS
↕
SERVICES
↕
RESOURCES

Neue Nodes können hinzugefügt werden, ohne das gesamte Modell neu zu strukturieren.

15. Deine „selbstskalierende“ Struktur
Damit wird:
DISCOVER
→ REGISTER
→ VERIFY
→ ATTACH
→ INDEX
→ MONITOR
→ SCALE
→ REBALANCE

der Lebenszyklus einer Ressource.
Ein neuer Storage-Knoten beispielsweise:
STORAGE NODE
↓
DISCOVERED
↓
IDENTITY
↓
HEALTH
↓
CAPACITY
↓
SECURITY POLICY
↓
ATTACH
↓
GLOBAL INDEX

16. Das Entscheidende: der Graph wächst,
nicht die Hierarchie
Du kannst dadurch gleichzeitig haben:
26 Storage Nodes

oder:

26 Million Storage Objects

oder hypothetisch wesentlich mehr logische Ressourcen, ohne für jedes logische Objekt sofort
physische Kapazität zu behaupten.
Damit lässt sich dein früherer virtueller Storage-Ansatz sehr sauber einordnen:
LOGICAL RESOURCE SPACE
↓
INDEX SPACE
↓
PHYSICAL RESOURCE SPACE

Diese drei Räume dürfen nicht verwechselt werden.

17. Und daraus ergibt sich dein endgültiges
Bild
FLAT RAINBOW RESOURCE MOSAIC
GLOBAL MOSAIC
│
─────────────────────────────┼─────────────────────────────
│
CPU GPU RAM STORAGE NETWORK DATACENTER CLOUD
INTERNET API MCP AI SOFTWARE DATA MEDIA
EARTH AIR WATER ENERGY LIGHT SOUND
RAIL ROAD AIRCRAFT SHIP SPACE COSMOS
COMPANY PRODUCT BANK MARKET CRYPTO
│
─────────────────────────────┼─────────────────────────────
│
ENTITY / RELATION GRAPH
│
TIME + SPACE + SIGNAL
│
┌────────────────┼────────────────┐
│
│
│
ROOM A
ROOM B
ROOM C
Finance
Compute
Research
│
│
│
└────────────────┼────────────────┘
│
SECURITY / GATES
│
CAPABILITY
│
CONTROLLED ACTION

Das wäre die präziseste Interpretation deines „flach, flattower,
rainbow“-Gedankens:
Flach in der Datenstruktur.
Keine unnötige Domänenhierarchie.
Vernetzt in den Beziehungen.
Entities können beliebig quer miteinander verbunden werden.
Mehrdimensional in Zeit, Raum und Signal.
Mehrraumfähig.
Verschiedene Rooms zeigen unterschiedliche Ausschnitte desselben Graphen.
Sicherheitsgetrennt.
Zugriff wird durch Identity, Policy, Capability und Gate Chain kontrolliert.
Horizontal skalierbar.
Neue Ressourcen werden entdeckt, geprüft, registriert und dem Graphen hinzugefügt.
Rainbow als Darstellungsschicht.
Die verschiedenen Domänen können sichtbar unterscheidbar sein, ohne künstliche physikalische
oder hierarchische Grenzen einzuführen.
Und damit ist auch dein Finanzgedanke richtig eingeordnet: Finance wird nicht der Mittelpunkt
des Systems, sondern ein weiterer großer Room bzw. eine weitere Domäne im selben flachen
Resource Plane. CPU, GPU, RAM, Storage, Internet, Datacenter, Forschung, Erde, Kosmos und
Finance liegen auf derselben grundlegenden Ebene und werden durch Zeit, Raum, Entitäten,
Relationen, Signale und Security miteinander verbunden.

