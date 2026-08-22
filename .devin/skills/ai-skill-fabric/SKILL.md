---
name: ai-skill-fabric
description: |
  Operate the AI Skill Fabric pipeline: generate skill candidates, score them
  mathematically, build master plans, deploy the network-accessible API, and
  expose skills via chat/IDE/MCP/Helm.
---

# AI Skill Fabric Skill

Use this skill whenever the user wants to:
- Generate or score AI skills automatically.
- Build a master plan or pipeline from skill candidates.
- Run the AI Skill Fabric API/server.
- Deploy the fabric to Kubernetes via Helm.
- Connect the fabric to an MCP client, chat assistant, or IDE.
- Index/encode pipeline data with Parquet + BasE91.

## Core model

```text
10.000.000 base variants
× 3 processing stages
× 6 master configurations
= 180.000.000 logical configurations
```

The space is sampled, not materialized.

## Commands

```bash
# install into a venv
python3 -m venv .venv
.venv/bin/pip install -e .[dev]

# run server
.venv/bin/ai-skill-fabric-server

# CLI
export AI_SKILL_FABRIC_API_TOKEN=<token>
.venv/bin/skillctl health
.venv/bin/skillctl status
.venv/bin/skillctl create-skill '{"name":"Reasoning","category":"reasoning","capability":"logical analysis","score":0.95,"licence":"MIT"}'
.venv/bin/skillctl generate-masterplans 6

# install as systemd service (EndeavourOS/Arch)
sudo bash deploy/install.sh
```

## API

- `GET /health`
- `GET /api/v1/status`
- `GET /api/v1/skills`
- `POST /api/v1/skills`
- `GET /api/v1/masterplans`
- `GET /api/v1/pipelines`
- `POST /api/v1/masterplans/generate`

All endpoints except `/health` require `Authorization: Bearer <token>`.

## Helm / Kubernetes

```bash
helm install ai-skill-fabric deploy/helm/ai-skill-fabric   --set ingress.enabled=true   --set nfs.server=192.168.1.100   --set nfs.path=/ai_volume
```

## MCP / IDE / Chat

Use `mcp/mcp_server.py` or the `mcp/mcp-tool.json` manifest to register the
fabric as an MCP tool. The OpenAPI-compatible API can be consumed by any
chat assistant, IDE extension, or agent.

## Safety rules

- Do not run `deploy/install.sh` as root unless the user explicitly asks.
- Do not mount NFS shares or re-partition disks without user confirmation.
- Network exposure is opt-in; use firewalls and strong tokens in production.
- All generated skills are candidates until validated.
