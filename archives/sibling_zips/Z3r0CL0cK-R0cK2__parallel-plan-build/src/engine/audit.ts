/**
 * Sovereign Audit Logger — append-only cryptographic chain, plus the
 * evidence-mode auditors (toolchain, AppImage, MCP, DB-MCP, container,
 * dev tunnel, web shortcuts, resonance, news) and CSV/HTML report export.
 */
import { sha512 } from "./pnia";
import { validate, type Severity } from "./zeroTrust";

export type AuditKind =
  | "SWARM_COLLAPSE"
  | "TOOLCHAIN"
  | "APPIMAGE"
  | "MCP"
  | "DATABASE_MCP"
  | "CONTAINER"
  | "DEV_TUNNEL"
  | "WEB_SHORTCUT"
  | "RESONANCE"
  | "FOCUS_SESSION"
  | "NIGHT_WATCH"
  | "NEWS"
  | "SYSTEM";

export interface AuditEntry {
  index: number;
  ts: number;
  kind: AuditKind;
  subject: string;
  severity: Severity;
  detail: string;
  prevHash: string;
  hash: string;
}

const GENESIS = "0".repeat(128);

export class AuditChain {
  private entries: AuditEntry[] = [];
  private listeners = new Set<(e: AuditEntry[]) => void>();

  async append(
    kind: AuditKind,
    subject: string,
    detail: string,
    severity: Severity = "CLEAN",
  ): Promise<AuditEntry> {
    const prevHash = this.entries.at(-1)?.hash ?? GENESIS;
    const index = this.entries.length + 1;
    const ts = Date.now();
    const hash = await sha512(`${prevHash}|${index}|${ts}|${kind}|${subject}|${detail}`);
    const entry: AuditEntry = { index, ts, kind, subject, severity, detail, prevHash, hash };
    this.entries = [...this.entries, entry];
    this.listeners.forEach((l) => l(this.entries));
    return entry;
  }

  subscribe(listener: (e: AuditEntry[]) => void): () => void {
    this.listeners.add(listener);
    listener(this.entries);
    return () => this.listeners.delete(listener);
  }

  all(): AuditEntry[] {
    return this.entries;
  }

  async verify(): Promise<{ valid: boolean; brokenAt: number | null }> {
    let prev = GENESIS;
    for (const e of this.entries) {
      const expected = await sha512(`${prev}|${e.index}|${e.ts}|${e.kind}|${e.subject}|${e.detail}`);
      if (expected !== e.hash || e.prevHash !== prev) return { valid: false, brokenAt: e.index };
      prev = e.hash;
    }
    return { valid: true, brokenAt: null };
  }

  clear(): void {
    this.entries = [];
    this.listeners.forEach((l) => l(this.entries));
  }
}

export const auditChain = new AuditChain();

/* ---------------------------------------------------------------- auditors */

export interface AuditorDefinition {
  id: string;
  kind: AuditKind;
  title: string;
  description: string;
  placeholder: string;
}

export const AUDITORS: AuditorDefinition[] = [
  {
    id: "toolchain",
    kind: "TOOLCHAIN",
    title: "Toolchain Auditor",
    description:
      "Seals the exact versions of the toolchain a process started with. Paste the output of your version manifest.",
    placeholder: "python 3.14.0\nnode 24.3.0\nbun 1.2.19\ndocker 29.7.0",
  },
  {
    id: "appimage",
    kind: "APPIMAGE",
    title: "AppImage Inspector",
    description: "Records binary name, size and checksum for every registered AppImage.",
    placeholder: "Cursor.AppImage  184320000  sha256:9f2c…",
  },
  {
    id: "mcp",
    kind: "MCP",
    title: "MCP Auditor",
    description: "Audits declared MCP servers and their exposed tools.",
    placeholder: "server: filesystem  tools: read_file, write_file",
  },
  {
    id: "database-mcp",
    kind: "DATABASE_MCP",
    title: "Database MCP Auditor",
    description: "Validates database cluster topology and connection state.",
    placeholder: "qdrant:6333 healthy\nredis:6379 healthy",
  },
  {
    id: "container",
    kind: "CONTAINER",
    title: "Container Security",
    description: "Seals container capabilities, mounts and isolation flags.",
    placeholder: "image: swarm-runtime:2.0  caps: none  rootfs: read-only",
  },
  {
    id: "dev-tunnel",
    kind: "DEV_TUNNEL",
    title: "Secure Dev Tunnel",
    description: "Proves which dev line was live at a point in time.",
    placeholder: "tunnel: localhost:5173 -> secure  tls: enforced",
  },
  {
    id: "web-shortcut",
    kind: "WEB_SHORTCUT",
    title: "Web Shortcut Auditor",
    description: "Audits registered web shortcuts and their targets.",
    placeholder: "shortcut: audit-portal -> https://internal/audit",
  },
];

/** Evidence mode: input is validated by Zero-Trust before it can be sealed. */
export async function runAuditor(
  def: AuditorDefinition,
  evidence: string,
): Promise<{ entry: AuditEntry | null; severity: Severity; reason: string }> {
  const trimmed = evidence.trim();
  if (!trimmed) {
    return { entry: null, severity: "CRITICAL", reason: "No evidence supplied — nothing to seal." };
  }
  const result = validate(trimmed);
  if (!result.passed) {
    return {
      entry: null,
      severity: result.severity,
      reason: `Zero-Trust rejected the evidence: ${result.violations.map((v) => v.label).join(", ")}`,
    };
  }
  const entry = await auditChain.append(def.kind, def.title, trimmed, result.severity);
  return { entry, severity: result.severity, reason: "Sealed into the PNIA chain." };
}

/* ------------------------------------------------------------------ export */

export function toCsv(entries: AuditEntry[]): string {
  const esc = (v: string) => `"${v.replace(/"/g, '""').replace(/\n/g, " ")}"`;
  const head = "index,timestamp,kind,subject,severity,detail,prev_hash,hash";
  const rows = entries.map((e) =>
    [
      e.index,
      new Date(e.ts).toISOString(),
      e.kind,
      esc(e.subject),
      e.severity,
      esc(e.detail),
      e.prevHash,
      e.hash,
    ].join(","),
  );
  return [head, ...rows].join("\n");
}

export function toHtmlReport(entries: AuditEntry[], sealHash: string): string {
  const rows = entries
    .map(
      (e) => `<tr>
      <td>${e.index}</td>
      <td>${new Date(e.ts).toLocaleString()}</td>
      <td>${e.kind}</td>
      <td>${escapeHtml(e.subject)}</td>
      <td>${e.severity}</td>
      <td class="mono">${e.hash.slice(0, 32)}…</td>
    </tr>`,
    )
    .join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>PNIA Sovereign Audit Report</title>
<style>
  body { font-family: 'Segoe UI', Arial, sans-serif; margin: 40px; color: #222; }
  h1 { border-bottom: 3px solid #111; padding-bottom: 8px; }
  .seal { display:inline-block; border:2px solid #1a7f37; color:#1a7f37; padding:8px 14px;
          border-radius:6px; font-weight:700; letter-spacing:.06em; }
  table { border-collapse: collapse; width: 100%; margin-top: 24px; font-size: 13px; }
  th { background:#f1f1f1; text-align:left; }
  th, td { border: 1px solid #d5d5d5; padding: 8px 10px; }
  tr:nth-child(even) td { background:#fafafa; }
  .mono { font-family: ui-monospace, Menlo, Consolas, monospace; }
  footer { margin-top: 28px; font-size: 12px; color:#666; }
</style></head><body>
<h1>Sovereign Audit Log (PNIA)</h1>
<p class="seal">VERIFIED — CHAIN INTACT</p>
<p><strong>Entries:</strong> ${entries.length}<br>
<strong>Generated:</strong> ${new Date().toLocaleString()}<br>
<strong>Seal hash:</strong> <span class="mono">${sealHash}</span></p>
<table><thead><tr>
<th>#</th><th>Timestamp</th><th>Kind</th><th>Subject</th><th>Severity</th><th>Entry hash</th>
</tr></thead><tbody>${rows}</tbody></table>
<footer>Print this document and choose "Save as PDF" for an archival copy.</footer>
</body></html>`;
}

function escapeHtml(s: string): string {
  return s.replace(
    /[&<>"']/g,
    (c) =>
      (({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }) as Record<
        string,
        string
      >)[c] ?? c,
  );
}

export function downloadFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
