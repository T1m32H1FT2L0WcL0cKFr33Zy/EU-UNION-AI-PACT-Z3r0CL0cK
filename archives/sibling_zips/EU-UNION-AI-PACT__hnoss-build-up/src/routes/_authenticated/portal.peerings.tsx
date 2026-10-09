import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useServerFn } from "@tanstack/react-start";
import { createPeering, deletePeering, testPeering } from "@/server/peerings.functions";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { Plus, Trash2, Activity } from "lucide-react";

export const Route = createFileRoute("/_authenticated/portal/peerings")({
  head: () => ({ meta: [{ title: "HCOS // PEERINGS" }] }),
  component: Peerings,
});

type Node = { id: string; name: string };
type Peering = { id: string; source_node_id: string; target_node_id: string; last_latency_ms: number | null; last_tested_at: string | null; last_error: string | null };

function Peerings() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [rows, setRows] = useState<Peering[]>([]);
  const [open, setOpen] = useState(false);
  const [src, setSrc] = useState("");
  const [tgt, setTgt] = useState("");
  const [busy, setBusy] = useState(false);
  const create = useServerFn(createPeering);
  const remove = useServerFn(deletePeering);
  const test = useServerFn(testPeering);

  const load = async () => {
    const [n, p] = await Promise.all([
      supabase.from("nodes").select("id,name").order("name"),
      supabase.from("peerings").select("*").order("created_at", { ascending: false }),
    ]);
    setNodes((n.data ?? []) as Node[]);
    setRows((p.data ?? []) as Peering[]);
  };
  useEffect(() => { load(); }, []);

  const nodeName = (id: string) => nodes.find((n) => n.id === id)?.name ?? "?";

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!src || !tgt || src === tgt) return toast.error("Pick two distinct nodes");
    setBusy(true);
    try { await create({ data: { source_node_id: src, target_node_id: tgt } }); toast.success("Peering created"); setOpen(false); setSrc(""); setTgt(""); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
    finally { setBusy(false); }
  };

  const onTest = async (id: string) => {
    try { const r = await test({ data: { id } }); if (r.ok) toast.success(`${r.latencyMs}ms`); else toast.error(r.error || "Failed"); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  };
  const onDelete = async (id: string) => { if (!confirm("Delete peering?")) return; await remove({ data: { id } }); load(); };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-black neon-text-cyan tracking-wider" style={{ fontFamily: "Orbitron, sans-serif" }}>PEERINGS</h1>
          <p className="text-xs text-muted-foreground tracking-widest">// real round-trip latency between two of your nodes</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button disabled={nodes.length < 2}><Plus className="w-4 h-4 mr-1" />NEW_PEERING</Button></DialogTrigger>
          <DialogContent className="bg-card">
            <DialogHeader><DialogTitle className="neon-text-cyan">CREATE_PEERING</DialogTitle></DialogHeader>
            <form onSubmit={onCreate} className="space-y-3">
              <div><Label>Source</Label>
                <Select value={src} onValueChange={setSrc}><SelectTrigger><SelectValue placeholder="select source" /></SelectTrigger>
                  <SelectContent>{nodes.map((n) => <SelectItem key={n.id} value={n.id}>{n.name}</SelectItem>)}</SelectContent></Select></div>
              <div><Label>Target</Label>
                <Select value={tgt} onValueChange={setTgt}><SelectTrigger><SelectValue placeholder="select target" /></SelectTrigger>
                  <SelectContent>{nodes.filter((n) => n.id !== src).map((n) => <SelectItem key={n.id} value={n.id}>{n.name}</SelectItem>)}</SelectContent></Select></div>
              <Button type="submit" disabled={busy} className="w-full">{busy ? "..." : "CREATE"}</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {nodes.length < 2 && <div className="text-xs text-muted-foreground">// register at least 2 nodes to create peerings</div>}

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/30 text-[10px] uppercase tracking-widest text-muted-foreground">
            <tr><th className="text-left p-3">Source</th><th className="text-left p-3">Target</th><th className="text-left p-3">Latency</th><th className="text-left p-3">Tested</th><th className="text-right p-3">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-xs text-muted-foreground">// no peerings configured</td></tr>}
            {rows.map((p) => (
              <tr key={p.id} className="hover:bg-muted/20">
                <td className="p-3 neon-text-cyan">{nodeName(p.source_node_id)}</td>
                <td className="p-3 neon-text-magenta">{nodeName(p.target_node_id)}</td>
                <td className="p-3">{p.last_latency_ms == null ? <span className="text-muted-foreground text-xs">NO_DATA</span> : <span className="font-mono">{p.last_latency_ms}ms</span>}
                  {p.last_error && <div className="text-[10px] text-destructive">{p.last_error}</div>}</td>
                <td className="p-3 text-xs text-muted-foreground">{p.last_tested_at ? formatDistanceToNow(new Date(p.last_tested_at)) + " ago" : "never"}</td>
                <td className="p-3 text-right space-x-1">
                  <Button size="sm" variant="outline" onClick={() => onTest(p.id)}><Activity className="w-3 h-3" /></Button>
                  <Button size="sm" variant="outline" onClick={() => onDelete(p.id)}><Trash2 className="w-3 h-3" /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
