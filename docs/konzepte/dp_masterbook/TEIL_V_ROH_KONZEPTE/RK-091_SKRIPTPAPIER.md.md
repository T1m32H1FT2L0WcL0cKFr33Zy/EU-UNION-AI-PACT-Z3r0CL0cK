# RK-091 — SKRIPTPAPIER.md

**Typ:** .md · **Umfang:** 484 Wörter (~1.4 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# Skriptpapier: Zusammengeführte Tinkerbell-Referenzimplementierung

**Version:** 1.0 · **Datum:** 16. September 2026 · **Autor:** Manus AI

## Zweck

Dieses Paket führt die verwertbaren Infrastrukturteile des Ausgangstextes in einem kontrollierten Ablauf zusammen. Es erzeugt eine `Hardware`-Definition, ein `Template` für eine Image-Installation und einen `Workflow`. Die Implementierung verwendet das aktuelle Kubernetes-Ressourcenmodell von Tinkerbell. Sie führt standardmäßig keinen Cluster-Apply und keine Datenträgeränderung aus.

## Dateien

| Datei | Funktion |
|---|---|
| `scripts/tinkerbell-provision.sh` | Ein Einstiegspunkt für Validierung, Erzeugung, Apply und Verifikation |
| `.env.example` | Konfigurationsvorlage ohne echte Geheimnisse |
| `manifests/hardware.yaml` | Hardware-, DHCP- und Netboot-Definition |
| `manifests/template.yaml` | Sequenzielle Action zum Schreiben eines OS-Images |
| `manifests/workflow.yaml` | Verknüpft Template und Hardware über `hardwareMap` |
| `audit/manifest-sha256.txt` | Prüfsummen der erzeugten Manifests |

## Voraussetzungen

Benötigt werden `bash`, `kubectl`, ein erreichbarer Kubernetes-Cluster und installierte Tinkerbell-CRDs. Der Cluster muss für das Zielsystem und den Netzwerk-Bootpfad korrekt konfiguriert sein. Die OS-Image-URL muss aus dem Worker-Netz erreichbar sein. Für BMC-Steuerung wird zusätzlich ein installierter Rufio-Controller sowie ein Kubernetes Secret für die BMC-Anmeldedaten benötigt; das Paket schreibt keine BMC-Passwörter in Manifests.

## Verwendung

```bash
cd reference-implementation
cp .env.example .env
$EDITOR .env
chmod +x scripts/tinkerbell-provision.sh
./scripts/tinkerbell-provision.sh validate
```

`validate` erzeugt die Manifests, führt einen Client-Dry-Run aus und versucht zusätzlich einen Server-Dry-Run. Bei fehlenden CRDs oder fehlendem Clusterzugriff wird keine Änderung durchgeführt. Erst nach Prüfung des Ziel-Datenträgers, der MAC-Adresse, der IP-Konfiguration und der Image-Quelle darf der Betreiber den destruktiven Schritt bewusst freigeben:

```bash
APPLY=1 ./scripts/tinkerbell-provision.sh apply
./scripts/tinkerbell-provision.sh verify
```

Der Apply führt drei getrennte `kubectl apply`-Aufrufe aus. Dadurch ist erkennbar, welches Objekt gegebenenfalls fehlschlägt. `verify` liest die tatsächlichen Objekte und Statuswerte aus dem Cluster, statt einen Erfolg nur anhand einer lokalen Ausgabe zu behaupten.

## Rufio-Erweiterung

Rufio wird über die offiziellen Ressourcen `Machine`, `Job` und `Task` integriert. Zugangsdaten werden in einem Secret hinterlegt und über `authSecretRef` referenziert. Ein typischer, autorisierter Ablauf besteht aus einer Maschinenreferenz, dem Setzen des einmaligen PXE-Bootgeräts und einer Power-Sequenz. Diese Erweiterung bleibt absichtlich separat, weil sie BMC-Zugriff und eine zusätzliche Controller-Installation voraussetzt. Ein BMC-Job kann reale Hardware ausschalten oder neu starten und muss daher in einem Wartungsfenster erfolgen.

## Korrekturen gegenüber dem Ausgangstext

Die ursprünglichen Beispiele enthielten unter anderem ein fehlerhaftes `es-ac`, hart codierte Passwörter, `latest`-Images, eine nicht verlässlich belegte Compose-Topologie und Funktionsnamen, die nur Audit-JSON erzeugten, aber keine externe Infrastruktur steuerten. Diese Referenzfassung korrigiert die Punkte durch `esac`-freie Shell-Struktur, Konfigurationsvariablen, Secret-Referenzen, feste Action-Versionen, Kubernetes-Manifests, Dry-Run und echte Statusabfrage. Begriffe wie „Ghost“, „13D“, „Wünschelrute“ oder „Envoice“ werden nicht als technische Fähigkeiten ausgegeben.

## Testprotokoll

Die lokale Prüfung besteht aus Shell-Syntaxprüfung, Erzeugung mit einer Beispielkonfiguration und YAML-Parsing. Ein echter Server-Dry-Run und ein Apply können nur in einem Cluster mit passenden CRDs sinnvoll ausgeführt werden. Die Image-Installation selbst wurde nicht gegen fremde Hardware gestartet; eine solche Ausführung wäre ohne konkrete autorisierte Zielumgebung weder reproduzierbar noch verantwortbar.

## Referenzen

[1]: https://tinkerbell.org/docs/v0.22/concepts/hardware/ "Tinkerbell Hardware"
[2]: https://tinkerbell.org/docs/v0.22/concepts/templates/ "Tinkerbell Templates"
[3]: https://tinkerbell.org/docs/v0.22/concepts/workflows/ "Tinkerbell Workflows"
[4]: https://tinkerbell.org/docs/v0.22/services/rufio/ "Tinkerbell Rufio"
[5]: https://tinkerbell.org/docs/v0.22/setup/install/ "Tinkerbell Installation"


---
*RK-091 · Teil V · Beginn S. 1391*
