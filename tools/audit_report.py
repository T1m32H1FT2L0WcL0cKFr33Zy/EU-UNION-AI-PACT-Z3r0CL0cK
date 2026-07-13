#!/usr/bin/env python3
"""audit_report.py

Generate a comprehensive HTML system audit for Finance Systems Compliance.

Usage:
    python3 tools/audit_report.py [--output docs/audit.html] [--project-root .]

The generated HTML describes every module, tool, connector, governance document,
source, integration and compliance check in the project.
"""

from __future__ import annotations

import argparse
import ast
import html
import json
import re
import subprocess
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

try:
    import tomllib  # Python 3.11+
except ModuleNotFoundError:
    import tomli as tomllib  # type: ignore[no-redef]


PROJECT_ROOT = Path(__file__).resolve().parent.parent


def load_pyproject(project_root: Path) -> dict[str, Any]:
    with open(project_root / "pyproject.toml", "rb") as f:
        return tomllib.load(f)


def run_health_check(project_root: Path) -> dict[str, Any]:
    cmd = ["python3", "tools/health_check.py", "--json", "--project-root", "."]
    try:
        result = subprocess.run(
            cmd,
            cwd=project_root,
            capture_output=True,
            text=True,
            timeout=120,
        )
        if result.returncode == 0:
            return json.loads(result.stdout)
    except (subprocess.TimeoutExpired, FileNotFoundError, json.JSONDecodeError):
        pass
    return {"status": "RED", "checks": []}


def inspect_module(path: Path) -> dict[str, Any]:
    source = path.read_text(encoding="utf-8")
    try:
        tree = ast.parse(source)
    except SyntaxError:
        return {"docstring": "", "functions": [], "classes": []}

    docstring = ast.get_docstring(tree) or ""
    functions = []
    classes = []
    for node in tree.body:
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            functions.append(node.name)
        elif isinstance(node, ast.ClassDef):
            classes.append(node.name)
    return {"docstring": docstring, "functions": functions, "classes": classes}


def scan_packages(project_root: Path) -> list[dict[str, Any]]:
    modules = []
    for package in sorted(
        ["src/compliance", "src/finance", "src/mesh", "src/research"]
    ):
        pkg_path = project_root / package
        if not pkg_path.is_dir():
            continue
        for file in sorted(pkg_path.glob("*.py")):
            rel = file.relative_to(project_root)
            info = inspect_module(file)
            modules.append(
                {
                    "path": str(rel),
                    "module": rel.with_suffix("").as_posix().replace("/", "."),
                    "docstring": info["docstring"],
                    "functions": info["functions"],
                    "classes": info["classes"],
                }
            )
    return modules


def scan_tools(project_root: Path) -> list[dict[str, Any]]:
    tools = []
    for file in sorted((project_root / "tools").glob("*.py")):
        rel = file.relative_to(project_root)
        info = inspect_module(file)
        tools.append(
            {
                "path": str(rel),
                "name": file.stem,
                "docstring": info["docstring"],
                "functions": info["functions"],
            }
        )
    return tools


def scan_tests(project_root: Path) -> list[dict[str, Any]]:
    tests = []
    for file in sorted((project_root / "tests").glob("test_*.py")):
        rel = file.relative_to(project_root)
        info = inspect_module(file)
        tests.append(
            {
                "path": str(rel),
                "name": file.stem,
                "functions": info["functions"],
            }
        )
    return tests


def read_text_file(path: Path, limit: int | None = None) -> str:
    if not path.exists():
        return "(Datei nicht vorhanden)"
    text = path.read_text(encoding="utf-8")
    if limit and len(text) > limit:
        text = text[:limit] + "\n\n[... zugekürzt ...]"
    return text


def markdown_to_html(text: str) -> str:
    """Convert a subset of Markdown into HTML."""
    lines = text.splitlines()
    out: list[str] = []
    in_code = False
    code_lines: list[str] = []
    in_table = False
    table_lines: list[str] = []

    def inline(text: str) -> str:
        text = html.escape(text)
        # bold
        text = re_sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
        # italic
        text = re_sub(r"(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)", r"<em>\1</em>", text)
        # code inline
        text = re_sub(r"`(.+?)`", r"<code>\1</code>", text)
        # links
        text = re_sub(
            r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2" target="_blank">\1</a>', text
        )
        return text

    def flush_code() -> None:
        nonlocal in_code
        if not code_lines:
            return
        out.append("<pre><code>" + html.escape("\n".join(code_lines)) + "</code></pre>")
        code_lines.clear()
        in_code = False

    def flush_table() -> None:
        nonlocal in_table
        if not table_lines:
            return
        header = table_lines[0].strip("|").split("|")
        header = [inline(c.strip()) for c in header]
        out.append("<table><thead><tr>")
        for cell in header:
            out.append(f"<th>{cell}</th>")
        out.append("</tr></thead><tbody>")
        for row in table_lines[2:]:
            cells = row.strip("|").split("|")
            out.append("<tr>")
            for cell in cells:
                out.append(f"<td>{inline(cell.strip())}</td>")
            out.append("</tr>")
        out.append("</tbody></table>")
        table_lines.clear()
        in_table = False

    for line in lines:
        stripped = line.strip()

        if stripped.startswith("```"):
            if in_code:
                flush_code()
            else:
                in_code = True
            continue

        if in_code:
            code_lines.append(line)
            continue

        if stripped.startswith("|") and stripped.endswith("|"):
            if not in_table:
                in_table = True
            table_lines.append(stripped)
            continue
        else:
            if in_table:
                flush_table()

        if stripped.startswith("# "):
            out.append(f"<h1>{inline(stripped[2:])}</h1>")
        elif stripped.startswith("## "):
            out.append(f"<h2>{inline(stripped[3:])}</h2>")
        elif stripped.startswith("### "):
            out.append(f"<h3>{inline(stripped[4:])}</h3>")
        elif stripped.startswith("#### "):
            out.append(f"<h4>{inline(stripped[5:])}</h4>")
        elif stripped.startswith("---"):
            out.append("<hr>")
        elif stripped.startswith("- "):
            out.append(f"<ul><li>{inline(stripped[2:])}</li></ul>")
        elif stripped.startswith("> "):
            out.append(f"<blockquote>{inline(stripped[2:])}</blockquote>")
        elif stripped == "":
            out.append("<p></p>")
        else:
            out.append(f"<p>{inline(stripped)}</p>")

    if in_code:
        flush_code()
    if in_table:
        flush_table()

    return "\n".join(out)


def re_sub(pattern: str, repl: str, text: str) -> str:
    return re.sub(pattern, repl, text)


def render_health(health: dict[str, Any]) -> str:
    checks = health.get("checks", [])
    status = health.get("status", "RED")
    badge = "green" if status == "GREEN" else "red"
    rows = []
    for check in checks:
        passed = check.get("passed", False)
        cls = "pass" if passed else "fail"
        rows.append(
            f"<tr class='{cls}'>"
            f"<td>{html.escape(check.get('name', ''))}</td>"
            f"<td>{('PASS' if passed else 'FAIL')}</td>"
            f"<td><pre>{html.escape(check.get('details', '')[:500])}</pre></td>"
            f"</tr>"
        )
    return (
        f"<span class='badge {badge}'>Status: {status}</span>"
        f"<table class='health-table'>"
        f"<thead><tr><th>Check</th><th>Result</th><th>Details</th></tr></thead>"
        f"<tbody>{''.join(rows)}</tbody></table>"
    )


def render_modules(modules: list[dict[str, Any]]) -> str:
    cards = []
    for mod in modules:
        funcs = ", ".join(mod["functions"][:10])
        classes = ", ".join(mod["classes"])
        if mod["functions"][10:]:
            funcs += ", ..."
        doc = html.escape(mod["docstring"])
        cards.append(
            f"<div class='card'>"
            f"<h4>{html.escape(mod['module'])}</h4>"
            f"<p class='docstring'>{doc}</p>"
            f"<p><strong>Classes:</strong> {html.escape(classes) or '—'}</p>"
            f"<p><strong>Functions:</strong> {html.escape(funcs) or '—'}</p>"
            f"</div>"
        )
    return "\n".join(cards)


def render_tools(tools: list[dict[str, Any]]) -> str:
    cards = []
    for tool in tools:
        funcs = ", ".join(tool["functions"])
        doc = html.escape(tool["docstring"])
        cards.append(
            f"<div class='card'>"
            f"<h4>{html.escape(tool['name'])}</h4>"
            f"<p class='docstring'>{doc}</p>"
            f"<p><strong>Functions:</strong> {html.escape(funcs) or '—'}</p>"
            f"<p><code>python3 {html.escape(tool['path'])}</code></p>"
            f"</div>"
        )
    return "\n".join(cards)


def render_tests(tests: list[dict[str, Any]]) -> str:
    rows = []
    for test in tests:
        funcs = ", ".join(test["functions"])
        rows.append(
            f"<tr><td>{html.escape(test['name'])}</td>"
            f"<td>{html.escape(funcs)}</td></tr>"
        )
    return (
        f"<table class='tests-table'>"
        f"<thead><tr><th>Test file</th><th>Test cases</th></tr></thead>"
        f"<tbody>{''.join(rows)}</tbody></table>"
    )


def render_mermaid(modules: list[dict[str, Any]], tools: list[dict[str, Any]]) -> str:
    tool_nodes = [f"T{tool['name']}[{tool['name']}]" for tool in tools]
    lines = ["flowchart LR"]
    lines.append("    subgraph Tools")
    for node in tool_nodes:
        lines.append(f"    {node}")
    lines.append("    end")
    lines.append("    subgraph Agent_Mesh[src/mesh]")
    lines.append("    Mcontrol_plane")
    lines.append("    Morchestrator")
    lines.append("    Mpolicy_engine")
    lines.append("    Mtool_registry")
    lines.append("    end")
    lines.append("    subgraph Finance_Core[src/finance]")
    for mod in modules:
        if "finance" in mod["module"]:
            short = mod["module"].split(".")[-1]
            lines.append(f"    M{short}")
    lines.append("    end")
    lines.append("    subgraph Compliance[src/compliance]")
    lines.append("    Meu_act_check")
    lines.append("    Mcompliance_engine")
    lines.append("    Mcompliance_alert")
    lines.append("    end")
    lines.append("    Ttranscript_fetcher --> Morchestrator")
    lines.append("    Textract_sources --> Morchestrator")
    lines.append("    Thealth_check --> Meu_act_check")
    lines.append("    audit_report --> Ttranscript_fetcher")
    lines.append("    Morchestrator --> Mcompliance_engine")
    lines.append("    Mcompliance_engine --> Mcompliance_alert")
    lines.append("    Morchestrator --> Mpayment_engine")
    lines.append("    Mpayment_engine --> Mwallet_service")
    lines.append("    Mpayment_engine --> Mledger_service")
    lines.append("    Mpayment_engine --> Mcompliance_risk")
    return "\n".join(lines)


def render_html(
    project: dict[str, Any],
    health: dict[str, Any],
    modules: list[dict[str, Any]],
    tools: list[dict[str, Any]],
    tests: list[dict[str, Any]],
    project_root: Path,
) -> str:
    pyproject = project
    name = pyproject.get("project", {}).get("name", "Project")
    version = pyproject.get("project", {}).get("version", "")
    description = pyproject.get("project", {}).get("description", "")
    deps = pyproject.get("project", {}).get("dependencies", [])
    dev_deps = (
        pyproject.get("project", {}).get("optional-dependencies", {}).get("dev", [])
    )
    scripts = pyproject.get("project", {}).get("scripts", {})

    generated = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    summary = markdown_to_html(read_text_file(project_root / "SUMMARY.md"))
    sop = markdown_to_html(read_text_file(project_root / "SOP_DEEP_RESEARCH.md"))
    constitution = markdown_to_html(
        read_text_file(project_root / "SYSTEM_CONSTITUTION.md")
    )
    source_manifest = markdown_to_html(
        read_text_file(project_root / "docs/source_manifest.md", 200000)
    )
    decision_log = markdown_to_html(
        read_text_file(project_root / "logs/decision_log.md", 200000)
    )

    mermaid_code = render_mermaid(modules, tools)

    modules_html = render_modules(modules)
    tools_html = render_tools(tools)
    tests_html = render_tests(tests)
    health_html = render_health(health)

    deps_html = "\n".join(f"<li>{html.escape(d)}</li>" for d in deps)
    dev_deps_html = "\n".join(f"<li>{html.escape(d)}</li>" for d in dev_deps)
    scripts_html = "\n".join(
        f"<tr><td>{html.escape(k)}</td><td><code>{html.escape(v)}</code></td></tr>"
        for k, v in scripts.items()
    )

    return f"""<!DOCTYPE html>
<html lang="de">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>System Audit — {html.escape(name)}</title>
    <script src="https://cdn.jsdelivr.net/npm/mermaid/dist/mermaid.min.js"></script>
    <style>
        :root {{ --bg: #0f172a; --fg: #e2e8f0; --card: #1e293b; --accent: #38bdf8; --accent2: #818cf8; --green: #22c55e; --red: #ef4444; --muted: #94a3b8; }}
        * {{ box-sizing: border-box; }}
        body {{ margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: var(--bg); color: var(--fg); line-height: 1.6; }}
        header {{ padding: 2rem; background: linear-gradient(135deg, var(--accent), var(--accent2)); color: #fff; text-align: center; }}
        header h1 {{ margin: 0; font-size: 2.2rem; }}
        header p {{ margin: 0.5rem 0 0; opacity: 0.9; }}
        nav {{ position: sticky; top: 0; background: #0b1220; padding: 0.5rem 1rem; border-bottom: 1px solid #334155; overflow-x: auto; white-space: nowrap; z-index: 10; }}
        nav a {{ color: var(--accent); text-decoration: none; margin: 0 0.75rem; font-size: 0.9rem; }}
        nav a:hover {{ text-decoration: underline; }}
        main {{ max-width: 1200px; margin: 0 auto; padding: 1rem; }}
        section {{ margin: 2rem 0; padding: 1.5rem; background: var(--card); border-radius: 0.75rem; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.3); }}
        h2 {{ color: var(--accent); border-bottom: 1px solid #334155; padding-bottom: 0.5rem; }}
        h3 {{ color: var(--accent2); }}
        .grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem; }}
        .card {{ background: #0f172a; padding: 1rem; border-radius: 0.5rem; border: 1px solid #334155; }}
        .card h4 {{ margin: 0 0 0.5rem; color: var(--accent); }}
        .docstring {{ color: var(--muted); font-size: 0.9rem; }}
        .badge {{ display: inline-block; padding: 0.25rem 0.75rem; border-radius: 9999px; font-weight: bold; }}
        .green {{ background: #064e3b; color: #6ee7b7; }}
        .red {{ background: #450a0a; color: #fca5a5; }}
        table {{ width: 100%; border-collapse: collapse; margin: 1rem 0; }}
        th, td {{ border: 1px solid #334155; padding: 0.5rem; text-align: left; }}
        th {{ background: #0f172a; color: var(--accent); }}
        tr:nth-child(even) {{ background: #0f172a; }}
        pre {{ background: #020617; padding: 1rem; border-radius: 0.5rem; overflow-x: auto; color: #e2e8f0; }}
        code {{ font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }}
        a {{ color: var(--accent); }}
        ul {{ margin: 0.5rem 0; padding-left: 1.25rem; }}
        .pass {{ color: var(--green); }}
        .fail {{ color: var(--red); }}
        .health-table td:nth-child(2) {{ font-weight: bold; }}
        footer {{ text-align: center; padding: 2rem; color: var(--muted); font-size: 0.85rem; }}
        .mermaid {{ background: #020617; padding: 1rem; border-radius: 0.5rem; }}
    </style>
</head>
<body>
    <header>
        <h1>{html.escape(name)}</h1>
        <p>System Audit &mdash; Version {html.escape(version)}</p>
        <p>{html.escape(description)}</p>
        <p class="docstring">Generated: {html.escape(generated)}</p>
    </header>
    <nav>
        <a href="#overview">Overview</a>
        <a href="#health">Health</a>
        <a href="#governance">Governance</a>
        <a href="#architecture">Architecture</a>
        <a href="#modules">Modules</a>
        <a href="#tools">Tools</a>
        <a href="#connectors">Connectors</a>
        <a href="#sources">Sources</a>
        <a href="#tests">Tests</a>
        <a href="#decisions">Decisions</a>
        <a href="#summary">Summary</a>
    </nav>
    <main>
        <section id="overview">
            <h2>Project Overview</h2>
            <div class="grid">
                <div class="card">
                    <h4>Project</h4>
                    <p><strong>Name:</strong> {html.escape(name)}</p>
                    <p><strong>Version:</strong> {html.escape(version)}</p>
                    <p><strong>Description:</strong> {html.escape(description)}</p>
                </div>
                <div class="card">
                    <h4>Dependencies</h4>
                    <ul>{deps_html}</ul>
                </div>
                <div class="card">
                    <h4>Dev Dependencies</h4>
                    <ul>{dev_deps_html}</ul>
                </div>
                <div class="card">
                    <h4>Console Scripts</h4>
                    <table><thead><tr><th>Name</th><th>Entry point</th></tr></thead><tbody>{scripts_html}</tbody></table>
                </div>
            </div>
        </section>

        <section id="health">
            <h2>Health Status</h2>
            {health_html}
        </section>

        <section id="architecture">
            <h2>Architecture & Integration Map</h2>
            <p>The following Mermaid diagram shows the relationships between tools, the Agent Mesh and the Finance Core modules.</p>
            <pre class="mermaid">{mermaid_code}</pre>
        </section>

        <section id="governance">
            <h2>Governance</h2>
            <h3>SOP — Deep Research & Compliance Integration</h3>
            {sop}
            <h3>System Constitution</h3>
            {constitution}
        </section>

        <section id="modules">
            <h2>Module Reference</h2>
            <div class="grid">{modules_html}</div>
        </section>

        <section id="tools">
            <h2>Tools</h2>
            <div class="grid">{tools_html}</div>
        </section>

        <section id="connectors">
            <h2>Connectors</h2>
            <p>The connector layer in <code>src/finance/connectors.py</code> provides abstract and mock connectors for external systems:</p>
            <ul>
                <li><strong>MockExchangeConnector</strong> &mdash; Crypto / securities exchange (quotes, orders, settlement).</li>
                <li><strong>MockBankConnector</strong> &mdash; SEPA / TARGET2 bank (accounts, balance, transfer).</li>
                <li><strong>MockIdentityConnector</strong> &mdash; Identity / KYC provider.</li>
                <li><strong>MockComplianceConnector</strong> &mdash; Compliance / screening service.</li>
                <li><strong>MockAuditConnector</strong> &mdash; Audit / log sink.</li>
                <li><strong>ConnectorRegistry</strong> &mdash; Central registry and health check aggregator.</li>
            </ul>
        </section>

        <section id="tests">
            <h2>Test Suite</h2>
            {tests_html}
        </section>

        <section id="sources">
            <h2>Source Manifest</h2>
            {source_manifest}
        </section>

        <section id="decisions">
            <h2>Decision Log</h2>
            {decision_log}
        </section>

        <section id="summary">
            <h2>Project Summary</h2>
            {summary}
        </section>
    </main>
    <footer>
        Generated by <code>tools/audit_report.py</code> for {html.escape(name)}.<br>
        This audit is a machine-generated snapshot of the codebase and its governance.
    </footer>
    <script>
        mermaid.initialize({{startOnLoad: true}});
    </script>
</body>
</html>
"""


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate HTML system audit report.")
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("docs/audit.html"),
        help="Output HTML path.",
    )
    parser.add_argument(
        "--project-root",
        type=Path,
        default=PROJECT_ROOT,
        help="Project root directory.",
    )
    args = parser.parse_args()

    project_root = args.project_root.resolve()
    pyproject = load_pyproject(project_root)
    health = run_health_check(project_root)
    modules = scan_packages(project_root)
    tools = scan_tools(project_root)
    tests = scan_tests(project_root)

    html_content = render_html(pyproject, health, modules, tools, tests, project_root)

    output_path = project_root / args.output
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(html_content, encoding="utf-8")
    print(f"Audit report written to {output_path}")


if __name__ == "__main__":
    main()
