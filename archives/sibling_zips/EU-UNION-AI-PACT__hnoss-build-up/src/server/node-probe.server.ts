// Server-only: real HTTP calls to registered HCOS nodes.
export type ProbeResult =
  | { ok: true; status: "online" | "degraded"; latencyMs: number; body: unknown }
  | { ok: false; status: "offline"; latencyMs: number; error: string };

const TIMEOUT_MS = 8000;

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
}

export async function probeHealth(endpoint: string, token: string): Promise<ProbeResult> {
  const url = endpoint.replace(/\/+$/, "") + "/health";
  const headers: Record<string, string> = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const start = Date.now();
  try {
    const res = await fetchWithTimeout(url, { method: "GET", headers });
    const latencyMs = Date.now() - start;
    let body: unknown = null;
    try { body = await res.json(); } catch { body = await res.text().catch(() => null); }
    if (!res.ok) {
      return { ok: false, status: "offline", latencyMs, error: `HTTP ${res.status}` };
    }
    const status = latencyMs > 2500 ? "degraded" : "online";
    return { ok: true, status, latencyMs, body };
  } catch (e) {
    return { ok: false, status: "offline", latencyMs: Date.now() - start, error: e instanceof Error ? e.message : String(e) };
  }
}

export type MetricsResult =
  | {
      ok: true;
      capturedAt: string;
      cpu_pct: number | null;
      mem_pct: number | null;
      gpu_pct: number | null;
      storage_pct: number | null;
      throughput_mbps: number | null;
      raw: unknown;
    }
  | { ok: false; error: string };

function num(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v);
  return null;
}

export async function probeMetrics(endpoint: string, token: string): Promise<MetricsResult> {
  const url = endpoint.replace(/\/+$/, "") + "/metrics";
  const headers: Record<string, string> = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    const res = await fetchWithTimeout(url, { method: "GET", headers });
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
    const data = await res.json().catch(() => null);
    if (!data || typeof data !== "object") return { ok: false, error: "Invalid JSON" };
    const d = data as Record<string, unknown>;
    return {
      ok: true,
      capturedAt: new Date().toISOString(),
      cpu_pct: num(d.cpu_pct),
      mem_pct: num(d.mem_pct),
      gpu_pct: num(d.gpu_pct),
      storage_pct: num(d.storage_pct),
      throughput_mbps: num(d.throughput_mbps),
      raw: data,
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}
