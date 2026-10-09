import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Panel, Shell } from "@/components/Shell";
import { auditChain } from "@/engine/audit";
import { logBus, type LogLine } from "@/engine/logBus";

export const Route = createFileRoute("/terminal")({
  head: () => ({
    meta: [
      { title: "Overlay Terminal — Live Agent Stream & News Logger" },
      {
        name: "description",
        content:
          "A shared terminal where all 822 agents write: validations, circuit-breaker events, seals and news entries, streamed live and sealable into the audit chain.",
      },
      { property: "og:title", content: "Overlay Terminal — Resonance IDE" },
      {
        property: "og:description",
        content: "Live agent log stream with a news logger that seals entries into the PNIA chain.",
      },
    ],
  }),
  component: TerminalPage,
});

const LEVEL_CLASS: Record<LogLine["level"], string> = {
  INFO: "text-muted-foreground",
  OK: "text-success",
  WARN: "text-warning",
  CRIT: "text-destructive",
  SEAL: "text-primary",
};

function TerminalPage() {
  const [lines, setLines] = useState<LogLine[]>([]);
  const [news, setNews] = useState("");

  useEffect(() => logBus.subscribe(setLines), []);

  const logNews = async () => {
    const text = news.trim();
    if (!text) return;
    logBus.push("INFO", "NEWS", text);
    await auditChain.append("NEWS", "News entry", text);
    setNews("");
  };

  return (
    <Shell
      title="Overlay Terminal"
      subtitle="One console for the whole swarm. Every agent writes here, and anything you log as news is sealed into the same cryptographic chain as the machine's own events."
    >
      <Panel title="Stream" hint={`${lines.length} lines`}>
        <div className="max-h-[28rem] overflow-y-auto rounded-md border border-border bg-background/60 p-3 font-mono text-[11px] leading-relaxed">
          {lines.length === 0 ? (
            <p className="text-muted-foreground">
              No output yet. Start a swarm collapse or seal an audit entry.
            </p>
          ) : (
            [...lines].reverse().map((l) => (
              <div key={l.id} className="flex gap-2">
                <span className="text-muted-foreground">
                  {new Date(l.ts).toLocaleTimeString()}
                </span>
                <span className={LEVEL_CLASS[l.level]}>[{l.level}]</span>
                <span className="text-foreground">{l.source}</span>
                <span className="text-muted-foreground">{l.message}</span>
              </div>
            ))
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            value={news}
            onChange={(e) => setNews(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && void logNews()}
            placeholder="log a news entry into the chain…"
            className="min-w-64 flex-1 rounded-md border border-input bg-secondary/40 px-3 py-2 font-mono text-xs text-foreground outline-none focus:ring-1 focus:ring-ring"
          />
          <button
            onClick={logNews}
            className="rounded-md bg-primary px-3 py-2 font-mono text-xs text-primary-foreground"
          >
            LOG & SEAL
          </button>
          <button
            onClick={() => logBus.clear()}
            className="rounded-md border border-border px-3 py-2 font-mono text-xs text-muted-foreground"
          >
            CLEAR VIEW
          </button>
        </div>
      </Panel>
    </Shell>
  );
}
