# RK-095 — ARCHITECTURE.md

**Typ:** .md · **Umfang:** 444 Wörter (~1.3 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# Architektur — `src/agentic_grid`

```
CHAT (REPL / HTTP)          server.py
  │
  ▼
ROUTER                      assistant.py   LLMRouter (Anthropic tool-use) | RuleRouter (offline)
  │   nur über GridTools
  ▼
STUB AGENTS (1 / Tool)      stubs.py       describe · deploy_script · test · heal_candidates
  │
  ├──► REGISTRY             registry.py + registry/tools.json   (Single Source of Truth)
  ├──► CHECK RUNNER         checks.py      git / pip / npm / docker / curl / compose — async, timeouts, Hashes
  └──► DEPLOY GENERATOR     deploygen.py   tools/<id>.sh · deploy_all.sh · docker-compose.grid.yml

ORCHESTRATOR                orchestrator.py  6 Pools × 111 Agenten (agents.py), Phasen, Evidence-Writer
  ├──► DISCOVERY            discovery.py   git ls-remote --symref
  └──► INDEXER              indexer.py     SHA-256, Zeilen, AST-Definitionen
```

## Module

| Datei | Verantwortung | Kern-API |
|---|---|---|
| `registry.py` | typisiertes Laden/Validieren von `tools.json` | `load_registry()`, `Registry.by_id/layers`, `Tool`, `Check.target/with_target` |
| `checks.py` | echte Evidence-Befehle, Ergebnisobjekt | `run_check(tool, check)`, `CheckResult.to_dict()` |
| `agents.py` | 111er-Pools, Round-Robin, Semaphore, Buchführung | `AgentPool.map(items, fn)`, `summary()`, `roster()`, `build_grid()` |
| `stubs.py` | uniformer Tool-Adapter | `StubAgent.describe/deploy_script/test/heal_candidates` |
| `deploygen.py` | Skript- und Compose-Generierung | `generate(registry, out_dir)` |
| `discovery.py` | Existenzprüfung neuer Repos | `verify_repo(url) -> DiscoveryResult` |
| `indexer.py` | Code-Index | `collect_files`, `index_file -> FileIndex` |
| `orchestrator.py` | Phasen-Treiber + Reports | `Orchestrator.run()`, `write_evidence()` |
| `assistant.py` | Chat-Framework | `Assistant.ask()`, `GridTools.call()` |
| `server.py` | REPL + FastAPI | `create_app()`, `repl()`, `serve()` |
| `__main__.py` | CLI | `run · generate · tools · verify · chat · serve` |

## Datenmodell

```python
Tool(id, name, layer, homepage, github, license, open_source, self_hostable,
     deploy, ports, checks: tuple[Check], fallbacks: dict[kind, list[target]], notes)
Check(kind ∈ {repo,pip,npm,docker,compose,script,http}, package|image|url|file)
CheckResult(tool_id, kind, target, command, ok, exit_code, duration_s, stdout, stderr,
            started_at, agent, attempt, note, extra{sha256,digest,heals,...})
```

## Fehler- und Heilungsmodell

1. `test`-Agent führt Check aus → `ok=False`.
2. `fix`-Agent erhält den Fehlschlag, baut Kandidaten: Original + `tool.fallbacks[kind]`
   (z. B. alternatives Image-Tag, alternativer Paketname).
3. Bis zu 3 Runden, Backoff 2 s · Runde; jeder Versuch ist ein eigener `CheckResult`
   mit `extra.heals = <ursprüngliches Ziel>` und `attempt = Runde`.
4. `RunReport.final_status()` nimmt pro (Tool, Check) das letzte Ergebnis; ein erfolgreicher
   Heilversuch ersetzt den FAIL, sonst bleibt der FAIL sichtbar.
5. `flow`-Agenten wiederholen eine Zufallsstichprobe (Seed 111) bestandener Checks;
   Widersprüche werden in `EVIDENCE.md` gelistet.

## Sicherheitsgrenzen

* Keine Secrets in Registry, Skripten oder Reports. `ANTHROPIC_API_KEY` nur aus der Umgebung.
* `GIT_TERMINAL_PROMPT=0` — kein interaktives Credential-Prompting.
* Alle Checks laufen mit Timeout; Downloads landen in temporären Verzeichnissen, die gelöscht werden.
* Generierte Skripte nutzen `set -euo pipefail`; SaaS-/Desktop-Tools deployen nichts.
* Der Core-Compose-Stack mountet `/var/run/docker.sock` nur für Dokploy (bewusst, dokumentiert).

## Verhältnis zum bestehenden Projekt

Das Grid ist ein eigenständiges Paket unter `src/agentic_grid` und berührt `src/finance`,
`src/compliance` etc. nicht. Es läuft durch dasselbe Quality-Gate
(`pytest`, `ruff`, `mypy`, EU-Act-Check) wie der Rest des Repos.


---
*RK-095 · Teil V · Beginn S. 1395*
