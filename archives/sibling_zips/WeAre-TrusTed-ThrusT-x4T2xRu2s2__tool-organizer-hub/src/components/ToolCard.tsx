import { useState } from "react";
import { Check, Copy, ExternalLink, Github, Plus, Minus } from "lucide-react";
import type { Tool } from "@/data/tools";
import { toolCommand } from "@/lib/install-script";

export function ToolCard({
  tool,
  selected,
  onToggle,
}: {
  tool: Tool;
  selected: boolean;
  onToggle: (id: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const cmd = toolCommand(tool);

  const copy = async () => {
    await navigator.clipboard.writeText(cmd);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <article
      className={`panel flex flex-col gap-3 p-4 transition-colors ${
        selected ? "border-primary/60 glow" : "hover:border-muted-foreground/40"
      }`}
    >
      <header className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-mono text-base font-semibold tracking-tight">
            {tool.name}
            {tool.highlight && <span className="ml-2 text-xs text-signal">★</span>}
          </h3>
          <p className="mt-0.5 text-xs uppercase tracking-widest text-muted-foreground">
            {tool.category} · {tool.license}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onToggle(tool.id)}
          aria-label={selected ? `${tool.name} aus Auswahl entfernen` : `${tool.name} zur Auswahl hinzufügen`}
          className={`shrink-0 rounded-md border px-2 py-2 transition-colors ${
            selected
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-surface-2 text-foreground hover:border-primary/60"
          }`}
        >
          {selected ? <Minus className="size-4" /> : <Plus className="size-4" />}
        </button>
      </header>

      <p className="text-sm leading-relaxed text-muted-foreground">{tool.desc}</p>

      {tool.replaces && (
        <p className="text-xs text-accent">Ersetzt: {tool.replaces.join(", ")}</p>
      )}

      <div className="group relative mt-auto">
        <pre className="max-h-28 overflow-auto rounded-md bg-background/70 p-3 font-mono text-[11px] leading-relaxed text-foreground/90">
          {cmd}
        </pre>
        <button
          type="button"
          onClick={copy}
          aria-label={`Befehl für ${tool.name} kopieren`}
          className="absolute right-2 top-2 rounded border border-border bg-surface-2 p-1.5 text-muted-foreground hover:text-primary"
        >
          {copied ? <Check className="size-3.5 text-primary" /> : <Copy className="size-3.5" />}
        </button>
      </div>

      <footer className="flex items-center gap-4 text-xs">
        <a
          className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary"
          href={tool.url}
          target="_blank"
          rel="noreferrer noopener"
        >
          <ExternalLink className="size-3.5" /> Website
        </a>
        {tool.repo && (
          <a
            className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary"
            href={tool.repo}
            target="_blank"
            rel="noreferrer noopener"
          >
            <Github className="size-3.5" /> Quellcode
          </a>
        )}
      </footer>
    </article>
  );
}
