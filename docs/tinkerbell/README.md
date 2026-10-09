# Tinkerbell Function-Proof Tool

`tinkerbell_proof` turns a Gemini chat log
(`notif/Tinkerbell-Provisionierungsskript-und-Workflow-Verwaltung(1).md` —
bash helpers, an iPXE `hardware.json` + `template.yaml`, a docker-compose
stack including rufio, a rufio reboot workflow, a BMC diagnostics script
and a Machine CR with an ipmitool `cipherSuite`) into tested, validated
Python code. It generates all artifacts, re-parses and validates them,
dry-runs the `tink` CLI commands, probes local tooling and writes a
`PROOF.md` / `proof.json` evidence report.

## Usage

```bash
# one-shot proof: generates + validates all artifacts into a directory
bash deploy/tinkerbell/proof.sh            # writes deploy/tinkerbell/evidence/
PYTHONPATH=src python -m tinkerbell_proof proof --out /tmp/proof

# individual generators (all output on stdout)
PYTHONPATH=src python -m tinkerbell_proof hardware --mac AA:BB:CC:DD:EE:FF --ip 192.168.1.50
PYTHONPATH=src python -m tinkerbell_proof template ipxe --mac AA:BB:CC:DD:EE:FF \
    --ip 192.168.1.50 --img-url http://192.168.1.100/ubuntu-autoinstall.raw.gz
PYTHONPATH=src python -m tinkerbell_proof template rufio --mac AA:BB:CC:DD:EE:FF \
    --ip 192.168.1.50 --img-url http://192.168.1.100/img.raw.gz
DBPW=secret PYTHONPATH=src python -m tinkerbell_proof compose \
    --tinkerbell-ip 192.168.1.100 --db-password-env DBPW
PYTHONPATH=src python -m tinkerbell_proof machine --name srv \
    --bmc-ip 192.168.1.200 --bmc-mac AA:BB:CC:DD:EE:FE \
    --secret-name srv-auth --cipher-suite 3

# BMC diagnostics (ping, ports 623/443, ipmitool power status)
BMCPW=... PYTHONPATH=src python -m tinkerbell_proof diagnose 192.168.1.200 \
    --user admin --password-env BMCPW

# dry-run the tink registration commands
PYTHONPATH=src python -m tinkerbell_proof register \
    --hardware-json hardware.json --template-yaml template.yaml --dry-run
```

Secrets are always passed via `--*-env VAR` options (the variable name is
given, the value is read from the environment) — never on the command line
and never into generated reports.

## Notifications

The `proof` command sends a summary notification at the end. Configure the
sinks via environment variables:

- `TINKERBELL_NOTIFY_WEBHOOK` — POST the notification JSON to this URL
  (5 s timeout, failures are reported but do not abort the proof).
- `TINKERBELL_NOTIFY_FILE` — append the notification as a JSON line to
  this file.

Without either variable a `LogNotifier` logs to stderr.

## Evidence

`deploy/tinkerbell/evidence/` is committed to the repo: `PROOF.md`
(markdown step table), `proof.json` (machine-readable report) and the five
generated artifacts (`hardware.json`, `template-ipxe.yaml`,
`template-rufio.yaml`, `machine.yaml`, `docker-compose.yml`).
