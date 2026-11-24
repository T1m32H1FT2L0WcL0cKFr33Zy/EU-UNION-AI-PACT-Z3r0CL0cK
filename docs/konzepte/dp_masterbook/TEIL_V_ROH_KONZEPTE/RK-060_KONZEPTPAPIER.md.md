# RK-060 — KONZEPTPAPIER.md

**Typ:** .md · **Umfang:** 913 Wörter (~2.6 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# Konzeptpapier: Sichere, reproduzierbare Bare-Metal-Provisionierung mit Tinkerbell

**Version:** 1.0 · **Datum:** 16. September 2026 · **Autor:** Manus AI

## Zusammenfassung

Das Ausgangsdokument sammelt Ideen für eine automatisierte Infrastruktur, die physische Server erkennt, per Netzwerk bootet, ein Betriebssystem installiert, BMC-Funktionen nutzt und jeden Schritt nachvollziehbar protokolliert. Als tragfähiger Kern bleibt eine **mehrschichtige Provisionierungsplattform**: Tinkerbell verwaltet Hardware, Templates und Workflows; HookOS führt Aktionen auf dem Zielsystem aus; Smee bzw. der Netzwerk-Bootpfad steuert DHCP/PXE; Tootles kann Metadaten bereitstellen; Rufio verwaltet BMC-Zustände über Redfish, IPMI und weitere Provider. Diese Bausteine werden in einer deklarativen Kubernetes-Struktur zusammengeführt.

Ein großer Teil der späteren Gesprächsbeiträge verwendet Begriffe wie „Ghost Mapping“, „13D“, „Wünschelrute“, „göttliche Frequenz“ oder „Envoice“. Diese Begriffe sind als **Produkt- und Denkmetaphern** dokumentierbar, besitzen aber keine nachgewiesene technische Funktion. In der realen Umsetzung werden sie deshalb auf überprüfbare Funktionen abgebildet: Cross-Layer-Mapping wird zu einer Korrelation von Hardware-, Netzwerk-, Workflow- und Audit-IDs; der Safe-Layer-Loop wird zu Least Privilege, Secret-Referenzen, Netzwerksegmentierung und unveränderlichen Protokollen; die Frequenz-/Resonanzidee wird zu Health Checks, Zeitüberschreitungen und deterministischen Zustandsübergängen.

## Ziel und Nichtziele

Ziel ist eine wiederholbare Provisionierung autorisierter Bare-Metal-Systeme. Ein Betreiber soll eine Hardware-Definition, ein Template und einen Workflow erzeugen, die Konfiguration vorab prüfen und den Workflow anschließend kontrolliert im Cluster starten können. Das Paket soll im Standardmodus nur validieren und ausgeben. Eine tatsächliche Änderung am Cluster muss ausdrücklich über `APPLY=1` aktiviert werden.

Nichtziel ist die verdeckte Ortung, Identitätsverschleierung, das Löschen öffentlicher Register, das Umgehen von Behörden, das Abfangen fremder Post oder das „unsichtbare“ Routing physischer oder digitaler Kommunikation. Ein Hash ersetzt keine Identitätsprüfung und Koordinaten sind keine sichere Adresse. Für Schutzpersonen gelten ausschließlich die dafür vorgesehenen gesetzlichen und organisatorischen Verfahren.

## Architektur

Tinkerbell modelliert eine physische Maschine als `Hardware`-Objekt. Darin werden unter anderem Agent-ID, Datenträger, DHCP-Parameter und der Netboot-Zustand beschrieben. Ein `Template` enthält sequenzielle Tasks und Actions. Ein `Workflow` verbindet Template und Hardware und übergibt über `hardwareMap` einfache Schlüssel-Wert-Parameter an das Template. Der Controller rendert das Template und aktualisiert den Workflow-Zustand, etwa `PREPARING`, `PENDING`, `RUNNING`, `SUCCESS`, `FAILED` oder `TIMEOUT`. Diese Zustände bilden die zentrale, überprüfbare Steuerungsebene [1] [2] [3].

Rufio wird nicht als frei erfundener Tinkerbell-Dienst in einen Compose-Stack eingebaut. Es ist ein Kubernetes-Controller mit eigenen Ressourcen für `Machine`, `Job` und `Task`. BMC-Zugangsdaten werden über Kubernetes Secrets referenziert. Ein Power-Cycle oder ein PXE-Boot wird als geordnete Rufio-Jobfolge beschrieben. Dadurch bleiben Zugangsdaten aus den Manifests heraus und der Vorgang ist im Cluster nachvollziehbar [4].

Für produktive Installationen ist die aktuelle Dokumentation Kubernetes mit Helm als empfohlenen Weg beschrieben. Ein Docker-Compose-Beispiel aus dem Ausgangstext darf daher nicht als allgemein gültige Produktionsinstallation bezeichnet werden. Die Referenzimplementierung erzeugt Kubernetes-Manifests und verwendet `kubectl`; die konkrete Tinkerbell-Version, Load-Balancer-IP, Artefakt-URL und Netzwerkparameter werden über Umgebungsvariablen gesetzt [2].

## Ideen-Mapping

| Begriff oder Idee aus dem Ausgangstext | Technische, überprüfbare Umsetzung | Grenze |
|---|---|---|
| Safe-Layer-Loop | Namespace-Trennung, Secret-Referenzen, Least Privilege, Dry-Run, Audit-Hash und explizite Apply-Schranke | Kein magischer oder unsichtbarer Schutz |
| Cross-Layer-Mapping | Verknüpfung von Hardware-Name, MAC, Template, Workflow und Audit-Eintrag | Keine automatische Echtheitsgarantie |
| Virtueller Standpunkt / Map-Sink | Dokumentierter Netzwerk-Endpunkt oder Artefakt-Server | Keine Umleitung an eine Originaladresse und keine Standortverschleierung |
| Council I–III / Stages | Phasen `validate`, `prepare`, `provision`, `verify`, `audit` | Keine zusätzlichen „Weltenebenen“ |
| Frequenz / Resonanz | Zeitouts, Health Checks, Retry-Grenzen und Statusauswertung | Biologische oder „göttliche“ Frequenzen steuern keine Server |
| Envoice | Benannte, signierte Ereignis- und Audit-Schnittstelle | Kein Ersatz für Voice, Identität oder Kommunikationswege |
| Schutzpersonen | Zugriffskontrolle, Pseudonymisierung, Verschlüsselung, gesetzliche Freigaben und getrennte Rollen | Kein Ghost-Mapping und kein Löschen offizieller Register |
| One-Click | Ein idempotentes Skript mit `--dry-run`-Standard und optionalem Apply | „Ein Klick“ ersetzt keine Netzwerk-, BMC- und Berechtigungsprüfung |

## Sicherheitsmodell

BMC-Netze werden in ein separates Management-Segment gelegt. `insecureTLS` bleibt deaktiviert, sofern ein gültiges Zertifikat möglich ist. BMC-Administrationsdaten werden ausschließlich aus einem Secret gelesen. Beispielpasswörter wie `password123`, `secretpassword` oder fest codierte IP-Adressen werden nicht übernommen. Images werden nach Möglichkeit mit festen, geprüften Versionen statt mit `latest` verwendet. Der Ziel-Datenträger wird vor einem Apply eindeutig bestätigt, weil `image2disk` vorhandene Daten überschreiben kann.

Der Workflow wird zunächst mit `kubectl apply --dry-run=server` geprüft. Erst wenn CRDs, Namespace, Namen, MAC-Adresse, IP-Adresse, Datenträger und Artefakt-URL plausibel sind, darf der Betreiber `APPLY=1` setzen. Nach dem Apply werden Hardware- und Workflow-Zustand mit `kubectl get ... -o yaml` kontrolliert. Die endgültige Betriebssysteminstallation darf nur in einer autorisierten Umgebung und nach einem Wiederherstellungs- bzw. Backupplan erfolgen.

## Betriebsablauf

Der Betreiber kopiert die Beispielumgebung, setzt die zwingend erforderlichen Variablen und führt zuerst `./scripts/tinkerbell-provision.sh validate` aus. Danach erzeugt `prepare` die Manifests. `apply` bleibt standardmäßig ein Server-Dry-Run und wird nur mit `APPLY=1` tatsächlich angewendet. `verify` liest die Ressourcen und zeigt den aktuellen Status. Für BMC-Aktionen wird das separate Rufio-Manifest erst nach Installation und Konfiguration des Rufio-Controllers genutzt.

Die wichtigsten Abnahmekriterien sind: YAML- und Kubernetes-Validierung ohne Fehler; keine Klartext-BMC-Passwörter in den erzeugten Manifests; eine eindeutige Hardware-Zuordnung über MAC-Adresse; ein Template mit gültigem `version: "0.1"`; ein Workflow mit `templateRef`, `hardwareRef` und `hardwareMap`; sowie ein reproduzierbarer Audit-Eintrag mit Zeitstempel, Eingabeparametern und SHA-256-Prüfsumme der angewendeten Manifeste.

## Ergebnis

Die belastbare Produktidee ist eine **auditable Provisioning-Pipeline**, nicht ein unsichtbares multidimensionales Routing-System. Sie verbindet die im Ausgangstext erkennbaren Infrastrukturideen mit Tinkerbells tatsächlichen Ressourcenmodellen. Die beigefügte Referenzimplementierung ist absichtlich konservativ: Sie kann Manifests generieren und serverseitig prüfen, führt aber keine destruktive Provisionierung ohne explizite Aktivierung aus. Umgebungsabhängige Werte bleiben konfigurierbar; technische Behauptungen werden nicht als Erfolg ausgegeben, bevor Kubernetes den tatsächlichen Zustand meldet.

## Referenzen

[1]: https://tinkerbell.org/docs/v0.22/concepts/workflows/ "Tinkerbell Workflows"
[2]: https://tinkerbell.org/docs/v0.22/setup/install/ "Tinkerbell Installation"
[3]: https://tinkerbell.org/docs/v0.22/concepts/templates/ "Tinkerbell Templates"
[4]: https://tinkerbell.org/docs/v0.22/services/rufio/ "Tinkerbell Rufio"
[5]: https://tinkerbell.org/docs/v0.22/concepts/hardware/ "Tinkerbell Hardware"


---
*RK-060 · Teil V · Beginn S. 1331*
