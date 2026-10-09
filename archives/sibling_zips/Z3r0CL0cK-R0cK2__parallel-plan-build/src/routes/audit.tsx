import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Panel, Shell, Stat } from "@/components/Shell";
import {
  AUDITORS,
  auditChain,
  downloadFile,
  runAuditor,
  toCsv,
  toHtmlReport,
  type AuditEntry,
  type AuditorDefinition,
} from "@/engine/audit";
import { sha512 } from "@/engine/pnia";

export const Route = createFileRoute("/audit")({
  head: () => ({
    meta: [
      { title: "Sovereign Audit Chain — PNIA Sealed Evidence & Reports" },
      {
        name: "description",
        content:
          "Append-only cryptographic audit chain with toolchain, AppImage, MCP, database, container, tunnel and shortcut auditors. Export CSV or a printable sealed report.",
      },
      { property: "og:title", content: "Sovereign Audit Chain — Resonance IDE" },
      {
        property: "og:description",
        content: "Seal evidence into a hash-linked PNIA chain and export a verifiable report.",
      },
    ],
  }),
  component: AuditPage,
});

function AuditPage() {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [verdict, setVerdict] = useState<string>("not verified");

  useEffect(() => auditChain.subscribe(setEntries), []);

  const verify = async () => {
    const { valid, brokenAt } = await auditChain.verify();
    setVerdict(valid ? "CHAIN INTACT" : `BROKEN AT #${brokenAt}`);
  };

  const exportCsv = () =>
    downloadFile("pnia-audit-chain.csv", toCsv(entries), "text/csv;charset=utf-8");

  const exportHtml = async () => {
    const seal = await sha512(entries.map((e) => e.hash).join("|") || "EMPTY_CHAIN");
    downloadFile("pnia-audit-report.html", toHtmlReport(entries, seal), "text/html;charset=utf-8");
  };

  return (
    <Shell
      title="Sovereign Audit Chain"
      subtitle="Every sealed fact is hash-linked to the previous one. Auditors run in evidence mode: you supply the real system output, Zero-Trust rejects placeholders, and only clean evidence enters the chain."
    >
      <div className="grid gap-2 md:grid-cols-4">
        <Stat label="Entries" value={String(entries.length)} tone="signal" />
        <Stat label="Head hash" value={entries.at(-1)?.hash.slice(0, 24) ?? "—"} />
        <Stat
          label="Chain verdict"
          value={verdict}
          tone={verdict === "CHAIN INTACT" ? "good" : verdict.startsWith("BROKEN") ? "bad" : "warn"}
        />
        <div className="flex flex-wrap gap-2">
          <button
            onClick={verify}
            className="rounded-md bg-primary px-3 py-2 font-mono text-xs text-primary-foreground"
          >
            VERIFY
          </button>
          <button
            onClick={exportCsv}
            className="rounded-md border border-border px-3 py-2 font-mono text-xs text-muted-foreground"
          >
            CSV
          </button>
          <button
            onClick={exportHtml}
            className="rounded-md border border-border px-3 py-2 font-mono text-xs text-muted-foreground"
          >
            REPORT
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {AUDITORS.map((def) => (
          <AuditorCard key={def.id} def={def} />
        ))}
      </div>

      <Panel className="mt-4" title="Chain" hint="newest first">
        {entries.length === 0 ? (
          <p className="font-mono text-xs text-muted-foreground">
            The chain is empty. Run a swarm collapse or seal auditor evidence.
          </p>
        ) : (
          <div className="max-h-[28rem] overflow-y-auto">
            <table className="w-full font-mono text-[11px]">
              <thead className="text-muted-foreground">
                <tr className="text-left">
                  <th className="py-1 pr-2">#</th>
                  <th className="py-1 pr-2">TIME</th>
                  <th className="py-1 pr-2">KIND</th>
                  <th className="py-1 pr-2">SUBJECT</th>
                  <th className="py-1 pr-2">HASH</th>
                </tr>
              </thead>
              <tbody>
                {[...entries].reverse().map((e) => (
                  <tr key={e.index} className="border-t border-border">
                    <td className="py-1 pr-2 text-primary">{e.index}</td>
                    <td className="py-1 pr-2 text-muted-foreground">
                      {new Date(e.ts).toLocaleTimeString()}
                    </td>
                    <td className="py-1 pr-2">{e.kind}</td>
                    <td className="max-w-48 truncate py-1 pr-2 text-muted-foreground">
                      {e.subject}
                    </td>
                    <td className="py-1 pr-2 text-muted-foreground">{e.hash.slice(0, 20)}…</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </Shell>
  );
}

function AuditorCard({ def }: { def: AuditorDefinition }) {
  const [evidence, setEvidence] = useState("");
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const seal = async () => {
    const res = await runAuditor(def, evidence);
    setStatus({ ok: Boolean(res.entry), text: res.reason });
    if (res.entry) setEvidence("");
  };

  return (
    <Panel title={def.title} hint={def.kind}>
      <p className="text-xs text-muted-foreground">{def.description}</p>
      <textarea
        value={evidence}
        onChange={(e) => setEvidence(e.target.value)}
        placeholder={def.placeholder}
        rows={3}
        className="mt-2 w-full resize-y rounded-md border border-input bg-secondary/40 px-3 py-2 font-mono text-[11px] text-foreground outline-none focus:ring-1 focus:ring-ring"
      />
      <div className="mt-2 flex items-center gap-3">
        <button
          onClick={seal}
          className="rounded-md bg-primary px-3 py-1.5 font-mono text-xs text-primary-foreground"
        >
          SEAL EVIDENCE
        </button>
        {status ? (
          <span
            className={`font-mono text-[11px] ${status.ok ? "text-success" : "text-destructive"}`}
          >
            {status.text}
          </span>
        ) : null}
      </div>
    </Panel>
  );
}
