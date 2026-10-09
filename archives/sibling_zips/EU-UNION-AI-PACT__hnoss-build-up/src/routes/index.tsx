import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "HCOS // ACCESS_CONSOLE" }] }),
  component: AuthScreen,
});

const schema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(200),
});

function AuthScreen() {
  const nav = useNavigate();
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) nav({ to: "/portal" });
  }, [user, loading, nav]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({ email, password });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: parsed.data.email,
          password: parsed.data.password,
          options: { emailRedirectTo: `${window.location.origin}/portal` },
        });
        if (error) throw error;
        toast.success("Operator registered. You may now log in.");
        setMode("login");
      } else {
        const { error } = await supabase.auth.signInWithPassword(parsed.data);
        if (error) throw error;
        toast.success("Access granted.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Auth failed");
    } finally {
      setBusy(false);
    }
  };

  const onForgot = async () => {
    if (!email) return toast.error("Enter your email first");
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) toast.error(error.message);
    else toast.success("Reset link sent if account exists");
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 scanlines overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-[oklch(0.15_0.05_300/0.3)] to-transparent pointer-events-none" />
      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-xs tracking-[0.4em] text-muted-foreground mb-2">// HUMAN-COSMIC OPERATING SYSTEM</div>
          <h1 className="text-5xl font-black neon-text-cyan" style={{ fontFamily: "Orbitron, sans-serif" }}>HCOS</h1>
          <div className="text-xs tracking-widest neon-text-magenta mt-1">⟨ POWERED BY HNOSS ⟩</div>
        </div>

        <form onSubmit={onSubmit} className="bg-card border neon-border rounded-lg p-6 space-y-4 neon-glow-cyan">
          <div className="flex gap-2 text-xs uppercase tracking-wider">
            <button type="button" onClick={() => setMode("login")}
              className={`flex-1 py-2 rounded ${mode === "login" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
              Login
            </button>
            <button type="button" onClick={() => setMode("signup")}
              className={`flex-1 py-2 rounded ${mode === "signup" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
              Register
            </button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs uppercase tracking-wider">Operator Email</Label>
            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              autoComplete="email" maxLength={255} className="font-mono" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-xs uppercase tracking-wider">Access Key</Label>
            <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "login" ? "current-password" : "new-password"} maxLength={200} className="font-mono" />
            <p className="text-[10px] text-muted-foreground">// min 8 chars</p>
          </div>

          <Button type="submit" disabled={busy} className="w-full neon-glow-cyan">
            {busy ? "PROCESSING..." : mode === "login" ? "JACK IN" : "REGISTER OPERATOR"}
          </Button>

          {mode === "login" && (
            <button type="button" onClick={onForgot} className="w-full text-xs text-muted-foreground hover:neon-text-cyan transition">
              forgot_access_key.exe
            </button>
          )}
        </form>

        <p className="text-center text-[10px] text-muted-foreground mt-6 tracking-widest">
          // REAL CONNECTIONS · REAL DATA · NO PLACEHOLDERS
        </p>
      </div>
    </div>
  );
}
