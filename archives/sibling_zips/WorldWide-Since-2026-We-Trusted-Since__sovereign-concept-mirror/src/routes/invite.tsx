import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { requestInvite, checkInviteStatus } from "@/lib/invite.functions";

export const Route = createFileRoute("/invite")({
  head: () => ({
    meta: [
      { title: "Einladung anfordern — Souveränitäts-Portal" },
      {
        name: "description",
        content: "Fordern Sie eine geschäftliche Einladung für das Souveränitäts-Portal an.",
      },
    ],
  }),
  component: InvitePage,
});

function InvitePage() {
  const [businessEmail, setBusinessEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ status: string; email_verified?: boolean; admin_approved?: boolean } | null>(null);

  const submitRequest = useServerFn(requestInvite);
  const checkStatus = useServerFn(checkInviteStatus);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const res = await submitRequest({ 
        data: { business_email: businessEmail, company_name: companyName, contact_person: contactPerson } 
      });
      setSuccess(res.message + " (Demo-Link: " + res.verificationLink + ")");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Anfrage fehlgeschlagen.");
    } finally {
      setLoading(false);
    }
  };

  const checkStatusFn = async () => {
    if (!businessEmail) return;
    try {
      const res = await checkStatus({ data: { email: businessEmail } });
      setStatus(res);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 px-4 py-12 text-neutral-100">
      <div className="mx-auto max-w-md">
        <Link to="/" className="text-sm text-neutral-400 hover:text-neutral-200">
          ← zurück
        </Link>
        <h1 className="mt-6 text-2xl font-semibold">Einladung anfordern</h1>
        <p className="mt-2 text-sm text-neutral-400">
          Fordern Sie eine geschäftliche Einladung für das Souveränitäts-Portal an. Nach E-Mail-Bestätigung und Admin-Freigabe erhalten Sie Zugang.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-sm">
            <span className="mb-1 block text-neutral-300">Geschäftliche E-Mail</span>
            <input
              type="email"
              value={businessEmail}
              onChange={(e) => setBusinessEmail(e.target.value)}
              onBlur={checkStatusFn}
              className="w-full rounded-md border border-neutral-800 bg-neutral-950/60 px-3 py-2 text-neutral-100 outline-none focus:border-neutral-500"
              placeholder="name@unternehmen.de"
              required
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-neutral-300">Unternehmen</span>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full rounded-md border border-neutral-800 bg-neutral-950/60 px-3 py-2 text-neutral-100 outline-none focus:border-neutral-500"
              placeholder="Muster GmbH"
              required
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-neutral-300">Verantwortliche Person</span>
            <input
              type="text"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              className="w-full rounded-md border border-neutral-800 bg-neutral-950/60 px-3 py-2 text-neutral-100 outline-none focus:border-neutral-500"
              placeholder="Max Mustermann"
              required
            />
          </label>

          {status && status.status !== "not_found" && (
            <div className="rounded-md border border-neutral-800 bg-neutral-950/40 p-3 text-xs text-neutral-300">
              <p>Status: <span className="font-medium">{status.status}</span></p>
              {status.email_verified && <p>E-Mail: verifiziert ✓</p>}
              {status.admin_approved && <p>Admin: freigegeben ✓</p>}
            </div>
          )}

          {error && (
            <p className="text-sm text-red-300">{error}</p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-neutral-100 px-4 py-2 text-sm font-medium text-neutral-900 transition hover:bg-white disabled:opacity-40"
          >
            {loading ? "Sende…" : "Einladung anfordern"}
          </button>
        </form>

        {success && (
          <div className="mt-6 rounded-md border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-300">
            {success}
          </div>
        )}

        <div className="mt-6">
          <Link to="/portal-login" className="text-sm text-neutral-400 hover:text-neutral-200">
            Bereits eingeladen? Zum Portal-Login →
          </Link>
        </div>
      </div>
    </div>
  );
}