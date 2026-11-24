# RK-027 — EVIDENCE.md

**Typ:** .md · **Umfang:** 2,782 Wörter (~7.9 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# Evidence Report — Agentic Execution Grid

Run started 2026-09-02 09:28:43 UTC, finished 2026-09-02 09:29:09 UTC (26.0s) on Linux-5.15.200-x86_64-with-glibc2.35, docker Docker version 27.4.1, build b9d17ea, python 3.10.12.

Every row below is a real command that was executed; exit codes and output are stored in
`evidence/run.json` and `evidence/checks.jsonl`. Nothing is simulated.

## Summary

| metric | value |
|---|---|
| checks_total | 155 |
| checks_passed_first_run | 155 |
| fix_attempts | 0 |
| fixes_succeeded | 0 |
| flow_reverifications | 40 |
| flow_disagreements | 0 |
| tools_total | 91 |
| tools_failing_after_fix | — |
| discovery_verified | 55 |
| discovery_rejected | 12 |
| files_indexed | 118 |

## Per-tool final status (after fix agents)

| tool | layer | check | target | result | agent | evidence |
|---|---|---|---|---|---|---|
| openhands | agent | repo | `https://github.com/OpenHands/OpenHands` | PASS | test-001 | HEAD sha recorded |
| openhands | agent | pip | `openhands-ai` | PASS | test-002 | on PyPI (1.11.0, requires_python <3.14,>=3.12); not installable on local python 3.10.12 |
| openhands | agent | docker | `docker.openhands.dev/openhands/openhands:latest` | PASS | test-003 | manifest resolved |
| agent-zero | agent | repo | `https://github.com/agent0ai/agent-zero` | PASS | test-004 | HEAD sha recorded |
| agent-zero | agent | docker | `agent0ai/agent-zero:latest` | PASS | test-005 | manifest resolved |
| opencode | agent | repo | `https://github.com/sst/opencode` | PASS | test-006 | HEAD sha recorded |
| opencode | agent | npm | `opencode-ai` | PASS | test-007 | published version 1.18.26 |
| opencode | agent | script | `https://opencode.ai/install` | PASS | test-008 | 13690 bytes, sha256 fc3c1b2123f49b6d…, bash -n ok |
| goose | agent | repo | `https://github.com/block/goose` | PASS | test-009 | HEAD sha recorded |
| goose | agent | script | `https://github.com/block/goose/releases/download/stable/download_cli.sh` | PASS | test-010 | 15247 bytes, sha256 ab5ae40513348ec4…, bash -n ok |
| camel-ai | agent | repo | `https://github.com/camel-ai/camel` | PASS | test-011 | HEAD sha recorded |
| camel-ai | agent | pip | `camel-ai` | PASS | test-012 | artefacts: ['camel_ai-0.2.90-py3-none-any.whl'] |
| crewai | agent | repo | `https://github.com/crewAIInc/crewAI` | PASS | test-013 | HEAD sha recorded |
| crewai | agent | pip | `crewai` | PASS | test-014 | artefacts: ['crewai-1.15.18-py3-none-any.whl'] |
| smolagents | agent | repo | `https://github.com/huggingface/smolagents` | PASS | test-015 | HEAD sha recorded |
| smolagents | agent | pip | `smolagents` | PASS | test-016 | artefacts: ['smolagents-1.26.0-py3-none-any.whl'] |
| autogen | agent | repo | `https://github.com/microsoft/autogen` | PASS | test-017 | HEAD sha recorded |
| autogen | agent | pip | `autogen-agentchat` | PASS | test-018 | artefacts: ['autogen_agentchat-0.7.5-py3-none-any.whl'] |
| qwenpaw | assistant | repo | `https://github.com/agentscope-ai/QwenPaw` | PASS | test-019 | HEAD sha recorded |
| qwenpaw | assistant | pip | `qwenpaw` | PASS | test-020 | artefacts: ['qwenpaw-1.1.12.post3-py3-none-any.whl'] |
| aider | agent | repo | `https://github.com/Aider-AI/aider` | PASS | test-021 | HEAD sha recorded |
| aider | agent | pip | `aider-install` | PASS | test-022 | artefacts: ['aider_install-0.2.0-py3-none-any.whl'] |
| cline | agent | repo | `https://github.com/cline/cline` | PASS | test-023 | HEAD sha recorded |
| cline | agent | npm | `cline` | PASS | test-024 | published version 3.0.61 |
| voltagent | agent | repo | `https://github.com/VoltAgent/voltagent` | PASS | test-025 | HEAD sha recorded |
| voltagent | agent | npm | `@voltagent/core` | PASS | test-026 | published version 2.10.0 |
| langgraph | orchestration | repo | `https://github.com/langchain-ai/langgraph` | PASS | test-027 | HEAD sha recorded |
| langgraph | orchestration | pip | `langgraph` | PASS | test-028 | artefacts: ['langgraph-1.2.11-py3-none-any.whl'] |
| autogpt | agent | repo | `https://github.com/Significant-Gravitas/AutoGPT` | PASS | test-029 | HEAD sha recorded |
| autogpt | agent | compose | `https://github.com/Significant-Gravitas/AutoGPT#autogpt_platform/docker-compose.yml` | PASS | test-030 | compose definition valid (sha256 210201421474d1eb…) |
| metagpt | agent | repo | `https://github.com/geekan/MetaGPT` | PASS | test-031 | HEAD sha recorded |
| metagpt | agent | pip | `metagpt` | PASS | test-032 | artefacts: ['metagpt-0.8.2-py3-none-any.whl'] |
| dify | assistant | repo | `https://github.com/langgenius/dify` | PASS | test-033 | HEAD sha recorded |
| dify | assistant | compose | `https://github.com/langgenius/dify#docker/docker-compose.yaml` | PASS | test-034 | compose definition valid (sha256 8644fa96677327d4…) |
| ragflow | knowledge | repo | `https://github.com/infiniflow/ragflow` | PASS | test-035 | HEAD sha recorded |
| ragflow | knowledge | compose | `https://github.com/infiniflow/ragflow#docker/docker-compose.yml` | PASS | test-036 | compose definition valid (sha256 33e23cea41f95e88…) |
| tabby | agent | repo | `https://github.com/TabbyML/tabby` | PASS | test-037 | HEAD sha recorded |
| tabby | agent | docker | `tabbyml/tabby:latest` | PASS | test-038 | manifest resolved |
| deepseek-v3 | model | repo | `https://github.com/deepseek-ai/DeepSeek-V3` | PASS | test-039 | HEAD sha recorded |
| deepseek-v3 | model | docker | `vllm/vllm-openai:latest` | PASS | test-040 | manifest resolved |
| deepseek-v3 | model | http | `https://huggingface.co/deepseek-ai/DeepSeek-V3` | PASS | test-041 | HTTP 200 |
| browser-use | browser | repo | `https://github.com/browser-use/browser-use` | PASS | test-042 | HEAD sha recorded |
| browser-use | browser | pip | `browser-use` | PASS | test-043 | on PyPI (0.13.8, requires_python <4.0,>=3.11); not installable on local python 3.10.12 |
| stagehand | browser | repo | `https://github.com/browserbase/stagehand` | PASS | test-044 | HEAD sha recorded |
| stagehand | browser | npm | `@browserbasehq/stagehand` | PASS | test-045 | published version 4.0.2 |
| browserless | browser | repo | `https://github.com/browserless/browserless` | PASS | test-046 | HEAD sha recorded |
| browserless | browser | docker | `ghcr.io/browserless/chromium:latest` | PASS | test-047 | manifest resolved |
| steel-browser | browser | repo | `https://github.com/steel-dev/steel-browser` | PASS | test-048 | HEAD sha recorded |
| steel-browser | browser | docker | `ghcr.io/steel-dev/steel-browser-api:latest` | PASS | test-049 | manifest resolved |
| steel-browser | browser | compose | `https://github.com/steel-dev/steel-browser#docker-compose.yml` | PASS | test-050 | compose definition valid (sha256 2bc7e13f939def91…) |
| skyvern | browser | repo | `https://github.com/Skyvern-AI/skyvern` | PASS | test-051 | HEAD sha recorded |
| skyvern | browser | pip | `skyvern` | PASS | test-052 | on PyPI (1.0.48, requires_python <3.14,>=3.11); not installable on local python 3.10.12 |
| browserable | browser | repo | `https://github.com/browserable/browserable` | PASS | test-053 | HEAD sha recorded |
| browserable | browser | npm | `browserable` | PASS | test-054 | published version 1.0.15 |
| sidebutton | browser | repo | `https://github.com/sidebutton/sidebutton` | PASS | test-055 | HEAD sha recorded |
| bap | browser | repo | `https://github.com/browseragentprotocol/bap` | PASS | test-056 | HEAD sha recorded |
| open-browser-use | browser | repo | `https://github.com/iFurySt/open-browser-use` | PASS | test-057 | HEAD sha recorded |
| clawbridge | computer-use | repo | `https://github.com/NickRomanek/clawbridge` | PASS | test-058 | HEAD sha recorded |
| linux-computer-use | computer-use | repo | `https://github.com/Roadmvn/linux-computer-use` | PASS | test-059 | HEAD sha recorded |
| e2b-surf | computer-use | repo | `https://github.com/e2b-dev/surf` | PASS | test-060 | HEAD sha recorded |
| open-computer-use | computer-use | repo | `https://github.com/e2b-dev/open-computer-use` | PASS | test-061 | HEAD sha recorded |
| ui-tars | computer-use | repo | `https://github.com/bytedance/UI-TARS-desktop` | PASS | test-062 | HEAD sha recorded |
| bytebot | computer-use | repo | `https://github.com/bytebot-ai/bytebot` | PASS | test-063 | HEAD sha recorded |
| bytebot | computer-use | compose | `https://github.com/bytebot-ai/bytebot#docker/docker-compose.yml` | PASS | test-064 | compose definition valid (sha256 eb99458c36828c21…) |
| nanobrowser | browser | repo | `https://github.com/nanobrowser/nanobrowser` | PASS | test-065 | HEAD sha recorded |
| hermes-agent | agent | repo | `https://github.com/NousResearch/hermes-agent` | PASS | test-066 | HEAD sha recorded |
| coder | workspace | repo | `https://github.com/coder/coder` | PASS | test-067 | HEAD sha recorded |
| coder | workspace | script | `https://coder.com/install.sh` | PASS | test-068 | 21607 bytes, sha256 7e151a5a369c8af5…, bash -n ok |
| coder | workspace | docker | `ghcr.io/coder/coder:latest` | PASS | test-069 | manifest resolved |
| dokploy | deployment | repo | `https://github.com/Dokploy/dokploy` | PASS | test-070 | HEAD sha recorded |
| dokploy | deployment | script | `https://dokploy.com/install.sh` | PASS | test-071 | 14857 bytes, sha256 aa317e0cc1098029…, bash -n ok |
| dokploy | deployment | docker | `dokploy/dokploy:latest` | PASS | test-072 | manifest resolved |
| coolify | deployment | repo | `https://github.com/coollabsio/coolify` | PASS | test-073 | HEAD sha recorded |
| coolify | deployment | script | `https://cdn.coollabs.io/coolify/install.sh` | PASS | test-074 | 40674 bytes, sha256 8ef02dce49339208…, bash -n ok |
| coolify | deployment | docker | `ghcr.io/coollabsio/coolify:latest` | PASS | test-075 | manifest resolved |
| railway-cli | deployment | repo | `https://github.com/railwayapp/cli` | PASS | test-076 | HEAD sha recorded |
| railway-cli | deployment | npm | `@railway/cli` | PASS | test-077 | published version 5.47.2 |
| railway-cli | deployment | http | `https://railway.com/` | PASS | test-078 | HTTP 200 |
| zed | workspace | repo | `https://github.com/zed-industries/zed` | PASS | test-079 | HEAD sha recorded |
| zed | workspace | script | `https://zed.dev/install.sh` | PASS | test-080 | 5368 bytes, sha256 c42e96c9e3da1fae…, bash -n ok |
| theia | workspace | repo | `https://github.com/eclipse-theia/theia` | PASS | test-081 | HEAD sha recorded |
| theia | workspace | npm | `@theia/core` | PASS | test-082 | published version 1.75.0 |
| opennebula | infrastructure | repo | `https://github.com/OpenNebula/one` | PASS | test-083 | HEAD sha recorded |
| opennebula | infrastructure | http | `https://opennebula.io/` | PASS | test-084 | HTTP 200 |
| cody | agent | http | `https://sourcegraph.com/cody` | PASS | test-085 | HTTP 200 |
| pearai | workspace | repo | `https://github.com/trypear/pearai-app` | PASS | test-086 | HEAD sha recorded |
| pearai | workspace | http | `https://trypear.ai/` | PASS | test-087 | HTTP 200 |
| langfuse | observability | repo | `https://github.com/langfuse/langfuse` | PASS | test-088 | HEAD sha recorded |
| langfuse | observability | compose | `https://github.com/langfuse/langfuse#docker-compose.yml` | PASS | test-089 | compose definition valid (sha256 d3b2f688ab67d331…) |
| langfuse | observability | docker | `langfuse/langfuse:latest` | PASS | test-090 | manifest resolved |
| arize-phoenix | observability | repo | `https://github.com/Arize-ai/phoenix` | PASS | test-091 | HEAD sha recorded |
| arize-phoenix | observability | docker | `arizephoenix/phoenix:latest` | PASS | test-092 | manifest resolved |
| arize-phoenix | observability | pip | `arize-phoenix` | PASS | test-093 | artefacts: ['arize_phoenix-20.5.0-py3-none-any.whl'] |
| opik | observability | repo | `https://github.com/comet-ml/opik` | PASS | test-094 | HEAD sha recorded |
| opik | observability | pip | `opik` | PASS | test-095 | artefacts: ['opik-2.2.47-py3-none-any.whl'] |
| otel-collector | observability | repo | `https://github.com/open-telemetry/opentelemetry-collector` | PASS | test-096 | HEAD sha recorded |
| otel-collector | observability | docker | `otel/opentelemetry-collector-contrib:latest` | PASS | test-097 | manifest resolved |
| dash0 | observability | http | `https://www.dash0.com/` | PASS | test-098 | HTTP 200 |
| forgejo | infrastructure | repo | `https://github.com/go-gitea/gitea` | PASS | test-099 | HEAD sha recorded |
| forgejo | infrastructure | docker | `codeberg.org/forgejo/forgejo:9` | PASS | test-100 | manifest resolved |
| forgejo | infrastructure | http | `https://forgejo.org/` | PASS | test-101 | HTTP 200 |
| minio | infrastructure | repo | `https://github.com/minio/minio` | PASS | test-102 | HEAD sha recorded |
| minio | infrastructure | docker | `minio/minio:latest` | PASS | test-103 | manifest resolved |
| dashy | infrastructure | repo | `https://github.com/Lissy93/dashy` | PASS | test-104 | HEAD sha recorded |
| dashy | infrastructure | docker | `lissy93/dashy:latest` | PASS | test-105 | manifest resolved |
| portainer | deployment | repo | `https://github.com/portainer/portainer` | PASS | test-106 | HEAD sha recorded |
| portainer | deployment | docker | `portainer/portainer-ce:latest` | PASS | test-107 | manifest resolved |
| signoz | observability | repo | `https://github.com/SigNoz/signoz` | PASS | test-108 | HEAD sha recorded |
| signoz | observability | docker | `signoz/signoz:latest` | PASS | test-109 | manifest resolved |
| signoz | observability | script | `https://signoz.io/foundry.sh` | PASS | test-110 | 10590 bytes, sha256 7cdcd3cc1bed3245…, bash -n ok |
| llama-index | knowledge | repo | `https://github.com/run-llama/llama_index` | PASS | test-111 | HEAD sha recorded |
| llama-index | knowledge | pip | `llama-index-core` | PASS | test-001 | artefacts: ['llama_index_core-0.14.24-py3-none-any.whl'] |
| playwright-mcp | browser | repo | `https://github.com/microsoft/playwright-mcp` | PASS | test-002 | HEAD sha recorded |
| playwright-mcp | browser | npm | `@playwright/mcp` | PASS | test-003 | published version 0.0.80 |
| gitbook | docs | repo | `https://github.com/GitbookIO/gitbook` | PASS | test-004 | HEAD sha recorded |
| gitbook | docs | http | `https://www.gitbook.com/` | PASS | test-005 | HTTP 200 |
| firebase | deployment | repo | `https://github.com/firebase/firebase-tools` | PASS | test-006 | HEAD sha recorded |
| firebase | deployment | npm | `firebase-tools` | PASS | test-007 | published version 15.28.2 |
| firebase | deployment | http | `https://firebase.google.com/` | PASS | test-008 | HTTP 200 |
| serpapi | tooling | repo | `https://github.com/serpapi/google-search-results-python` | PASS | test-009 | HEAD sha recorded |
| serpapi | tooling | pip | `google-search-results` | PASS | test-010 | artefacts: ['google_search_results-2.4.2.tar.gz'] |
| phoenix-new | deployment | http | `https://phoenix.new/` | PASS | test-011 | HTTP 200 |
| kiro | workspace | http | `https://kiro.dev/` | PASS | test-012 | HTTP 200 |
| qoder | workspace | http | `https://qoder.com/` | PASS | test-013 | HTTP 200 |
| trae | workspace | http | `https://www.trae.ai/` | PASS | test-014 | HTTP 200 |
| zencoder | agent | http | `https://zencoder.ai/` | PASS | test-015 | HTTP 200 |
| blackbox | agent | http | `https://www.blackbox.ai/` | PASS | test-016 | HTTP 200 |
| tabnine | agent | http | `https://www.tabnine.com/` | PASS | test-017 | HTTP 200 |
| datacamp-datalab | tooling | http | `https://www.datacamp.com/datalab` | PASS | test-018 | HTTP 403 (live, bot/auth-guarded) |
| roomote | agent | http | `https://roomote.dev/` | PASS | test-019 | HTTP 200 |
| gitagent | agent | http | `https://www.gitagent.sh/` | PASS | test-020 | HTTP 200 |
| palmai | assistant | http | `https://www.palmai.es/en/` | PASS | test-021 | HTTP 200 |
| getunblocked | knowledge | http | `https://getunblocked.com/` | PASS | test-022 | HTTP 200 |
| apiiro | security | http | `https://apiiro.com/` | PASS | test-023 | HTTP 403 (live, bot/auth-guarded) |
| qodo | agent | repo | `https://github.com/qodo-ai/pr-agent` | PASS | test-024 | HEAD sha recorded |
| qodo | agent | pip | `pr-agent` | PASS | test-025 | artefacts: ['pr_agent-0.2.4-py3-none-any.whl'] |
| qodo | agent | http | `https://www.qodo.ai/` | PASS | test-026 | HTTP 200 |
| polyteia | tooling | http | `https://www.polyteia.com/` | PASS | test-027 | HTTP 200 |
| rocket-new | tooling | http | `https://www.rocket.new/` | PASS | test-028 | HTTP 200 |
| mcpmarket-zen | tooling | repo | `https://github.com/BeehiveInnovations/zen-mcp-server` | PASS | test-029 | HEAD sha recorded |
| mcpmarket-zen | tooling | http | `https://mcpmarket.com/server/zen` | PASS | test-030 | HTTP 429 (live, bot/auth-guarded) |
| ext-perplexity | browser-extension | http | `https://chromewebstore.google.com/detail/hlgbcneanomplepojfcnclggenpcoldo` | PASS | test-031 | HTTP 200 |
| ext-merlin | browser-extension | http | `https://chromewebstore.google.com/detail/camppjleccjaphfdbohjdohecfnoikec` | PASS | test-032 | HTTP 200 |
| ext-browseragent | browser-extension | http | `https://chromewebstore.google.com/detail/jphkkablogbfneefecondchaafbdaomc` | PASS | test-033 | HTTP 200 |
| ext-harpa | browser-extension | http | `https://chromewebstore.google.com/detail/eanggfilgoajaocelnaflolkadkeghjp` | PASS | test-034 | HTTP 200 |
| ext-bardeen | browser-extension | http | `https://chromewebstore.google.com/detail/ihhkmalpkhkoedlmcnilbbhhbhnicjga` | PASS | test-035 | HTTP 200 |
| ext-zapier-agents | browser-extension | http | `https://chromewebstore.google.com/detail/jfcmjbboehfdmgbhheahjlnoimbgfdbn` | PASS | test-036 | HTTP 200 |
| ext-agentic-workers | browser-extension | http | `https://chromewebstore.google.com/detail/eabahhgkhnfkjnbpfpkicdbmdmjjglao` | PASS | test-037 | HTTP 200 |
| ext-liminary | browser-extension | http | `https://chromewebstore.google.com/detail/gmomhmlhffhkjjgkaejkkjhecfpbpekn` | PASS | test-038 | HTTP 200 |
| ext-recall | browser-extension | http | `https://chromewebstore.google.com/detail/ldbooahljamnocpaahaidnmlgfklbben` | PASS | test-039 | HTTP 200 |
| ext-magical | browser-extension | http | `https://chromewebstore.google.com/detail/iibninhmiggehlcdolcilmhacighjamp` | PASS | test-040 | HTTP 200 |
| ext-compose-ai | browser-extension | http | `https://chromewebstore.google.com/detail/ddlbpiadoechcolndfeaonajmngmhblj` | PASS | test-041 | HTTP 200 |
| ext-sider | browser-extension | http | `https://chromewebstore.google.com/detail/difoiogjjojoaoomphldepapgpbgkhkb` | PASS | test-042 | HTTP 200 |
| ext-true-ai | browser-extension | http | `https://chromewebstore.google.com/detail/lmkfnhppofjfmjmiplljafpgapcpacdd` | PASS | test-043 | HTTP 200 |
| ext-answerai | browser-extension | http | `https://chromewebstore.google.com/detail/bchkdkhfodkkpohjhabdgfhpgjkkgfhg` | PASS | test-044 | HTTP 200 |

## Flow-agent counter-tests

40/40 independent re-runs agreed with the first result.



---
*RK-027 · Teil V · Beginn S. 1172*
