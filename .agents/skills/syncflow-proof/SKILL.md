---
name: syncflow-proof
description: Run the SyncFlow Proof-of-Function demo, proof report, and protected agent.
---

# SyncFlow Proof-of-Function

Run the seeded FastAPI demo with:

```bash
PYTHONPATH=src python -m syncflow serve --port 8080
```

Generate the in-process proof report with:

```bash
PYTHONPATH=src python -m syncflow proof --out docs/syncflow/PROOF.md
```

The protected agent uses a Unix socket and reads stop PINs interactively:

```bash
PYTHONPATH=src python -m syncflow.agent.client --socket /run/syncflow-agent.sock status
PYTHONPATH=src python -m syncflow.agent.client --socket /run/syncflow-agent.sock snooze 60
PYTHONPATH=src python -m syncflow.agent.client --socket /run/syncflow-agent.sock stop
```
