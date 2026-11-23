# RK-034 — TOOLS.md

**Typ:** .md · **Umfang:** 2,171 Wörter (~6.2 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# Tool Catalogue

Source: Agentic Assistent - Deployment - via - Chat Assistent.txt (user attachment, 8977 lines)

91 tools in 15 layers.

## Layer: agent

| id | name | OSS | self-host | license | deploy | verified |
|---|---|---|---|---|---|---|
| `openhands` | [OpenHands](https://github.com/OpenHands/OpenHands) | yes | yes | MIT | `docker run -it --rm -p 3000:3000 -v /var/run/docker.sock:/var/run/docker.sock -v ~/.openhands:/.openhands docker.openhands.dev/openhands/openhands:latest` | yes |
| `agent-zero` | [Agent Zero](https://github.com/agent0ai/agent-zero) | yes | yes | MIT | `docker run -d --name agent-zero -p 50001:80 -v a0_usr:/a0/usr agent0ai/agent-zero` | yes |
| `opencode` | [OpenCode](https://github.com/sst/opencode) | yes | yes | MIT | `npm install -g opencode-ai@latest` | yes |
| `goose` | [Goose (Block)](https://github.com/block/goose) | yes | yes | Apache-2.0 | `curl -fsSL https://github.com/block/goose/releases/download/stable/download_cli.sh \| bash` | yes |
| `camel-ai` | [CAMEL-AI](https://github.com/camel-ai/camel) | yes | yes | Apache-2.0 | `pip install camel-ai` | yes |
| `crewai` | [CrewAI](https://github.com/crewAIInc/crewAI) | yes | yes | MIT | `pip install crewai` | yes |
| `smolagents` | [smolagents (Hugging Face)](https://github.com/huggingface/smolagents) | yes | yes | Apache-2.0 | `pip install 'smolagents[toolkit]'` | yes |
| `autogen` | [AutoGen (Microsoft)](https://github.com/microsoft/autogen) | yes | yes | MIT | `pip install -U autogen-agentchat autogen-ext[openai]` | yes |
| `aider` | [Aider](https://github.com/Aider-AI/aider) | yes | yes | Apache-2.0 | `python -m pip install aider-install && aider-install` | yes |
| `cline` | [Cline](https://github.com/cline/cline) | yes | yes | Apache-2.0 | `npm install -g cline` | yes |
| `voltagent` | [VoltAgent](https://github.com/VoltAgent/voltagent) | yes | yes | MIT | `npm create voltagent-app@latest` | yes |
| `autogpt` | [AutoGPT](https://github.com/Significant-Gravitas/AutoGPT) | yes | yes | MIT/Polyform | `git clone https://github.com/Significant-Gravitas/AutoGPT.git && cd AutoGPT/autogpt_platform && docker compose up -d` | yes |
| `metagpt` | [MetaGPT](https://github.com/geekan/MetaGPT) | yes | yes | MIT | `pip install metagpt` | yes |
| `tabby` | [Tabby (TabbyML)](https://github.com/TabbyML/tabby) | yes | yes | Apache-2.0 | `docker run -d --name tabby -p 8080:8080 -v $HOME/.tabby:/data tabbyml/tabby serve --model StarCoder-1B --chat-model Qwen2-1.5B-Instruct` | yes |
| `hermes-agent` | [Hermes Agent (Nous Research)](https://github.com/NousResearch/hermes-agent) | yes | yes | unknown | `git clone https://github.com/NousResearch/hermes-agent` | yes |
| `cody` | [Sourcegraph Cody](https://sourcegraph.com/cody) | no | no | proprietary (former Apache-2.0 client repo github.com/sourcegraph/cody returns 404) | `SaaS / IDE extension via sourcegraph.com/cody` | yes |
| `zencoder` | [Zencoder](https://zencoder.ai/) | no | no | proprietary | `IDE extension` | yes |
| `blackbox` | [Blackbox AI](https://www.blackbox.ai/) | no | no | proprietary | `SaaS` | yes |
| `tabnine` | [Tabnine](https://www.tabnine.com/) | no | no | proprietary | `IDE extension / enterprise self-host` | yes |
| `roomote` | [Roomote](https://roomote.dev/) | no | no | proprietary | `SaaS` | yes |
| `gitagent` | [GitAgent](https://www.gitagent.sh/) | no | no | proprietary | `SaaS` | yes |
| `qodo` | [Qodo](https://github.com/qodo-ai/pr-agent) | yes | yes | AGPL-3.0 (pr-agent) | `pip install pr-agent` | yes |

## Layer: assistant

| id | name | OSS | self-host | license | deploy | verified |
|---|---|---|---|---|---|---|
| `qwenpaw` | [QwenPaw (AgentScope)](https://github.com/agentscope-ai/QwenPaw) | yes | yes | Apache-2.0 | `pip install qwenpaw && qwenpaw init --defaults && qwenpaw app` | yes |
| `dify` | [Dify](https://github.com/langgenius/dify) | yes | yes | Apache-2.0 (Dify Open Source License) | `git clone https://github.com/langgenius/dify.git && cd dify/docker && cp .env.example .env && docker compose up -d` | yes |
| `palmai` | [PalmAI](https://www.palmai.es/en/) | no | no | proprietary | `SaaS` | yes |

## Layer: browser

| id | name | OSS | self-host | license | deploy | verified |
|---|---|---|---|---|---|---|
| `browser-use` | [Browser Use](https://github.com/browser-use/browser-use) | yes | yes | MIT | `pip install browser-use && playwright install chromium` | yes |
| `stagehand` | [Stagehand (Browserbase)](https://github.com/browserbase/stagehand) | yes | yes | MIT | `npm install @browserbasehq/stagehand` | yes |
| `browserless` | [Browserless](https://github.com/browserless/browserless) | yes | yes | SSPL-1.0 | `docker run -d --name browserless -p 3001:3000 ghcr.io/browserless/chromium` | yes |
| `steel-browser` | [Steel Browser](https://github.com/steel-dev/steel-browser) | yes | yes | Apache-2.0 | `git clone https://github.com/steel-dev/steel-browser.git && cd steel-browser && docker compose up -d` | yes |
| `skyvern` | [Skyvern](https://github.com/Skyvern-AI/skyvern) | yes | yes | AGPL-3.0 | `pip install skyvern && skyvern quickstart` | yes |
| `browserable` | [Browserable](https://github.com/browserable/browserable) | yes | yes | MIT | `npx browserable` | yes |
| `sidebutton` | [SideButton](https://github.com/sidebutton/sidebutton) | yes | yes | unknown | `git clone https://github.com/sidebutton/sidebutton` | yes |
| `bap` | [Browser Agent Protocol (BAP)](https://github.com/browseragentprotocol/bap) | yes | yes | unknown | `git clone https://github.com/browseragentprotocol/bap` | yes |
| `open-browser-use` | [Open Browser Use](https://github.com/iFurySt/open-browser-use) | yes | yes | unknown | `git clone https://github.com/iFurySt/open-browser-use` | yes |
| `nanobrowser` | [Nanobrowser](https://github.com/nanobrowser/nanobrowser) | yes | yes | Apache-2.0 | `git clone https://github.com/nanobrowser/nanobrowser && pnpm install && pnpm build` | yes |
| `playwright-mcp` | [Playwright MCP (Microsoft)](https://github.com/microsoft/playwright-mcp) | yes | yes | Apache-2.0 | `npx @playwright/mcp@latest` | yes |

## Layer: browser-extension

| id | name | OSS | self-host | license | deploy | verified |
|---|---|---|---|---|---|---|
| `ext-perplexity` | [Perplexity AI Companion (Chrome)](https://chromewebstore.google.com/detail/hlgbcneanomplepojfcnclggenpcoldo) | no | no | proprietary | `Chrome Web Store` | yes |
| `ext-merlin` | [Merlin AI (Chrome)](https://chromewebstore.google.com/detail/camppjleccjaphfdbohjdohecfnoikec) | no | no | proprietary | `Chrome Web Store` | yes |
| `ext-browseragent` | [BrowserAgent (Chrome)](https://chromewebstore.google.com/detail/jphkkablogbfneefecondchaafbdaomc) | no | no | proprietary | `Chrome Web Store` | yes |
| `ext-harpa` | [HARPA AI (Chrome)](https://chromewebstore.google.com/detail/eanggfilgoajaocelnaflolkadkeghjp) | no | no | proprietary | `Chrome Web Store` | yes |
| `ext-bardeen` | [Bardeen (Chrome)](https://chromewebstore.google.com/detail/ihhkmalpkhkoedlmcnilbbhhbhnicjga) | no | no | proprietary | `Chrome Web Store` | yes |
| `ext-zapier-agents` | [Zapier Agents (Chrome)](https://chromewebstore.google.com/detail/jfcmjbboehfdmgbhheahjlnoimbgfdbn) | no | no | proprietary | `Chrome Web Store` | yes |
| `ext-agentic-workers` | [Agentic Workers (Chrome)](https://chromewebstore.google.com/detail/eabahhgkhnfkjnbpfpkicdbmdmjjglao) | no | no | proprietary | `Chrome Web Store` | yes |
| `ext-liminary` | [Liminary (Chrome)](https://chromewebstore.google.com/detail/gmomhmlhffhkjjgkaejkkjhecfpbpekn) | no | no | proprietary | `Chrome Web Store` | yes |
| `ext-recall` | [Recall Summarizer (Chrome)](https://chromewebstore.google.com/detail/ldbooahljamnocpaahaidnmlgfklbben) | no | no | proprietary | `Chrome Web Store` | yes |
| `ext-magical` | [Magical Text Expander (Chrome)](https://chromewebstore.google.com/detail/iibninhmiggehlcdolcilmhacighjamp) | no | no | proprietary | `Chrome Web Store` | yes |
| `ext-compose-ai` | [Compose AI (Chrome)](https://chromewebstore.google.com/detail/ddlbpiadoechcolndfeaonajmngmhblj) | no | no | proprietary | `Chrome Web Store` | yes |
| `ext-sider` | [Sider (Chrome)](https://chromewebstore.google.com/detail/difoiogjjojoaoomphldepapgpbgkhkb) | no | no | proprietary | `Chrome Web Store` | yes |
| `ext-true-ai` | [True AI (Chrome)](https://chromewebstore.google.com/detail/lmkfnhppofjfmjmiplljafpgapcpacdd) | no | no | proprietary | `Chrome Web Store` | yes |
| `ext-answerai` | [AnswerAI (Chrome)](https://chromewebstore.google.com/detail/bchkdkhfodkkpohjhabdgfhpgjkkgfhg) | no | no | proprietary | `Chrome Web Store` | yes |

## Layer: computer-use

| id | name | OSS | self-host | license | deploy | verified |
|---|---|---|---|---|---|---|
| `clawbridge` | [ClawBridge](https://github.com/NickRomanek/clawbridge) | yes | yes | unknown | `git clone https://github.com/NickRomanek/clawbridge` | yes |
| `linux-computer-use` | [linux-computer-use (MCP)](https://github.com/Roadmvn/linux-computer-use) | yes | yes | unknown | `git clone https://github.com/Roadmvn/linux-computer-use` | yes |
| `e2b-surf` | [Surf (E2B)](https://github.com/e2b-dev/surf) | yes | yes | Apache-2.0 | `git clone https://github.com/e2b-dev/surf && npm install && npm run dev` | yes |
| `open-computer-use` | [Open Computer Use (E2B)](https://github.com/e2b-dev/open-computer-use) | yes | yes | Apache-2.0 | `git clone https://github.com/e2b-dev/open-computer-use && poetry install` | yes |
| `ui-tars` | [UI-TARS Desktop (ByteDance)](https://github.com/bytedance/UI-TARS-desktop) | yes | yes | Apache-2.0 | `git clone https://github.com/bytedance/UI-TARS-desktop` | yes |
| `bytebot` | [Bytebot](https://github.com/bytebot-ai/bytebot) | yes | yes | Apache-2.0 | `git clone https://github.com/bytebot-ai/bytebot && docker compose -f docker/docker-compose.yml up -d` | yes |

## Layer: deployment

| id | name | OSS | self-host | license | deploy | verified |
|---|---|---|---|---|---|---|
| `dokploy` | [Dokploy](https://github.com/Dokploy/dokploy) | yes | yes | Apache-2.0 | `curl -sSL https://dokploy.com/install.sh \| sh` | yes |
| `coolify` | [Coolify](https://github.com/coollabsio/coolify) | yes | yes | Apache-2.0 | `curl -fsSL https://cdn.coollabs.io/coolify/install.sh \| bash` | yes |
| `railway-cli` | [Railway (CLI; platform is SaaS)](https://github.com/railwayapp/cli) | yes | no | MIT | `npm i -g @railway/cli && railway login && railway up` | yes |
| `portainer` | [Portainer CE](https://github.com/portainer/portainer) | yes | yes | Zlib | `docker run -d --name portainer -p 9443:9443 -v /var/run/docker.sock:/var/run/docker.sock -v portainer_data:/data portainer/portainer-ce:latest` | yes |
| `firebase` | [Firebase / Firebase Studio](https://github.com/firebase/firebase-tools) | no | no | MIT (CLI) / SaaS | `npm install -g firebase-tools && firebase deploy` | yes |
| `phoenix-new` | [Phoenix.new (Fly.io)](https://phoenix.new/) | no | no | proprietary | `SaaS` | yes |

## Layer: docs

| id | name | OSS | self-host | license | deploy | verified |
|---|---|---|---|---|---|---|
| `gitbook` | [GitBook](https://github.com/GitbookIO/gitbook) | no | no | Apache-2.0 (legacy CLI) / SaaS | `SaaS` | yes |

## Layer: infrastructure

| id | name | OSS | self-host | license | deploy | verified |
|---|---|---|---|---|---|---|
| `opennebula` | [OpenNebula](https://github.com/OpenNebula/one) | yes | yes | Apache-2.0 | `curl -fsSL https://get.opennebula.io \| sudo bash` | yes |
| `forgejo` | [Forgejo](https://github.com/go-gitea/gitea) | yes | yes | GPL-3.0+ | `docker run -d --name forgejo -p 3002:3000 -p 2222:22 -v forgejo:/data codeberg.org/forgejo/forgejo:9` | yes |
| `minio` | [MinIO](https://github.com/minio/minio) | yes | yes | AGPL-3.0 | `docker run -d --name minio -p 9000:9000 -p 9001:9001 -v minio:/data minio/minio server /data --console-address ':9001'` | yes |
| `dashy` | [Dashy](https://github.com/Lissy93/dashy) | yes | yes | MIT | `docker run -d --name dashy -p 4000:8080 lissy93/dashy` | yes |

## Layer: knowledge

| id | name | OSS | self-host | license | deploy | verified |
|---|---|---|---|---|---|---|
| `ragflow` | [RAGFlow](https://github.com/infiniflow/ragflow) | yes | yes | Apache-2.0 | `git clone https://github.com/infiniflow/ragflow.git && cd ragflow/docker && docker compose -f docker-compose.yml up -d` | yes |
| `llama-index` | [LlamaIndex](https://github.com/run-llama/llama_index) | yes | yes | MIT | `pip install llama-index` | yes |
| `getunblocked` | [Unblocked](https://getunblocked.com/) | no | no | proprietary | `SaaS` | yes |

## Layer: model

| id | name | OSS | self-host | license | deploy | verified |
|---|---|---|---|---|---|---|
| `deepseek-v3` | [DeepSeek-V3 (via vLLM)](https://github.com/deepseek-ai/DeepSeek-V3) | yes | yes | MIT (code) / DeepSeek Model License | `docker run --gpus all -p 8000:8000 vllm/vllm-openai:latest --model deepseek-ai/DeepSeek-V3 --tensor-parallel-size 8` | yes |

## Layer: observability

| id | name | OSS | self-host | license | deploy | verified |
|---|---|---|---|---|---|---|
| `langfuse` | [Langfuse](https://github.com/langfuse/langfuse) | yes | yes | MIT | `git clone https://github.com/langfuse/langfuse.git && cd langfuse && docker compose up -d` | yes |
| `arize-phoenix` | [Arize Phoenix](https://github.com/Arize-ai/phoenix) | yes | yes | Elastic-2.0 | `docker run -d --name phoenix -p 6006:6006 arizephoenix/phoenix:latest` | yes |
| `opik` | [Opik (Comet)](https://github.com/comet-ml/opik) | yes | yes | Apache-2.0 | `git clone https://github.com/comet-ml/opik.git && cd opik && ./opik.sh` | yes |
| `otel-collector` | [OpenTelemetry Collector](https://github.com/open-telemetry/opentelemetry-collector) | yes | yes | Apache-2.0 | `docker run -d --name otelcol -p 4317:4317 -p 4318:4318 otel/opentelemetry-collector-contrib:latest` | yes |
| `dash0` | [Dash0](https://www.dash0.com/) | no | no | proprietary | `SaaS – connect via OpenTelemetry exporter (OTLP endpoint + auth token from dash0.com)` | yes |
| `signoz` | [SigNoz](https://github.com/SigNoz/signoz) | yes | yes | MIT / SigNoz Enterprise | `curl -fsSL https://signoz.io/foundry.sh \| bash` | yes |

## Layer: orchestration

| id | name | OSS | self-host | license | deploy | verified |
|---|---|---|---|---|---|---|
| `langgraph` | [LangGraph](https://github.com/langchain-ai/langgraph) | yes | yes | MIT | `pip install langgraph` | yes |

## Layer: security

| id | name | OSS | self-host | license | deploy | verified |
|---|---|---|---|---|---|---|
| `apiiro` | [Apiiro Guardian Agent](https://apiiro.com/product/guardian-agent/ai-spm) | no | no | proprietary | `SaaS` | yes |

## Layer: tooling

| id | name | OSS | self-host | license | deploy | verified |
|---|---|---|---|---|---|---|
| `serpapi` | [SerpApi](https://github.com/serpapi/google-search-results-python) | no | no | MIT (SDK) / SaaS | `pip install google-search-results` | yes |
| `datacamp-datalab` | [DataCamp DataLab](https://www.datacamp.com/datalab) | no | no | proprietary | `SaaS` | yes |
| `polyteia` | [Polyteia](https://www.polyteia.com/) | no | no | proprietary | `SaaS` | yes |
| `rocket-new` | [Rocket.new](https://www.rocket.new/) | no | no | proprietary | `SaaS` | yes |
| `mcpmarket-zen` | [MCP Market – Zen server](https://github.com/BeehiveInnovations/zen-mcp-server) | yes | yes | Apache-2.0 | `git clone https://github.com/BeehiveInnovations/zen-mcp-server && ./run-server.sh` | yes |

## Layer: workspace

| id | name | OSS | self-host | license | deploy | verified |
|---|---|---|---|---|---|---|
| `coder` | [Coder](https://github.com/coder/coder) | yes | yes | AGPL-3.0 | `curl -L https://coder.com/install.sh \| sh && coder server` | yes |
| `zed` | [Zed Editor](https://github.com/zed-industries/zed) | yes | yes | GPL-3.0 / AGPL-3.0 / Apache-2.0 | `curl -f https://zed.dev/install.sh \| sh` | yes |
| `theia` | [Eclipse Theia / Theia AI](https://github.com/eclipse-theia/theia) | yes | yes | EPL-2.0 | `npm install @theia/core` | yes |
| `pearai` | [PearAI](https://github.com/trypear/pearai-app) | yes | yes | Apache-2.0 | `git clone https://github.com/trypear/pearai-app` | yes |
| `kiro` | [Kiro (AWS)](https://kiro.dev/) | no | no | proprietary | `Desktop download` | yes |
| `qoder` | [Qoder](https://qoder.com/) | no | no | proprietary | `Desktop download` | yes |
| `trae` | [Trae](https://www.trae.ai/) | no | no | proprietary | `Desktop download` | yes |


---
*RK-034 · Teil V · Beginn S. 1222*
