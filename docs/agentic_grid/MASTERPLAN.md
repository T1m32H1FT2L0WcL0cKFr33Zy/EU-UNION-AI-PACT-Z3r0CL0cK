# Agentic Execution Grid — Masterplan (6 × 111 Agenten)

Quelle: `research/Agentic_Assistent_-_Deployment_-_via_-_Chat_Assistent.txt` (8 977 Zeilen).
Ziel: jedes dort genannte Tool analysieren, real verifizieren, einzeln und gebündelt deploybar
machen, mit einem Assistenten-Chat verbinden — **ohne fiktive Daten, Dummies oder Platzhalter.**

Alles, was das Grid behauptet, ist durch einen ausgeführten Befehl belegt
(`docs/agentic_grid/evidence/run.json`, `checks.jsonl`). Was nicht belegt werden konnte,
steht als FAIL im Report — es wird nicht geschönt.

## 1. Rollen: 6 Pools × 111 Agenten = 666 Agenten

| Pool | Rolle | Eingabe | Ausgabe | Code |
|---|---|---|---|---|
| `stub` | 1 Adapter pro Tool: deploy / test / health / heal | Registry-Eintrag | Bash-Skript + `describe()` | `stubs.py` |
| `test` | führt alle Evidence-Checks aus | (Tool, Check) | `CheckResult` | `checks.py` |
| `fix` | heilt Fehlschläge: Fallback-Ziele, 3 Runden Retry mit Backoff | fehlgeschlagener `CheckResult` | Heil-Versuche | `orchestrator.phase_fix` |
| `flow` | Gegen-Test: unabhängiger Agent wiederholt bestandene Checks | bestandener `CheckResult` | Übereinstimmung / Widerspruch | `orchestrator.phase_flow` |
| `discovery` | verifiziert zusätzliche Repositories, befördert 33 echte | Kandidaten-URL | `DiscoveryResult` (HEAD-SHA) | `discovery.py` |
| `index` | indexiert jede Code-Datei (SHA-256, Zeilen, Definitionen) | Pfad | `FileIndex` | `indexer.py` |

Jeder Pool wird von `agents.AgentPool` verwaltet: 111 Agenten, Round-Robin-Zuteilung,
asyncio mit begrenzter Parallelität (Standard 12), Buchführung pro Agent
(`tasks_done`, `failures`, `busy_s`, `log`). Nicht benötigte Agenten stehen als Reserve
und tauchen im Roster (`AGENTS.md`) als `reserve` auf — es werden keine Pseudo-Aufgaben erfunden.

## 2. Phasen

```
registry/tools.json ──► Phase 1 stub      → deploy/agentic_grid/tools/<id>.sh
                                          → deploy/agentic_grid/deploy_all.sh
                                          → deploy/agentic_grid/docker-compose.grid.yml
                    ──► Phase 2 test      → jeder Check real ausgeführt (git/pip/npm/docker/curl)
                    ──► Phase 3 fix       → Fallbacks + Retries auf alle FAILs, Re-Verifikation
                    ──► Phase 4 flow      → Stichprobe bestandener Checks von zweitem Agenten wiederholt
                    ──► Phase 5 discovery → git ls-remote auf alle Kandidaten, 33 echte befördert
                    ──► Phase 6 index     → CODE_INDEX.md
                                          → EVIDENCE.md / TOOLS.md / DISCOVERY.md / AGENTS.md / run.json
```

Aufruf: `PYTHONPATH=src python -m agentic_grid run` (Exit-Code 1, sobald ein Tool nach Fix noch fehlschlägt).

## 3. Was „verifiziert" bedeutet — und was nicht

| Check | Befehl | beweist |
|---|---|---|
| `repo` | `git ls-remote --exit-code <url> HEAD` | Repository existiert, HEAD-SHA |
| `pip` | `python3 -m pip download --no-deps <pkg>` | Paket auf PyPI installierbar |
| `npm` | `npm view <pkg> version` | Paket auf npm |
| `docker` | `docker manifest inspect <image>` | Image in der Registry (mit Digest) |
| `script` | `curl -fsSL <url>` + `bash -n` | Installer abrufbar und syntaktisch gültig (SHA-256 protokolliert) |
| `http` | `curl -w '%{http_code}'` | Endpunkt antwortet < 400 |
| `compose` | Sparse-Clone + `docker compose config -q` | Compose-Datei des Projekts ist valide |

Was **nicht** behauptet wird: dass ein Modell lokal Inferenz liefert (DeepSeek-V3 671B braucht
Multi-GPU-Hardware, hier: 2 CPU / 7 GB RAM), dass ein SaaS-Produkt self-hostbar ist
(Dash0, GitBook, Firebase, SerpApi, Kiro, Qoder, Trae, Zencoder, Blackbox, Tabnine, …) oder dass
ein IDE-Plugin (Cline, Cody, Nanobrowser) als Server läuft. Diese Tools sind im Katalog als
`self_hostable=false` markiert; ihre Skripte geben das aus statt zu „deployen".

## 4. Assistent-Framework

`assistant.py` stellt eine einzige Tool-Oberfläche (`GridTools`) bereit, die ausschließlich
Stub-Agenten aufruft: `list_tools`, `describe_tool`, `deploy_script`, `verify_tool`, `verify_repo`.

* `LLMRouter` — Anthropic Messages API (tool-use) über `httpx`, aktiv wenn `ANTHROPIC_API_KEY` gesetzt ist.
  System-Prompt verbietet Aussagen ohne vorherigen Tool-Aufruf.
* `RuleRouter` — deterministischer Intent-Parser (Verb + Tool-Erwähnung), läuft ohne Modell.

Jede Antwort trägt ihre `evidence` (die rohen Tool-Ergebnisse). Front-Ends:
`python -m agentic_grid chat` (REPL) und `python -m agentic_grid serve` (FastAPI:
`POST /chat`, `GET /tools`, `GET /tools/{id}`, `GET /tools/{id}/script`, `POST /verify/{id}`).

## 5. Skills

* `.agents/skills/agentic-grid-orchestration/SKILL.md` — Grid ausführen, Evidence lesen, Fehler heilen.
* `.agents/skills/agentic-grid-deploy/SKILL.md` — Einzel- und Bundle-Deployment, Core-Stack.

## 6. Grenzen (ehrlich)

* Ein Deployment-Skript wird generiert und syntaxgeprüft; ein `docker run`/`compose up` aller
  ~70 self-hostbaren Tools gleichzeitig ist auf einer 7-GB-Maschine weder sinnvoll noch möglich.
  Was tatsächlich hochgefahren und per HTTP geprüft wurde, steht in `EVIDENCE.md`.
* Discovery befördert Repositories, deren Existenz belegt ist — nicht deren Eignung.
* Netzwerkabhängige Checks können durch Rate-Limits transient scheitern; genau dafür gibt es
  die Fix-Runden und die Flow-Gegentests. Bleibt ein FAIL, ist er im Report sichtbar.
