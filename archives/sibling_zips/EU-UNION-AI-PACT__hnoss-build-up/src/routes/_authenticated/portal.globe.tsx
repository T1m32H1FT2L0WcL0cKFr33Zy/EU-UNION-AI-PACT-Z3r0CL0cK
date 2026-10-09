import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ComposableMap, Geographies, Geography, Marker, Line } from "react-simple-maps";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";

type Peering = {
  id: string;
  source_node_id: string;
  target_node_id: string;
  last_latency_ms: number | null;
  last_error: string | null;
};

export const Route = createFileRoute("/_authenticated/portal/globe")({
  head: () => ({ meta: [{ title: "HCOS // HOLO_GLOBE" }] }),
  component: HoloGlobe,
});

const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

type GeoNode = {
  id: string; name: string; status: "online" | "offline" | "degraded" | "unknown";
  region: string | null; latitude: number | null; longitude: number | null;
};

function colorFor(s: GeoNode["status"]) {
  if (s === "online") return "var(--success)";
  if (s === "degraded") return "var(--warning)";
  if (s === "offline") return "var(--destructive)";
  return "var(--muted-foreground)";
}

function HoloGlobe() {
  const { user } = useAuth();
  const [nodes, setNodes] = useState<GeoNode[]>([]);
  const [peerings, setPeerings] = useState<Peering[]>([]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const [{ data: ns }, { data: ps }] = await Promise.all([
        supabase.from("nodes").select("id,name,status,region,latitude,longitude"),
        supabase.from("peerings").select("id,source_node_id,target_node_id,last_latency_ms,last_error"),
      ]);
      setNodes((ns ?? []) as GeoNode[]);
      setPeerings((ps ?? []) as Peering[]);
    };
    load();
    const ch = supabase.channel("globe")
      .on("postgres_changes", { event: "*", schema: "public", table: "nodes" }, load)
      .on("postgres_changes", { event: "*", schema: "public", table: "peerings" }, load)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [user?.id]);

  const placed = nodes.filter((n) => n.latitude != null && n.longitude != null);
  const unplaced = nodes.length - placed.length;

  const nodeById = useMemo(() => {
    const m = new Map<string, GeoNode>();
    placed.forEach((n) => m.set(n.id, n));
    return m;
  }, [placed]);

  const arcs = useMemo(() => {
    return peerings
      .map((p) => {
        const s = nodeById.get(p.source_node_id);
        const t = nodeById.get(p.target_node_id);
        if (!s || !t) return null;
        const active = !p.last_error;
        return {
          id: p.id,
          from: [Number(s.longitude), Number(s.latitude)] as [number, number],
          to: [Number(t.longitude), Number(t.latitude)] as [number, number],
          active,
          latency: p.last_latency_ms,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [peerings, nodeById]);

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-2xl font-black neon-text-cyan tracking-wider" style={{ fontFamily: "Orbitron, sans-serif" }}>HOLO_GLOBE</h1>
        <p className="text-xs text-muted-foreground tracking-widest">// geospatial projection · {arcs.length} active peering arc(s)</p>
      </div>

      <div className="flex gap-4 text-[10px] tracking-widest">
        <span className="text-success">● ONLINE {nodes.filter(n=>n.status==="online").length}</span>
        <span className="text-warning">● DEGRADED {nodes.filter(n=>n.status==="degraded").length}</span>
        <span className="text-destructive">● OFFLINE {nodes.filter(n=>n.status==="offline").length}</span>
        <span className="text-muted-foreground">● UNKNOWN {nodes.filter(n=>n.status==="unknown").length}</span>
        {unplaced > 0 && <span className="ml-auto neon-text-magenta">// {unplaced} node(s) without coordinates</span>}
      </div>

      <div className="bg-card border neon-border rounded-lg overflow-hidden relative scanlines">
        <ComposableMap projectionConfig={{ scale: 160 }} style={{ width: "100%", height: "auto", background: "transparent" }}>
          <Geographies geography={GEO_URL}>
            {({ geographies }) =>
              geographies.map((geo) => (
                <Geography key={geo.rsmKey} geography={geo}
                  style={{
                    default: { fill: "oklch(0.18 0.03 270)", stroke: "oklch(0.85 0.2 200 / 30%)", strokeWidth: 0.5, outline: "none" },
                    hover:   { fill: "oklch(0.22 0.04 270)", stroke: "oklch(0.85 0.2 200 / 60%)", strokeWidth: 0.5, outline: "none" },
                    pressed: { fill: "oklch(0.18 0.03 270)", outline: "none" },
                  }} />
              ))
            }
          </Geographies>

          {arcs.map((a) => {
            const stroke = a.active ? "var(--neon-cyan)" : "var(--destructive)";
            return (
              <Line
                key={a.id}
                from={a.from}
                to={a.to}
                stroke={stroke}
                strokeWidth={1}
                strokeOpacity={a.active ? 0.7 : 0.35}
                strokeLinecap="round"
                strokeDasharray="4 4"
              >
                {a.active && (
                  <animate
                    attributeName="stroke-dashoffset"
                    from="0"
                    to="-16"
                    dur="1s"
                    repeatCount="indefinite"
                  />
                )}
              </Line>
            );
          })}

          {placed.map((n) => (
            <Marker key={n.id} coordinates={[Number(n.longitude), Number(n.latitude)]}>
              <circle r={6} fill={colorFor(n.status)} fillOpacity={0.25} />
              <circle r={3} fill={colorFor(n.status)}>
                {n.status === "online" && (
                  <animate attributeName="r" values="3;7;3" dur="2s" repeatCount="indefinite" />
                )}
              </circle>
              <text textAnchor="middle" y={-10} style={{ fontFamily: "JetBrains Mono", fontSize: 8, fill: "var(--neon-cyan)" }}>
                {n.name}
              </text>
            </Marker>
          ))}
        </ComposableMap>
      </div>

      {placed.length === 0 && (
        <div className="text-xs text-muted-foreground">// add latitude/longitude to a node (in NODES) to plot it on the globe</div>
      )}
    </div>
  );
}
