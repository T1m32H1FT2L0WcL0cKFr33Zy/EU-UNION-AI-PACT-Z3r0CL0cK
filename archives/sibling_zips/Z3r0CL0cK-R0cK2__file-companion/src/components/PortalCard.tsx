import type { Portal } from "@/data/portals";
import { LAYERS } from "@/data/portals";

const layerLabel = (id: Portal["layer"]) =>
  LAYERS.find((l) => l.id === id)?.label ?? id;

export function PortalCard({ portal }: { portal: Portal }) {
  return (
    <a
      href={portal.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col border border-border bg-card p-5 transition-colors hover:border-primary"
    >
      <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        <span>{layerLabel(portal.layer)}</span>
        <span className="border border-border px-1.5 py-0.5 text-primary">
          {portal.jurisdiction}
        </span>
      </div>
      <h3 className="mt-3 font-serif text-xl leading-tight text-foreground group-hover:text-primary">
        {portal.name}
      </h3>
      <p className="mt-1 text-xs text-muted-foreground">{portal.operator}</p>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-foreground/85">{portal.summary}</p>
      <p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
        <span className="font-mono uppercase tracking-widest text-accent">Wofür </span>
        {portal.useFor}
      </p>
    </a>
  );
}
