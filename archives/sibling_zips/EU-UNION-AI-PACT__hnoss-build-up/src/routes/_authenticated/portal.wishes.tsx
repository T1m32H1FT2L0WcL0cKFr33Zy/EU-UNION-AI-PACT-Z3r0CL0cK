import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createWish, updateWishStatus, deleteWish } from "@/server/wishes.functions";
import { Sparkles, Trash2, CheckCircle2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/portal/wishes")({
  head: () => ({ meta: [{ title: "HCOS // AETHER_MANIFEST" }] }),
  component: Wishes,
});

const ARCHETYPES = [
  { v: "sumerian", label: "Sumerian", glyph: "𒀭", desc: "Genesis · word as creation" },
  { v: "polynesian", label: "Polynesian", glyph: "꩜", desc: "Ocean current · ancestral memory" },
  { v: "yoruba", label: "Yoruba", glyph: "ӂ", desc: "Orisha · destiny path" },
  { v: "inca", label: "Inca", glyph: "✺", desc: "Sun mandala · cosmic order" },
  { v: "shinto", label: "Shinto", glyph: "鳥", desc: "Kami · sacred breath" },
  { v: "nordic", label: "Nordic", glyph: "ᚠ", desc: "Rune · binding will" },
  { v: "egyptian", label: "Egyptian", glyph: "𓂀", desc: "Eye · seeing through veil" },
  { v: "other", label: "Other", glyph: "✶", desc: "Unbound archetype" },
] as const;

type Wish = {
  id: string; title: string; content: string;
  archetype: typeof ARCHETYPES[number]["v"];
  status: "manifesting" | "active" | "fulfilled" | "archived";
  intensity: number; created_at: string; fulfilled_at: string | null;
};

function Wishes() {
  const { user } = useAuth();
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [archetype, setArchetype] = useState<typeof ARCHETYPES[number]["v"]>("sumerian");
  const [intensity, setIntensity] = useState(3);
  const [busy, setBusy] = useState(false);

  const create = useServerFn(createWish);
  const setStatus = useServerFn(updateWishStatus);
  const remove = useServerFn(deleteWish);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const { data } = await supabase
        .from("wish_archive")
        .select("*")
        .order("created_at", { ascending: false });
      setWishes((data ?? []) as Wish[]);
    };
    load();
    const ch = supabase.channel("wishes")
      .on("postgres_changes", { event: "*", schema: "public", table: "wish_archive" }, load)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [user?.id]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setBusy(true);
    try {
      await create({ data: { title, content, archetype, intensity } });
      setTitle(""); setContent(""); setIntensity(3);
      toast.success("Wish manifested into the Aether");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally { setBusy(false); }
  };

  const matrix = useMemo(() => {
    const m: Record<string, number> = {};
    for (const a of ARCHETYPES) m[a.v] = 0;
    for (const w of wishes) m[w.archetype] = (m[w.archetype] ?? 0) + 1;
    return m;
  }, [wishes]);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-black neon-text-magenta tracking-wider" style={{ fontFamily: "Orbitron, sans-serif" }}>AETHER_MANIFEST</h1>
        <p className="text-xs text-muted-foreground tracking-widest">// the wish archive — every intention persisted, every archetype counted</p>
      </div>

      <div className="bg-card border border-border rounded-lg p-4">
        <div className="text-xs tracking-widest neon-text-cyan mb-3">// GLOBAL ARCHETYPE MATRIX</div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2">
          {ARCHETYPES.map((a) => (
            <div key={a.v} className="border border-border rounded p-2 text-center">
              <div className="text-2xl neon-text-magenta">{a.glyph}</div>
              <div className="text-[10px] tracking-widest text-muted-foreground">{a.label.toUpperCase()}</div>
              <div className="text-lg font-black neon-text-cyan">{matrix[a.v]}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <form onSubmit={submit} className="bg-card border neon-border rounded-lg p-4 space-y-3">
          <div className="text-xs tracking-widest neon-text-cyan">// MANIFEST_NEW</div>
          <div className="space-y-1">
            <Label className="text-[10px] tracking-widest">TITLE</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required />
          </div>
          <div className="space-y-1">
            <Label className="text-[10px] tracking-widest">CONTENT / INTENTION</Label>
            <Textarea value={content} onChange={(e) => setContent(e.target.value)} maxLength={4000} rows={5} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-[10px] tracking-widest">ARCHETYPE</Label>
              <Select value={archetype} onValueChange={(v) => setArchetype(v as typeof archetype)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ARCHETYPES.map((a) => (
                    <SelectItem key={a.v} value={a.v}>{a.glyph}  {a.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="text-[10px] text-muted-foreground">{ARCHETYPES.find(a=>a.v===archetype)?.desc}</div>
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] tracking-widest">INTENSITY (1–7)</Label>
              <Input type="number" min={1} max={7} value={intensity} onChange={(e) => setIntensity(Math.max(1, Math.min(7, Number(e.target.value) || 1)))} />
            </div>
          </div>
          <Button type="submit" disabled={busy} className="w-full">
            <Sparkles className="w-4 h-4 mr-1" /> {busy ? "MANIFESTING..." : "MANIFEST"}
          </Button>
        </form>

        <div className="bg-card border border-border rounded-lg">
          <div className="px-4 py-2 border-b border-border text-xs tracking-widest neon-text-magenta">// WISH_ARCHIVE</div>
          <div className="divide-y divide-border max-h-[600px] overflow-auto">
            {wishes.length === 0 && <div className="p-4 text-xs text-muted-foreground">// no wishes manifested yet</div>}
            {wishes.map((w) => {
              const a = ARCHETYPES.find(x => x.v === w.archetype);
              return (
                <div key={w.id} className="p-3 space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="text-xl neon-text-magenta">{a?.glyph}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold">{w.title}</div>
                      <div className="text-[10px] text-muted-foreground tracking-widest">
                        {a?.label.toUpperCase()} · INTENSITY {w.intensity} · {formatDistanceToNow(new Date(w.created_at))} ago
                      </div>
                    </div>
                    <span className={`text-[10px] tracking-widest font-bold ${
                      w.status === "fulfilled" ? "text-success" : w.status === "active" ? "neon-text-cyan" :
                      w.status === "archived" ? "text-muted-foreground" : "text-warning"
                    }`}>{w.status.toUpperCase()}</span>
                  </div>
                  <div className="text-xs text-foreground/80 whitespace-pre-wrap">{w.content}</div>
                  <div className="flex gap-1 justify-end">
                    {w.status !== "fulfilled" && (
                      <Button size="sm" variant="outline" onClick={async () => {
                        await setStatus({ data: { id: w.id, status: "fulfilled" } });
                        toast.success("Wish fulfilled");
                      }}><CheckCircle2 className="w-3 h-3" /></Button>
                    )}
                    <Button size="sm" variant="outline" onClick={async () => {
                      if (!confirm("Delete wish?")) return;
                      await remove({ data: { id: w.id } });
                    }}><Trash2 className="w-3 h-3" /></Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
