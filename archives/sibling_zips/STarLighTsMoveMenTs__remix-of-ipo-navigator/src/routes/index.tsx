import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  DEFAULT_LOCATION,
  LAYERS,
  calculateCosmicResonance,
  clearLedger,
  clearRuns,
  fetchEnvironmentalData,
  formatRunTime,
  generateSettlementAsset,
  injectToSettlement,
  loadLedger,
  loadRuns,
  saveRun,
  validateCoords,
  worstSignal,
  type Asset,
  type ChannelStatus,
  type Cosmic,
  type RunRecord,
  type Signal,
  type Weather,
} from "@/lib/cosmic";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kosmos Resonanz IPO — Mosaik Settlement Mapping" },
      {
        name: "description",
        content:
          "Interaktives IPO-Mapping mit Ampel-Status, kosmischem Würfel und Lauf-Historie: Wetter, Geolocation und Mondphase erzeugen Resonanz-Assets im Settlement-Ledger.",
      },
      { property: "og:title", content: "Kosmos Resonanz IPO — Mosaik Settlement Mapping" },
      {
        property: "og:description",
        content:
          "Input, Process, Output: Live-Umweltdaten werden zu SHA-256 Frequenz-Resonanz, Split-Clone-Mosaik und Ledger-Injektion — inklusive Ampel-Validierung und Lauf-Historie.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Stage = { key: string; title: string; detail: string };

const INPUT_STAGES: Stage[] = [
  { key: "geo", title: "Geolocation", detail: "Basis-Koordinate (Browser oder Standard Detmold)" },
  { key: "wx", title: "Meteorologie", detail: "Open-Meteo: Temperatur, Druck, Wind, Feuchte" },
  { key: "cosmos", title: "Planetarischer Zyklus", detail: "Synodische Mondphase + UTC-Zeitstempel" },
];

const PROCESS_STAGES: Stage[] = [
  { key: "hash", title: "Frequenz-Resonanz", detail: "SHA-256 Aggregation → Seed + Hz-Skala" },
  { key: "dice", title: "Kosmischer Würfel", detail: "Würfelwurf 1–6 bestimmt die Fragmentzahl" },
  { key: "asset", title: "Asset-Generierung", detail: "Deterministischer PRNG → Typ, Seltenheit, Metriken" },
  { key: "clone", title: "Split · Clone · Cross", detail: "Fraktale Teilung, 4 Layer, Sibling-Verkettung" },
];

const OUTPUT_STAGES: Stage[] = [
  { key: "inject", title: "Settlement-Injektion", detail: "Asset + Cluster ins Ledger geschrieben" },
  { key: "graph", title: "Mosaik-Graph", detail: "Kleinste → Größte, verifizierbare Parent-Child-Kette" },
];

const RARITY_TONE: Record<string, string> = {
  Common: "text-muted-foreground border-border",
  Uncommon: "text-chart-5 border-chart-5/40",
  Rare: "text-chart-4 border-chart-4/40",
  Epic: "text-accent border-accent/40",
  Legendary: "text-flare border-flare/50",
};

const SIGNAL_TEXT: Record<Signal, string> = {
  green: "text-chart-5",
  yellow: "text-flare",
  red: "text-destructive",
};

const SIGNAL_LABEL: Record<Signal, string> = {
  green: "Grün · validiert",
  yellow: "Gelb · eingeschränkt",
  red: "Rot · Fehler",
};

function Index() {
  const [coords, setCoords] = useState(DEFAULT_LOCATION);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [cosmic, setCosmic] = useState<Cosmic | null>(null);
  const [asset, setAsset] = useState<Asset | null>(null);
  const [ledger, setLedger] = useState<Asset[]>([]);
  const [runs, setRuns] = useState<RunRecord[]>([]);
  const [openRun, setOpenRun] = useState<string | null>(null);
  const [statuses, setStatuses] = useState<ChannelStatus[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [rolling, setRolling] = useState(false);

  useEffect(() => {
    setLedger(loadLedger());
    setRuns(loadRuns());
  }, []);

  const push = (line: string) => setLog((l) => [line, ...l].slice(0, 14));

  const run = useCallback(async () => {
    setBusy(true);
    setLog([]);
    setStatuses([]);
    const startedAt = new Date();
    const t0 = performance.now();
    const collected: ChannelStatus[] = [];
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const addStatus = (s: ChannelStatus) => {
      collected.push(s);
      setStatuses([...collected]);
      push(`[${s.label}] ${s.message}`);
    };

    // 1 — INPUT: Geolocation validieren
    setActive("geo");
    const geoStatus = validateCoords(coords.latitude, coords.longitude);
    addStatus(geoStatus);
    if (geoStatus.signal === "red") {
      toast.error("Geolocation ungültig", { description: geoStatus.message });
      setRuns(
        saveRun({
          run_id: `RUN-${startedAt.getTime()}`,
          started_at: startedAt.toISOString(),
          duration_ms: Math.round(performance.now() - t0),
          outcome: "failed",
          statuses: collected,
          params: {
            latitude: coords.latitude,
            longitude: coords.longitude,
            location_label: coords.label,
            weather_source: "fallback",
            temperature_2m: null,
            surface_pressure: null,
            wind_speed_10m: null,
            relative_humidity_2m: null,
            planetary_phase: null,
            moon_label: null,
            resonance_hz: null,
            dice: null,
            split_count: null,
            seed_hash: null,
          },
          asset: null,
          error: geoStatus.message,
        }),
      );
      setActive(null);
      setBusy(false);
      return;
    }
    await sleep(240);

    // 2 — INPUT: Wetterdaten holen und validieren
    setActive("wx");
    const { weather: wx, status: wxStatus } = await fetchEnvironmentalData(
      coords.latitude,
      coords.longitude,
    );
    setWeather(wx);
    addStatus(wxStatus);
    if (wxStatus.signal !== "green") {
      toast.warning("Open-Meteo eingeschränkt", { description: wxStatus.message });
    }
    await sleep(200);

    // 3 — INPUT/PROCESS: Mondphase + Resonanz
    setActive("cosmos");
    const { cosmic: cos, status: moonStatus } = await calculateCosmicResonance(
      wx,
      coords.latitude,
      coords.longitude,
    );
    addStatus(moonStatus);

    if (!cos) {
      toast.error("Mondphase nicht berechenbar", { description: moonStatus.message });
      setRuns(
        saveRun({
          run_id: `RUN-${startedAt.getTime()}`,
          started_at: startedAt.toISOString(),
          duration_ms: Math.round(performance.now() - t0),
          outcome: "failed",
          statuses: collected,
          params: {
            latitude: coords.latitude,
            longitude: coords.longitude,
            location_label: coords.label,
            weather_source: wx.source,
            temperature_2m: wx.temperature_2m,
            surface_pressure: wx.surface_pressure,
            wind_speed_10m: wx.wind_speed_10m,
            relative_humidity_2m: wx.relative_humidity_2m,
            planetary_phase: null,
            moon_label: null,
            resonance_hz: null,
            dice: null,
            split_count: null,
            seed_hash: null,
          },
          asset: null,
          error: moonStatus.message,
        }),
      );
      setActive(null);
      setBusy(false);
      return;
    }

    setActive("hash");
    setCosmic(cos);
    await sleep(240);

    // 4 — PROCESS: Würfel
    setActive("dice");
    setRolling(true);
    await sleep(900);
    setRolling(false);
    const splitCount = Math.max(2, cos.dice);
    push(`[Würfel] Wurf ${cos.dice} → ${splitCount} Micro-Fragmente`);
    await sleep(200);

    setActive("asset");
    const a = generateSettlementAsset(cos, wx, coords.latitude, coords.longitude, splitCount);
    setAsset(a);
    push(`[Asset] ${a.asset_id} — ${a.name}`);
    await sleep(220);

    setActive("clone");
    push(`[Bot] Split + Clone: ${splitCount} × ${LAYERS.length} = ${splitCount * LAYERS.length} Klone`);
    await sleep(220);

    setActive("inject");
    setLedger(injectToSettlement(a));
    push(`[Erfolg] ${a.asset_id} in das Settlement System eingepflegt`);
    await sleep(200);

    const overall = worstSignal(collected);
    setRuns(
      saveRun({
        run_id: `RUN-${startedAt.getTime()}`,
        started_at: startedAt.toISOString(),
        duration_ms: Math.round(performance.now() - t0),
        outcome: overall === "green" ? "success" : "degraded",
        statuses: collected,
        params: {
          latitude: coords.latitude,
          longitude: coords.longitude,
          location_label: coords.label,
          weather_source: wx.source,
          temperature_2m: wx.temperature_2m,
          surface_pressure: wx.surface_pressure,
          wind_speed_10m: wx.wind_speed_10m,
          relative_humidity_2m: wx.relative_humidity_2m,
          planetary_phase: cos.planetary_phase,
          moon_label: cos.moon_label,
          resonance_hz: cos.resonance_hz,
          dice: cos.dice,
          split_count: splitCount,
          seed_hash: cos.seed_hash,
        },
        asset: {
          asset_id: a.asset_id,
          name: a.name,
          rarity: a.rarity,
          clones: splitCount * LAYERS.length,
        },
        error: null,
      }),
    );

    if (overall === "green") toast.success(`${a.asset_id} eingepflegt`, { description: a.name });
    else toast.warning(`${a.asset_id} mit Einschränkungen erzeugt`, { description: a.name });

    setActive("graph");
    await sleep(400);
    setActive(null);
    setBusy(false);
  }, [coords]);

  const useBrowserLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      toast.error("Geolocation nicht verfügbar", {
        description: "Dieser Browser stellt keine Standort-API bereit — Standard bleibt aktiv.",
      });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = {
          latitude: Number(pos.coords.latitude.toFixed(4)),
          longitude: Number(pos.coords.longitude.toFixed(4)),
          label: "Browser-Position",
        };
        const check = validateCoords(next.latitude, next.longitude);
        if (check.signal === "red") {
          toast.error("Standort verworfen", { description: check.message });
          return;
        }
        setCoords(next);
        toast.success("Standort übernommen", {
          description: `${next.latitude} / ${next.longitude}`,
        });
      },
      (err) => {
        const msg =
          err.code === err.PERMISSION_DENIED
            ? "Standortfreigabe abgelehnt — Standard Detmold bleibt aktiv."
            : err.code === err.TIMEOUT
              ? "Zeitüberschreitung bei der Standortermittlung."
              : "Position derzeit nicht ermittelbar.";
        toast.error("Geolocation fehlgeschlagen", { description: msg });
      },
      { timeout: 8000 },
    );
  };

  const overall = statuses.length > 0 ? worstSignal(statuses) : null;

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-14">
      <header className="flex flex-col gap-6 border-b border-border pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="label-mono">Mosaik Split Clone Bot · Settlement Ledger</p>
          <h1 className="mt-3 text-4xl leading-tight font-bold tracking-tight md:text-5xl">
            Kosmos Resonanz <span className="text-signal">IPO</span> Mapping
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground md:text-base">
            Input → Process → Output: Live-Wetter, Geolocation und Mondphase werden validiert,
            per Ampel bewertet, vom kosmischen Würfel fragmentiert und ins Settlement-System
            eingepflegt. Jeder Lauf landet mit Zeitstempel und Parametern in der Historie.
          </p>
        </div>
        <div className="flex flex-col items-start gap-3 md:items-end">
          <button
            onClick={run}
            disabled={busy}
            className="relative inline-flex items-center gap-3 rounded-md bg-signal px-6 py-3 font-mono text-sm font-medium tracking-widest text-signal-foreground uppercase transition hover:brightness-110 disabled:opacity-60 glow-signal"
          >
            <span className="relative flex size-2.5">
              {busy && (
                <span className="pulse-ring absolute inline-flex size-2.5 rounded-full bg-signal-foreground/60" />
              )}
              <span className="relative inline-flex size-2.5 rounded-full bg-signal-foreground" />
            </span>
            {busy ? "Generiere…" : "Asset generieren"}
          </button>
          <div className="label-mono flex flex-wrap gap-3">
            <span>
              {coords.label} · {coords.latitude} / {coords.longitude}
            </span>
            <button onClick={useBrowserLocation} className="text-signal hover:underline">
              Standort verwenden
            </button>
          </div>
        </div>
      </header>

      {/* AMPEL + WÜRFEL */}
      <section className="mt-8 grid gap-5 lg:grid-cols-[1fr_auto]">
        <div className="panel p-5">
          <div className="flex items-center justify-between gap-4">
            <p className="label-mono">Validierungs-Ampel</p>
            {overall && (
              <span className={`font-mono text-xs tracking-widest uppercase ${SIGNAL_TEXT[overall]}`}>
                Gesamt: {SIGNAL_LABEL[overall]}
              </span>
            )}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {(["geo", "weather", "moon"] as const).map((key) => {
              const fallbackLabel =
                key === "geo" ? "Geolocation" : key === "weather" ? "Open-Meteo" : "Planetarischer Zyklus";
              const status = statuses.find((s) => s.key === key);
              return (
                <TrafficLight
                  key={key}
                  label={status?.label ?? fallbackLabel}
                  signal={status?.signal ?? null}
                  message={status?.message ?? "Noch nicht geprüft — Lauf starten."}
                />
              );
            })}
          </div>
        </div>

        <div className="panel flex flex-col items-center justify-center gap-3 p-5">
          <p className="label-mono">Kosmischer Würfel</p>
          <Dice value={cosmic?.dice ?? null} rolling={rolling} />
          <p className="text-center font-mono text-[11px] text-muted-foreground">
            {cosmic
              ? `Wurf ${cosmic.dice} → ${Math.max(2, cosmic.dice)} Fragmente`
              : "Wurf aus dem Resonanz-Hash"}
          </p>
        </div>
      </section>

      {/* IPO MAP */}
      <section className="mt-6 grid gap-5 lg:grid-cols-3">
        <Column
          tag="Input"
          accentClass="text-signal"
          stages={INPUT_STAGES}
          active={active}
          footer={
            weather ? (
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 font-mono text-xs">
                <Metric label="Temp" value={`${weather.temperature_2m} °C`} />
                <Metric label="Druck" value={`${weather.surface_pressure} hPa`} />
                <Metric label="Wind" value={`${weather.wind_speed_10m} km/h`} />
                <Metric label="Feuchte" value={`${weather.relative_humidity_2m} %`} />
              </dl>
            ) : null
          }
        />
        <Column
          tag="Process"
          accentClass="text-accent"
          stages={PROCESS_STAGES}
          active={active}
          footer={
            cosmic ? (
              <div className="space-y-2 font-mono text-xs">
                <Metric label="Resonanz" value={`${cosmic.resonance_hz} Hz`} />
                <Metric label="Phase" value={`${cosmic.planetary_phase} · ${cosmic.moon_label}`} />
                <p className="break-all text-[10px] leading-relaxed text-muted-foreground">
                  {cosmic.seed_hash}
                </p>
              </div>
            ) : null
          }
        />
        <Column
          tag="Output"
          accentClass="text-flare"
          stages={OUTPUT_STAGES}
          active={active}
          footer={
            <div className="font-mono text-xs">
              <Metric label="Ledger-Einträge" value={String(ledger.length)} />
              <Metric label="Läufe gesamt" value={String(runs.length)} />
              {ledger.length > 0 && (
                <button
                  onClick={() => {
                    setLedger(clearLedger());
                    toast("Ledger geleert");
                  }}
                  className="mt-3 text-[11px] tracking-widest text-destructive uppercase hover:underline"
                >
                  Ledger leeren
                </button>
              )}
            </div>
          }
        />
      </section>

      {/* CONSOLE */}
      <section className="panel mt-6 p-5">
        <p className="label-mono">Bot-Konsole</p>
        <div className="mt-3 space-y-1 font-mono text-xs text-muted-foreground">
          {log.length === 0 ? (
            <p>Warte auf Button-Trigger …</p>
          ) : (
            log.map((l, i) => (
              <p key={`${l}-${i}`} className={i === 0 ? "text-signal" : undefined}>
                {l}
              </p>
            ))
          )}
        </div>
      </section>

      {/* MOSAIK GRAPH */}
      {asset && (
        <section className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label-mono">Mosaik-Cluster · Kleinste → Größte</p>
              <h2 className="mt-2 font-mono text-xl font-medium">{asset.asset_id}</h2>
              <p className="text-sm text-muted-foreground">
                {asset.category} · {asset.mosaik_cluster.length} Fragmente × {LAYERS.length} Layer ={" "}
                {asset.mosaik_cluster.length * LAYERS.length} Klone
              </p>
            </div>
            <span
              className={`rounded-full border px-3 py-1 font-mono text-xs tracking-widest uppercase ${RARITY_TONE[asset.rarity]}`}
            >
              {asset.rarity}
            </span>
          </div>

          <div className="panel mt-4 overflow-x-auto p-5">
            <div className="min-w-[720px]">
              <div className="mx-auto w-fit rounded-md border border-signal/50 bg-signal/10 px-5 py-3 text-center font-mono text-sm glow-signal">
                {asset.asset_id}
                <span className="ml-3 text-muted-foreground">
                  {asset.cosmic_metrics.frequency_hz} Hz
                </span>
              </div>
              <div className="mx-auto h-6 w-px bg-border" />
              <div
                className="grid gap-4"
                style={{
                  gridTemplateColumns: `repeat(${asset.mosaik_cluster.length}, minmax(0,1fr))`,
                }}
              >
                {asset.mosaik_cluster.map((node) => (
                  <div key={node.micro_id} className="rounded-md border border-border bg-card/60 p-3">
                    <p className="font-mono text-xs text-accent">{node.micro_id}</p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {node.fragment_hz} Hz
                    </p>
                    <div className="mt-3 space-y-1.5">
                      {node.layer_clones.map((clone) => (
                        <div
                          key={clone.node_id}
                          className="flex items-center justify-between rounded border border-border/70 bg-background/50 px-2 py-1 font-mono text-[10px]"
                        >
                          <span>{clone.layer}</span>
                          <span className="text-signal">{clone.state}</span>
                        </div>
                      ))}
                    </div>
                    <p className="mt-3 font-mono text-[10px] text-muted-foreground">
                      ↔ {node.cross_connection.sibling_link}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* RUN HISTORY */}
      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="label-mono">Lauf-Historie</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Alle bisherigen IPO-Mapping-Läufe mit Zeitstempel, Parametern und Ampel-Ergebnis.
            </p>
          </div>
          {runs.length > 0 && (
            <button
              onClick={() => {
                setRuns(clearRuns());
                setOpenRun(null);
                toast("Historie geleert");
              }}
              className="font-mono text-[11px] tracking-widest text-destructive uppercase hover:underline"
            >
              Historie leeren
            </button>
          )}
        </div>

        <div className="mt-4 space-y-2">
          {runs.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Noch keine Läufe aufgezeichnet. Der erste Knopfdruck legt den ersten Eintrag an.
            </p>
          )}
          {runs.map((entry) => {
            const signal = worstSignal(entry.statuses);
            const open = openRun === entry.run_id;
            return (
              <article key={entry.run_id} className="panel overflow-hidden">
                <button
                  onClick={() => setOpenRun(open ? null : entry.run_id)}
                  className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 p-4 text-left transition hover:bg-card/60"
                  aria-expanded={open}
                >
                  <Lamp signal={signal} />
                  <span className="font-mono text-xs">{formatRunTime(entry.started_at)}</span>
                  <span className="font-mono text-xs text-muted-foreground">{entry.run_id}</span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {entry.params.resonance_hz !== null ? `${entry.params.resonance_hz} Hz` : "— Hz"}
                    {entry.params.dice !== null ? ` · Würfel ${entry.params.dice}` : ""}
                  </span>
                  <span className="ml-auto font-mono text-[11px] tracking-widest uppercase">
                    <span className={SIGNAL_TEXT[signal]}>
                      {entry.outcome === "success"
                        ? "Erfolg"
                        : entry.outcome === "degraded"
                          ? "Eingeschränkt"
                          : "Fehlgeschlagen"}
                    </span>
                    <span className="ml-3 text-muted-foreground">{entry.duration_ms} ms</span>
                    <span className="ml-3 text-muted-foreground">{open ? "▲" : "▼"}</span>
                  </span>
                </button>

                {open && (
                  <div className="grid gap-5 border-t border-border p-4 md:grid-cols-2">
                    <div>
                      <p className="label-mono">Parameter</p>
                      <dl className="mt-2 space-y-1.5 font-mono text-xs">
                        <Metric
                          label="Koordinate"
                          value={`${entry.params.latitude} / ${entry.params.longitude}`}
                        />
                        <Metric label="Ort" value={entry.params.location_label} />
                        <Metric
                          label="Wetterquelle"
                          value={entry.params.weather_source === "live" ? "Open-Meteo live" : "Fallback"}
                        />
                        <Metric
                          label="Temperatur"
                          value={entry.params.temperature_2m !== null ? `${entry.params.temperature_2m} °C` : "—"}
                        />
                        <Metric
                          label="Luftdruck"
                          value={entry.params.surface_pressure !== null ? `${entry.params.surface_pressure} hPa` : "—"}
                        />
                        <Metric
                          label="Wind"
                          value={entry.params.wind_speed_10m !== null ? `${entry.params.wind_speed_10m} km/h` : "—"}
                        />
                        <Metric
                          label="Mondphase"
                          value={
                            entry.params.planetary_phase !== null
                              ? `${entry.params.planetary_phase} · ${entry.params.moon_label}`
                              : "—"
                          }
                        />
                        <Metric
                          label="Würfel / Splits"
                          value={
                            entry.params.dice !== null
                              ? `${entry.params.dice} / ${entry.params.split_count}`
                              : "—"
                          }
                        />
                        {entry.params.seed_hash && (
                          <p className="pt-1 break-all text-[10px] text-muted-foreground">
                            {entry.params.seed_hash}
                          </p>
                        )}
                      </dl>
                    </div>

                    <div>
                      <p className="label-mono">Ampel-Protokoll</p>
                      <ul className="mt-2 space-y-2">
                        {entry.statuses.map((s) => (
                          <li key={s.key} className="flex items-start gap-3">
                            <Lamp signal={s.signal} />
                            <div>
                              <p className="font-mono text-xs">{s.label}</p>
                              <p className={`text-xs ${SIGNAL_TEXT[s.signal]}`}>{s.message}</p>
                            </div>
                          </li>
                        ))}
                      </ul>
                      {entry.asset ? (
                        <p className="mt-4 font-mono text-xs text-muted-foreground">
                          {entry.asset.asset_id} · {entry.asset.name} · {entry.asset.clones} Klone
                        </p>
                      ) : (
                        <p className="mt-4 font-mono text-xs text-destructive">
                          Abbruch: {entry.error}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* LEDGER */}
      <section className="mt-10">
        <p className="label-mono">Settlement Ledger</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {ledger.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Noch keine Assets eingepflegt. Knopfdruck startet die Kette.
            </p>
          )}
          {ledger.map((entry) => (
            <article
              key={`${entry.asset_id}-${entry.generated_at}`}
              className="panel flex items-start justify-between gap-4 p-4"
            >
              <div>
                <p className="font-mono text-sm">{entry.asset_id}</p>
                <p className="mt-1 text-sm text-muted-foreground">{entry.name}</p>
                <p className="mt-2 font-mono text-[11px] text-muted-foreground">
                  {entry.cosmic_metrics.frequency_hz} Hz · Phase{" "}
                  {entry.cosmic_metrics.planetary_phase} · {entry.generated_at} UTC
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-widest uppercase ${RARITY_TONE[entry.rarity]}`}
              >
                {entry.rarity}
              </span>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right">{value}</span>
    </div>
  );
}

function Lamp({ signal }: { signal: Signal }) {
  const tone =
    signal === "green"
      ? "bg-chart-5 shadow-[0_0_12px_var(--color-chart-5)]"
      : signal === "yellow"
        ? "bg-flare shadow-[0_0_12px_var(--color-flare)]"
        : "bg-destructive shadow-[0_0_12px_var(--color-destructive)]";
  return <span className={`mt-0.5 inline-block size-3 shrink-0 rounded-full ${tone}`} aria-hidden />;
}

function TrafficLight({
  label,
  signal,
  message,
}: {
  label: string;
  signal: Signal | null;
  message: string;
}) {
  const lamps: Signal[] = ["red", "yellow", "green"];
  const tones: Record<Signal, string> = {
    red: "bg-destructive shadow-[0_0_16px_var(--color-destructive)]",
    yellow: "bg-flare shadow-[0_0_16px_var(--color-flare)]",
    green: "bg-chart-5 shadow-[0_0_16px_var(--color-chart-5)]",
  };
  return (
    <div
      className="flex gap-3 rounded-md border border-border bg-card/50 p-3"
      role="status"
      aria-label={`${label}: ${signal ? SIGNAL_LABEL[signal] : "unbekannt"} — ${message}`}
    >
      <div className="flex flex-col gap-1.5 rounded-md border border-border bg-background/70 p-1.5">
        {lamps.map((l) => (
          <span
            key={l}
            className={`size-3.5 rounded-full transition ${
              signal === l ? tones[l] : "bg-muted opacity-40"
            }`}
          />
        ))}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium">{label}</p>
        <p className={`mt-1 text-xs ${signal ? SIGNAL_TEXT[signal] : "text-muted-foreground"}`}>
          {message}
        </p>
      </div>
    </div>
  );
}

const PIPS: Record<number, [number, number][]> = {
  1: [[1, 1]],
  2: [
    [0, 0],
    [2, 2],
  ],
  3: [
    [0, 0],
    [1, 1],
    [2, 2],
  ],
  4: [
    [0, 0],
    [0, 2],
    [2, 0],
    [2, 2],
  ],
  5: [
    [0, 0],
    [0, 2],
    [1, 1],
    [2, 0],
    [2, 2],
  ],
  6: [
    [0, 0],
    [0, 2],
    [1, 0],
    [1, 2],
    [2, 0],
    [2, 2],
  ],
};

function Dice({ value, rolling }: { value: number | null; rolling: boolean }) {
  const pips = PIPS[value ?? 1] ?? PIPS[1]!;
  return (
    <div
      className={`grid size-20 grid-cols-3 grid-rows-3 gap-1 rounded-xl border border-signal/50 bg-card p-2.5 glow-signal ${
        rolling ? "dice-roll" : ""
      }`}
      role="img"
      aria-label={value ? `Würfel zeigt ${value}` : "Würfel bereit"}
    >
      {Array.from({ length: 9 }, (_, i) => {
        const row = Math.floor(i / 3);
        const col = i % 3;
        const on = pips.some(([r, c]) => r === row && c === col);
        return (
          <span
            key={i}
            className={`rounded-full ${on ? "bg-signal" : "bg-transparent"}`}
          />
        );
      })}
    </div>
  );
}

function Column({
  tag,
  accentClass,
  stages,
  active,
  footer,
}: {
  tag: string;
  accentClass: string;
  stages: Stage[];
  active: string | null;
  footer: React.ReactNode;
}) {
  return (
    <div className="panel flex flex-col p-5">
      <p className={`label-mono ${accentClass}`}>{tag}</p>
      <ol className="mt-4 flex-1 space-y-3">
        {stages.map((stage, i) => {
          const on = active === stage.key;
          return (
            <li
              key={stage.key}
              className={`rounded-md border p-3 transition ${
                on ? "border-signal bg-signal/10 glow-signal" : "border-border bg-card/50"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-muted-foreground">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-sm font-medium">{stage.title}</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{stage.detail}</p>
            </li>
          );
        })}
      </ol>
      {footer && <div className="mt-4 border-t border-border pt-4">{footer}</div>}
    </div>
  );
}
