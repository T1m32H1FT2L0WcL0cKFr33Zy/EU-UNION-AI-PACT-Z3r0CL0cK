import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Terminal, Lock, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  component: AuthPage,
});

const ADMIN_EMAIL = "admin@shinehealthcare.local";
const ADMIN_USERNAME = "ShineHealthCareAdmin";

function AuthPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState(ADMIN_USERNAME);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const email =
        username.trim().toLowerCase() === ADMIN_USERNAME.toLowerCase()
          ? ADMIN_EMAIL
          : username.trim();

      // Bootstrap idempotent (erzeugt Admin beim ersten Login)
      await fetch("/api/public/bootstrap-admin", { method: "POST" });

      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        toast.error(`Login fehlgeschlagen: ${error.message}`);
        setBusy(false);
        return;
      }
      toast.success("Zugang gewährt");
      navigate({ to: "/" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unbekannter Fehler");
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 font-mono">
      <div className="w-full max-w-md border border-white/10 bg-[#0A0A0A] p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="rounded-md bg-primary/20 p-2 border border-primary/30">
            <Terminal className="h-6 w-6 text-[#00E5FF]" />
          </div>
          <div>
            <h1 className="text-lg font-display font-black">SHINE_AI // Admin Access</h1>
            <p className="text-xs text-muted-foreground">restricted zone · authenticated only</p>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-xs text-muted-foreground uppercase">// username</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 w-full rounded-md bg-input border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              autoComplete="username"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground uppercase">// password</label>
            <div className="mt-1 relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md bg-input border border-border pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                autoComplete="current-password"
                required
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full flex items-center justify-center gap-2 rounded-md bg-primary text-primary-foreground py-2.5 font-bold uppercase tracking-wider hover:opacity-90 disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : ">"} authenticate
          </button>
          <p className="text-[10px] text-muted-foreground text-center pt-2">
            Nach erfolgreichem Login stehen Admin-Aktionen (manueller Crawl) im Portal zur Verfügung.
          </p>
        </form>
      </div>
    </div>
  );
}
