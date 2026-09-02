---
name: agentic-grid-deploy
description: Deploy tools from the Agentic Execution Grid — per-tool scripts, the bundled deploy_all.sh, the core control-plane compose stack, and the assistant chat/HTTP front-end. Use when asked to deploy, start, health-check or chat with any catalogued tool.
---

# Agentic Grid — Deployment

Generated artefacts live in `deploy/agentic_grid/` (regenerate with `python -m agentic_grid generate`):

```
deploy/agentic_grid/
├── tools/<tool-id>.sh        one script per tool:  deploy | test | health | all
├── deploy_all.sh             bundle:               test | deploy [id...] | health | core
└── docker-compose.grid.yml   core stack: forgejo, dokploy, agent-zero, minio, dashy,
                              arize-phoenix, otel-collector, browserless
```

## Single tool

```
deploy/agentic_grid/tools/openhands.sh test      # real checks (git/pip/docker), no side effects
deploy/agentic_grid/tools/openhands.sh deploy    # runs the registry deploy command (docker/pip/npm)
deploy/agentic_grid/tools/openhands.sh health    # curls declared ports on 127.0.0.1
```

Non-self-hostable tools (Dash0, GitBook, Firebase, SerpApi, Kiro, Qoder, Trae, Zencoder, Blackbox,
Tabnine, DataLab, Roomote, GitAgent, Phoenix.new, Railway platform, Cody client) print why they
cannot be deployed instead of pretending to. Do not "fix" that.

## Bundle

```
deploy/agentic_grid/deploy_all.sh test                  # every tool's checks; prints pass/fail summary, exit 1 on any fail
deploy/agentic_grid/deploy_all.sh deploy dokploy minio  # deploy only these
deploy/agentic_grid/deploy_all.sh deploy                # every self-hostable tool (needs a big host)
deploy/agentic_grid/deploy_all.sh core                  # docker compose up -d the control plane
deploy/agentic_grid/deploy_all.sh health
```

Core-stack host ports: Forgejo 3002/2222, Dokploy 3000, Agent Zero 50001, MinIO 9000/9001,
Dashy 4000, Phoenix 6006, OTel 4317/4318, Browserless 3001. Change them in
`src/agentic_grid/deploygen.py::_port_map` and regenerate — never edit generated files by hand.

Resource reality: this dev VM has 2 CPUs / 7 GB RAM. Deploying all ~70 self-hostable tools at once
is not possible here; deploy the core stack plus what you need. DeepSeek-V3 (671B) requires a
multi-GPU node; the script deploys a vLLM server only where such hardware exists.

## Assistant front-end

```
python -m agentic_grid chat                       # REPL; LLM mode if ANTHROPIC_API_KEY is set, rule mode otherwise
python -m agentic_grid serve --port 8090          # FastAPI
curl -s localhost:8090/health
curl -s localhost:8090/tools?layer=browser
curl -s -X POST localhost:8090/verify/dokploy
curl -s -X POST localhost:8090/chat -H 'content-type: application/json' -d '{"message":"verify agent-zero"}'
```

Every reply carries `evidence` (raw tool results). Secrets are read from the environment only;
never put keys into the registry, scripts, or docs.
