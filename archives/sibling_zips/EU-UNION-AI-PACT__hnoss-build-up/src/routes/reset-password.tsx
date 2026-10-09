import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "HCOS // RESET_KEY" }] }),
  component: ResetPage,
});

function ResetPage() {
  const nav = useNavigate();
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 8) return toast.error("Min 8 chars");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Access key updated");
    nav({ to: "/portal" });
  };
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <form onSubmit={onSubmit} className="w-full max-w-md bg-card border neon-border rounded-lg p-6 space-y-4">
        <h1 className="text-2xl neon-text-cyan font-bold">RESET_ACCESS_KEY</h1>
        <div className="space-y-2">
          <Label htmlFor="pw">New access key</Label>
          <Input id="pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} maxLength={200} />
        </div>
        <Button type="submit" disabled={busy} className="w-full">{busy ? "..." : "UPDATE_KEY"}</Button>
      </form>
    </div>
  );
}
