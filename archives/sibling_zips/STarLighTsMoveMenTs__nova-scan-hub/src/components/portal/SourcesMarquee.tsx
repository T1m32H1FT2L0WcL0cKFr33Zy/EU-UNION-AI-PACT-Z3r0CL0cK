import { useI18n } from "@/lib/i18n";

type MarqueeItem = { name: string; category?: string | null; active?: boolean };

export function SourcesMarquee({
  items,
  catalogTotal,
}: {
  items: MarqueeItem[];
  catalogTotal: number;
}) {
  const { t } = useI18n();
  const sample: MarqueeItem[] = items.length
    ? items
    : Array.from({ length: 25 }).map((_, i) => ({ name: `LOADING #${i + 1}`, active: false }));
  const loop = [...sample, ...sample];


  return (
    <div
      data-testid="sources-marquee"
      className="bg-black border-y border-white/10 py-2 relative overflow-hidden marquee-viewport"
    >
      <div className="absolute left-0 top-0 bottom-0 z-10 flex items-center px-4 bg-black border-r border-white/10">
        <span className="live-dot" />
        <span className="ml-2 text-[10px] tracking-[0.3em] uppercase text-[#00E5FF]">
          {catalogTotal} / {t("sources")}
        </span>
      </div>
      <div className="marquee-track">
        {loop.map((s, idx) => (
          <span key={idx} className={`marquee-item ${s.active ? "active" : ""}`}>
            [{String((idx % sample.length) + 1).padStart(4, "0")}] {s.name} · {s.category || "—"}
          </span>
        ))}
      </div>
    </div>
  );
}
