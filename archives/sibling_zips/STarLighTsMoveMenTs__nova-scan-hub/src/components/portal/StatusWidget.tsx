import { useEffect, useState } from "react";
import { Clock, Broadcast } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";

function formatCountdown(ms: number) {
  if (ms <= 0) return "00:00:00";
  const s = Math.floor(ms / 1000);
  const h = String(Math.floor(s / 3600)).padStart(2, "0");
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${h}:${m}:${ss}`;
}

/** Nächstes 08:44 Europe/Berlin relativ zu now (ms bis dahin). */
function msUntilNextRun(now: Date) {
  const berlin = new Date(now.toLocaleString("en-US", { timeZone: "Europe/Berlin" }));
  const target = new Date(berlin);
  target.setHours(8, 44, 0, 0);
  if (berlin >= target) target.setDate(target.getDate() + 1);
  return target.getTime() - berlin.getTime();
}

export function StatusWidget({
  toolsCount,
  sourcesActive,
  catalogTotal,
  lastRun,
}: {
  toolsCount: number;
  sourcesActive: number;
  catalogTotal: number;
  lastRun: string | null;
}) {
  const { t } = useI18n();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const berlinTime = now
    ? now.toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour12: false })
    : "--:--:--";
  const countdown = now ? formatCountdown(msUntilNextRun(now)) : "--:--:--";

  return (
    <div data-testid="status-widget" className="bento-card p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="label-caps">{t("live_status")}</span>
        <span className="flex items-center gap-2 text-[#22C55E] text-[10px] tracking-widest uppercase">
          <span className="live-dot" /> LIVE
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="label-caps mb-1">{t("berlin_time")}</div>
          <div className="text-xl text-white flicker" data-testid="berlin-time">
            {berlinTime}
          </div>
        </div>
        <div>
          <div className="label-caps mb-1">{t("next_refresh")}</div>
          <div className="text-xl text-[#EAB308]" data-testid="next-refresh-countdown">
            {countdown}
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-white/10 flex items-center gap-2 text-xs text-white/60">
        <Clock size={14} weight="bold" className="text-[#00E5FF]" />
        <span>08:44 Europe/Berlin — Daily Auto-Refresh</span>
      </div>

      <div className="grid grid-cols-3 gap-3 pt-2">
        <div>
          <div className="label-caps">TOOLS</div>
          <div className="text-2xl font-display font-black text-[#00E5FF]" data-testid="stat-tools">
            {toolsCount}
          </div>
        </div>
        <div>
          <div className="label-caps">{t("sources_scanned")}</div>
          <div className="text-2xl font-display font-black text-white" data-testid="stat-sources-active">
            {sourcesActive}
          </div>
        </div>
        <div>
          <div className="label-caps">{t("catalog_total")}</div>
          <div className="text-2xl font-display font-black text-[#EAB308]" data-testid="stat-catalog">
            {catalogTotal}
          </div>
        </div>
      </div>

      <div className="pt-2 flex items-center gap-2 text-[10px] uppercase tracking-widest text-white/40">
        <Broadcast size={12} />
        {t("last_generated")}: {lastRun ?? "—"}
      </div>
    </div>
  );
}
