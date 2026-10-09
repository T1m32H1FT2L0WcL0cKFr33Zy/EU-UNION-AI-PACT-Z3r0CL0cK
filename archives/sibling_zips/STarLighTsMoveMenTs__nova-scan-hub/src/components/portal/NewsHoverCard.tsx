import { useQuery } from "@tanstack/react-query";
import { Portal as HoverCardPortal } from "@radix-ui/react-hover-card";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { getSourceNews } from "@/lib/news.functions";
import { ExternalLink, Loader2, Newspaper, Rss } from "lucide-react";

export function NewsHoverCard({
  sourceId,
  sourceName,
  sourceUrl,
  newsCount,
  children,
}: {
  sourceId: string;
  sourceName: string;
  sourceUrl: string;
  newsCount: number;
  children: React.ReactNode;
}) {
  return (
    <HoverCard openDelay={120} closeDelay={80}>
      <HoverCardTrigger asChild>{children}</HoverCardTrigger>
      <HoverCardPortal>
        <HoverCardContent
          side="right"
          align="start"
          className="w-[420px] max-h-[420px] overflow-y-auto border-white/20 bg-[#0A0A0A]/95 backdrop-blur font-mono p-0"
        >
          <NewsBody sourceId={sourceId} sourceName={sourceName} sourceUrl={sourceUrl} newsCount={newsCount} />
        </HoverCardContent>
      </HoverCardPortal>
    </HoverCard>
  );
}


function NewsBody({
  sourceId,
  sourceName,
  sourceUrl,
  newsCount,
}: {
  sourceId: string;
  sourceName: string;
  sourceUrl: string;
  newsCount: number;
}) {
  const { data, isLoading } = useQuery({
    queryKey: ["source-news", sourceId],
    queryFn: () => getSourceNews({ data: { sourceId } }),
    staleTime: 60_000,
    enabled: newsCount > 0,
  });

  return (
    <div className="p-3">
      <div className="flex items-center justify-between gap-2 border-b border-border pb-2 mb-2">
        <span className="flex items-center gap-1.5 text-xs font-bold text-primary truncate">
          <Rss className="h-3.5 w-3.5 shrink-0" /> {sourceName}
        </span>
        <a
          href={sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-primary shrink-0"
        >
          open <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      {newsCount === 0 && (
        <p className="text-xs text-muted-foreground">
          // noch keine News indexiert — beim nächsten Feed-Lauf (08:44 CET) wird gelesen
        </p>
      )}

      {newsCount > 0 && isLoading && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground py-3">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> lade Feed…
        </div>
      )}

      <ul className="space-y-2.5">
        {(data ?? []).map((n) => (
          <li key={n.id}>
            <a href={n.url} target="_blank" rel="noreferrer" className="group block">
              <div className="flex items-start gap-1.5">
                <Newspaper className="h-3 w-3 mt-0.5 text-primary/70 shrink-0" />
                <span className="text-xs font-semibold leading-snug group-hover:text-primary">{n.title}</span>
              </div>
              {n.summary && (
                <p className="text-[11px] text-muted-foreground/80 mt-0.5 line-clamp-2 pl-4.5">{n.summary}</p>
              )}
              <p className="text-[10px] text-muted-foreground mt-0.5 pl-4.5">
                {n.published_at
                  ? new Date(n.published_at).toLocaleString("de-DE", { timeZone: "Europe/Berlin" })
                  : "ohne Datum"}
              </p>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
