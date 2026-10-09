import { TOOLS, type Tool } from "@/data/tools";

export function toolCommand(t: Tool): string {
  return t.docker ?? t.compose ?? t.install ?? "# Kein automatisiertes Setup hinterlegt";
}

export function buildInstallScript(tools: Tool[]): string {
  const stamp = new Date().toISOString();
  const lines: string[] = [
    "#!/usr/bin/env bash",
    "# ---------------------------------------------------------------",
    "# OpenStack Bazaar - Install-Skript (nur Open Source / kostenlos)",
    `# Erstellt: ${stamp}`,
    `# Auswahl: ${tools.length} Tool(s)`,
    "# ---------------------------------------------------------------",
    "set -euo pipefail",
    "",
    'command -v docker >/dev/null 2>&1 || { echo "Docker fehlt: https://docs.docker.com/engine/install/"; exit 1; }',
    "",
  ];

  for (const t of tools) {
    lines.push(`# === ${t.name} (${t.license}) — ${t.url}`);
    if (t.repo) lines.push(`# Repo: ${t.repo}`);
    lines.push(`echo "==> Installiere ${t.name} ..."`);
    if (t.docker) {
      const image = t.docker.split(" ").filter((p) => p.includes("/") || p.includes(":")).pop();
      if (image) lines.push(`docker pull ${image}`);
    }
    lines.push(toolCommand(t));
    lines.push("");
  }

  lines.push('echo "Fertig. Viel Spass beim Beobachten. 🐾"');
  return lines.join("\n");
}

export const ALL_TOOLS = TOOLS;
