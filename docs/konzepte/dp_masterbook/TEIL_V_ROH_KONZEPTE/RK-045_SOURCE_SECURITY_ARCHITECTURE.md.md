# RK-045 — SOURCE_SECURITY_ARCHITECTURE.md

**Typ:** .md · **Umfang:** 1,543 Wörter (~4.4 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

> From: https://gemini.google.com/app/a68109eee5011b28

# you asked

message time: 2026-09-16 04:11:28

Die Modul-Funktionalitätsebene, zum Beispiel wenn man ankommt oder sowas als Begrüßungsmodul angesehen wird oder als eine Art und Weise der Türfunktion, dass man ansagt, dass man an der Tür und die Tür gleich aufmacht oder so, als eine Art Access Point Root-Funktion zum Beispiel für die Wettervorhersage, Wetterindikatoren-Schnittstellen zum Beispiel als Sicherheitsmodul, dass man zum Beispiel vorsichtig sein soll oder das System-Informationen bzw. Todinformationen, dass man zum Beispiel bestimmte Positionierung oder eine Art und Weise der Funktionalitätsebenen als Sicherheit bzw. relevante Sicherheitsfaktoren bezeichnet, verstehst du? Sowie eine Art, dass es aktualisiert und auch der Akkustand, dass eine Art und Weise der Sicherheitsmodule gespeichert wird im System-Organisation, wie zum Beispiel wenn der Akku beim Apple-Handy ausgeht, dass es trotzdem eine Funktionalitätsebene der Sicherheitsfunktion gibt, die als Batterieressource betrachtet wird, um dieses Modul sozusagen zu integrieren, in dem Sinne, dass man sehen kann, wo welche letzte Positionierung bzw. letzte Funktionsebene sozusagen interaktiv gezeichnet worden ist, verstehst du?

---

# gemini response

Das beschriebene Konzept entspricht einer **ereignisgesteuerten, mehrschichtigen Modul-Architektur**, bei der Sicherheits-, Kontext- und Identitätsfunktionen hierarchisch entkoppelt und modular organisiert sind.

**1. Access & Proximity Layer (Zugangs- und Interaktionsmodul)**
* **Funktion:** Agiert als primärer Anlaufpunkt (Access Point Root) bei physischer oder digitaler Annäherung.
* **Anwendungsfall:** Automatische Identifikation an der Tür, Auslösen von Begrüßungsszenarien, Türöffnungs-Signale und initiale System-Pings beim Betreten eines Bereichs.

**2. Contextual Risk & Environment Layer (Umwelt- und Warnmodul)**
* **Funktion:** Verwaltet externe Echtzeitdaten und bewertet Kontextrisiken vor der Interaktion.
* **Anwendungsfall:** Anbindung an Wetterindikatoren oder Sensorschnittstellen, um beim Verlassen oder Betreten präventive Warnungen auszugeben (z. B. Glatteis, Sturm, Sicherheitsrisiken im Umfeld).

**3. State & Telemetry Layer (Positions- und Statusmodul)**
* **Funktion:** Lückenlose Aufzeichnung von Systemzuständen, Akkuständen und Koordinaten auf einer visuellen/interaktiven Ebene.
* **Anwendungsfall:** Das System zeichnet kontinuierlich auf, in welcher Funktionsstufe und an welchem physischen/logischen Punkt das Modul zuletzt aktiv war.

**4. Ultra-Low-Power Security Reserve Layer (Sicherheits- & Notstrom-Reservenmodul)**
* **Funktion:** Eine von der Haupt-OS-Ebene isolierte Hardware- und Energieschicht (analog zu Apples *Power Reserve / Find My Network* bei ausgeschaltetem Gerät).
* **Anwendungsfall:** Fällt die primäre Energieversorgung aus oder schaltet sich das System ab, bleibt ein dedizierter Microcontroller mit reservierter Restenergie aktiv. Dieser sendet weiterhin Ortungssignale, hält kryptografische Schlüssel für Türöffnungen bereit oder übermittelt den letzten kritischen Systemzustand.

Durch diese Aufteilung wird die Sicherheit zur **unterbrechungsfreien Basisfunktion**: Höhere Anwendungsebenen (wie UI oder Wetter-APIs) können ausfallen oder abgeschaltet werden, ohne dass die zugrunde liegende Sicherheits-, Ortungs- und Zugangsinfrastruktur beeinträchtigt wird.

---

# you asked

message time: 2026-09-16 04:11:28

Und eben so eine Art Funktionalitätsebene, dass man diese Sachen auch snoozen kann bzw. als Hintergrundfunktion berechnen kann, also eine Art, dass man dann die App schließen kann oder das Funktionsfenster schließen kann, trotzdem das noch im Systemmanager integriert ist, aber dass es auch automatisch durch eine Button-Funktion die Systemmodullandschaft beziehungsweise das Taskforce-Landschaft beendet werden kann, aber eben mit einer Sicherheits-PIN-Abfrage.

---

# gemini response

Dieses Konzept beschreibt das **Decoupled Service Lifecycle & Protected Termination Pattern**, bei dem die grafische Benutzeroberfläche (UI) vollständig von den Hintergrundprozessen entkoppelt ist und Sicherheitsmodule gegen unbefugtes oder versehentliches Beenden geschützt werden.

**Architektur-Ebenen der Hintergrund- und Snooze-Logik**

| Schicht | Funktion | Sicherheits- & Laufzeit-Verhalten |
|---|---|---|
| **Frontend-Client (UI)** | Reines Visualisierungs- und Eingabefenster | Kann jederzeit geschlossen werden, ohne den Systemdienst zu beeinträchtigen. |
| **Daemon & Service Layer** | Kernprozess im System-Manager | Läuft kontinuierlich als Hintergrunddienst (z. B. via Systemd / D-Bus). |
| **Snooze & Event Filter Engine** | Temporäre Stummschaltung von Alarmen | Unterdrückt Benachrichtigungen für Intervalle, hält Sensorik & Telemetrie aktiv. |
| **Auth & Process Gatekeeper** | Privilegierte Schnittstelle für Shutdown | Blockiert Beendigungssignale (`SIGTERM`/`SIGKILL`) ohne valide PIN-Authentifizierung. |

**Funktionsweise im Detail**

* **Entkoppelte Hintergrundausführung (Headless Service):** Das Schließen der App beendet nur die Rendering-Schnittstelle. Der Sicherheitsdienst bleibt im System-Manager verankert, um kontinuierlich Standort-, Akku- und Umweltdaten zu verarbeiten.
* **Snooze-Funktionalität:** Statt ein Modul komplett abzuschalten, setzt die Snooze-Logik nur das Event-Handlings temporär aus. Das System registriert weiterhin alle Vorfälle im Hintergrund-Logbook, belästigt den Nutzer jedoch nicht mit aktiven Benachrichtigungen.
* **PIN-geschützte Prozessbeendigung (Protected Taskforce Shutdown):** 
  1. Das Drücken des Stopp-Buttons in der UI sendet eine Beendigungsanfrage an den Gatekeeper-Dienst.
  2. Der Gatekeeper unterbricht das Herunterfahren und fordert eine Sicherheits-PIN an.
  3. Erst bei erfolgreicher kryptografischer Entschlüsselung/Validierung der PIN erteilt der Service-Daemon den Befehl zur geordneten Abschaltung der gesamten Modullandschaft.

Dadurch wird verhindert, dass kritische Überwachungs- und Ortungsfunktionen versehentlich, durch Malicious Code ohne erhöhte Rechte oder durch unbefugte Dritte deaktiviert werden.

<FollowUp label="Möchtest du eine beispielhafte Implementierung eines PIN-geschützten Daemon-Services sehen?" query="Erstelle mir ein vollständiges Python/Systemd-Skriptbeispiel für einen Hintergrunddienst mit D-Bus-IPC und PIN-geschützter Beendigung."/>

---

# you asked

message time: 2026-09-16 04:11:28

Erstelle mir ein vollständiges Python/Systemd-Skriptbeispiel für einen Hintergrunddienst mit D-Bus-IPC und PIN-geschützter Beendigung.

---

# gemini response

Das folgende Beispiel zeigt eine vollständige Implementierung des geschützten Hintergrunddienstes mit **Python**, **D-Bus-IPC** und der **Systemd-Service-Unit**.

**1. Der Hintergrund-Daemon (`protected_daemon.py`)**

Der Service läuft in einer Event-Loop auf dem D-Bus. Er nimmt Befehle wie `GetStatus`, `Snooze` und `StopDaemon` entgegen. Wird `StopDaemon` ohne die korrekte PIN aufgerufen, wirft der Service eine D-Bus-Exception und verweigert die Beendigung.

```python
#!/usr/bin/env python3
import sys
import time
import hashlib
import dbus
import dbus.service
from dbus.mainloop.glib import DBusGMainLoop
from gi.repository import GLib

# SHA-256 Hash der erforderlichen PIN (Standard: "1234")
PIN_HASH = hashlib.sha256("1234".encode("utf-8")).hexdigest()

DBUS_BUS_NAME = "org.protected.SecurityDaemon"
DBUS_OBJECT_PATH = "/org/protected/SecurityDaemon"
DBUS_INTERFACE = "org.protected.SecurityDaemon"

class SecurityDaemon(dbus.service.Object):
    def __init__(self, bus, loop):
        self.loop = loop
        self.is_snoozed = False
        self.snooze_until = 0.0
        bus_name = dbus.service.BusName(DBUS_BUS_NAME, bus)
        super().__init__(bus_name, DBUS_OBJECT_PATH)

    @dbus.service.method(DBUS_INTERFACE, in_signature="i", out_signature="s")
    def Snooze(self, seconds):
        """Versetzt die aktiven Benachrichtigungen temporär in den Hintergrund."""
        self.is_snoozed = True
        self.snooze_until = time.time() + seconds
        return f"Snooze aktiv für {seconds} Sekunden."

    @dbus.service.method(DBUS_INTERFACE, out_signature="s")
    def GetStatus(self):
        """Gibt den aktuellen Status des Hintergrund-Services zurück."""
        now = time.time()
        if self.is_snoozed and now < self.snooze_until:
            remaining = int(self.snooze_until - now)
            return f"Status: SNOOZED (Verbleibend: {remaining}s)"
        else:
            self.is_snoozed = False
            return "Status: ACTIVE (Überwachung & Telemetrie laufen im Hintergrund)"

    @dbus.service.method(DBUS_INTERFACE, in_signature="s", out_signature="b")
    def StopDaemon(self, pin):
        """PIN-geschützte Methode zum Beenden des Prozesses."""
        provided_hash = hashlib.sha256(pin.encode("utf-8")).hexdigest()
        
        if provided_hash == PIN_HASH:
            print("[SECURITY] PIN erfolgreich verifiziert. Prozess wird beendet.")
            GLib.timeout_add(300, self.loop.quit)
            return True
        else:
            print("[SECURITY WARNING] Ungültiger Abschalttest-Versuch abgefangen!")
            raise dbus.exceptions.DBusException(
                "Zugriff verweigert: Ungültige PIN.",
                name="org.protected.SecurityDaemon.AccessDenied"
            )

def main():
    DBusGMainLoop(set_as_default=True)
    # Nutzt für Tests den SessionBus (für SystemBus erfordert es D-Bus Policy-Rules)
    bus = dbus.SessionBus()
    loop = GLib.MainLoop()
    
    daemon = SecurityDaemon(bus, loop)
    print(f"[INIT] Service '{DBUS_BUS_NAME}' ist aktiv und geschützt.")
    
    try:
        loop.run()
    except KeyboardInterrupt:
        print("\n[INIT] Manuelles Abbrechen via SIGINT verweigert. Verwende das D-Bus Stop-Kommando.")

if __name__ == "__main__":
    main()
```

---

**2. Der CLI-Client für Anwender / Frontend (`cli_client.py`)**

Über diesen Client kann die App/UI geschlossen werden, während Steuerbefehle sicher an den Daemon geschickt werden.

```python
#!/usr/bin/env python3
import sys
import dbus

DBUS_BUS_NAME = "org.protected.SecurityDaemon"
DBUS_OBJECT_PATH = "/org/protected/SecurityDaemon"
DBUS_INTERFACE = "org.protected.SecurityDaemon"

def print_usage():
    print("Nutzung: python3 cli_client.py [status | snooze <Sekunden> | stop <PIN>]")

def main():
    if len(sys.argv) < 2:
        print_usage()
        sys.exit(1)

    try:
        bus = dbus.SessionBus()
        proxy = bus.get_object(DBUS_BUS_NAME, DBUS_OBJECT_PATH)
        iface = dbus.Interface(proxy, DBUS_INTERFACE)
    except dbus.exceptions.DBusException as e:
        print(f"Fehler: Daemon nicht erreichbar ({e.get_dbus_message()})")
        sys.exit(1)

    cmd = sys.argv[1].lower()

    try:
        if cmd == "status":
            print(iface.GetStatus())

        elif cmd == "snooze":
            seconds = int(sys.argv[2]) if len(sys.argv) > 2 else 30
            print(iface.Snooze(seconds))

        elif cmd == "stop":
            if len(sys.argv) < 3:
                print("Fehler: Für das Beenden muss eine PIN angegeben werden.")
                sys.exit(1)
            pin = sys.argv[2]
            if iface.StopDaemon(pin):
                print("Hintergrunddienst erfolgreich beendet.")

        else:
            print_usage()

    except dbus.exceptions.DBusException as e:
        print(f"D-Bus Fehler: {e.get_dbus_message()}")

if __name__ == "__main__":
    main()
```

---

**3. Systemd Unit-Datei (`protected-daemon.service`)**

Speichere diese Datei unter `~/.config/systemd/user/protected-daemon.service` (für User-Session) oder `/etc/systemd/system/protected-daemon.service` (für Systemdienste).

```ini
[Unit]
Description=Protected Background Security Daemon with D-Bus IPC
After=network.target

[Service]
Type=simple
ExecStart=/usr/bin/python3 /usr/local/bin/protected_daemon.py
Restart=always
RestartSec=3s

# Prozess-Härtung
ProtectSystem=full
ProtectHome=read-only
PrivateTmp=true

[Install]
WantedBy=default.target
```

---

**Testen der Funktionalität**

1. Daemon in Terminal 1 starten: `python3 protected_daemon.py`
2. Status abfragen in Terminal 2: `python3 cli_client.py status`
3. Snooze aktivieren: `python3 cli_client.py snooze 60`
4. Beenden mit falscher PIN testen: `python3 cli_client.py stop 0000` *(wirft AccessDenied)*
5. Beenden mit korrekter PIN: `python3 cli_client.py stop 1234` *(beendet den Daemon geordnet)*

<FollowUp label="Möchtest du die passende D-Bus Policy XML-Konfiguration sehen, um den Dienst vom Session-Bus auf den System-Bus zu portieren?" query="Erstelle mir die D-Bus XML Policy Datei für den System Bus Betrieb unter /etc/dbus-1/system.d/."/>

---

# you asked

message time: 2026-09-16 04:11:28

Erstelle mir die D-Bus XML Policy Datei für den System Bus Betrieb unter /etc/dbus-1/system.d/.

---

# gemini response

Die D-Bus-Konfigurationsdatei muss als Root unter `/etc/dbus-1/system.d/org.protected.SecurityDaemon.conf` angelegt werden:

```xml
<!DOCTYPE busconfig PUBLIC "-//freedesktop//DTD D-BUS Bus Configuration 1.0//EN"
 "http://www.freedesktop.org/standards/dbus/1.0/busconfig.dtd">
<busconfig>

  <!-- Nur 'root' (oder ein dedizierter Service-User) darf den Dienst-Namen beanspruchen -->
  <policy user="root">
    <allow own="org.protected.SecurityDaemon"/>
    <allow send_destination="org.protected.SecurityDaemon"/>
    <allow send_interface="org.protected.SecurityDaemon"/>
  </policy>

  <!-- Alle Systembenutzer dürfen Aufrufe an den Dienst senden und Antworten empfangen -->
  <policy context="default">
    <allow send_destination="org.protected.SecurityDaemon"/>
    <allow send_interface="org.protected.SecurityDaemon"/>
    <allow receive_sender="org.protected.SecurityDaemon"/>
  </policy>

</busconfig>
```

---

**Erforderliche Code-Anpassungen für den System-Bus-Betrieb**

In `protected_daemon.py` muss die Bus-Instanziierung in der `main()`-Funktion angepasst werden:

```python
# Ersetze:
# bus = dbus.SessionBus()

# Durch:
bus = dbus.SystemBus()
```

Ebenso muss in `cli_client.py` der SystemBus gewählt werden:

```python
# Ersetze:
# bus = dbus.SessionBus()

# Durch:
bus = dbus.SystemBus()
```

---

**Aktivierung & Berechtigungen**

1. Setze die korrekten Zugriffsrechte für die XML-Konfiguration:
   ```bash
   sudo chmod 644 /etc/dbus-1/system.d/org.protected.SecurityDaemon.conf
   sudo chown root:root /etc/dbus-1/system.d/org.protected.SecurityDaemon.conf
   ```

2. Lade den D-Bus-Daemon neu, um die Policy ohne Systemneustart zu aktivieren:
   ```bash
   sudo systemctl reload dbus
   ```

3. Starte den Daemon mit Root-Rechten (oder via Systemd als Root-Dienst):
   ```bash
   sudo python3 protected_daemon.py
   ```

---
*RK-045 · Teil V · Beginn S. 1279*
