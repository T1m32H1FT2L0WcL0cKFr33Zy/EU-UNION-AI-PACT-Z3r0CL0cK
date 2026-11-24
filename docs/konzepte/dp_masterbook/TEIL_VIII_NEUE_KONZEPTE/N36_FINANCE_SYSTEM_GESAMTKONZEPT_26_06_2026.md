# FINANCE_SYSTEM_GESAMTKONZEPT_26.06.2026

**Quelle:** FINANCE_SYSTEM_GESAMTKONZEPT_26.06.2026.pdf · **Umfang:** 4,722 Wörter · **Original:** 137,389 B · **Duplikate:** 1

---

Finance System
Enterprise-grade System für digitale Zahlungen und PartnerVerwaltung
Version 1.0 · 26.06.2026 · Autor: Daniel Pohl · Projektkonzept
BANKEN-STANDARD-SICHERHEIT

HOCHGESCHWINDIGKEITS-VERARBEITUNG

MICA / PSD2 / DORA READY

HNOSS / MOSTVALUE-ÖKOSYSTEM

Inhaltsverzeichnis
• 1. Executive Summary

• 12. Sicherheitskonzept

• 2. Vision & Zielsetzung

• 13. Compliance & Regulatorik

• 3. Projekt-Kontext & Einordnung

• 14. Zahlungsverkehr &

• 4. Domänenabgrenzung & Scope

Partnerverwaltung

• 5. Stakeholder & Rollenmodell

• 15. API-Design & Integrationen

• 6. Geschäftsprozesse & Use Cases

• 16. Frontend & User Experience

• 7. Systemarchitektur

• 17. DevOps, Betrieb & SystemD

• 8. Integration bestehender

• 18. Performance, Skalierung & HA

Strukturen

• 19. Roadmap & Phasenplan

• 9. Datenmodell & Entitäten

• 20. Risikomanagement &

• 10. Modulkatalog

Mitigations

• 11. Technologie-Stack

• 21. KPIs & Erfolgsmetriken

• 22. Integrationskatalog Open-

• 23. Glossar

Source Finance

• 24. Änderungshistorie

1. Executive Summary
Das Finance System ist ein vollständiges Konzept für eine digitale Zahlungs- und
Partner-Management-Plattform, die Banken-Standard-Sicherheit mit moderner
Hochgeschwindigkeits-Verarbeitung verbindet. Es entsteht als logische Weiterentwicklung
der bestehenden Strukturen im Hnoss / MOSTVALUE-Ökosystem und übernimmt deren
bewährte Architektur-Muster (SystemHeaven, HPS-Architektur, Wallet/POS-Konzept),
ohne deren Dateien zu verändern.

Kernbotschaft: Das Finance System bildet eine skalierbare, regulatorisch
konforme und philosophisch verankerte Finanzinfrastruktur, die digitale Zahlungen,
Partner-Stammdaten, Wallet-/POS-Funktionen, Ledger-/Settlement-Prozesse und
ein Admin-Portal in einer einheitlichen Plattform zusammenführt.

Das Dokument beschreibt das komplette Konzept: Zielstellung, Architektur, Datenmodell,
Sicherheitsmaßnahmen, regulatorische Einordnung, Technologie-Stack, Roadmap,
Risiken, KPIs und Integrationskatalog. Es dient als Master-Plan für die technische
Umsetzung und als Nachweis gegenüber Regulatoren, Investoren und
Partnerinstitutionen.

2. Vision & Zielsetzung
2.1 Vision
Eine souveräne, transparente und hochverfügbare Finanzinfrastruktur, die digitale
Zahlungen, Partnerverwaltung und Wertpapier-ähnliche Assets in einem einheitlichen,
ethisch verankerten Rahmen vereint — verifizierbar, revisionssicher und auf BankenNiveau abgesichert.

2.2 Strategische Ziele

Banken-Standard

Hochgeschwindigkeit

Konformität

• End-to-End-

• Async-Event-

• MiCA, PSD2, GDPR,

Verschlüsselung,

Verarbeitung,

DORA, AML5

Zero-Trust, HSM,

Caching, CQRS

• BaFin-konforme

MFA

• Horizontale

Prozesse,

• Audit-Trail,

Skalierung, Auto-

Verfahrensdokumentation

Immutable

Scaling

• Whitelisting, KYC, AML-

Ledger, SIEM-

• P99 < 100 ms für

Screening

Anbindung

API-Requests

• RBAC und
ABAC

2.3 Nutzenversprechen
• Reduzierte Komplexität: Ein System statt vieler Insellösungen für Zahlungen,
Partner, Wallets und Reporting.
• Höhere Sicherheit: Durchgängige Kryptographie, Zero-Trust und unveränderliche
Ledger-Einträge.
• Regulatorische Freigabe: MiCA-ready Token-Klassifikation, PSD2-Zahlungsauslöser,
DORA-Resilienz.
• Skalierbarkeit: Von MVP bis globale Clearing-Instanz auf derselben Codebasis.
• Transparenz: Dashboards, Audit-Logs, Echtzeit-Monitoring für alle Stakeholder.

3. Projekt-Kontext & Einordnung
Das Projekt wird im Verzeichnis /run/media/shinehealthcare/
a9496acd-4335-4f6b-9ef4-2a6d2c0ce9ad/Finance System. 26.06.2026
by. Daniel Pohl geführt. Es ist Teil des übergeordneten Hnoss-Ökosystems, das
unter anderem das Twin Taxi Asset / MOSTVALUE-Portal, CBDC-Settlement-Engines,
Asset-Wonder-Dashboards und regulatorische Vertrags-Architekturen umfasst.

3.1 Übergeordnete Bezugsrahmen
BEZUGSRAHMEN

Hnoss / Twin Taxi
Asset

VERZEICHNIS / QUELLE

ROLLE IM FINANCE SYSTEM

Hnoss - Projecte

Ökosystem, Daten- und Asset-

16.06.2026 - 03:13

Referenz, MOSTVALUE-Trigger,

Uhr

Partner-Layer.

CONCEPTS/
SystemHeaven /

Cornerstone-

Cornerstone

Methodology-Stylemain

HPS-Architektur

Wallet & POS

Asset Wonder
Dashboard

CONCEPTS/HPSArchitecture

CONCEPTS/WalletConcept

Asset Wonder
FuLLy/.../hnossvisual-dashboard

8-Layer Validation Framework,
IIOS-Verfassung, IGOS-Scoring,
Zertifizierungstiers.

Zero-Downfall Crypto-Fiat
Integration, symbiotische
Architektur.
Blockchain-Notar für Kassen,
Wallet-Integration, POSWorkflows.
Visualisierungs-Referenz für
Staatsfonds, LP/GLP-Fonds,
Sport-Assets, MiCA-TokenKlassifikation.

Open-Source
Open-Source

Finance & Trading

Katalog potenzieller

Finance

Platforms

Integrations-Plattformen.

Setup.json

3.2 Status & Annahmen
• Status: Konzeptphase (Stand 26.06.2026). Noch keine Produktiv-Umgebung.
• Annahme 1: Das Projekt wird als eigenständige Anwendung innerhalb des HnossÖkosystems betrieben.

• Annahme 2: BaFin-Regulierungsanforderungen gelten als Zielgröße, ohne dass
bereits eine Lizenz vorliegt.
• Annahme 3: Bestehende Strukturen (PORTAL, DATA, CODE, DOCS, SYSTEM,
CONCEPTS, SOURCE, Contracts) werden als Referenz und Ausgangsbasis
übernommen.

4. Domänenabgrenzung & Scope
4.1 In-Scope
DOMÄNE

WAS WIRD ABGEDECKT

BEISPIEL-PROZESSE

Identity &

Benutzer, Rollen, Rechte,

Registrierung, Verifizierung,

Access

KYC, MFA

Rollenzuweisung

Payment
Engine

Ein-/Auszahlungen, SEPA,
Instant, Krypto, interne
Buchungen

Zahlung auslösen, Clearing,
Settlement

Partner

Partner-Stammdaten,

Onboarding, Rating,

Management

Verträge, Banken, Händler

Kommissionsabrechnung

Digitale Wallets, Kassen-

Wallet erstellen, POS-

Integration, QR-Code

Zahlung, Beleg-Notarisierung

Ledger &

Doppelte Buchführung,

Buchungssatz, Ledger-Freeze,

Accounting

Journal, Reconciliation

Reconciliation

Compliance &

AML, KYC, Fraud, Limits,

Monitoring, Screening,

Risk

Reporting

Verdachtsmeldung

Wallet & POS

Reporting &
Analytics

Dashboards, KPIs, Berichte

COB-Bericht, PartnerPerformance

Admin &

Systemeinstellungen,

Gebührenmodell,

Configuration

Parameter

Währungspaare

4.2 Out-of-Scope (MVP)
• Eigene Blockchain als Layer-1 (stattdessen EVM-kompatible Layer-2 oder
permissioned Ledger).
• Lizenzierung als Bank (MVP: Zahlungsinstitut / Fintech unter Auslagerung).
• Vollständige Wertpapierhandels-Plattform (Trading-Integration als Erweiterung).
• Native mobile Apps (MVP: Responsive Web; Apps später per PWA).

5. Stakeholder & Rollenmodell
5.1 Externe Stakeholder
STAKEHOLDER

INTERESSE

ANFORDERUNGEN

Regulatoren (BaFin,

Compliance, Stabilität,

Audit-Trails, Meldewesen,

ECB)

Verbraucherschutz

DORA-Resilienz

Banken &

Interoperabilität,

Zahlungsinstitute

Sicherheit, SLA

Händler & Partner

REST/ISO20022 APIs,
Zertifikate, 99.95 %
Verfügbarkeit

Einfaches Onboarding,

Self-Service, tägliche

schnelle Abrechnung

Auszahlung, Export

Endkunden

Einfache, sichere Zahlung

Investoren

Transparenz, Wachstum

Intuitive UI, Transparenz,
Datenschutz
KPI-Dashboards, RisikoReports

5.2 Interne Rollen

Governance & Management
• Product Owner

Technische Rollen
• Backend Engineers

• Compliance Officer

• Frontend Engineers

• Information Security Officer

• DevOps / SRE

• IT-Betrieb

• QA / Test Automation

6. Geschäftsprozesse & Use Cases
6.1 Core-Prozesskette
1. Onboarding: Identitätsprüfung (KYC) → Vertragsabschluss → WalletProvisionierung → Limits & Freigabe.
2. Zahlungsauslösung: Auftraggeber autorisiert Zahlung → Pre-Checks (Limits,
AML, Liquidität) → Clearing → Settlement → Ledger-Buchung.
3. Partner-Abrechnung: Transaktionserfassung → Kommissionsberechnung →
Rechnungsstellung/Auszahlung → Steuer-Reporting.
4. Monitoring & Reporting: Echtzeit-Monitoring → Anomalie-Erkennung → Berichte
→ Audit-Export.

6.2 Detaillierte Use Cases
ID

UC-001

USE CASE

AKTEURE

Benutzer-

Endkunde,

Registrierung

System

BESCHREIBUNG

Registrierung per E-Mail/
Mobile, Verifizierung,
starke Passwortrichtlinie

ERFOLGSKRITERIUM

Konto aktiviert,
Audit-Trail angelegt

Dokumenten-Upload,
UC-002

KYC-

Endkunde,

Liveness-Check,

Status Level 1/2/3

Verifizierung

Compliance

Sanctions-Screening,

erreicht

manuelle Freigabe

UC-003

Einzahlung
SEPA

Endkunde,

Referenz generieren,

Geld in Echtzeit

Bank,

Überweisung, Matching,

(Instant) oder T+1

System

Gutschrift auf Wallet

verfügbar

ID

UC-004

UC-005

UC-006

UC-007

UC-008

UC-009

UC-010

UC-011

UC-012

UC-013

USE CASE

POS-Zahlung

Interner Transfer

Auszahlung

PartnerOnboarding

AKTEURE

BESCHREIBUNG

ERFOLGSKRITERIUM

Kunde,

QR-Code/Token-Scan,

Zahlung in < 2

Händler,

Betragsprüfung,

Sekunden

POS, System

Autorisierung, Settlement

abgeschlossen

Endkunde,
System

Bank,

AML-Check, Freigabe,

System

SEPA-Überweisung

Partner,
Admin,
System

Notfall-Freeze

im Ledger sichtbar

Geld am Zielkonto
innerhalb SLA

Antragstellung, DueDiligence,

Partner aktiv, API-

Vertragsunterzeichnung,

Limit hinterlegt

API-Key, Whitelisting
Verdachtsfälle

basierte

werden als Alert

Anomalieerkennung

erstellt

Buchhaltung,

Abgleich externe Konten

Differenzen < 0,01

System

vs. interner Ledger

% identifiziert

System

Konfiguration

Transaktion sofort

Regelbasierte und ML-

Monitoring

Gebührenmodell-

Instant, geringe Gebühren
Auszahlungsziel prüfen,

Compliance-

Audit-Export

Wallets im selben System,

Endkunde,

Transaktions-

Reconciliation

Übertragung zwischen

Auditor,
Admin

Admin

ISO, Admin

Export aller relevanten
Ledger-Einträge und
Konfigurationsänderungen

SHA-256 signierter
Export verfügbar

Definition von

Änderung

Gebührenbändern pro

versioniert und

Produkt/Partner

auditierbar

Systemweite oder

Freeze innerhalb <

kundenbezogene Sperre

30 Sekunden

bei Verdacht

wirksam

ID

UC-014

USE CASE

AKTEURE

BESCHREIBUNG

ERFOLGSKRITERIUM

API-Integration

Partner,

OAuth2 / mTLS, Rate-

API-Response P99

Drittanbieter

System

Limits, Webhooks

< 100 ms

Regulatorisches

Compliance,

Automatische Erstellung

Bericht

Reporting

System

von Meldungen (z. B.

termingerecht im

AML, Zahlungsstatistik)

richtigen Format

Visualisierung von

Daten aktualisieren

Umsatz, Gebühren,

sich nahezu in

Ausfällen pro Partner

Echtzeit

PartnerUC-015

PerformanceDashboard

Management,
Admin

7. Systemarchitektur
7.1 Architektur-Prinzipien
• Domain-Driven Design (DDD): Jede Domäne besitzt ein eigenes Bounded Context,
Datenmodell und API-Grenzen.
• Modular Monolith (MVP) → Microservices (Scale): Im MVP alle Module in einem
Service, bei Skalierung extrahiert.
• Event-Driven Architecture: Zustandsänderungen werden als Events publiziert;
andere Dienste reagieren asynchron.
• API-First: Alle Funktionen sind zuerst API-Endpunkte; das Frontend ist ein Consumer.
• Immutable Audit Trail: Jede relevante Änderung wird in einem append-only Ledger
protokolliert.
• Zero-Trust: Keine interne Komponente vertraut einer anderen implizit.

7.2 High-Level Schichtenmodell
┌─────────────────────────────────────────────────────────────────────────┐
│ Präsentationsschicht (Web-Portal, PWA, POS, Dashboards) │
├─────────────────────────────────────────────────────────────────────────┤
│ API-Gateway & Edge Layer (Auth, Rate-Limit, WAF, Cache) │
├─────────────────────────────────────────────────────────────────────────┤
│ Anwendungsschicht (Payment, Partner, Wallet, Ledger, Compliance, │

│ Reporting, Notification, Configuration) │
├─────────────────────────────────────────────────────────────────────────┤
│ Domain-Schicht (Entities, Value Objects, Domain Events, Policies)
│
├─────────────────────────────────────────────────────────────────────────┤
│ Infrastruktur-Schicht (REST/gRPC, DB-Adapter, Broker, Blockchain,
│ │ Banking-Adapter, External Services) │
├─────────────────────────────────────────────────────────────────────────┤
│ Datenschicht (PostgreSQL, Redis, Audit-Ledger, Object Storage,
DWH) │
└─────────────────────────────────────────────────────────────────────────┘

7.3 Komponenten- & Service-Landschaft
KOMPONENTE

VERANTWORTLICHKEIT

SCHNITTSTELLEN

Routing, Auth, Rate-Limiting,

REST, gRPC,

Versioning, Logging

WebSocket

Benutzer, Rollen, MFA, Sessions,

OIDC, OAuth2, LDAP/

Token-Refresh

SCIM

Payment

Lebenszyklus einer Zahlung,

REST Events, Bank-

Orchestrator

Routing, Retry, State-Machine

Adapter, Wallet-Service

CRUD Partner, Verträge, Limits,

REST, Events,

Rating, API-Keys

Notification

Wallet & POS

Wallet-Guthaben, QR-Code-

REST, WebSocket,

Service

Zahlungen, Beleg-Notarisierung

Blockchain-Adapter

Doppelte Buchführung, Journal,

Events, REST, Export-

Freeze, Reconciliation

API

Compliance &

AML, KYC, Fraud, Limits,

Events, REST, externe

Risk

Screening, Case-Management

Screening-Provider

Reporting

Dashboards, KPIs, Berichte,

REST, GraphQL, Export-

Service

Audit-Export

Endpunkte

API Gateway

Identity Service

Partner Service

Ledger Service

KOMPONENTE

VERANTWORTLICHKEIT

SCHNITTSTELLEN

Notification

E-Mail, SMS, Push, Webhooks,

SMTP, SMS-Gateway,

Service

In-App

FCM/APNS

Admin

Feature-Flags, Gebühren,

Configuration

Währungen, Produkte

REST, Audit-Log

7.4 Event-Driven & SAGA-Patterns
Zahlungen sind komplexe, langlaufende Transaktionen über mehrere Services. Sie
werden als Process Manager / SAGA modelliert:
• PaymentCreated → KYC-Check, Limit-Check, Liquiditäts-Check parallel.
• PaymentValidated → Routing-Entscheidung (SEPA, Instant, Krypto).
• PaymentCleared → Ledger-Reservierung, Wallet-Belastung.
• PaymentSettled → Gegenbuchung, Partner-Provision, Notification.
• Compensating Events: Bei Fehlern werden Rückbuchungs-Events ausgelöst
(PaymentReversed, WalletRefunded).

7.5 Einordnung in SystemHeaven & HPS

SystemHeaven 8-Layer: Das Finance System wird auf allen 8 Ebenen verankert:
Eckstein (Barmherzigkeit), Verfassung (IIOS), Prinzipien, Governance, Technische
Standards, Implementierung, Audit (IGOS-Scoring) und kontinuierliche
Verbesserung.

HPS-Architektur: Die Zero-Downfall-Prinzipien werden durch Redundanz, CircuitBreaker, Fallback-Kanäle, Event-Sourcing und immutable Ledger umgesetzt —
Zahlungsausfälle werden vermieden.

8. Integration bestehender Strukturen
Das Finance System übernimmt die bewährte Verzeichnisstruktur aus dem Hnoss-Projekt
und befüllt sie mit Zahlungs- und Partner-spezifischen Artefakten. Bestehende Daten und
Konzepte werden referenziert, nicht kopiert.

VERZEICHNIS

PORTAL/

DATA/

CODE/

DOCS/

QUELLE IM HNOSSPROJEKT

Hnoss -

HTML-Webportale (Admin, Dashboard,

Projecte/

Partner-Portal). Basis für Finance-System-

PORTAL/

UI.

Hnoss -

JSON-Datenbanken, Audit-Ledger,

Projecte/DATA/

Hnoss Projecte/CODE/

Hnoss Projecte/DOCS/

Hnoss SYSTEM/

Projecte/
SYSTEM/

CONCEPTS/

konsolidierte Werte. Basis für
Datenhaltung.
Python-Generatoren, Freeze-System,
SystemD-Skripte. Wiederverwendbare
Patterns.
Gesamtwert-Dokumentation,
Projektdokumentation, Executive
Summary.

SystemD-Service-Files, Desktop-Icons.
Finance-System erhält eigene Services.

Hnoss -

SystemHeaven, HPS, Wallet/POS.

Projecte/

Philosophische und architektonische

CONCEPTS/

Grundlagen.

Hnoss SOURCE/

INHALT / BEDEUTUNG FÜR FINANCE SYSTEM

Projecte/
SOURCE/

Vollständige Original-Kopien. ReferenzBackup.

VERZEICHNIS

Contracts/

QUELLE IM HNOSSPROJEKT

INHALT / BEDEUTUNG FÜR FINANCE SYSTEM

Hnoss -

Verträge, Regulatorik,

Projecte/

Verfahrensdokumentation. Basis für

Contracts/

Partner-Verträge.

Integrationsregel: Das Finance System kopiert keine bestehenden Dateien,
sondern verweist auf sie per relativem Pfad, URI oder Dokumentation. Bei
notwendiger Wiederverwendung wird Code in das eigene CODE/-Verzeichnis
übernommen und versioniert.

9. Datenmodell & Entitäten
9.1 Überblick
Das relationale Datenmodell basiert auf PostgreSQL. Zentrale Domänen sind: Identity,
Partner, Wallet, Payment, Ledger, Compliance, Configuration, Reporting. Jedes Aggregat
besitzt eine UUID, Zeitstempel, einen Tenant-Bezug und einen Verweis auf den AuditLog-Eintrag.

9.2 Kernentitäten
ENTITÄT

User

HAUPTATTRIBUTE

BEZIEHUNGEN

user_id, email, phone,

1:n zu Wallets, KYC-

password_hash, kyc_level, status,

Dokumenten,

created_at, tenant_id

Sessions

partner_id, legal_name, tax_id,
Partner

type, status, risk_class,
api_key_hash, contract_id

Contract

n:m zu Verträgen, 1:n
zu Transaktionen

1:n zu Partner, n:m zu
Produkten

ENTITÄT

HAUPTATTRIBUTE

BEZIEHUNGEN

contract_id, partner_id, type,
start_date, end_date,
fee_schedule, terms_hash
wallet_id, owner_id, currency,
Wallet

balance, reserved_balance,

1:n zu Transactions

status, type
payment_id, type, amount,
Payment

currency, source, target, status,
reference, settled_at
entry_id, payment_id,

LedgerEntry

account_code, debit, credit,
currency, hash, previous_hash

LedgerAccount

account_id, code, name, type,
currency, parent_id

n:1 zu Wallet, 1:n zu
Ledger Entries

n:1 zu Payment,
LedgerAccount

1:n zu LedgerEntry

case_id, type, payment_id,
ComplianceCase

user_id, status, risk_score,

n:1 zu Payment, User

alert_reason, reviewer_id

AuditLog

Product /
FeeSchedule

log_id, entity_type, entity_id,

Verweis auf alle

action, actor_id, payload_hash,

mutierenden

timestamp, signature

Operationen

product_id, name, type, fee_fixed,
fee_variable, min_fee, max_fee,

n:m zu Contracts

valid_from

9.3 Audit-Ledger & Hash-Chain
Jede mutierende Operation erzeugt einen AuditLog-Eintrag, der in eine append-only
Datei (audit_ledger.jsonl) geschrieben wird. Jede Zeile enthält einen SHA-256Hash über den aktuellen Payload sowie den vorherigen Hash, sodass eine Kette entsteht.
Manipulation früherer Einträge würde die Hash-Kette brechen.

{ "timestamp": "2026-06-26T12:00:00Z", "entity_type": "Payment",
"entity_id": "pay_abc123", "action": "SETTLED", "actor_id":
"user_42", "payload_hash": "sha256:a3f...", "previous_hash":
"sha256:9d2...", "signature": "ed25519:..." }

10. Modulkatalog
Das Finance System wird in 10 Kernmodule unterteilt. Jedes Modul ist ein Bounded
Context mit eigenen Endpunkten, Datenmodell, Sicherheitsrichtlinien und Tests.
MODUL

1. Identity &
Access

ZWECK

KEY FEATURES

Authentifizierung,

OIDC/OAuth2, RBAC/

Autorisierung,

ABAC, KYC-Level 1-3,

KYC, MFA

Self-Service

State Machine,
2. Payment

Lebenszyklus

Engine

jeder Zahlung

Routing, Retry,
Idempotency, Instant,
SEPA, Krypto,
Refunds

3. Partner
Management

Verwaltung von
Partnern &
Verträgen

NestJS /
FastAPI,
PostgreSQL,
RabbitMQ

Vertragsversionen,

Workflow-

API-Keys, Limits

Engine

POS

& Kassen-Zahlung

Beleg-Notarisierung,
Token-Transfer

Reconciliation

Redis

Doc-Sign,

Wallets, QR-Code,

Accounting

WebAuthn,

Diligence,

Digitale Geldbörse

Journal,

Authentik,

REST API,

4. Wallet &

5. Ledger &

Keycloak /

Onboarding, Due-

Multi-Currency

Buchhaltung,

TECH-NOTIZEN

BlockchainAdapter, React
POS, PWA

Doppelte
Buchführung,

PostgreSQL +

Kontenplan, Journal,

JSONL Ledger

Freeze, Hash-Chain

MODUL

ZWECK

KEY FEATURES

Regelbasiertes + ML6. Compliance

AML, Fraud,

Scoring, Sanctions-

& Risk

Limits, Screening

Screening, CaseManagement
Real-Time

7. Reporting &

Dashboards,

Dashboards, Drill-

Analytics

Berichte, KPIs

Down, Export, AuditExport
E-Mail, SMS, Push,

8. Notification

Kommunikation &

& Workflow

Automatisierung

Webhooks,
Escalation,
GenehmigungsWorkflows

9.
Configuration
& Fees

Python,
Screening-API

React +
Recharts,
ClickHouse

BullMQ /
Celery,
SendGrid/
Twilio

Feature-Flags,

Gebühren- und

Gebührenbänder,

Parameter-DB,

System-

Währungen, Tenant-

Versionierung

Konfiguration

Config

10. Integration

Externe

Open Banking,

& API Hub

Anbindungen

Crypto-Node, KYCProvider

11. Technologie-Stack
11.1 Empfohlener Stack

Frontend

Rule-Engine,

Produkt-,

Banking-Adapter,

LAYER

TECH-NOTIZEN

TECHNOLOGIE

React 18+ + TypeScript
+ Vite

BEGRÜNDUNG

AdapterPattern, gRPC/
REST, mTLS

LAYER

TECHNOLOGIE

BEGRÜNDUNG

Moderne Komponenten-Architektur,
schnelles Build-System, großes
Ökosystem.

UI-Bibliothek

Backend

Datenbank

Cache &
Sessions

Tailwind CSS + shadcn/

Konsistentes, zugängliches Design,

ui + Lucide Icons

geringe Bundle-Größe.

NestJS (Node.js) oder

Modularität, OpenAPI, DDD-

FastAPI (Python)

freundlich, Performance-Optionen.

PostgreSQL 16

Redis 7

ACID, JSONB, Partitionierung,
erweiterbare Typen.
Low-Latency, Pub/Sub, Streams,
Rate-Limiting.

Message

RabbitMQ oder Apache

Event-Routing, SAGA, Dead-Letter-

Broker

Kafka

Queues.

EVM Layer-2 (Polygon,
Blockchain

Arbitrum) oder
Hyperledger

Auth

Keycloak oder Authentik

API-Gateway

Traefik oder Kong

Observability

CI/CD

Infrastructure

Prometheus + Grafana +
Loki + OpenTelemetry

MiCA-konforme Notarisierung,
geringe Kosten.

OIDC/OAuth2, MFA, LDAP,
Federation.
Routing, SSL, Rate-Limit,
Observability.

Metrics, Logs, Traces, Alerting.

GitHub Actions + Docker

Automatisierung,

+ Docker Compose

Reproduzierbarkeit.
Containerisierung, Orchestrierung.

LAYER

TECHNOLOGIE

BEGRÜNDUNG

Docker, Docker
Compose, optional
Kubernetes

Tests

Jest, Playwright, pytest,
k6

Unit, Integration, E2E, Load-Tests.

11.2 Alternative Stack-Varianten
• Python-First: FastAPI + SQLAlchemy + Celery + React. Ideal für datenintensive
Berechnungen.
• Node-First: NestJS + Prisma + BullMQ + React. Ideal für Echtzeit-APIs.
• Hybrid: Payment Engine und Wallet in Node.js, Risk Engine und Ledger in Python.

12. Sicherheitskonzept
12.1 Sicherheitsziele

Vertraulichkeit

Integrität

Verfügbarkeit

• TLS 1.3 überall

• SHA-256 Hash-

• Multi-AZ-

• Field-Level

Chain für Audit-

Deployment

Encryption für PII

Logs

• DDoS-Schutz,

• Secrets in Vault

• Signierte Events

Rate-Limiting

und API-

• Backup & Disaster

Responses

Recovery

• Code-Signing,
SBOM

12.2 Sicherheitskontrollen
KONTROLLE

Zero-Trust Network

Authentifizierung

Autorisierung

Datenverschlüsselung

Key Management

API-Sicherheit

Logging & Monitoring

Incident Response

Secure SDLC

UMSETZUNG

mTLS zwischen Services, Netzwerk-Segmentierung, kein
implizites Vertrauen.
OIDC/OAuth2, MFA (TOTP/WebAuthn), Passkeys,
Refresh-Token-Rotation.
RBAC + ABAC, Least Privilege, Policy-as-Code (OPA).
At-Rest AES-256, In-Transit TLS 1.3, In-Use Memorysafe.
HSM oder Cloud KMS, Schlüsselrotation, Separation of
Duties.
WAF, Input-Validierung, Rate-Limiting, IdempotencyKeys, CSRF-Schutz.
Zentrales SIEM, Alerting auf Anomalien, unveränderliche
Logs.
Runbooks, Eskalationspfad, automatischer Freeze,
Forensik-Export.
SAST, DAST, Dependency-Scanning, ContainerScanning, Penetration-Tests.

12.3 Freeze-System
Inspiriert durch mostvalue_freeze_system.py aus dem Hnoss-Projekt: Ein globaler
oder selektiver Freeze kann jederzeit ausgelöst werden. Freeze- und UnfreezeOperationen werden mit Begründung, Autorität und Zeitstempel im Ledger festgehalten.

13. Compliance & Regulatorik
13.1 Regulatorische Anforderungen
REGULIERUNG

MiCA (EU)

RELEVANZ

Krypto-AssetVerordnung

UMSETZUNG IM FINANCE SYSTEM

Token-Klassifikation, Whitepaper,
Reserve-Anforderungen, CASPLizenzpfad.
SCA, Zahlungsauslöser,

PSD2 / PSD3

Zahlungsdienste

Kontoinformationsdienst, ConsentManagement.

DORA

Operative Resilienz

ICT-Risikomanagement, IncidentManagement, Penetration-Tests, BCP.
Privacy by Design,

GDPR

Datenschutz

Datenminimierung, Löschungsrecht,
Verzeichnis.
KYC, Risk-Based Approach,

AML5 / AML6

Geldwäscheprävention

Transaktionsmonitoring,
Verdachtsanzeige.

GoBD (DE)

Ordnungsmäßige

Unveränderliche Buchhaltungsdaten,

Buchführung

revisionssichere Archivierung.

13.2 Compliance-Prozesse
• KYC-Stufen: Level 1 (E-Mail/Phone), Level 2 (ID + Adresse), Level 3 (Source of
Funds, EDD).
• AML-Monitoring: Echtzeit-Regeln (Limits, Velocity, Geografie, Muster) +
regelmäßiges ML-Retraining.
• Verdachtsfall-Workflow: Alert → Case → Review → Entscheidung (Freigabe /
Freeze / Meldung) → Audit-Log.

• Regulatorisches Reporting: Automatische Meldungen an BaFin/BAFI/EZB-Formate,
mit Genehmigungs-Workflow.

14. Zahlungsverkehr & Partnerverwaltung
14.1 Zahlungsarten & Routing
ZAHLUNGSART

TECHNIK

SEPA-

Pain.001 /

Überweisung

Camt.054

SEPA Instant
Interner Transfer

Krypto-Settlement

POS-Zahlung

SLA

KOSTEN

T+1

Niedrig

SCT Inst

< 10 Sekunden

Mittel

Internes Ledger

Sofort

Sehr niedrig

EVM Smart

Blockzeit (≈ 2–12

Contract

Sekunden)

QR-Code /
Wallet-App

Kartenzahlung

Tokenized Card

(Token)

on File

< 2 Sekunden

Sofort

Gas-Fee

Konfigurierbar

Interchange +
Gebühr

14.2 Partner-Lifecycle
1. Antrag: Online-Formular, USt-Id, Vertragstyp, erwartetes Volumen.
2. Due-Diligence: Handelsregister, Sanctions-Screening, Bonitätsprüfung.
3. Vertragsabschluss: Digitale Signatur, AGB, Gebührenmodell, SLA.
4. Technische Integration: API-Key, Webhook-Endpoint, IP-Whitelisting, SandboxTests.
5. Live-Betrieb: Transaktionen, Monitoring, monatliche Abrechnung, jährliche Review.
6. Offboarding: Kündigung, Settlement offener Posten, Deaktivierung API-Keys,
Archivierung.

14.3 Kommissions- & Gebührenmodell
Das Gebührenmodell ist pro Partner und Produkt konfigurierbar: Festbeträge, prozentuale
Anteile, Min-/Max-Gebühren, Staffelpreise nach Volumen, Partner-Abrechnungsintervalle
(täglich, wöchentlich, monatlich). Jede Änderung wird versioniert und auditierbar im
Ledger abgelegt.

15. API-Design & Integrationen
15.1 API-Prinzipien
• RESTful + JSON: Standard für CRUD und Zahlungsoperationen.
• gRPC: Für interne Service-zu-Service-Kommunikation mit hohem Durchsatz.
• Idempotency: Jede schreibende Operation benötigt einen Idempotency-Key.
• Versionierung: API-Versionen im Pfad (/api/v1/...) oder via Header.
• Webhooks: Asynchrone Benachrichtigungen an Partner bei Statusänderungen.
• OpenAPI 3.1: Spezifikation ist Single-Source-of-Truth für SDKs und Tests.

15.2 Beispiel-Endpunkte
METHODE

ENDPOINT

ZWECK

POST

/api/v1/payments

Zahlung auslösen

GET

/api/v1/payments/{id}

Zahlungsstatus abfragen

POST

/api/v1/partners

Partner registrieren

GET

/api/v1/wallets/{id}/balance

Guthaben abfragen

POST

/api/v1/wallets/{id}/transfer

Interner Transfer

POST

/api/v1/withdrawals

Auszahlung beantragen

GET

/api/v1/ledger/entries

Ledger-Einträge abfragen

METHODE

ENDPOINT

ZWECK

POST

/api/v1/compliance/cases

Compliance-Fall anlegen

GET

/api/v1/reports/liquidity

Liquiditätsbericht

POST

/api/v1/admin/freeze

Freeze auslösen

15.3 Externe Integrationen
• Banking: SEPA (Pain.001/Camt), SWIFT (MT/MX), Open Banking (Berlin Group /
STET).
• Krypto: EVM-Node (Alchemy/Infura), Wallet-Connect, Block Explorer (Blockscout).
• Compliance: KYC-Provider (Onfido, Jumio), Sanctions-Screening (Dow Jones,
Refinitiv).
• Tax & Accounting: Datev, SAP, CSV-Export, ELSTER-Schnittstelle.
• Communication: E-Mail (SendGrid, AWS SES), SMS (Twilio), Push (Firebase).

16. Frontend & User Experience
16.1 UI-Prinzipien
• Mobile-First: Alle Endkunden- und Händler-Workflows sind primär für mobile Geräte
optimiert.
• Progressive Disclosure: Komplexe Informationen (z. B. Compliance-Status, Ledger)
werden erst auf Anfrage angezeigt.
• Consistency: Einheitliche Design-Sprache über Admin-, Partner- und EndkundenPortal.
• Accessibility: WCAG 2.1 AA, Tastatur-Navigation, Screenreader-Support.
• Performance: Lazy Loading, Code-Splitting, Skeletons, optimistische UI-Updates.

16.2 Portale
PORTAL

Admin Portal

ZIELGRUPPE

Interne Admins,
Compliance

KERNFUNKTIONEN

User-Management, Partner-Review,
Compliance-Cases, Freeze, Reporting,
Konfiguration
Transaktionsübersicht, Auszahlungen,

Partner

Händler, Banken,

Portal

Fonds

Endkunden

Privat-/

Konto, Wallet, Zahlungen, KYC, Historie,

Portal

Geschäftskunden

Support

POS-

Händler,

Interface

Kassensysteme

Rechnungen, API-Keys, PerformanceReports

QR-Code-Generierung,
Zahlungsbestätigung, Offline-Modus,
Tagesabschluss

16.3 Design-Tokens
Das UI verwendet ein konsistentes Farb- und Typografie-System. Primärfarbe Gold für
Werte und Status, Cyan für Informationen, Grün für Erfolg, Rot für Warnungen, Lila für
Krypto-Assets. Die Schriftfamilien sind eine saubere Sans-Serif für UI und eine
Monospace für Beträge und Adressen.

17. DevOps, Betrieb & SystemD
17.1 Deployment-Strategie
• Development: Lokale Docker-Compose-Umgebung mit Hot-Reload.
• Staging: Produktionsnahe Umgebung mit TLS, Monitoring, Dummy-Bank-Adapter.
• Production: Multi-AZ, Blue/Green-Deployment, Canary-Releases.
• Feature Flags: Schrittweise Rollout neuer Funktionen pro Tenant oder Partner.

17.2 SystemD-Integration
Für Linux-Desktops und Server wird ein SystemD-Service-Unit bereitgestellt, der das
Portal und die Backend-Services startet. Desktop-Shortcuts ermöglichen das schnelle
Öffnen des Portals und den Neustart des Services.

[Unit] Description=Finance System Portal After=network.target
postgresql.service redis.service [Service] Type=simple User=finance
WorkingDirectory=/opt/finance-system ExecStart=/opt/finance-system/
start-portal.sh Restart=on-failure RestartSec=5 [Install]
WantedBy=multi-user.target

17.3 Monitoring & Alerting
BEREICH

Infrastruktur

Logs

Traces

Alerts

Health

TOOL

METRIKEN

Prometheus +

CPU, RAM, Disk, Netzwerk, Container-

Grafana

Health

Loki / Fluentd

Strukturierte Logs, Audit-Log-Separation

OpenTelemetry +
Jaeger

Request-Latenz, Service-Abhängigkeiten

Alertmanager /

SLA-Verletzungen, Sicherheitsvorfälle,

PagerDuty

Compliance-Delays

Traefik / UptimeKuma

Endpoint-Health, Zertifikatsablauf

18. Performance, Skalierung & Hochverfügbarkeit
18.1 Performance-Ziele
METRIK

ZIEL

MESSMETHODE

API-Latenz (P99)

< 100 ms

OpenTelemetry / k6

POS-Zahlung

< 2 Sekunden

End-to-End-Timer

SEPA Instant

< 10 Sekunden

Bank-Adapter-Logs

Verfügbarkeit

99.95 %

Uptime-Monitoring

Throughput

10.000+ TPS

Load-Tests

Recovery Time

< 30 Minuten

Disaster-Recovery-Tests

18.2 Skalierungsmechanismen
• Read-Scaling: Read-Replicas für PostgreSQL, Redis-Cluster, CDN für statische
Assets.
• Write-Scaling: Partitionierung der Ledger- und Payment-Tabellen nach Tenant/
Zeitraum.
• Async-Entkopplung: Message Broker für nicht-blockierende Verarbeitung.
• Auto-Scaling: Container-Replikation basierend auf CPU/Request-Queue.
• Caching: Redis für Sessions, Rate-Limits, Gebührenmodelle; CDN für Portal-Assets.

18.3 Hochverfügbarkeit
Active-Passive oder Active-Active-Setup je nach Komponente. Datenbank mit synchroner
Replikation über Verfügbarkeitszonen. Message Broker mit Quorum. API-Gateway mit
Health-Checks und automatischem Failover. Backups stündlich, täglich und monatlich, mit
getesteter Wiederherstellung.

19. Roadmap & Phasenplan
19.1 Phase 0: Foundation (Woche 1–4)
• Projektsetup, Repository, CI/CD, Entwicklungsumgebung.
• Übernahme der Hnoss-Strukturen (README, SystemD, DOCS).
• Definition von API-First-Spezifikationen (OpenAPI).
• Sicherheits- und Compliance-Framework.

19.2 Phase 1: MVP (Woche 5–16)
• Identity & Access (Registrierung, KYC Level 1-2, MFA).
• Wallets & interne Transfers.
• SEPA-Einzahlung und -Auszahlung (T+1).
• Partner-Onboarding (manuelle Freigabe).
• Admin- und Endkunden-Portal (Basis).
• Audit-Ledger mit Hash-Chain.

19.3 Phase 2: Scale & Compliance (Monat 5–9)
• SEPA Instant, POS-Zahlung, QR-Code.
• Compliance-Engine (AML, Fraud, Limits).
• Partner-Self-Service, API-Keys, Webhooks.
• Reporting & Analytics, Echtzeit-Dashboards.
• Load-Tests, Penetration-Tests, DORA-Dokumentation.

19.4 Phase 3: Advanced & Ecosystem (Monat 10–18)
• Krypto-Settlement, Smart-Contract-Notarisierung.
• Open-Banking-Integration.
• MiCA-Whitepaper, Token-Klassifikation, CASP-Vorbereitung.
• Multi-Tenancy, White-Label für Partner.
• Mobile Apps (PWA / Capacitor).

19.5 Meilensteine
MEILENSTEIN

ZIELTERMIN

DELIVERABLE

Woche 4

Genehmigtes Architektur-Dokument

MVP Live

Monat 4

Registrierung, Wallet, SEPA-Einzahlung

Compliance Gate

Monat 7

AML/KYC-Prozesse, Audit-Trail, DORA-Doku

Partner Go-Live

Monat 9

Partner-Portal, API, erste Live-Partner

MiCA-Readiness

Monat 15

Architecture
Review

Whitepaper, Token-Klassifikation, CASPRoadmap

20. Risikomanagement & Mitigations
20.1 Risikomatrix

RISIKO

EINTRITTS-

SCHADENS-

WAHRSCHEINLICHKEIT

AUSMASS

MITIGATION

Früher BaFin-Dialog,
Regulatorische
Ablehnung

Mittel

Hoch

Anwalt, ComplianceFirst-Ansatz,
Sandbox-Betrieb.
Zero-Trust, Pentests,

Sicherheitsvorfälle
(Breach)

Mittel

Sehr hoch

HSM, Bug-Bounty,
Incident Response,
Freeze.

PerformanceEngpässe

Load-Tests, Caching,
Hoch

Mittel

Partitionierung, AutoScaling.

RISIKO

EINTRITTS-

SCHADENS-

WAHRSCHEINLICHKEIT

AUSMASS

MITIGATION

Sandbox, APIPartner-Integration
fehlerhaft

Hoch

Mittel

Versionierung,
Webhooks, RetryLogik, Fallbacks.
Clearing-Reserven,

Liquiditätsengpässe

Niedrig

Hoch

Limits, EchtzeitLiquiditätsmonitoring,
Banking-Partner.
Backups,
Replikation,

Datenverlust

Niedrig

Sehr hoch

Immutable Ledger,
Disaster-RecoveryTests.

SchlüsselpersonenRisiko

Dokumentation,
Mittel

Hoch

Pairing, Bus-Factor,
Skill-Transfer.

20.2 Eskalations- & Incident-Prozess
1. Erkennung: Monitoring, Alert, manuelle Meldung.
2. Klassifizierung: Sicherheit, Compliance, Performance, Verfügbarkeit.
3. Containment: Automatischer Freeze, Isolation betroffener Komponenten.
4. Investigation: Forensik-Team, Audit-Log-Analyse, Root-Cause.
5. Recovery: Patch, Rollback, Kommunikation, Wiederinbetriebnahme.
6. Post-Incident: Lessons-Learned, Prozessanpassung, Retraining.

21. KPIs & Erfolgsmetriken
21.1 Technische KPIs
KPI

ZIEL

MESSZYKLUS

API-Verfügbarkeit

99.95 %

Monatlich

API-Latenz P99

< 100 ms

Täglich

Fehlerrate

< 0.1 %

Täglich

Mean Time To Recovery

< 30 Minuten

Pro Incident

Code-Coverage

> 80 %

Pro Build

Security-Findings (Critical)

0

Pro Release

21.2 Geschäftliche KPIs
KPI

Registrierte Benutzer

KYC-Conversion

Transaktionsvolumen

ZIEL

Monatliches Wachstum 15
%
> 70 %
Monatliches Wachstum 20
%

MESSZYKLUS

Monatlich

Wöchentlich

Monatlich

Partner- onboarding-Zeit

< 5 Werktage

Pro Partner

Auszahlungs-SLA-Einhaltung

> 99 %

Monatlich

<5%

Monatlich

Compliance-Alert-False-PositiveRate

KPI

ZIEL

MESSZYKLUS

Customer Support NPS

> 50

Quartalsweise

22. Integrationskatalog Open-Source Finance
Aus dem vorhandenen Dokument Open-Source Finance & Trading Platforms
Setup.json lassen sich für verschiedene Finance-System-Module folgende OpenSource-Projekte als Referenz oder Integration in Betracht ziehen:

SYSTEMKATEGORIE

BEISPIEL-PROJEKTE

Portfolio-Tracking

Ghostfolio, Maybe

Trading-Engine

Exchange / Matching

VERWENDUNGSZWECK IM
FINANCE SYSTEM

Anlagen- und Wallet-Übersicht
für Endkunden und Partner.

QuantConnect Lean,

Erweiterte Handels- und

Nautilus Trader,

Routing-Algorithmen

Hummingbot

(Erweiterung).

Peatio, Barong,
Hummingbot

Token-Orderbuch und
Liquiditätsmanagement
(optional).
Partner- und Kunden-

CRM / Partner

Twenty

Beziehungsmanagement,
Vertrieb.

Headless CMS /
Backoffice

Strapi, Directus

Uniswap Interface,
DeFi / Wallet

MetaMask, Rainbow,
Zerion

Block Explorer

Blockscout

Admin-Inhalte, FAQ,
Produktdaten, Konfiguration.

Krypto-Wallet-Referenz und
Token-Swap-UI.

Transparenz für KryptoTransaktionen.

SYSTEMKATEGORIE

BEISPIEL-PROJEKTE

Notizen /
Wissensmanagement

Karakeep

VERWENDUNGSZWECK IM
FINANCE SYSTEM

Interne Recherche und
Knowledge Base.

Integrationshinweis: Nicht alle Systeme können gemeinsam in einer einzigen
Docker-Compose-Datei produktiv betrieben werden. Empfohlen wird ein
modulares Deployment pro logischer Gruppe mit zentralem Reverse-Proxy (z. B.
Traefik oder EasyPanel) und getrennten Datenbank-Instanzen.

23. Glossar
BEGRIFF

ABAC

AML

CASP

CQRS

DORA

EVM

HPS

DEFINITION

Attribute-Based Access Control — Zugriff basierend auf
Attributen von Benutzer, Ressource und Umgebung.
Anti-Money Laundering — Geldwäscheprävention.
Crypto-Asset Service Provider — Dienstleister für Krypto-Assets
nach MiCA.
Command Query Responsibility Segregation — Trennung von
Lese- und Schreibmodellen.
Digital Operational Resilience Act — EU-Verordnung für digitale
Resilienz.
Ethereum Virtual Machine — Laufzeitumgebung für Smart
Contracts.
High-Potential-Scale Architecture — Zero-Downfall Crypto-Fiat
Integration Framework.

BEGRIFF

IGOS

KYC

MiCA

DEFINITION

Integrated Governance & Operational Score — 6-dimensionales
Bewertungsmodell aus SystemHeaven.
Know Your Customer — Identitätsprüfung.
Markets in Crypto-Assets — EU-Verordnung für KryptoWertpapier.

MVP

Minimum Viable Product — Minimal produktiv nutzbare Version.

POS

Point of Sale — Kassen-/Verkaufsstelle.

RBAC

Role-Based Access Control — rollenbasierte Zugriffssteuerung.

SAGA

SCA

SEPA

SIEM

SystemHeaven

Zero-Trust

Langlaufende Transaktion über mehrere Services mit
Kompensationslogik.
Strong Customer Authentication — Starke
Kundenauthentifizierung (PSD2).
Single Euro Payments Area — Einheitlicher EuroZahlungsverkehrsraum.
Security Information and Event Management — Zentrale
Sicherheitsüberwachung.
8-Layer Enterprise Validation Framework mit IIOS-Verfassung.
Sicherheitsmodell ohne implizites Vertrauen innerhalb des
Netzwerks.

25. Detailliertes Datenmodell
25.1 Entitäts-Relationship-Modell
Kerneinheiten und Kardinalitäten:
• User 1:n Wallet, 1:n KYC-Dokumente, 1:n AuditLog
• Partner 1:n Contract, 1:n Payment, 1:n API-Key
• Wallet 1:n Payment (as source/target), 1:n LedgerEntry
• Payment 1:n LedgerEntry, 0:n ComplianceCase
• Product n:m Contract (via FeeSchedule)
• LedgerAccount 1:n LedgerEntry
• ComplianceCase n:m User/Partner/Payment

25.2 Attribute & Constraints
TABELLE

users

partners

SCHLÜSSELATTRIBUTE

user_id (PK), email, phone,
kyc_level, status, tenant_id

partner_id (PK), legal_name,
tax_id, type, risk_class, status

contract_id (PK), partner_id
contracts

(FK), type, start_date,
fee_schedule_id

wallets

email UNIQUE, status IN
(ACTIVE, SUSPENDED,
FROZEN), kyc_level 1..3
tax_id UNIQUE, status IN
(PENDING, ACTIVE,
SUSPENDED, CLOSED)

start_date <= end_date,
valid JSON fee_schedule

wallet_id (PK), owner_id (FK),

balance >=

owner_type, currency,

reserved_balance,

balance, reserved_balance

currency ISO 4217

payment_id (PK), type,
payments

CONSTRAINTS

amount, currency, source_id,

idempotency_key
UNIQUE, amount > 0,
status valid enum

TABELLE

SCHLÜSSELATTRIBUTE

CONSTRAINTS

target_id, status,
idempotency_key
entry_id (PK), payment_id
ledger_entries

(FK), account_id (FK), debit,
credit, hash, previous_hash

debit/credit numeric, hash
NOT NULL

code UNIQUE, type IN
ledger_accounts

account_id (PK), code, name,

(ASSET, LIABILITY,

type, currency

EQUITY, REVENUE,
EXPENSE)
status IN (OPEN,

compliance_cases

case_id (PK), type, entity_id,

REVIEW, ESCALATED,

risk_score, status, reviewer_id

CLOSED), risk_score
0..100

log_id (PK), entity_type,
audit_log

entity_id, action, actor_id,

timestamp, hash,

timestamp, payload_hash,

signature NOT NULL

signature
product_id (PK), name,
products

fee_fixed, fee_variable,
min_fee, max_fee

fee_variable >= 0,
min_fee <= max_fee

25.3 Beispiel-Journal
ENTRY_ID

LE-001

ACCOUNT

2000
Kundenverbindlichkeiten

DEBIT

CREDIT

HASH

100.00

0.00

sha256:a1b2c3...

LE-002

1000 Bankguthaben

0.00

100.00

sha256:d4e5f6...

LE-003

4000 Gebührenerlöse

0.00

1.50

sha256:g7h8i9...

25.4 Partitionierung & Indizierung
• Partitionierung nach tenant_id und created_at für payments und
ledger_entries.
• Indizes: idx_payments_status_created, idx_ledger_hash,
idx_audit_actor_time.
• Read-Repliken für Reporting und Compliance-Abfragen.

26. Funktionskatalog
26.1 Identity & Access
FUNKTION

INPUT

OUTPUT

email, phone,
registerUser

password,

E-Mail-Verifizierung,
user_id, wallet_id

tenant_id

verifyKYC

authenticate

status,

documents

reviewer_id

password,
MFA-Code

authorize

resetPassword

user_id,
resource, action
email, resettoken

keine Duplikate,
Passwort-Policy

user_id, level,

email/

BUSINESS RULES

access_token,
refresh_token

allow/deny

success

Stufenabhängig,
manuelle Review ab
Level 2
Rate-Limit, MFA ab
Level 2, Passkey
optional
RBAC + ABAC, TenantIsolation

Token-Ablauf, Audit-Log

26.2 Payment Engine
FUNKTION

INPUT

amount, currency,
createPayment

source, target,
idempotency_key

OUTPUT

BUSINESS RULES

payment_id,

Validierung, KYC-

status

Check, Limit-Check

route (SEPA/
routePayment

payment_id

Instant/
Crypto/POS)

clearPayment

settlePayment

reversePayment

payment_id

status
CLEARED

Routing-Regeln, SLA,
Liquidität

Reservierung,
Gegenbuchung,
Provision

status

Endgültige Buchung,

SETTLED

Notification

payment_id,

status

Freigabe,

reason

REVERSED

Kompensationsbuchung

OUTPUT

BUSINESS RULES

payment_id

26.3 Wallet & POS
FUNKTION

createWallet

INPUT

owner_id,
currency

wallet_id

from_wallet,
internalTransfer

to_wallet,

payment_id

amount
merchant_id,
generatePOSQR

amount,
currency

confirmPOSPayment

Max. 1 Wallet pro
Währung & Owner

Guthabenprüfung,
same-tenant, sofort

qr_code,

Merchant aktiv,

payment_id

Gebührenmodell

receipt

FUNKTION

INPUT

OUTPUT

payment_id,

Notarisierung

signature

optional

wallet_id,
withdraw

BUSINESS RULES

amount,

withdrawal_id

bank_account

KYC Level 2, Limit,
SEPA-Validierung

26.4 Partner & Contract
FUNKTION

INPUT

OUTPUT

legal_name,
submitPartner

tax_id, type,

Validierung,
partner_id

documents

approvePartner

SanctionsScreening

partner_id,

status

Due-Diligence

reviewer_id

ACTIVE

abgeschlossen

partner_id,
createContract

BUSINESS RULES

product_ids,

contract_id

fee_schedule

rotateApiKey

partner_id, key_id

new_key

generatePartnerReport

partner_id, period

PDF/CSV

Versionierung,
Signatur

Audit-Log, alte KeyInaktivierung
Abrechnung nach
Gebührenmodell

26.5 Compliance & Risk
FUNKTION

INPUT

screenEntity

entity_id, type

OUTPUT

BUSINESS RULES

hits,

Sanctions, PEP,

risk_score

Adverse Media

FUNKTION

INPUT

OUTPUT

evaluateRules

payment_id

alerts

createCase

entity_id, type, alerts

case_id

reviewCase

case_id, decision,
reviewer_id

status

entity_type,
freeze

entity_id, reason,

freeze_id

authority

regulatoryReport

report_type, period

file

BUSINESS RULES

Velocity, Limits,
Geografie, Muster
Auto-Eskalation ab
Score 80
4-Augen bei Freeze/
Meldung

Global, Tenant, User,
Partner, Wallet

GenehmigungsWorkflow

26.6 Reporting & Analytics
FUNKTION

INPUT

liquidityReport

currency, date

transactionReport

auditExport

kpiDashboard

period, tenant,
partner

OUTPUT

BUSINESS RULES

balance,

End-of-Day

reserved, net

Snapshots

CSV/PDF

Filter, Aggregation,
Drill-Down

entity_id,

JSONL mit

Unveränderlich,

date_range

Hash-Chain

signiert

tenant, period

charts, metrics

Near-Real-Time

27. Ebenen- & Framework-Mapping
27.1 SystemHeaven 8-Layer Mapping

LAYER

0

SYSTEMHEAVENNAME

Eckstein /

Ethik, kundenfreundliche Gebühren,

Barmherzigkeit

Transparenz, Finanzbildung

1

Verfassung / IIOS

2

Strategie

3

Architektur

4

Engineering

5

Integration

6

Operation

7

FINANCE SYSTEM-AUSPRÄGUNG

Compliance-Framework, Governance, RACI,
Policies
Produktvision, Roadmap, MiCA/CASP-Strategie,
Partner-Ökosystem
DDD, Event-Driven, SAGA, Zero-Trust, API-First
NestJS/FastAPI, React, PostgreSQL, Redis,
RabbitMQ, Docker
Banking, SEPA, Krypto, Open Banking, KYC,
Webhooks
SystemD, Monitoring, Incident Response,
Backup, DR

Continuous

IGOS-Scoring, KPIs, Pentests, Feedback-Loops,

Improvement

Retraining

27.2 IGOS-Score-Beispiel

DIMENSION

Intention

BEISPIELSCORE

9/10

BEGRÜNDUNG

Klare ethische & regulatorische Zielsetzung

DIMENSION

BEISPIELSCORE

BEGRÜNDUNG

Governance

8/10

RBAC, Policies, Compliance-Cases

Operation

8/10

Monitoring, Backup, Incident Response

Security

9/10

Zero-Trust, HSM, Audit-Ledger

Scalability

8/10

Partitionierung, Caching, Auto-Scaling

Integration

7/10

Adapter-Pattern, viele externe Schnittstellen
geplant

27.3 HPS-Levels (High-Potential-Scale)
LEVEL

CHARAKTERISTIK

Resilienz

Zero-Downfall

Sicherheit

Defense in Depth

Skalierung

Horizontal & Vertikal

Compliance

Integration

Regulatorik by
Design
Symbiotisch

UMSETZUNG

Multi-AZ, Quorum, Fallback, CircuitBreaker
Zero-Trust, HSM, Audit, Freeze
Partitionierung, Read-Replicas, AutoScaling

MiCA, PSD2, DORA, GDPR, AML

Fiat <→ Krypto, Banking, Open Banking

28. Änderungshistorie
VERSION

DATUM

AUTOR

ÄNDERUNGEN

Erstfassung des vollständigen
1.0

26.06.2026

Daniel
Pohl

Gesamtkonzepts für das Finance System
inklusive Architektur, Datenmodell,
Sicherheit, Compliance, Roadmap, Risiken,
KPIs, Glossar.
Erweiterung um detailliertes Datenmodell
(ERM, Attribute, Constraints, Beispiel-

2.0

26.06.2026

Daniel

Journal), vollständigen Funktionskatalog

Pohl

(Identity, Payment, Wallet/POS, Partner,
Compliance, Reporting) sowie EbenenMapping (SystemHeaven, IGOS, HPS).

Finance System — Gesamtkonzept · 26.06.2026 · Daniel Pohl

