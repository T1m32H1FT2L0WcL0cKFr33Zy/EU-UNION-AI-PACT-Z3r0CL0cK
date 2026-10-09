import { Link } from "@tanstack/react-router";
import { Star, Package, Download, Server } from "lucide-react";
import type { Tool } from "@/types/tool";
import { formatStars } from "@/lib/tools";

const tierClass: Record<string, string> = {
  Free: "border-chart-2/40 bg-chart-2/10 text-chart-2",
  Freemium: "border-chart-4/40 bg-chart-4/10 text-chart-4",
  Paid: "border-chart-5/40 bg-chart-5/10 text-chart-5",
  "Quote-only": "border-chart-3/40 bg-chart-3/10 text-chart-3",
};

export function ToolCard({ tool }: { tool: Tool }) {
  return (
    <Link
      to="/tool/$slug"
      params={{ slug: tool.slug }}
      className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/60 hover:bg-accent/40"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-mono text-sm font-semibold text-foreground">{tool.name}</h3>
          <p className="mt-0.5 text-[11px] uppercase tracking-widest text-muted-foreground">
            {tool.categoryLabel}
          </p>
        </div>
        {tool.stars != null && (
          <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs text-muted-foreground">
            <Star className="size-3" /> {formatStars(tool.stars)}
          </span>
        )}
      </div>

      <p className="line-clamp-3 text-xs leading-relaxed text-muted-foreground">
        {tool.description || "Keine Beschreibung verfügbar."}
      </p>

      <div className="mt-auto flex flex-wrap items-center gap-1.5">
        <span
          className={`rounded border px-1.5 py-0.5 font-mono text-[10px] ${
            tierClass[tool.priceTier ?? ""] ?? "border-border text-muted-foreground"
          }`}
        >
          {tool.priceTier ?? "k. A."}
        </span>
        <span className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
          {tool.ossStatus ?? "k. A."}
        </span>
        {tool.selfHosting === "Yes" && (
          <span className="inline-flex items-center gap-1 rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            <Server className="size-2.5" /> Self-Host
          </span>
        )}
        {tool.dockerPull && (
          <span className="inline-flex items-center gap-1 rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            <Package className="size-2.5" /> Docker
          </span>
        )}
        {tool.hasAppImage && (
          <span className="inline-flex items-center gap-1 rounded border border-primary/40 px-1.5 py-0.5 font-mono text-[10px] text-primary">
            <Download className="size-2.5" /> AppImage
          </span>
        )}
      </div>
    </Link>
  );
}
