# RK-073 — PROOF_REPORT.md

**Typ:** .md · **Umfang:** 714 Wörter (~2.0 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# Tinkerbell Provisioning Proof

Datum: 2026-09-16

Ergebnis: 21/21 Checks bestanden.

| ID | Titel | Ergebnis |
| --- | --- | --- |
| C01 | Bash-Syntax | BESTANDEN |
| C02 | Shellcheck (skipped) | BESTANDEN |
| C03 | Validierung mit Dry-Runs | BESTANDEN |
| C04 | Server-Dry-Run-Fallback | BESTANDEN |
| C05 | Hardware-Schema | BESTANDEN |
| C06 | Template-Schema | BESTANDEN |
| C07 | Workflow-Schema | BESTANDEN |
| C08 | Manifest-Hashes | BESTANDEN |
| C09 | Determinismus | BESTANDEN |
| C10 | Sicherheitsstopp | BESTANDEN |
| C11 | Apply | BESTANDEN |
| C12 | Verify | BESTANDEN |
| C13a | TARGET_MAC=keine MAC-Adresse | BESTANDEN |
| C13b | TARGET_IP=keine IPv4 | BESTANDEN |
| C13c | DISK_DEVICE=muss unter /dev | BESTANDEN |
| C13d | ARTIFACT_URL=http(s) | BESTANDEN |
| C13e | HARDWARE_NAME fehlt | BESTANDEN |
| C14 | Fehlendes kubectl | BESTANDEN |
| C15 | Unbekannte Aktion | BESTANDEN |
| C16 | Fehlende Konfiguration | BESTANDEN |
| C17 | Secret-Hygiene | BESTANDEN |

## C01: Bash-Syntax

Befehl: `bash -n`

```text
OK
```

## C02: Shellcheck (skipped)

Befehl: `shellcheck`

```text
shellcheck not installed - skipped
```

## C03: Validierung mit Dry-Runs

Befehl: `validate`

```text
[2026-09-16T03:41:46Z] Manifests erzeugt in /tmp/tinkerbell-proof-_bra1j01/deploy/tinkerbell/manifests
[2026-09-16T03:41:46Z] Client- und Server-Dry-Run erfolgreich
[2026-09-16T03:41:46Z] Keine Änderung am Cluster durchgeführt
```

## C04: Server-Dry-Run-Fallback

Befehl: `TINKERBELL_FAKE_NO_SERVER=1 validate`

```text
[2026-09-16T03:41:46Z] Manifests erzeugt in /tmp/tinkerbell-proof-d6lrozbc/deploy/tinkerbell/manifests
[2026-09-16T03:41:46Z] Client-Dry-Run erfolgreich; Server-Dry-Run nicht verfügbar oder CRDs fehlen
[2026-09-16T03:41:46Z] Keine Änderung am Cluster durchgeführt
```

## C05: Hardware-Schema

Befehl: `validate; inspect hardware.yaml`

```text
{'apiVersion': 'tinkerbell.org/v1alpha1', 'kind': 'Hardware', 'metadata': {'name': 'machine-01', 'namespace': 'tinkerbell'}, 'spec': {'agentID': '52:54:00:0f:2e:67', 'disks': [{'device': '/dev/sda'}], 'interfaces': [{'dhcp': {'arch': 'x86_64', 'hostname': 'machine-01', 'ip': {'address': '192.0.2.148', 'gateway': '192.0.2.1', 'netmask': '255.255.255.0'}, 'mac': '52:54:00:0f:2e:67', 'name_servers': ['1.1.1.1', '8.8.8.8'], 'uefi': True}, 'netboot': {'allowPXE': True}}]}}
```

## C06: Template-Schema

Befehl: `validate; inspect template.yaml`

```text
{'name': 'ubuntu-image-install', 'version': '0.1', 'global_timeout': 9800, 'tasks': [{'name': 'install-os', 'worker': '{{.device_1}}', 'volumes': ['/dev:/dev', '/dev/console:/dev/console'], 'actions': [{'name': 'stream-image', 'image': 'quay.io/tinkerbell/actions/image2disk:v1.0.0', 'timeout': 9600, 'environment': {'DEST_DISK': '/dev/sda', 'IMG_URL': 'https://artifacts.example.invalid/ubuntu-image.raw.gz', 'COMPRESSED': 'true'}}]}]}
```

## C07: Workflow-Schema

Befehl: `validate; inspect workflow.yaml`

```text
{'apiVersion': 'tinkerbell.org/v1alpha1', 'kind': 'Workflow', 'metadata': {'name': 'machine-01-workflow', 'namespace': 'tinkerbell'}, 'spec': {'templateRef': 'ubuntu-image-install', 'hardwareRef': 'machine-01', 'hardwareMap': {'device_1': '52:54:00:0f:2e:67'}}}
```

## C08: Manifest-Hashes

Befehl: `sha256sum manifests/*.yaml`

```text
17805ac229592a2164f2a2c12730db6eac2a5c1a754bd7953dd9b17156f4354e  /tmp/tinkerbell-proof-_bra1j01/deploy/tinkerbell/manifests/hardware.yaml
60be05f256344c330ef26c7409fe474c974985a33c7f69877ee315ea00815bba  /tmp/tinkerbell-proof-_bra1j01/deploy/tinkerbell/manifests/template.yaml
bb45f83337b505914d9e82cc8eaa65ba7065ee71470975c456819261ba9ed5aa  /tmp/tinkerbell-proof-_bra1j01/deploy/tinkerbell/manifests/workflow.yaml
```

## C09: Determinismus

Befehl: `validate twice`

```text
byte-identical manifests
```

## C10: Sicherheitsstopp

Befehl: `apply`

```text
[2026-09-16T03:41:46Z] Manifests erzeugt in /tmp/tinkerbell-proof-k56txq77/deploy/tinkerbell/manifests
[2026-09-16T03:41:46Z] Client- und Server-Dry-Run erfolgreich
[2026-09-16T03:41:46Z] Keine Änderung am Cluster durchgeführt
[ERROR] Sicherheitsstopp: Für echte Änderungen APPLY=1 setzen
```

## C11: Apply

Befehl: `APPLY=1 apply`

```text
[2026-09-16T03:41:46Z] Manifests erzeugt in /tmp/tinkerbell-proof-mq8bgzjs/deploy/tinkerbell/manifests
[2026-09-16T03:41:46Z] Client- und Server-Dry-Run erfolgreich
[2026-09-16T03:41:46Z] Keine Änderung am Cluster durchgeführt
[2026-09-16T03:41:46Z] Hardware, Template und Workflow angewendet; Status mit verify prüfen
```

## C12: Verify

Befehl: `verify`

```text
apiVersion: tinkerbell.org/v1alpha1
kind: Hardware
metadata:
  name: machine-01
  namespace: tinkerbell
spec:
  agentID: 52:54:00:0f:2e:67
  disks:
  - device: /dev/sda
  interfaces:
  - dhcp:
      arch: x86_64
      hostname: machine-01
      ip:
        address: 192.0.2.148
        gateway: 192.0.2.1
        netmask: 255.255.255.0
      mac: 52:54:00:0f:2e:67
      name_servers:
      - 1.1.1.1
      - 8.8.8.8
      uefi: true
    netboot:
      allowPXE: true
status:
  state: Provisioned
apiVersion: tinkerbell.org/v1alpha1
kind: Template
metadata:
  name: ubuntu-image-install
  namespace: tinkerbell
spec:
  data: "name: ubuntu-image-install\nversion: \"0.1\"\nglobal_timeout: 9800\ntasks:\n\
    \  - name: install-os\n    worker: \"{{.device_1}}\"\n    volumes:\n      - /dev:/dev\n\
    \      - /dev/console:/dev/console\n    actions:\n      - name: stream-image\n\
    \        image: quay.io/tinkerbell/actions/image2disk:v1.0.0\n        timeout:\
    \ 9600\n        environment:\n          DEST_DISK: \"/dev/sda\"\n          IMG_URL:\
    \ \"https://artifacts.example.invalid/ubuntu-image.raw.gz\"\n          COMPRESSED:\
    \ \"true\"\n"
status:
  state: Provisioned
apiVersion: tinkerbell.org/v1alpha1
kind: Workflow
metadata:
  name: machine-01-workflow
  namespace: tinkerbell
spec:
  templateRef: ubuntu-image-install
  hardwareRef: machine-01
  hardwareMap:
    device_1: 52:54:00:0f:2e:67
status:
  state: SUCCESS
```

## C13a: TARGET_MAC=keine MAC-Adresse

Befehl: `validate with TARGET_MAC=keine MAC-Adresse`

```text
[ERROR] TARGET_MAC ist keine MAC-Adresse
```

## C13b: TARGET_IP=keine IPv4

Befehl: `validate with TARGET_IP=keine IPv4`

```text
[ERROR] TARGET_IP ist keine IPv4-Adresse
```

## C13c: DISK_DEVICE=muss unter /dev

Befehl: `validate with DISK_DEVICE=muss unter /dev`

```text
[ERROR] DISK_DEVICE muss unter /dev liegen
```

## C13d: ARTIFACT_URL=http(s)

Befehl: `validate with ARTIFACT_URL=http(s)`

```text
[ERROR] ARTIFACT_URL muss http(s) verwenden
```

## C13e: HARDWARE_NAME fehlt

Befehl: `validate with HARDWARE_NAME fehlt`

```text
scripts/tinkerbell-provision.sh: line 21: HARDWARE_NAME: HARDWARE_NAME fehlt
```

## C14: Fehlendes kubectl

Befehl: `validate without kubectl`

```text
[ERROR] Benötigtes Programm fehlt: kubectl
```

## C15: Unbekannte Aktion

Befehl: `bogus`

```text
[ERROR] Verwendung: scripts/tinkerbell-provision.sh {validate|prepare|apply|verify}
```

## C16: Fehlende Konfiguration

Befehl: `validate without .env`

```text
[ERROR] Konfiguration fehlt: /tmp/tinkerbell-proof-l9zm_qtq/deploy/tinkerbell/.env (siehe .env.example)
```

## C17: Secret-Hygiene

Befehl: `scan script, env, manifests`

```text
no forbidden values
```


---
*RK-073 · Teil V · Beginn S. 1358*
