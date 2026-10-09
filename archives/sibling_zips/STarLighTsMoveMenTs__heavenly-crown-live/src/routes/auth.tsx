import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { TriagonMark } from "@/components/triagon-logo";

export const Route = createFileRoute("/auth")({
  component: AuthPage,
  head: () => ({
    meta: [{ title: "Sign in · Triagon Transit" }],
  }),
});

const schema = z.object({ email: z.string().trim().email().max(255) });

function AuthPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({ email });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Invalid email");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: parsed.data.email,
      options: { emailRedirectTo: window.location.origin + "/admin" },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setSent(true);
    toast.success("Magic link sent — check your inbox.");
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SiteNav />
      <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-16">
        <Card className="panel w-full p-8">
          <div className="mb-6 flex flex-col items-center gap-3 text-center">
            <TriagonMark />
            <h1 className="text-xl font-semibold text-foreground glow-text">Triagon Transit Portal</h1>
            <p className="text-xs text-muted-foreground">
              Request-and-Verify: we email you a signed one-time link to activate your session.
            </p>
          </div>

          {sent ? (
            <div className="text-center text-sm text-muted-foreground">
              A verification link has been sent to <span className="text-foreground">{email}</span>.
              Click the link in the email to activate your session.
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">E-mail address</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@organisation.org"
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Sending link…" : "Send magic link"}
              </Button>
            </form>
          )}
        </Card>
      </main>
      <SiteFooter />
    </div>
  );
}