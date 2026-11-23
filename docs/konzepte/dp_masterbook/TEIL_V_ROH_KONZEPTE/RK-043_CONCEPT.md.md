# RK-043 — CONCEPT.md

**Typ:** .md · **Umfang:** 1,643 Wörter (~4.7 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# SyncFlow: Launch-Set und technisches Gesamtkonzept

## Status und Quellenlage

Dieses Paket enthält drei Launch-Visuals sowie eine technische Konzeptfassung für die von dir genannten Funktionen **Picture in Picture (PIP)** und **Favorite Task Pin to Taskbar**. Der bereitgestellte Gemini-Link ist öffentlich erreichbar, zeigt in der verfügbaren Ansicht jedoch nur die Anmeldung und den Titel **„Hierarchische Modul- und Sicherheitsarchitektur“**. Der vollständige geteilte Text konnte daher nicht verifiziert werden. Eine wortgetreue Übernahme nicht sichtbarer Inhalte wäre nicht belastbar; die folgenden Aussagen sind deshalb als **SyncFlow-Konzeptentwurf** gekennzeichnet und übernehmen nur den sichtbaren Titel sowie die ausdrücklich genannten Produktanforderungen.

## Launch-Set

Das Set besteht aus einem Hauptposter, einem Feature-Vergleichsposter und einer Kunden-Feedback-Karte. Die Gestaltung nutzt eine durchgängige Farbdramaturgie von tiefem Violett zu elektrischem Blau, transluzente Flächen, leuchtende Verbindungslinien und eine klare SaaS-Informationshierarchie.

- **Hauptposter:** Positioniert SyncFlow mit dem Kernversprechen „Projekte, die im Fluss bleiben.“
- **Feature-Vergleichsposter:** Stellt Kontextwechsel, Live-Synchronisierung, PIP-Fokusfenster, Favorite Task Pin und hierarchische Sicherheit gegenüber klassischen Tools heraus.
- **Kunden-Feedback-Karte:** Nutzt ein als Konzeptbeispiel markiertes Testimonial. Die Person und Aussage sind nicht als verifizierte Kundenreferenz zu verwenden, bevor eine echte Freigabe vorliegt.

## Produktkonzept

SyncFlow ist als zentraler Projektarbeitsplatz gedacht, in dem Aufgaben, Statusänderungen und Kontextinformationen in Echtzeit zusammenlaufen. Der wichtigste UX-Grundsatz lautet: **Der Arbeitskontext soll dort verfügbar bleiben, wo die Arbeit stattfindet.**

Der **PIP-Modus** hält eine kompakte, verschiebbare SyncFlow-Ansicht über anderen Fenstern sichtbar. Er eignet sich für eine aktive Aufgabe, einen Timer, den aktuellen Status oder eine Team-Notiz. Die Ansicht muss pausierbar, schließbar und datensparsam sein. Im Web nutzt sie die standardisierte Picture-in-Picture-API, sofern Browser und Berechtigungsmodell dies unterstützen. Für Desktop-Wrapper wird die gleiche Oberfläche über eine native Fensterebene abgebildet.

Der **Favorite Task Pin to Taskbar** markiert eine Aufgabe als dauerhaft priorisiert. Die Task-ID wird lokal gecacht und serverseitig über die Benutzerpräferenzen synchronisiert. Ein Klick auf den Pin öffnet die Aufgabe direkt oder fokussiert das bestehende SyncFlow-Fenster. Das System darf keine Betriebssystemleiste ohne explizite Plattformberechtigung verändern; „Pin to Taskbar“ wird deshalb als plattformabhängige Integrationsstufe umgesetzt.

## Hierarchische Modul- und Sicherheitsarchitektur

Die Architektur folgt vier Ebenen. Die Präsentationsebene enthält Web-App, PIP-Overlay und Desktop-Shell. Die Domänenebene kapselt Projekte, Aufgaben, Favoriten, Kommentare und Präferenzen. Die Synchronisationsebene verarbeitet Ereignisse und Konflikte. Die Sicherheits- und Plattformebene erzwingt Mandantentrennung, Rollen, Richtlinien, Auditierung und native Integrationsrechte.

```mermaid
flowchart TB
  U[User] --> WEB[SyncFlow Web App]
  U --> PIP[PIP Focus Window]
  U --> SHELL[Desktop Shell]
  WEB --> API[API Gateway]
  PIP --> API
  SHELL --> API
  API --> AUTH[Identity and Policy Service]
  API --> TASK[Project and Task Service]
  API --> PREF[Preference Service]
  TASK --> BUS[Realtime Event Bus]
  PREF --> BUS
  BUS --> WS[WebSocket / SSE Fan-out]
  WS --> WEB
  WS --> PIP
  TASK --> DB[(PostgreSQL)]
  PREF --> DB
  AUTH --> AUDIT[(Audit Log)]
  SHELL --> OS[Platform Taskbar Adapter]
  OS --> PREF
```

### Sicherheitsmodell

Jede Anfrage trägt einen Mandantenkontext. Der Policy-Service prüft die Kombination aus Benutzer, Organisation, Rolle, Ressource und Aktion. Rollen wie **Owner**, **Admin**, **Member** und **Guest** sind nur ein Ausgangspunkt; projektspezifische Regeln müssen zusätzlich über fein-granulare Berechtigungen abbildbar sein. Direkte Datenbankzugriffe aus dem Client sind ausgeschlossen.

Ereignisse werden mit einer eindeutigen Event-ID, Mandanten-ID, Ressource, Version und Zeitmarke versehen. Clients akzeptieren ein Ereignis nur, wenn Mandant und Ressourcenzugriff gültig sind. Für parallele Bearbeitung gilt zunächst eine optimistische Versionsprüfung. Bei Konflikten erhält der Client einen aktuellen Stand und muss die Änderung erneut anwenden oder den Benutzer entscheiden lassen.

PIP-Inhalte dürfen keine vertraulichen Daten in System- oder Browser-Screenshots unkontrolliert vervielfältigen. Deshalb sollte der Overlay-Modus standardmäßig nur den Aufgabentitel, Status und einen konfigurierbaren Kurztext anzeigen. Audit-Ereignisse erfassen Aktivierung, Deaktivierung, Pin-Erstellung, Pin-Löschung und fehlgeschlagene Berechtigungsprüfungen.

## Empfohlene technische Module

| Modul | Verantwortung | Schnittstelle | Persistenz |
|---|---|---|---|
| `web` | Dashboard, Board, Aufgabenansicht, PIP-Steuerung | REST/JSON, WebSocket | keine direkte DB |
| `api` | Authentifizierung, Domänenlogik, Validierung | REST/JSON | PostgreSQL |
| `realtime` | Ereignisverteilung und Präsenz | WebSocket oder SSE | Redis optional |
| `preferences` | Favoriten, Fensterstatus, Benutzeroptionen | REST/JSON | PostgreSQL |
| `desktop-shell` | Tray, Taskbar-Adapter, PIP-Fenster | IPC, native APIs | lokaler sicherer Store |
| `security` | Tenant Scope, Rollen, Policy Checks, Audit | interne Service-Schnittstelle | PostgreSQL plus Audit-Storage |

## Installationsmodule

Die folgenden Befehle sind ein Referenzgerüst. Sie müssen an die tatsächlich ausgewählten Repositories, Versionen und Lizenzbedingungen angepasst werden.

```bash
# 1. Workspace anlegen
mkdir -p syncflow && cd syncflow

# 2. Anwendungsschichten initialisieren
pnpm create vite apps/web --template react-ts
mkdir -p services/api services/realtime services/security packages/contracts desktop

# 3. Gemeinsame Pakete
pnpm add -w zod ws
pnpm add -w prisma @prisma/client
pnpm add -w @tanstack/react-query

# 4. Datenbank und lokale Infrastruktur
cat > docker-compose.yml <<'YAML'
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_DB: syncflow
      POSTGRES_USER: syncflow
      POSTGRES_PASSWORD: change-me-in-local-only
    ports: ["5432:5432"]
    volumes: ["syncflow_pg:/var/lib/postgresql/data"]
  redis:
    image: redis:7
    ports: ["6379:6379"]
volumes:
  syncflow_pg:
YAML

docker compose up -d

# 5. Schema, Migration und lokale Entwicklung
pnpm exec prisma init
pnpm exec prisma migrate dev --name init
pnpm -r dev
```

### Beispiel für Domänenereignisse

```ts
export type SyncFlowEvent = {
  id: string;
  tenantId: string;
  actorId: string;
  resource: 'task' | 'project' | 'preference';
  resourceId: string;
  version: number;
  type: 'task.updated' | 'task.favorite.changed' | 'pip.preference.changed';
  payload: Record<string, unknown>;
  occurredAt: string;
};
```

### Beispiel für den Favorite-Task-Endpunkt

```http
PUT /v1/preferences/favorite-task
Authorization: Bearer <token>
Content-Type: application/json

{
  "taskId": "task_123",
  "pinned": true,
  "target": "taskbar"
}
```

Der Server prüft zuerst den Tenant Scope und die Berechtigung auf die Aufgabe. Danach wird die Präferenz idempotent gespeichert und ein `task.favorite.changed`-Ereignis veröffentlicht. Der Desktop-Adapter entscheidet anschließend, ob die jeweilige Plattform einen Taskbar- oder App-Shortcut unterstützt.

## PIP-Funktionsablauf

1. Der Benutzer wählt eine Aufgabe und aktiviert **PIP-Fokusfenster**.
2. Der Client fordert die Browser- oder Desktop-Berechtigung an.
3. Der Server liefert nur die erlaubten Kurzfelder und einen Synchronisations-Cursor.
4. Änderungen werden über WebSocket oder SSE an Overlay und Hauptansicht gesendet.
5. Beim Schließen wird der Fensterstatus als Benutzerpräferenz gespeichert.
6. Bei fehlender API-Unterstützung fällt SyncFlow auf ein normales, verschiebbares Fenster im App-Layout zurück.

## Übernommene Architekturgedanken aus der bereitgestellten Datei

Die bereitgestellte Datei konkretisiert die Sicherheitsarchitektur als ereignisgesteuerte, mehrschichtige Struktur. Für SyncFlow werden die dort beschriebenen Ebenen wie folgt übertragen:

| Ursprüngliche Ebene | SyncFlow-Übertragung | Produktgrenze |
|---|---|---|
| Access & Proximity Layer | Access-Point-Root für Login, Workspace-Einstieg und initiale System-Pings | Keine physische Tür- oder Näherungssensorik im SaaS-Kern |
| Contextual Risk & Environment Layer | Kontext- und Warnmodul für Projektstatus, externe Signale und risikobezogene Hinweise | Wetter- und Sensorintegrationen bleiben optionale Connectoren |
| State & Telemetry Layer | Letzter Aufgabenstatus, Sync-Cursor, Fensterzustand, Akku- und Plattformstatus des Desktop-Clients | Positionsdaten werden nur mit expliziter Einwilligung und Zweckbindung verarbeitet |
| Ultra-Low-Power Security Reserve Layer | Abstrakte Sicherheitsreserve für Offline- und Wiederanlaufzustände | Eine echte Hardware-/Notstromschicht gehört in einen separaten Edge- oder Geräteagenten, nicht in den SaaS-Kern |

Die Quelldatei beschreibt außerdem eine **entkoppelte Hintergrundausführung**. Für SyncFlow bedeutet dies: Das Schließen der UI darf einen autorisierten Hintergrunddienst nicht automatisch beenden. Eine Snooze-Funktion unterdrückt Benachrichtigungen für ein Zeitfenster, während Telemetrie und Auditierung weiterlaufen. Eine geschützte Beendigung kann über einen Gatekeeper erfolgen, der eine zusätzliche lokale Bestätigung verlangt.

Wichtig ist die Sicherheitsabgrenzung: Eine PIN darf nicht als Klartext, nicht als fest codierter Standardwert und nicht als alleiniger Ersatz für OS-Berechtigungen eingesetzt werden. Der in der Quelldatei gezeigte Testwert `1234` ist ausschließlich ein Demo-Platzhalter und darf nicht in Produktion übernommen werden. Für einen produktiven Desktop-Agenten sind ein sicherer Secret Store, Rate-Limiting, Sperrzeiten, Argon2id- oder scrypt-Hashing, eine signierte IPC-Anfrage und eine explizite Systemd-/D-Bus-Policy erforderlich.

### Referenz für einen sicheren Service-Lifecycle

```text
UI schließen       -> nur Renderer beenden
Snooze             -> Benachrichtigungen pausieren, Telemetrie weiterführen
Status             -> aktiven Zustand und Restzeit ohne Geheimnisse melden
Stop anfordern     -> Gatekeeper prüft lokale Autorisierung und Policy
Stop genehmigt     -> geordnete Abschaltung, Audit-Ereignis, keine harte Kill-Logik
```

Die Quelldatei enthält ein Python-/D-Bus-/Systemd-Beispiel. Dieses ist als Referenz für das Lifecycle-Muster nützlich, muss für SyncFlow aber gehärtet werden: SystemBus statt SessionBus nur mit restriktiver Policy, dediziertem Service-User und minimierten Methodenrechten; keine globale Freigabe an alle Systembenutzer; keine Übergabe der PIN in Prozessargumenten; und keine Behauptung, dass ein nicht privilegierter Dienst `SIGKILL` zuverlässig blockieren kann. Die wirksame Kontrolle liegt bei Systemd, Unix-Rechten, PolicyKit oder einer vergleichbaren Plattform-Autorisierung.

### Installationshinweis für Linux-Desktop-Agenten

```bash
# Abhängigkeiten für einen lokalen Entwicklungsagenten
sudo apt-get update
sudo apt-get install -y python3-dbus python3-gi gir1.2-glib-2.0 dbus

# Nicht mit einer Demo-PIN arbeiten. Secret Store und Service-User zuerst anlegen.
sudo useradd --system --no-create-home --shell /usr/sbin/nologin syncflow-agent || true
sudo install -d -o syncflow-agent -g syncflow-agent /var/lib/syncflow-agent

# Danach Service-Unit und D-Bus-Policy aus dem gehärteten Deployment-Repository installieren.
sudo systemctl daemon-reload
sudo systemctl enable --now syncflow-agent.service
systemctl --user status syncflow-agent.service 2>/dev/null || sudo systemctl status syncflow-agent.service
```

Die XML-Policy aus der Quelldatei darf nicht unverändert übernommen werden, weil die dortige Default-Regel allen Systembenutzern das Senden an den Dienst erlaubt. Für SyncFlow soll die Policy nur den vorgesehenen Client, den Service-User und die minimal erforderlichen Methoden zulassen. Der Desktop-Agent ist optional; Web-only Deployments nutzen stattdessen Browser-Berechtigungen und serverseitige Session-Policies.

## Qualitäts- und Betriebsanforderungen

Die erste produktionsnahe Version sollte Mandantentrennung, Rollenprüfung, idempotente Präferenz-Updates, Wiederverbindung nach Netzunterbrechung und nachvollziehbare Audit-Ereignisse abdecken. Vor dem Launch sind zusätzlich Browser-Matrix, Desktop-Plattformen, Offline-Verhalten, Datenlöschung, Export, Rate-Limits und die Lizenzkompatibilität aller übernommenen Komponenten zu prüfen.

Der Begriff **„Top Repository“** sollte nicht allein über Sterne bewertet werden. Für die Auswahl zählen aktuelle Releases oder Commits, dokumentierte Lizenz, Testabdeckung, Sicherheitsmeldungen, API-Stabilität und die Möglichkeit, die Komponente ohne widersprüchliche Copyleft-Pflichten in das geplante SaaS-Modell zu integrieren.

## Offene Punkte

Der Inhalt der bereitgestellten Datei ist nun inhaltlich und mit klarer Quellenabgrenzung integriert. Eine 1:1-Übernahme bedeutet hier: Der bereitgestellte Wortlaut ist als Quelle verfügbar und in die Konzeption übertragen; die Launch-Poster bleiben eine eigenständige, verdichtete Marketingfassung. Vor Veröffentlichung müssen die tatsächlichen Zielplattformen für Taskbar-Pinning festgelegt werden, etwa Windows, macOS, Linux oder ein browserbasierter Shortcut. Das Testimonial in der Feedback-Karte ist durch eine echte, freigegebene Kundenstimme zu ersetzen.

## References

[1]: https://share.gemini.google/RqKPFmW27Ugx "Bereitgestellter Gemini-Share-Link"
[7]: https://www.freedesktop.org/wiki/Software/dbus/ "D-Bus Documentation"
[8]: https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html "systemd.service Documentation"
[2]: https://developer.mozilla.org/en-US/docs/Web/API/DocumentPictureInPicture "MDN: Document Picture-in-Picture API"
[3]: https://developer.mozilla.org/en-US/docs/Web/API/Picture-in-Picture_API "MDN: Picture-in-Picture API"
[4]: https://www.postgresql.org/docs/16/ "PostgreSQL 16 Documentation"
[5]: https://redis.io/docs/latest/ "Redis Documentation"
[6]: https://www.prisma.io/docs "Prisma Documentation"


---
*RK-043 · Teil V · Beginn S. 1270*
