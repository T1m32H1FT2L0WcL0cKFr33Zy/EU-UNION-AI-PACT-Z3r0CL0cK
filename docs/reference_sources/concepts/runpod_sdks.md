# RunPod SDKs — Übersicht

**Quelle:** RunPod SDKs Übersicht.pdf.pdf · **Status:** Referenz (Doku)

## Inhalt

Übersicht der RunPod-SDKs für GPU-Cloud-Workloads:

- **Python SDK** — Pod-Management, Serverless-Endpunkte, Volume.
- **Node.js SDK** — analoge Abdeckung für JS/TS-Stacks.
- **Serverless** — GPU-Endpunkte mit Cold-Start-Optimierung.
- **Worker** — langlaufende GPU-Pods für Training/Inferenz.

## Bezug zum Repo

Relevante Anbindung für `src/datacenter/` (HPC-Cluster-Knoten im
Connector-Layer) und die HPC-Overlay-Pipeline (TOP500 + Epoch GPU-Clusters).
GPU-Spot-Märkte (A100) sind bereits in `src/htktc/` verankert.
