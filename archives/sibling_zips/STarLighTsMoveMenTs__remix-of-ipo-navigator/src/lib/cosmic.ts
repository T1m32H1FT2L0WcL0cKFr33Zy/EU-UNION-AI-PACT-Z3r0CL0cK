/**
 * Kosmisch-Meteorologische Asset-Generierung (IPO-Mapping)
 * INPUT   -> Geolocation + Wetter + planetarische Phase
 * PROCESS -> SHA-256 Frequenz-Resonanz -> Asset -> Mosaik Split/Clone Bot
 * OUTPUT  -> Settlement Ledger Injektion
 */

import { z } from "zod";

export const DEFAULT_LOCATION = { latitude: 51.9351, longitude: 8.8753, label: "Detmold, DE" };

export type Weather = {
  temperature_2m: number;
  relative_humidity_2m: number;
  wind_speed_10m: number;
  surface_pressure: number;
  source: "live" | "fallback";
};

export type Cosmic = {
  timestamp: string;
  iso: string;
  planetary_phase: number;
  moon_label: string;
  resonance_hz: number;
  seed_hash: string;
  /** Kosmischer Würfel (1–6) — bestimmt die Anzahl der Micro-Fragmente. */
  dice: number;
};

export type LayerClone = {
  node_id: string;
  layer: string;
  state: string;
  origin_micro: string;
};

export type MosaikNode = {
  micro_id: string;
  fragment_hz: number;
  layer_clones: LayerClone[];
  cross_connection: { parent_macro: string; sibling_link: string };
};

export type Asset = {
  asset_id: string;
  name: string;
  category: string;
  rarity: Rarity;
  cosmic_metrics: {
    frequency_hz: number;
    planetary_phase: number;
    temperature_sync: number;
    pressure_sync: number;
  };
  geolocation: { latitude: number; longitude: number };
  generated_at: string;
  status: string;
  mosaik_cluster: MosaikNode[];
};

export type Rarity = "Common" | "Uncommon" | "Rare" | "Epic" | "Legendary";

export const LAYERS = ["L1-Data", "L2-Network", "L3-Compute", "L4-Settlement"];

const ASSET_TYPES = [
  "Quanten-Energieknoten",
  "Atmosphärischer Extraktor",
  "Resonanz-Schildgitter",
  "Daten-Token-Tresor",
  "Synthetische Bio-Matrix",
];

const RARITIES: { r: Rarity; w: number }[] = [
  { r: "Common", w: 55 },
  { r: "Uncommon", w: 28 },
  { r: "Rare", w: 12 },
  { r: "Epic", w: 4 },
  { r: "Legendary", w: 1 },
];

/** Ampel-Status einer Datenquelle. */
export type Signal = "green" | "yellow" | "red";

export type ChannelStatus = {
  key: "geo" | "weather" | "moon";
  label: string;
  signal: Signal;
  message: string;
};

export const weatherSchema = z.object({
  temperature_2m: z.number().finite({ message: "Temperatur ist kein gültiger Zahlenwert" }).min(-90).max(70),
  relative_humidity_2m: z.number().finite().min(0).max(100),
  wind_speed_10m: z.number().finite().min(0).max(500),
  surface_pressure: z.number().finite().min(800).max(1120),
});

export const coordsSchema = z.object({
  latitude: z
    .number({ invalid_type_error: "Breitengrad muss eine Zahl sein" })
    .finite({ message: "Breitengrad ist ungültig" })
    .min(-90, { message: "Breitengrad muss zwischen -90 und 90 liegen" })
    .max(90, { message: "Breitengrad muss zwischen -90 und 90 liegen" }),
  longitude: z
    .number({ invalid_type_error: "Längengrad muss eine Zahl sein" })
    .finite({ message: "Längengrad ist ungültig" })
    .min(-180, { message: "Längengrad muss zwischen -180 und 180 liegen" })
    .max(180, { message: "Längengrad muss zwischen -180 und 180 liegen" }),
});

export function validateCoords(lat: number, lon: number): ChannelStatus {
  const parsed = coordsSchema.safeParse({ latitude: lat, longitude: lon });
  if (!parsed.success) {
    return {
      key: "geo",
      label: "Geolocation",
      signal: "red",
      message: parsed.error.issues[0]?.message ?? "Koordinaten ungültig",
    };
  }
  return {
    key: "geo",
    label: "Geolocation",
    signal: "green",
    message: `Koordinate ${lat} / ${lon} validiert`,
  };
}

export const FALLBACK_WEATHER: Weather = {
  temperature_2m: 12.5,
  relative_humidity_2m: 65,
  wind_speed_10m: 4.2,
  surface_pressure: 1015.0,
  source: "fallback",
};

export async function fetchEnvironmentalData(
  lat: number,
  lon: number,
): Promise<{ weather: Weather; status: ChannelStatus }> {
  const label = "Open-Meteo";
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,surface_pressure`;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) {
      return {
        weather: FALLBACK_WEATHER,
        status: {
          key: "weather",
          label,
          signal: "yellow",
          message: `Wetterdienst antwortete mit HTTP ${res.status} — Fallback-Werte aktiv`,
        },
      };
    }

    const json = (await res.json()) as { current?: unknown };
    const parsed = weatherSchema.safeParse(json.current);
    if (!parsed.success) {
      return {
        weather: FALLBACK_WEATHER,
        status: {
          key: "weather",
          label,
          signal: "yellow",
          message: `Messwerte unplausibel (${parsed.error.issues[0]?.path.join(".") || "current"}) — Fallback-Werte aktiv`,
        },
      };
    }

    return {
      weather: { ...parsed.data, source: "live" },
      status: {
        key: "weather",
        label,
        signal: "green",
        message: `Live-Messwerte validiert · ${parsed.data.temperature_2m} °C / ${parsed.data.surface_pressure} hPa`,
      },
    };
  } catch (err) {
    const aborted = err instanceof DOMException && err.name === "AbortError";
    return {
      weather: FALLBACK_WEATHER,
      status: {
        key: "weather",
        label,
        signal: "red",
        message: aborted
          ? "Zeitüberschreitung (8 s) beim Wetterdienst — Fallback-Werte aktiv"
          : "Keine Verbindung zum Wetterdienst — Fallback-Werte aktiv",
      },
    };
  }
}

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function moonLabel(phase: number): string {
  const names = [
    "Neumond",
    "Zunehmende Sichel",
    "Erstes Viertel",
    "Zunehmender Mond",
    "Vollmond",
    "Abnehmender Mond",
    "Letztes Viertel",
    "Abnehmende Sichel",
  ];
  return names[Math.floor(phase * 8) % 8]!;
}

export async function calculateCosmicResonance(
  weather: Weather,
  lat: number,
  lon: number,
): Promise<{ cosmic: Cosmic | null; status: ChannelStatus }> {
  const label = "Planetarischer Zyklus";
  try {
    const now = new Date();
    if (Number.isNaN(now.getTime())) throw new Error("Systemzeit ungültig");
    const p = (n: number) => String(n).padStart(2, "0");
    const timestamp = `${now.getUTCFullYear()}-${p(now.getUTCMonth() + 1)}-${p(now.getUTCDate())}-${p(now.getUTCHours())}-${p(now.getUTCMinutes())}-${p(now.getUTCSeconds())}`;

    const start = Date.UTC(now.getUTCFullYear(), 0, 0);
    const dayOfYear = Math.floor((now.getTime() - start) / 86400000);
    const planetary = (dayOfYear % 29.53) / 29.53;

    if (!Number.isFinite(planetary) || planetary < 0 || planetary >= 1) {
      throw new Error("Mondphase außerhalb des gültigen Bereichs (0–1)");
    }
    if (typeof crypto === "undefined" || !crypto.subtle) {
      throw new Error("Web Crypto (SHA-256) in dieser Umgebung nicht verfügbar");
    }

    const raw = `${timestamp}-${lat}-${lon}-${weather.temperature_2m}-${weather.surface_pressure}-${planetary}`;
    const hex = await sha256Hex(raw);
    const resonance = (parseInt(hex.slice(0, 8), 16) % 999999) / 100;
    if (!Number.isFinite(resonance)) throw new Error("Resonanzwert konnte nicht berechnet werden");

    const dice = (parseInt(hex.slice(8, 12), 16) % 6) + 1;

    return {
      cosmic: {
        timestamp,
        iso: now.toISOString(),
        planetary_phase: Number(planetary.toFixed(4)),
        moon_label: moonLabel(planetary),
        resonance_hz: Number(resonance.toFixed(2)),
        seed_hash: hex,
        dice,
      },
      status: {
        key: "moon",
        label,
        signal: weather.source === "live" ? "green" : "yellow",
        message:
          weather.source === "live"
            ? `Mondphase ${moonLabel(planetary)} · Resonanz aus validierten Live-Werten`
            : `Mondphase ${moonLabel(planetary)} · Resonanz aus Fallback-Werten (eingeschränkte Aussagekraft)`,
      },
    };
  } catch (err) {
    return {
      cosmic: null,
      status: {
        key: "moon",
        label,
        signal: "red",
        message: err instanceof Error ? err.message : "Mondphase konnte nicht berechnet werden",
      },
    };
  }
}

/** Deterministischer PRNG (mulberry32) — seeded aus dem Resonanz-Hash. */
function seeded(seedHash: string) {
  let a = parseInt(seedHash.slice(0, 8), 16) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateSettlementAsset(
  cosmic: Cosmic,
  weather: Weather,
  lat: number,
  lon: number,
  splitCount = 3,
): Asset {
  const rnd = seeded(cosmic.seed_hash);
  const category = ASSET_TYPES[Math.floor(rnd() * ASSET_TYPES.length)]!;

  const total = RARITIES.reduce((s, x) => s + x.w, 0);
  let roll = rnd() * total;
  let rarity: Rarity = "Common";
  for (const { r, w } of RARITIES) {
    roll -= w;
    if (roll <= 0) {
      rarity = r;
      break;
    }
  }

  const asset_id = `MACRO-${cosmic.seed_hash.slice(0, 8).toUpperCase()}`;

  // SPLIT -> CLONE -> CROSS-CONNECT (Mosaik Split Clone Bot)
  const fragments = Array.from({ length: splitCount }, (_, i) => ({
    micro_id: `MICRO-${asset_id.slice(-4)}-${i + 1}`,
    fragment_hz: Number((cosmic.resonance_hz / (i + 2)).toFixed(3)),
  }));

  const cluster: MosaikNode[] = fragments.map((frag, i) => ({
    ...frag,
    layer_clones: LAYERS.map((layer) => ({
      node_id: `CLONE-${layer}-${frag.micro_id}`,
      layer,
      state: "Active Sync",
      origin_micro: frag.micro_id,
    })),
    cross_connection: {
      parent_macro: asset_id,
      sibling_link: fragments[(i + 1) % fragments.length]!.micro_id,
    },
  }));

  return {
    asset_id,
    name: `${rarity} ${category}`,
    category,
    rarity,
    cosmic_metrics: {
      frequency_hz: cosmic.resonance_hz,
      planetary_phase: cosmic.planetary_phase,
      temperature_sync: weather.temperature_2m,
      pressure_sync: weather.surface_pressure,
    },
    geolocation: { latitude: lat, longitude: lon },
    generated_at: cosmic.timestamp,
    status: "Injected & Active",
    mosaik_cluster: cluster,
  };
}

const LEDGER_KEY = "mosaik_settlement_ledger";

export function loadLedger(): Asset[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(LEDGER_KEY) ?? "[]") as Asset[];
  } catch {
    return [];
  }
}

export function injectToSettlement(asset: Asset): Asset[] {
  const ledger = [asset, ...loadLedger()].slice(0, 50);
  window.localStorage.setItem(LEDGER_KEY, JSON.stringify(ledger));
  return ledger;
}

export function clearLedger(): Asset[] {
  window.localStorage.removeItem(LEDGER_KEY);
  return [];
}

/* ------------------------------------------------------------------ */
/* Lauf-Historie (IPO-Runs mit Zeitstempel, Parametern und Ampel)      */
/* ------------------------------------------------------------------ */

export type RunRecord = {
  run_id: string;
  started_at: string; // ISO
  duration_ms: number;
  outcome: "success" | "degraded" | "failed";
  statuses: ChannelStatus[];
  params: {
    latitude: number;
    longitude: number;
    location_label: string;
    weather_source: Weather["source"];
    temperature_2m: number | null;
    surface_pressure: number | null;
    wind_speed_10m: number | null;
    relative_humidity_2m: number | null;
    planetary_phase: number | null;
    moon_label: string | null;
    resonance_hz: number | null;
    dice: number | null;
    split_count: number | null;
    seed_hash: string | null;
  };
  asset: { asset_id: string; name: string; rarity: Rarity; clones: number } | null;
  error: string | null;
};

const RUNS_KEY = "mosaik_run_history";

export function worstSignal(statuses: ChannelStatus[]): Signal {
  if (statuses.some((s) => s.signal === "red")) return "red";
  if (statuses.some((s) => s.signal === "yellow")) return "yellow";
  return "green";
}

export function loadRuns(): RunRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(RUNS_KEY) ?? "[]") as unknown;
    return Array.isArray(parsed) ? (parsed as RunRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveRun(run: RunRecord): RunRecord[] {
  const runs = [run, ...loadRuns()].slice(0, 100);
  try {
    window.localStorage.setItem(RUNS_KEY, JSON.stringify(runs));
  } catch {
    /* Speicher voll oder blockiert — Historie bleibt in-memory */
  }
  return runs;
}

export function clearRuns(): RunRecord[] {
  try {
    window.localStorage.removeItem(RUNS_KEY);
  } catch {
    /* ignore */
  }
  return [];
}

export function formatRunTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "unbekannt";
  return d.toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "medium" });
}
