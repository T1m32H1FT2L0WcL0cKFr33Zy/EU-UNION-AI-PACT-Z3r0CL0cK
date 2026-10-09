import { LAYERS, type Jurisdiction, type LayerId } from "@/data/portals";

const JURISDICTIONS: Jurisdiction[] = ["EU", "DE", "US", "CH", "UK", "Global"];

type Props = {
  query: string;
  onQuery: (v: string) => void;
  layer: LayerId | "all";
  onLayer: (v: LayerId | "all") => void;
  jurisdiction: Jurisdiction | "all";
  onJurisdiction: (v: Jurisdiction | "all") => void;
  count: number;
};

export function PortalFilters({
  query,
  onQuery,
  layer,
  onLayer,
  jurisdiction,
  onJurisdiction,
  count,
}: Props) {
  const chip = (active: boolean) =>
    "border px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest transition-colors " +
    (active
      ? "border-primary bg-primary text-primary-foreground"
      : "border-border text-muted-foreground hover:border-primary hover:text-foreground");

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Portal, Betreiber oder Stichwort suchen…"
          aria-label="Portale durchsuchen"
          className="w-full border border-input bg-card px-4 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
        />
        <span className="whitespace-nowrap font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
          {count} Portale
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => onLayer("all")} className={chip(layer === "all")}>
          Alle Ebenen
        </button>
        {LAYERS.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => onLayer(l.id)}
            className={chip(layer === l.id)}
          >
            {l.code} {l.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onJurisdiction("all")}
          className={chip(jurisdiction === "all")}
        >
          Alle Jurisdiktionen
        </button>
        {JURISDICTIONS.map((j) => (
          <button
            key={j}
            type="button"
            onClick={() => onJurisdiction(j)}
            className={chip(jurisdiction === j)}
          >
            {j}
          </button>
        ))}
      </div>
    </div>
  );
}
