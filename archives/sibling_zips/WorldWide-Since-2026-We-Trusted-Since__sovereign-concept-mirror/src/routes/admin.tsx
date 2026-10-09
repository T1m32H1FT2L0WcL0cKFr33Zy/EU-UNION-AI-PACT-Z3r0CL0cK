import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import type { Tables } from "@/integrations/supabase/types";
import {
  getAllSovereigntyRequests,
  getRequestStats,
  getRequestDetail,
} from "@/lib/admin.functions";
import {
  adminListInvites,
  adminApproveInvite,
  adminRejectInvite,
} from "@/lib/invite.functions";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Souveränitäts-Portal" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

type Request = Tables<"sovereignty_requests">;

type Stats = {
  total: number;
  statusDistribution: { sovereigntyMirrored: number; conceptualDivergence: number };
  aiActDistribution: Record<string, number>;
  avgScore: number;
  scoreDistribution: { high: number; medium: number; low: number };
};

function AdminPage() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requests, setRequests] = useState<Request[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<Request | null>(null);
  const [loading, setLoading] = useState(false);

  const loadAll = useServerFn(getAllSovereigntyRequests);
  const loadStats = useServerFn(getRequestStats);
  const loadDetail = useServerFn(getRequestDetail);
  const loadInvites = useServerFn(adminListInvites);
  const approveInvite = useServerFn(adminApproveInvite);
  const rejectInvite = useServerFn(adminRejectInvite);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const reqRes = await loadAll({ data: { password } });
      const statsRes = await loadStats({ data: { password } });
      setRequests(reqRes.requests);
      setStats(statsRes);
      setAuthed(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login fehlgeschlagen.");
    } finally {
      setLoading(false);
    }
  };

  const openDetail = async (id: string) => {
    setSelectedId(id);
    setLoading(true);
    try {
      const res = await loadDetail({ data: { password, id } });
      setDetail(res as Request);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Laden fehlgeschlagen.");
    } finally {
      setLoading(false);
    }
  };

  if (!authed) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 px-4 py-12 text-neutral-100">
        <div className="mx-auto max-w-md">
          <Link to="/" className="text-sm text-neutral-400 hover:text-neutral-200">
            ← zurück
          </Link>
          <h1 className="mt-6 text-2xl font-semibold">Admin-Anmeldung</h1>
          <p className="mt-2 text-sm text-neutral-400">
            Nur autorisierte Personen erhalten Einblick in die wissenschaftlichen Daten.
          </p>
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <label className="block text-sm">
              <span className="mb-1 block text-neutral-300">Admin-Passwort</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-neutral-800 bg-neutral-950/60 px-3 py-2 text-neutral-100 outline-none focus:border-neutral-500"
                placeholder="••••••••"
              />
            </label>
            {error && (
              <p className="text-sm text-red-300">{error}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-neutral-100 px-4 py-2 text-sm font-medium text-neutral-900 transition hover:bg-white disabled:opacity-40"
            >
              {loading ? "Prüfe…" : "Anmelden"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 px-4 py-10 text-neutral-100">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex items-center justify-between">
          <Link to="/" className="text-sm text-neutral-400 hover:text-neutral-200">
            ← zurück
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-xs uppercase tracking-widest text-neutral-500">
              Admin Panel
            </span>
            <button
              onClick={() => { setAuthed(false); setRequests([]); setStats(null); setDetail(null); setSelectedId(null); }}
              className="rounded-md border border-neutral-700 px-3 py-1.5 text-xs text-neutral-200 hover:bg-neutral-800"
            >
              Abmelden
            </button>
          </div>
        </header>

        {stats && (
          <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-4">
            <StatCard title="Gesamtanfragen" value={stats.total.toString()} />
            <StatCard title="Ø Score" value={stats.avgScore.toString()} />
            <StatCard title="Spiegelung" value={stats.statusDistribution.sovereigntyMirrored.toString()} />
            <StatCard title="Divergenz" value={stats.statusDistribution.conceptualDivergence.toString()} />
          </div>
        )}

        {stats && (
          <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/80 p-5">
              <h3 className="text-sm font-medium text-neutral-300">Score-Verteilung</h3>
              <div className="mt-4 space-y-2">
                <Bar label="High (≥70)" value={stats.scoreDistribution.high} total={stats.total} />
                <Bar label="Medium (50–69)" value={stats.scoreDistribution.medium} total={stats.total} />
                <Bar label="Low (<50)" value={stats.scoreDistribution.low} total={stats.total} />
              </div>
            </div>
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/80 p-5">
              <h3 className="text-sm font-medium text-neutral-300">EU AI Act–Klassen</h3>
              <div className="mt-4 space-y-2">
                {Object.entries(stats.aiActDistribution).sort((a, b) => b[1] - a[1]).map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between text-sm">
                    <span className="text-neutral-400">{k}</span>
                    <span className="text-neutral-200">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="md:col-span-1 rounded-2xl border border-neutral-800 bg-neutral-900/80 p-4">
            <h3 className="mb-3 text-sm font-medium text-neutral-300">Souveränitäts-Anfragen</h3>
            <div className="space-y-2">
              {requests.map((r) => (
                <button
                  key={r.id}
                  onClick={() => openDetail(r.id)}
                  className={`w-full rounded-md border px-3 py-2 text-left text-sm transition ${
                    selectedId === r.id ? "border-neutral-100 bg-neutral-800" : "border-neutral-800 bg-neutral-950/60 hover:border-neutral-700"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-neutral-200">{r.nachweis_id}</span>
                    <span className="text-xs text-neutral-500">{new Date(r.created_at).toLocaleDateString("de-DE")}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-xs text-neutral-400">Score {r.score}</span>
                    <StatusBadge status={r.divergence_status} />
                  </div>
                </button>
              ))}
              {requests.length === 0 && (
                <p className="text-xs text-neutral-500">Keine Einträge vorhanden.</p>
              )}
            </div>
          </div>

          <div className="md:col-span-2 rounded-2xl border border-neutral-800 bg-neutral-900/80 p-5">
            <h3 className="mb-3 text-sm font-medium text-neutral-300">Detailansicht</h3>
            {!detail ? (
              <p className="text-sm text-neutral-500">Wählt links einen Eintrag aus.</p>
            ) : (
              <DetailView data={detail} />
            )}
          </div>
        </div>

        <div className="mt-8">
          <h3 className="mb-4 text-sm font-medium text-neutral-300">Einladungs-Anfragen</h3>
          <InviteManager password={password} loadInvites={loadInvites} approveInvite={approveInvite} rejectInvite={rejectInvite} />
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900/80 p-5">
      <p className="text-xs uppercase tracking-widest text-neutral-500">{title}</p>
      <p className="mt-2 text-3xl font-semibold text-neutral-100">{value}</p>
    </div>
  );
}

function Bar({ label, value, total }: { label: string; value: number; total: number }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-28 text-neutral-400">{label}</span>
      <div className="h-2 flex-1 rounded-full bg-neutral-800">
        <div className="h-2 rounded-full bg-neutral-100" style={{ width: `${pct}%` }} />
      </div>
      <span className="w-16 text-right text-neutral-300">{value}</span>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const mirrored = status === "sovereignty-mirrored";
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
      mirrored ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-200"
    }`}>
      {mirrored ? "Mirrored" : "Divergenz"}
    </span>
  );
}

function DetailView({ data }: { data: Request }) {
  const company = (data.company ?? {}) as Record<string, unknown>;
  const mirror = (data.mirror ?? {}) as Record<string, unknown>;
  const coherence = (data.coherence ?? {}) as Record<string, unknown>;
  const eu = (data.eu_compliance ?? {}) as Record<string, unknown>;
  const pipeline = (data.pipeline ?? {}) as Record<string, unknown>;

  return (
    <div className="space-y-5 text-sm text-neutral-300">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <p className="text-xs uppercase tracking-widest text-neutral-500">Allgemein</p>
          <div className="mt-2 space-y-1">
            <p><span className="text-neutral-500">ID:</span> {data.nachweis_id}</p>
            <p><span className="text-neutral-500">Datum:</span> {new Date(data.created_at).toLocaleString("de-DE")}</p>
            <p><span className="text-neutral-500">Score:</span> {data.score}</p>
            <p><span className="text-neutral-500">Status:</span> {data.divergence_status}</p>
            <p><span className="text-neutral-500">Jokling:</span> {data.jokling_reaction ?? "—"}</p>
            <p><span className="text-neutral-500">Klingel:</span> {data.bell_acknowledged ? "ja" : "nein"}</p>
          </div>
        </div>
        <div>
          <p className="text-xs uppercase tracking-widest text-neutral-500">Unternehmen</p>
          <div className="mt-2 space-y-1">
            <p>{(company.legalName as string) ?? "—"}</p>
            <p>{(company.legalForm as string) ?? "—"}</p>
            <p>{(company.country as string) ?? "—"}</p>
            <p>{(company.registryId as string) ?? "—"}</p>
            <p>{(company.vatId as string) ?? "—"}</p>
            <p>{(company.website as string) ?? "—"}</p>
            <p>{(company.contactPerson as string) ?? "—"}</p>
            <p>{(company.contactEmail as string) ?? "—"}</p>
            <p>{(company.dpoContact as string) ?? "—"}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <p className="text-xs uppercase tracking-widest text-neutral-500">Konzept-Spiegelung</p>
          <p className="mt-2 text-neutral-200">{(mirror.constellationMirror as string) ?? "—"}</p>
          <p className="mt-2 text-neutral-400">{(mirror.sovereigntyViewpoint as string) ?? "—"}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-widest text-neutral-500">Kohalität</p>
          <p className="mt-2 text-neutral-200">{(coherence.jogIntegrity as string) ?? "—"}</p>
          <p className="mt-2 text-neutral-400">{(coherence.uReturnMechanism as string) ?? "—"}</p>
        </div>
      </div>

      <div>
        <p className="text-xs uppercase tracking-widest text-neutral-500">EU-Compliance</p>
        <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-3">
          <KV label="GDPR" value={(eu.gdpr ? "ja" : "nein") as string} />
          <KV label="AI Act" value={(eu.aiActClass as string) ?? "—"} />
          <KV label="DSA" value={(eu.dsaRole as string) ?? "—"} />
          <KV label="DMA Gatekeeper" value={(eu.dmaGatekeeper ? "ja" : "nein") as string} />
          <KV label="Data Act" value={(eu.dataActReady ? "ja" : "nein") as string} />
          <KV label="Ethics" value={((eu.ethicsCommitments as string[]) ?? []).length} />
        </div>
      </div>
    </div>
  );
}

function KV({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-md border border-neutral-800 bg-neutral-950/60 px-3 py-2">
      <p className="text-[10px] uppercase tracking-widest text-neutral-500">{label}</p>
      <p className="mt-1 text-sm text-neutral-200">{String(value)}</p>
    </div>
  );
}

function InviteManager({ password, loadInvites, approveInvite, rejectInvite }: { password: string; loadInvites: any; approveInvite: any; rejectInvite: any }) {
  const [invites, setInvites] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState<Record<string, string>>({});

  const loadInvitesFn = async () => {
    setLoading(true);
    try {
      const res = await loadInvites({ data: { password } });
      setInvites(res.invites);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    await approveInvite({ data: { password, id, notes: note[id] || "" } });
    await loadInvitesFn();
  };

  const handleReject = async (id: string) => {
    await rejectInvite({ data: { password, id, notes: note[id] || "" } });
    await loadInvitesFn();
  };

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900/80 p-4">
      <div className="mb-3 flex items-center justify-between">
        <button onClick={loadInvitesFn} disabled={loading} className="rounded-md border border-neutral-700 px-3 py-1.5 text-xs text-neutral-200 hover:bg-neutral-800 disabled:opacity-40">
          {loading ? "Lade..." : "Einladungen laden"}
        </button>
      </div>
      <div className="space-y-3">
        {invites.map((inv) => (
          <div key={inv.id} className="rounded-md border border-neutral-800 bg-neutral-950/60 p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-200">{inv.business_email}</p>
                <p className="text-xs text-neutral-500">{inv.company_name} · {inv.contact_person}</p>
                <p className="text-xs text-neutral-400">Status: {inv.status} | E-Mail verifiziert: {inv.email_verified ? "ja" : "nein"}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleApprove(inv.id)} className="rounded-md bg-emerald-500/20 px-3 py-1.5 text-xs text-emerald-300 hover:bg-emerald-500/30">Freigeben</button>
                <button onClick={() => handleReject(inv.id)} className="rounded-md bg-red-500/20 px-3 py-1.5 text-xs text-red-300 hover:bg-red-500/30">Ablehnen</button>
              </div>
            </div>
            <textarea
              value={note[inv.id] || ""}
              onChange={(e) => setNote((n) => ({ ...n, [inv.id]: e.target.value }))}
              placeholder="Admin-Notizen..."
              className="mt-2 w-full rounded-md border border-neutral-800 bg-neutral-950/40 px-2 py-1 text-xs text-neutral-300 outline-none focus:border-neutral-500"
            />
          </div>
        ))}
        {invites.length === 0 && !loading && (
          <p className="text-xs text-neutral-500">Keine Einladungs-Anfragen vorhanden.</p>
        )}
      </div>
    </div>
  );
}