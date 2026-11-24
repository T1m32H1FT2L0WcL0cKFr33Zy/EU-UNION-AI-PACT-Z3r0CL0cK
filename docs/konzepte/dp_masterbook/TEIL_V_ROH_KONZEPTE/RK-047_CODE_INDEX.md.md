# RK-047 — CODE_INDEX.md

**Typ:** .md · **Umfang:** 1,442 Wörter (~4.1 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# Code Index

118 files indexed by 111 index agents.

| file | kind | lines | sha256 | definitions |
|---|---|---|---|---|
| `src/agentic_grid/__init__.py` | py | 15 | `d64d21569c0c` |  |
| `src/agentic_grid/__main__.py` | py | 106 | `49566032b14b` | def main(argv) |
| `src/agentic_grid/agents.py` | py | 102 | `286dfeef929c` | class Agent(id, record)<br>class AgentPool(__post_init__, map, summary, roster)<br>def build_grid(concurrency) |
| `src/agentic_grid/assistant.py` | py | 277 | `1b2a2651ad9e` | class Turn()<br>class Router(reply)<br>class GridTools(__init__, resolve, call)<br>class RuleRouter(__init__, reply, _format)<br>class LLMRouter(__init__, reply)<br>class Assistant(__init__, ask)<br>def results_ok(results) |
| `src/agentic_grid/checks.py` | py | 385 | `c06fbb3d43bf` | class CheckResult(to_dict)<br>async def run_command(argv)<br>def _clip(text, limit)<br>def _result(tool, check, argv, code, out, err, dur, started)<br>async def check_repo(tool, check, workdir)<br>async def check_pip(tool, check, workdir)<br>async def check_npm(tool, check, workdir)<br>async def check_docker(tool, check, workdir)<br>async def check_script(tool, check, workdir)<br>async def check_http(tool, check, workdir)<br>def _raw_github(repo_url, path)<br>async def check_compose(tool, check, workdir)<br>… |
| `src/agentic_grid/deploygen.py` | py | 142 | `306e2ac8c4fe` | def write_tool_scripts(registry, out_dir)<br>def write_deploy_all(registry, out_dir)<br>def write_core_compose(registry, out_dir)<br>def _port_map(tool_id, ports)<br>def _extra(tool_id)<br>def generate(registry, out_dir) |
| `src/agentic_grid/discovery.py` | py | 49 | `4a3e7a6c2624` | class DiscoveryResult(to_dict)<br>async def verify_repo(url) |
| `src/agentic_grid/indexer.py` | py | 80 | `4328aae35836` | class FileIndex(to_dict)<br>def index_file(path, root)<br>def collect_files(root, subdirs) |
| `src/agentic_grid/orchestrator.py` | py | 466 | `8c450ff864aa` | class RunReport(final_status, failing_tools, to_dict)<br>class Orchestrator(__init__, phase_stubs, phase_tests, phase_fix, phase_flow, phase_discovery, phase_index, run, promoted_discoveries, write_evidence, render_evidence_md, render_tools_md, render_discovery_md, render_index_md, render_agents_md)<br>def _host_info()<br>def _ts(t) |
| `src/agentic_grid/registry/tools.json` | json | 216 | `96dbf1fd1a5c` |  |
| `src/agentic_grid/registry.py` | py | 142 | `2569e818a9c3` | class Check(target, with_target)<br>class Tool(slug)<br>class Registry(by_id, layers)<br>def _parse_check(raw)<br>def _parse_tool(raw)<br>def load_registry(path) |
| `src/agentic_grid/server.py` | py | 98 | `10ca6aa95985` | class ChatRequest()<br>class ChatResponse()<br>def create_app(assistant)<br>def repl()<br>def serve(host, port) |
| `src/agentic_grid/stubs.py` | py | 144 | `43f1f11f987f` | class StubAgent(id, describe, deploy_script, _check_shell, test, heal_candidates) |
| `deploy/agentic_grid/deploy_all.sh` | sh | 34 | `1f6068079c80` | run_one |
| `deploy/agentic_grid/docker-compose.grid.yml` | yml | 59 | `0d2e13be4451` |  |
| `deploy/agentic_grid/tools/agent-zero.sh` | sh | 28 | `a2679daab37b` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/aider.sh` | sh | 28 | `388e34116922` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/apiiro.sh` | sh | 26 | `776d48038457` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/arize-phoenix.sh` | sh | 29 | `f95107501092` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/autogen.sh` | sh | 28 | `6a249cd093de` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/autogpt.sh` | sh | 28 | `f8ffc9e5b0b2` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/bap.sh` | sh | 27 | `75b09cf718f6` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/blackbox.sh` | sh | 26 | `8feec515ef89` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/browser-use.sh` | sh | 28 | `0357d4ea2122` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/browserable.sh` | sh | 28 | `fe4375f9062d` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/browserless.sh` | sh | 28 | `77df15f326f3` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/bytebot.sh` | sh | 28 | `2d54d8402e88` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/camel-ai.sh` | sh | 28 | `70d2e99d22c6` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/clawbridge.sh` | sh | 27 | `d19024884183` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/cline.sh` | sh | 28 | `1e8922ccddf9` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/coder.sh` | sh | 29 | `bbc652659f4d` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/cody.sh` | sh | 26 | `ed267ad9b310` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/coolify.sh` | sh | 29 | `1489a1226273` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/crewai.sh` | sh | 28 | `09a001cd5248` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/dash0.sh` | sh | 26 | `a0e7aa315541` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/dashy.sh` | sh | 28 | `bb547e4a857d` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/datacamp-datalab.sh` | sh | 26 | `98bbdae7bba5` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/deepseek-v3.sh` | sh | 29 | `ea089e33fa03` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/dify.sh` | sh | 29 | `ecd50a90b618` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/dokploy.sh` | sh | 29 | `eb0cf6c0c749` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/e2b-surf.sh` | sh | 27 | `6633421f1292` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/ext-agentic-workers.sh` | sh | 26 | `95c2da2136c9` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/ext-answerai.sh` | sh | 26 | `0643f5921310` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/ext-bardeen.sh` | sh | 26 | `5ac085df6fe1` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/ext-browseragent.sh` | sh | 26 | `31f4351bbcf5` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/ext-compose-ai.sh` | sh | 26 | `8439844104fc` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/ext-harpa.sh` | sh | 26 | `441beb209e61` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/ext-liminary.sh` | sh | 26 | `1e0dcc5b18f2` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/ext-magical.sh` | sh | 26 | `4813352369a4` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/ext-merlin.sh` | sh | 26 | `81d0bdb57f1c` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/ext-perplexity.sh` | sh | 26 | `a17648bd5cf9` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/ext-recall.sh` | sh | 26 | `7d16230d27dc` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/ext-sider.sh` | sh | 26 | `7fa16a5fbc74` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/ext-true-ai.sh` | sh | 26 | `58aa48c4fa2f` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/ext-zapier-agents.sh` | sh | 26 | `4d6e201b6b8c` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/firebase.sh` | sh | 28 | `5d539f503b04` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/forgejo.sh` | sh | 30 | `52f63ad54b91` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/getunblocked.sh` | sh | 26 | `041638b49d09` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/gitagent.sh` | sh | 26 | `9c1374de0a0d` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/gitbook.sh` | sh | 27 | `bd7a8b71adf5` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/goose.sh` | sh | 28 | `084e27c82acc` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/hermes-agent.sh` | sh | 27 | `8027414e3922` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/kiro.sh` | sh | 26 | `c866dce1a3a7` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/langfuse.sh` | sh | 29 | `2f5aaddfac3c` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/langgraph.sh` | sh | 28 | `c2374fb855d9` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/linux-computer-use.sh` | sh | 27 | `bd75e83ba29c` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/llama-index.sh` | sh | 28 | `23877005b1b7` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/mcpmarket-zen.sh` | sh | 28 | `078ee5337f7f` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/metagpt.sh` | sh | 28 | `63990b4d4161` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/minio.sh` | sh | 29 | `c2077dc0fbcc` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/nanobrowser.sh` | sh | 27 | `41ecf1e707dc` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/open-browser-use.sh` | sh | 27 | `24a686f9d878` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/open-computer-use.sh` | sh | 27 | `a1705a3cd18d` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/opencode.sh` | sh | 29 | `bba8a9588f59` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/openhands.sh` | sh | 29 | `cf5aeb085a43` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/opennebula.sh` | sh | 28 | `64f6976357d3` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/opik.sh` | sh | 28 | `6446225758ae` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/otel-collector.sh` | sh | 29 | `cb3f71ad78a3` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/palmai.sh` | sh | 26 | `68f921ca396d` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/pearai.sh` | sh | 28 | `717965a5542e` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/phoenix-new.sh` | sh | 26 | `1ee3ce59d8a4` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/playwright-mcp.sh` | sh | 28 | `f0097273fcb4` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/polyteia.sh` | sh | 26 | `5f1d8636ca49` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/portainer.sh` | sh | 28 | `f87523f3373a` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/qoder.sh` | sh | 26 | `02611c429cf9` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/qodo.sh` | sh | 29 | `605e14b7d5ca` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/qwenpaw.sh` | sh | 28 | `ed4f38c57141` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/ragflow.sh` | sh | 29 | `58e5e4ab6d4b` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/railway-cli.sh` | sh | 28 | `0aebec02b1bf` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/rocket-new.sh` | sh | 26 | `f6564e8742af` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/roomote.sh` | sh | 26 | `7032756ee8b4` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/serpapi.sh` | sh | 27 | `99c87673ae5a` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/sidebutton.sh` | sh | 27 | `0c049beaf632` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/signoz.sh` | sh | 29 | `c80c1220ec5c` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/skyvern.sh` | sh | 28 | `23ec4618db01` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/smolagents.sh` | sh | 28 | `d64635df126b` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/stagehand.sh` | sh | 28 | `48b90fb9ea5f` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/steel-browser.sh` | sh | 30 | `bb370fb1ba8f` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/tabby.sh` | sh | 28 | `92393ae8f7b4` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/tabnine.sh` | sh | 26 | `6797e883f433` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/theia.sh` | sh | 28 | `10fae49eb872` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/trae.sh` | sh | 26 | `4b733c58bb42` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/ui-tars.sh` | sh | 27 | `f75a27811fb9` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/voltagent.sh` | sh | 28 | `c10323fe3f38` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/zed.sh` | sh | 28 | `7c51dec7c1fb` | deploy<br>test_tool<br>health |
| `deploy/agentic_grid/tools/zencoder.sh` | sh | 26 | `8bc2b2daaa8d` | deploy<br>test_tool<br>health |
| `docs/agentic_grid/AGENTS.md` | md | 14 | `a905d64ed53d` |  |
| `docs/agentic_grid/ARCHITECTURE.md` | md | 71 | `128ed752d169` |  |
| `docs/agentic_grid/CODE_INDEX.md` | md | 124 | `b341c710093f` |  |
| `docs/agentic_grid/DISCOVERY.md` | md | 57 | `983326fb0862` |  |
| `docs/agentic_grid/EVIDENCE.md` | md | 187 | `1c2c5d940ba5` |  |
| `docs/agentic_grid/MASTERPLAN.md` | md | 86 | `2ea7268dc209` |  |
| `docs/agentic_grid/TOOLS.md` | md | 171 | `c77b03653b6e` |  |
| `docs/agentic_grid/evidence/run.json` | json | 11020 | `765b35d944a6` |  |
| `tests/test_agentic_grid.py` | py | 130 | `6e8a4142abfc` | def registry()<br>def test_registry_is_consistent(registry)<br>def test_grid_has_111_agents_per_role()<br>def test_pool_round_robin_and_accounting()<br>def test_stub_scripts_are_valid_bash(registry, tmp_path)<br>def test_generate_bundle(registry, tmp_path)<br>def test_indexer_reads_grid_sources()<br>def test_rule_router_resolves_tool_and_verbs(registry)<br>def test_http_api_offline(monkeypatch, registry)<br>def test_discovery_distinguishes_real_and_fake_repo() |
| `.agents/skills/agentic-grid-deploy/SKILL.md` | md | 60 | `3f89e083a814` |  |
| `.agents/skills/agentic-grid-orchestration/SKILL.md` | md | 58 | `4fef8e4e6535` |  |
| `.agents/skills/testing-finance-compliance/SKILL.md` | md | 37 | `629368861887` |  |


---
*RK-047 · Teil V · Beginn S. 1287*
