import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusPill } from "@/components/StatusPill";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useServerFn } from "@tanstack/react-start";
import { createNode, deleteNode, pingNode } from "@/server/nodes.functions";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { Plus, Radio, Trash2, ExternalLink } from "lucide-react";

export const Route = createFileRoute("/_authenticated/portal/nodes/")({
  head: () => ({ meta: [{ title: "HCOS // NODES" }] }),
  component: NodesList,
});

type Row = {
  id: string; name: string; endpoint_url: string; region: string | null; node_type: string | null;
  status: "online" | "offline" | "degraded" | "unknown"; last_seen_at: string | null; last_error: string | null;
};

function NodesList() {
  const { user } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: "", endpoint_url: "", auth_token: "", region: "", node_type: "",
    latitude: "", longitude: "", cpu_cores: "", gpu_count: "", mem_gb: "", storage_gb: "",
  });
  const create = useServerFn(createNode);
  const remove = useServerFn(deleteNode);
  const ping = useServerFn(pingNode);

  const load = async () => {
    const { data } = await supabase.from("nodes").select("id,name,endpoint_url,region,node_type,status,last_seen_at,last_error").order("created_at", { ascending: false });
    setRows((data ?? []) as Row[]);
  };

  useEffect(() => {
    load();
    const ch = supabase.channel("nodes-list").on("postgres_changes", { event: "*", schema: "public", table: "nodes" }, load).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [user?.id]);

  const numOrNull = (s: string) => s.trim() === "" ? null : Number(s);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await create({ data: {
        name: form.name, endpoint_url: form.endpoint_url, auth_token: form.auth_token,
        region: form.region, node_type: form.node_type,
        latitude: numOrNull(form.latitude), longitude: numOrNull(form.longitude),
        cpu_cores: numOrNull(form.cpu_cores) as number | null,
        gpu_count: numOrNull(form.gpu_count) as number | null,
        mem_gb: numOrNull(form.mem_gb), storage_gb: numOrNull(form.storage_gb),
      }});
      toast.success("Node registered");
      setOpen(false);
      setForm({ name: "", endpoint_url: "", auth_token: "", region: "", node_type: "",
        latitude: "", longitude: "", cpu_cores: "", gpu_count: "", mem_gb: "", storage_gb: "" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Create failed");
    } finally { setBusy(false); }
  };

  const onPing = async (id: string) => {
    try {
      const r = (await ping({ data: { id } })) as { ok: boolean; status?: string; latencyMs?: number; error?: string };
      if (r.ok) toast.success(`${String(r.status).toUpperCase()} · ${r.latencyMs}ms`);
      else toast.error(r.error ?? "Ping failed");
    } catch (err) { toast.error(err instanceof Error ? err.message : "Ping failed"); }
  };

  const onDelete = async (id: string, name: string) => {
    if (!confirm(`Delete node "${name}"?`)) return;
    try { await remove({ data: { id } }); toast.success("Deleted"); }
    catch (err) { toast.error(err instanceof Error ? err.message : "Delete failed"); }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-black neon-text-cyan tracking-wider" style={{ fontFamily: "Orbitron, sans-serif" }}>NODES</h1>
          <p className="text-xs text-muted-foreground tracking-widest">// register real HCOS endpoints — portal performs live HTTP calls</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="neon-glow-cyan"><Plus className="w-4 h-4 mr-1" />REGISTER_NODE</Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border">
            <DialogHeader><DialogTitle className="neon-text-cyan tracking-widest">REGISTER_NODE</DialogTitle></DialogHeader>
            <form onSubmit={onCreate} className="space-y-3">
              <div><Label>Name *</Label><Input required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div><Label>Endpoint URL * <span className="text-muted-foreground text-[10px]">(http/https, no trailing slash)</span></Label>
                <Input required type="url" maxLength={2048} placeholder="https://my-node.example.com" value={form.endpoint_url} onChange={(e) => setForm({ ...form, endpoint_url: e.target.value })} /></div>
              <div><Label>Bearer Token (optional)</Label>
                <Input type="password" maxLength={2048} value={form.auth_token} onChange={(e) => setForm({ ...form, auth_token: e.target.value })} />
                <p className="text-[10px] text-muted-foreground mt-1">// encrypted server-side, never exposed to browser</p></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Region</Label><Input maxLength={80} value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} /></div>
                <div><Label>Node Type</Label><Input maxLength={80} placeholder="hpc / edge / gpu" value={form.node_type} onChange={(e) => setForm({ ...form, node_type: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Latitude <span className="text-muted-foreground text-[10px]">(-90 to 90)</span></Label>
                  <Input type="number" step="any" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} placeholder="48.1351" /></div>
                <div><Label>Longitude <span className="text-muted-foreground text-[10px]">(-180 to 180)</span></Label>
                  <Input type="number" step="any" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} placeholder="11.5820" /></div>
              </div>
              <div className="grid grid-cols-4 gap-3">
                <div><Label className="text-[10px]">CPU cores</Label><Input type="number" min={0} value={form.cpu_cores} onChange={(e) => setForm({ ...form, cpu_cores: e.target.value })} /></div>
                <div><Label className="text-[10px]">GPU units</Label><Input type="number" min={0} value={form.gpu_count} onChange={(e) => setForm({ ...form, gpu_count: e.target.value })} /></div>
                <div><Label className="text-[10px]">RAM (GB)</Label><Input type="number" min={0} step="any" value={form.mem_gb} onChange={(e) => setForm({ ...form, mem_gb: e.target.value })} /></div>
                <div><Label className="text-[10px]">Storage (GB)</Label><Input type="number" min={0} step="any" value={form.storage_gb} onChange={(e) => setForm({ ...form, storage_gb: e.target.value })} /></div>
              </div>
              <Button type="submit" disabled={busy} className="w-full">{busy ? "..." : "REGISTER"}</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/30 text-[10px] uppercase tracking-widest text-muted-foreground">
            <tr><th className="text-left p-3">Name</th><th className="text-left p-3">Endpoint</th><th className="text-left p-3">Region</th><th className="text-left p-3">Status</th><th className="text-left p-3">Last Seen</th><th className="text-right p-3">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-xs text-muted-foreground">// no nodes registered yet</td></tr>}
            {rows.map((n) => (
              <tr key={n.id} className="hover:bg-muted/20">
                <td className="p-3"><Link to="/portal/nodes/$nodeId" params={{ nodeId: n.id }} className="neon-text-cyan hover:underline">{n.name}</Link>
                  {n.node_type && <div className="text-[10px] text-muted-foreground">{n.node_type}</div>}</td>
                <td className="p-3 font-mono text-xs truncate max-w-[280px]">{n.endpoint_url}</td>
                <td className="p-3 text-xs">{n.region || "—"}</td>
                <td className="p-3"><StatusPill status={n.status} />
                  {n.last_error && <div className="text-[10px] text-destructive mt-1 truncate max-w-[200px]">{n.last_error}</div>}</td>
                <td className="p-3 text-xs text-muted-foreground">{n.last_seen_at ? formatDistanceToNow(new Date(n.last_seen_at)) + " ago" : "never"}</td>
                <td className="p-3 text-right space-x-1">
                  <Button size="sm" variant="outline" onClick={() => onPing(n.id)}><Radio className="w-3 h-3" /></Button>
                  <Link to="/portal/nodes/$nodeId" params={{ nodeId: n.id }}><Button size="sm" variant="outline"><ExternalLink className="w-3 h-3" /></Button></Link>
                  <Button size="sm" variant="outline" onClick={() => onDelete(n.id, n.name)}><Trash2 className="w-3 h-3" /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
