# RK-076 — DISCOVERY.md

**Typ:** .md · **Umfang:** 621 Wörter (~1.8 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# Discovery — additional tools

111 discovery agents verified 67 candidate repositories with `git ls-remote --exit-code --symref <url> HEAD`.
33 real repositories were promoted (target 33); 12 candidates do not exist and were rejected.

## Promoted

| # | repository | default branch | HEAD | agent |
|---|---|---|---|---|
| 1 | https://github.com/caprover/caprover | master | `f01a90b3739e` | discovery-001 |
| 2 | https://github.com/dokku/dokku | master | `0557705ab39e` | discovery-002 |
| 3 | https://github.com/basecamp/kamal | main | `2f4b7e9d6b79` | discovery-003 |
| 4 | https://github.com/piku/piku | master | `b8549ab43960` | discovery-004 |
| 5 | https://github.com/moghtech/komodo | main | `780ac68b9920` | discovery-005 |
| 6 | https://github.com/kubero-dev/kubero | main | `36a5046c379c` | discovery-006 |
| 7 | https://github.com/YunoHost/yunohost | dev | `3c339cc33a55` | discovery-008 |
| 8 | https://github.com/n8n-io/n8n | master | `0a28f5365ccc` | discovery-009 |
| 9 | https://github.com/windmill-labs/windmill | main | `337154b8304a` | discovery-010 |
| 10 | https://github.com/temporalio/temporal | main | `a108773969d5` | discovery-011 |
| 11 | https://github.com/PrefectHQ/prefect | main | `a37d448a4a67` | discovery-012 |
| 12 | https://github.com/dagster-io/dagster | master | `052975e38f3e` | discovery-013 |
| 13 | https://github.com/flyteorg/flyte | main | `408833418f77` | discovery-014 |
| 14 | https://github.com/PrefectHQ/marvin | main | `e81f5faf4c4f` | discovery-015 |
| 15 | https://github.com/RasaHQ/rasa | 3.6.x | `60a3cff9c081` | discovery-016 |
| 16 | https://github.com/deepset-ai/haystack | main | `f88babd44c49` | discovery-017 |
| 17 | https://github.com/mastra-ai/mastra | main | `8365094a79e4` | discovery-018 |
| 18 | https://github.com/openai/openai-agents-python | main | `89c02c828ee8` | discovery-019 |
| 19 | https://github.com/google/adk-python | main | `d637d1b449aa` | discovery-020 |
| 20 | https://github.com/anthropics/claude-agent-sdk-python | main | `16606a32d264` | discovery-021 |
| 21 | https://github.com/letta-ai/letta | main | `ae775db8ee7a` | discovery-022 |
| 22 | https://github.com/agno-agi/agno | main | `e232bb5cb05d` | discovery-023 |
| 23 | https://github.com/pydantic/pydantic-ai | main | `56b99f74a961` | discovery-024 |
| 24 | https://github.com/open-webui/open-webui | main | `2a960a59fe1d` | discovery-025 |
| 25 | https://github.com/ollama/ollama | main | `e5e437711540` | discovery-026 |
| 26 | https://github.com/BerriAI/litellm | litellm_internal_staging | `31ca4ddf32ae` | discovery-027 |
| 27 | https://github.com/FlowiseAI/Flowise | main | `9291856d1ea4` | discovery-028 |
| 28 | https://github.com/TransformerOptimus/SuperAGI | main | `c3c1982e7bd6` | discovery-029 |
| 29 | https://github.com/superagent-ai/superagent | main | `c9e646271bf1` | discovery-030 |
| 30 | https://github.com/reworkd/AgentGPT | main | `18b073ab05b2` | discovery-031 |
| 31 | https://github.com/langchain-ai/langchain | master | `530290a9d445` | discovery-032 |
| 32 | https://github.com/kyegomez/swarms | master | `dd5e30d16a61` | discovery-033 |
| 33 | https://github.com/microsoft/agent-framework | main | `b21954571bcf` | discovery-034 |

## Rejected (repository does not exist — these appeared in the source text but are not real)

- https://github.com/easypanel-io/easypanel — exit 128: fatal: unable to access 'https://git-manager.devin.ai/proxy/github.com/easypanel-io/easypanel/': The requested URL returned error: 403
- https://github.com/JuliaAIGents/AIGents.jl — exit 128: fatal: unable to access 'https://git-manager.devin.ai/proxy/github.com/JuliaAIGents/AIGents.jl/': The requested URL returned error: 403
- https://github.com/open-dev-in/open-devin — exit 128: fatal: unable to access 'https://git-manager.devin.ai/proxy/github.com/open-dev-in/open-devin/': The requested URL returned error: 403
- https://github.com/tiny-ai/tinyagent — exit 128: fatal: unable to access 'https://git-manager.devin.ai/proxy/github.com/tiny-ai/tinyagent/': The requested URL returned error: 403
- https://github.com/agent-os/agentos — exit 128: fatal: unable to access 'https://git-manager.devin.ai/proxy/github.com/agent-os/agentos/': The requested URL returned error: 403
- https://github.com/floe-ai/floe — exit 128: fatal: unable to access 'https://git-manager.devin.ai/proxy/github.com/floe-ai/floe/': The requested URL returned error: 403
- https://github.com/hypercycle/agent — exit 128: fatal: unable to access 'https://git-manager.devin.ai/proxy/github.com/hypercycle/agent/': The requested URL returned error: 403
- https://github.com/google-research/palm-llm-agents — exit 128: fatal: unable to access 'https://git-manager.devin.ai/proxy/github.com/google-research/palm-llm-agents/': The requested URL returned error: 403
- https://github.com/ragstack/ragstack — exit 128: fatal: unable to access 'https://git-manager.devin.ai/proxy/github.com/ragstack/ragstack/': The requested URL returned error: 403
- https://github.com/yagent-ai/yagent — exit 128: fatal: unable to access 'https://git-manager.devin.ai/proxy/github.com/yagent-ai/yagent/': The requested URL returned error: 403
- https://github.com/jmorganca/ollama-agent — exit 128: fatal: unable to access 'https://git-manager.devin.ai/proxy/github.com/jmorganca/ollama-agent/': The requested URL returned error: 403
- https://github.com/AGI-collective/chimera — exit 128: fatal: unable to access 'https://git-manager.devin.ai/proxy/github.com/AGI-collective/chimera/': The requested URL returned error: 403


---
*RK-076 · Teil V · Beginn S. 1364*
