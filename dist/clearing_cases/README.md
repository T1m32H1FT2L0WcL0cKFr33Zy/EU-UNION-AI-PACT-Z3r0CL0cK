# Clearing Cases

Quarantine directory for the IP-Clearing Gate (`tools/ip_clearing.py`).

Each subdirectory is one case: `<case-id>/case.json`. A case is **OPEN** until
it is closed with a resolution of `cleared`, `removed`, or `licensed`.

The CI workflow `clearing-gate.yml` runs `python tools/ip_clearing.py verify`
and blocks the merge if any OPEN case exists.

This directory is committed (the gate must work in CI); only the generated
release assets `dist/*.tsr` and `dist/*.pdf` are git-ignored.
