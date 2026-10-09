import { useRef, useEffect, useState, useMemo, useCallback } from 'react'
import Globe from 'react-globe.gl'
import type { HCOSNode, NodeMetrics, NodeStatus } from '../types'
import { Server, Zap, Wifi, HardDrive, X, Layers, Building2, Cable, RotateCcw, GitBranch } from 'lucide-react'
import { useAPI } from '../hooks/useAPI'

interface Props {
  nodes: HCOSNode[]
  liveMetrics: Map<string, NodeMetrics>
}

const STATUS_COLORS: Record<NodeStatus, string> = {
  online: '#00ff41',
  warning: '#ff6b00',
  offline: '#444444',
  glitching: '#ff00e5',
}

const TYPE_ICONS: Record<string, string> = {
  hpc_cluster: '⬡',
  ibx_facility: '◈',
  ixp_node: '◉',
  subsea_landing: '◆',
  edge_node: '◎',
}

const OPERATOR_COLORS: Record<string, string> = {
  equinix:      '#ff6b00',
  interxion:    '#00f5ff',
  digital_realty: '#ff00e5',
  cologix:      '#00ff41',
  ntt:          '#7f00ff',
  ixreach:      '#aaaaaa',
  maincubes:    '#aaaaaa',
}

interface ArcData {
  startLat: number; startLng: number
  endLat: number; endLng: number
  color: string; stroke?: number; dashLen?: number; dashGap?: number; animTime?: number
  arcType?: 'hpc' | 'cable'
}

interface IBXPoint {
  id: string; name: string; city: string; country: string; operator: string
  lat: number; lng: number; asn_count: number; power_mw: number; rpki_roas: number
  ixps: string[]
}

interface CableData {
  id: string; name: string; capacity_tbps: number; length_km: number
  landing_points: { city: string; country: string; lat: number; lng: number }[]
  owners: string[]; color?: string; status: string
}

interface LEOStation {
  id: string; name: string; constellation: string
  lat: number; lng: number; city: string; country: string
  gateway_gbps: number; laser_link: boolean; status: string
  connects_to: string[]
}

const LEO_COLORS: Record<string, string> = {
  starlink: '#00f5ff', kuiper: '#ff6b00', iris2: '#3366ff',
  oneweb: '#ff00e5', telesat: '#00ff41',
}

export default function GlobeView({ nodes, liveMetrics }: Props) {
  const globeRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [dims, setDims] = useState({ w: 800, h: 600 })
  const [selected, setSelected] = useState<HCOSNode | null>(null)
  const [filter, setFilter] = useState<string>('all')
  const [layers, setLayers] = useState({ hpc: true, ibx: true, cables: true, hpcArcs: true, leo: true, connectors: false })

  const { data: ibxData } = useAPI<{ facilities: IBXPoint[] }>('/api/ibx', 0)
  const { data: cableData } = useAPI<{ cables: CableData[] }>('/api/cables', 0)
  const { data: leoData } = useAPI<{ ground_stations: LEOStation[] }>('/api/leo', 0)
  const { data: connectorData } = useAPI<{ connectors: Array<{ id: string; ibx_id: string; cloud_provider: string; lat: number; lng: number; cloud_region_lat: number; cloud_region_lng: number; type: string; bandwidth_gbps: number[] }> }>('/api/connectors', 0)

  const toggleLayer = useCallback((key: keyof typeof layers) =>
    setLayers(l => ({ ...l, [key]: !l[key] })), [])

  useEffect(() => {
    const observe = new ResizeObserver(entries => {
      const e = entries[0]
      if (e) setDims({ w: e.contentRect.width, h: e.contentRect.height })
    })
    if (containerRef.current) observe.observe(containerRef.current)
    return () => observe.disconnect()
  }, [])

  useEffect(() => {
    if (globeRef.current) {
      globeRef.current.controls().autoRotate = true
      globeRef.current.controls().autoRotateSpeed = 0.4
      globeRef.current.pointOfView({ altitude: 2.0 }, 1000)
    }
  }, [nodes.length])

  const pointsData = useMemo(() =>
    nodes
      .filter(n => filter === 'all' || n.type === filter)
      .map(n => {
        const m = liveMetrics.get(n.id) ?? n.metrics
        const status = m?.status ?? 'offline'
        return {
          ...n,
          lat: n.lat,
          lng: n.lng,
          color: STATUS_COLORS[status],
          altitude: status === 'online' ? 0.01 + (m?.cpu_load ?? 0) * 0.04 : 0.005,
          radius: n.type === 'hpc_cluster' ? 0.5 : n.type === 'ibx_facility' ? 0.45 : 0.3,
        }
      }),
    [nodes, liveMetrics, filter]
  )

  // HPC network arcs
  const hpcArcs: ArcData[] = useMemo(() => {
    if (!layers.hpcArcs) return []
    const onlineNodes = nodes.filter(n => liveMetrics.get(n.id)?.status === 'online').slice(0, 24)
    const arcs: ArcData[] = []
    for (let i = 0; i < Math.min(18, onlineNodes.length - 1); i++) {
      const a = onlineNodes[i]
      const b = onlineNodes[(i + 4) % onlineNodes.length]
      arcs.push({
        startLat: a.lat, startLng: a.lng,
        endLat: b.lat, endLng: b.lng,
        color: `rgba(0,245,255,${0.15 + Math.random() * 0.25})`,
        stroke: 0.35, dashLen: 0.4, dashGap: 0.2, animTime: 2200, arcType: 'hpc',
      })
    }
    return arcs
  }, [nodes, liveMetrics, layers.hpcArcs])

  // Submarine cable arcs
  const cableArcs: ArcData[] = useMemo(() => {
    if (!layers.cables || !cableData?.cables) return []
    const arcs: ArcData[] = []
    cableData.cables.filter(c => c.status === 'active').forEach(cable => {
      const pts = cable.landing_points
      for (let i = 0; i < pts.length - 1; i++) {
        arcs.push({
          startLat: pts[i].lat, startLng: pts[i].lng,
          endLat: pts[i + 1].lat, endLng: pts[i + 1].lng,
          color: (cable.color || '#00f5ff') + 'cc',
          stroke: 0.8, dashLen: 0.6, dashGap: 0.15, animTime: 4000, arcType: 'cable',
        })
      }
    })
    return arcs
  }, [cableData, layers.cables])

  // IBX points for globe
  const ibxPoints = useMemo(() => {
    if (!layers.ibx || !ibxData?.facilities) return []
    return ibxData.facilities.map(f => ({
      ...f,
      color: OPERATOR_COLORS[f.operator] || '#aaaaaa',
      altitude: 0.015,
      radius: 0.35,
      pointType: 'ibx',
    }))
  }, [ibxData, layers.ibx])

  // LEO ground station points
  const leoPoints = useMemo(() => {
    if (!layers.leo || !leoData?.ground_stations) return []
    return leoData.ground_stations
      .filter(g => g.status === 'operational' || g.status === 'construction')
      .map(g => ({
        ...g,
        color: LEO_COLORS[g.constellation] || '#aaaaaa',
        altitude: 0.025,
        radius: g.laser_link ? 0.32 : 0.22,
        pointType: 'leo',
      }))
  }, [leoData, layers.leo])

  // LEO uplink arcs (GS → nearest IBX)
  const leoArcs: ArcData[] = useMemo(() => {
    if (!layers.leo || !leoData?.ground_stations || !ibxData?.facilities) return []
    const arcs: ArcData[] = []
    leoData.ground_stations
      .filter(g => g.status === 'operational' && g.connects_to.length > 0)
      .forEach(g => {
        const ibx = ibxData.facilities.find(f => g.connects_to.includes(f.id))
        if (ibx) arcs.push({
          startLat: g.lat, startLng: g.lng,
          endLat: ibx.lat, endLng: ibx.lng,
          color: (LEO_COLORS[g.constellation] || '#aaaaaa') + '66',
          stroke: 0.5, dashLen: 0.3, dashGap: 0.4, animTime: 1800, arcType: 'hpc',
        })
      })
    return arcs
  }, [leoData, ibxData, layers.leo])

  // SDN Connector arcs (IBX → Cloud Region)
  const connectorArcs: ArcData[] = useMemo(() => {
    if (!layers.connectors || !connectorData?.connectors) return []
    const PROV_COLORS: Record<string, string> = {
      AWS: '#ff6b00', Azure: '#3b82f6', GCP: '#00ff41',
      OCI: '#ef4444', IBM: '#2563eb', Alibaba: '#f97316',
      Tencent: '#06b6d4', Megaport: '#ff00e5',
    }
    const seen = new Set<string>()
    return connectorData.connectors
      .filter(c => {
        const key = `${c.ibx_id}:${c.cloud_provider}:${c.cloud_region_lat.toFixed(1)}:${c.cloud_region_lng.toFixed(1)}`
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
      .map(c => ({
        startLat: c.lat, startLng: c.lng,
        endLat: c.cloud_region_lat, endLng: c.cloud_region_lng,
        color: (PROV_COLORS[c.cloud_provider] || '#aaaaaa') + '99',
        stroke: 0.45, dashLen: 0.5, dashGap: 0.3, animTime: 1400, arcType: 'hpc' as const,
      }))
  }, [connectorData, layers.connectors])

  const arcsData = useMemo(() => [...hpcArcs, ...cableArcs, ...leoArcs, ...connectorArcs], [hpcArcs, cableArcs, leoArcs, connectorArcs])

  const stats = useMemo(() => ({
    online: nodes.filter(n => liveMetrics.get(n.id)?.status === 'online').length,
    warning: nodes.filter(n => liveMetrics.get(n.id)?.status === 'warning').length,
    offline: nodes.filter(n => liveMetrics.get(n.id)?.status === 'offline').length,
  }), [nodes, liveMetrics])

  const selectedMetrics = selected ? liveMetrics.get(selected.id) ?? selected.metrics : null

  const allPoints = useMemo(() => [
    ...(layers.hpc ? pointsData : []),
    ...ibxPoints,
    ...leoPoints,
  ], [layers.hpc, pointsData, ibxPoints, leoPoints])

  return (
    <div ref={containerRef} className="relative w-full h-full bg-[#020208] overflow-hidden">
      {/* Globe */}
      <Globe
        ref={globeRef}
        width={dims.w}
        height={dims.h}
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        atmosphereColor="#00f5ff"
        atmosphereAltitude={0.14}
        backgroundColor="rgba(0,0,0,0)"
        pointsData={allPoints}
        pointLat="lat"
        pointLng="lng"
        pointColor="color"
        pointAltitude="altitude"
        pointRadius="radius"
        pointLabel={(n: any) =>
          n.pointType === 'ibx'
            ? `<div style="background:#0a0a1eee;border:1px solid ${n.color}44;padding:6px 10px;font-family:'JetBrains Mono',monospace;font-size:11px;color:${n.color};border-radius:2px;white-space:nowrap">
                <div style="font-weight:700">${n.name}</div>
                <div style="color:#888;font-size:10px">${n.city}, ${n.country} · ${n.operator.toUpperCase()}</div>
                <div style="color:#00ff41;font-size:10px">ASNs: ${n.asn_count} · ${n.power_mw}MW · IXPs: ${n.ixps?.length || 0}</div>
              </div>`
            : n.pointType === 'leo'
            ? `<div style="background:#0a0a1eee;border:1px solid ${n.color}44;padding:6px 10px;font-family:'JetBrains Mono',monospace;font-size:11px;color:${n.color};border-radius:2px;white-space:nowrap">
                <div style="font-weight:700">${n.name}</div>
                <div style="color:#888;font-size:10px">${n.city}, ${n.country} · ${n.constellation.toUpperCase()}</div>
                <div style="color:#00f5ff;font-size:10px">${n.gateway_gbps} Gbps${n.laser_link ? ' · ⚡LASER' : ''} · ${n.status.toUpperCase()}</div>
              </div>`
            : `<div style="background:#0a0a1eee;border:1px solid #00f5ff44;padding:6px 10px;font-family:'JetBrains Mono',monospace;font-size:11px;color:#00f5ff;border-radius:2px;white-space:nowrap">
                <div style="font-weight:700">${n.name}</div>
                <div style="color:#888;font-size:10px">${n.city}, ${n.country} · ${n.type}</div>
                <div style="color:#00ff41;font-size:10px">CPU: ${((n.metrics?.cpu_load||0)*100).toFixed(0)}% · GPU: ${((n.metrics?.gpu_load||0)*100).toFixed(0)}%</div>
              </div>`
        }
        onPointClick={(n: any) => { if (!n.pointType) setSelected(n) }}
        arcsData={arcsData}
        arcColor="color"
        arcAltitudeAutoScale={(d: any) => d.arcType === 'cable' ? 0.18 : 0.28}
        arcStroke={(d: any) => d.stroke ?? 0.4}
        arcDashLength={(d: any) => d.dashLen ?? 0.4}
        arcDashGap={(d: any) => d.dashGap ?? 0.2}
        arcDashAnimateTime={(d: any) => d.animTime ?? 2000}
      />

      {/* Overlay: Stats top-left */}
      <div className="absolute top-4 left-4 cyber-card rounded p-3 min-w-[180px] animate-slide-in corner-tl corner-br">
        <div className="font-mono text-[10px] text-cyber-cyan/60 tracking-widest mb-2">NODE STATUS</div>
        {[
          { label: 'ONLINE',   val: stats.online,  cls: 'text-cyber-green' },
          { label: 'WARNING',  val: stats.warning, cls: 'text-cyber-orange' },
          { label: 'OFFLINE',  val: stats.offline, cls: 'text-slate-500' },
          { label: 'TOTAL',    val: nodes.length,  cls: 'text-cyber-cyan' },
        ].map(({ label, val, cls }) => (
          <div key={label} className="flex justify-between items-center py-0.5">
            <span className="font-mono text-[11px] text-slate-500 tracking-wider">{label}</span>
            <span className={`font-mono text-sm font-bold ${cls}`}>{val}</span>
          </div>
        ))}
      </div>

      {/* Layer toggles top-right */}
      <div className="absolute top-4 right-4 cyber-card rounded p-3 animate-fade-up">
        <div className="flex items-center gap-1.5 mb-2">
          <Layers size={10} className="text-cyber-cyan/60" />
          <span className="font-mono text-[10px] text-cyber-cyan/60 tracking-widest">LAYERS</span>
        </div>
        <div className="flex flex-col gap-1 mb-3">
          {([
            { key: 'hpc',     icon: '⬡', label: 'HPC NODES',       color: '#00f5ff' },
            { key: 'ibx',     icon: '◈', label: 'IBX FACILITIES',  color: '#ff6b00' },
            { key: 'cables',  icon: '━', label: 'SUBMARINE CABLES',color: '#ff00e5' },
            { key: 'leo',     icon: '●', label: 'LEO GATEWAYS',    color: '#00f5ff' },
            { key: 'hpcArcs',    icon: '⌁', label: 'NETWORK ARCS',    color: '#00f5ff88' },
            { key: 'connectors', icon: '⇌', label: 'SDN CONNECTORS',  color: '#ff00e5' },
          ] as const).map(({ key, icon, label, color }) => (
            <button key={key} onClick={() => toggleLayer(key)}
              className={`flex items-center gap-2 text-left font-mono text-[10px] px-2 py-0.5 rounded transition-all ${
                layers[key] ? 'opacity-100' : 'opacity-30'
              }`}
            >
              <span style={{ color }}>{icon}</span>
              <span style={{ color: layers[key] ? color : '#555' }}>{label}</span>
              <span className={`ml-auto text-[8px] ${layers[key] ? 'text-cyber-green' : 'text-slate-600'}`}>
                {layers[key] ? 'ON' : 'OFF'}
              </span>
            </button>
          ))}
        </div>
        <div className="font-mono text-[10px] text-cyber-cyan/60 tracking-widest mb-1">NODE FILTER</div>
        <div className="flex flex-col gap-0.5">
          {['all', 'hpc_cluster', 'ibx_facility', 'ixp_node', 'subsea_landing', 'edge_node'].map(t => (
            <button key={t} onClick={() => setFilter(t)}
              className={`text-left font-mono text-[10px] px-2 py-0.5 rounded transition-all tracking-wider ${
                filter === t
                  ? 'bg-cyber-cyan/20 text-cyber-cyan border border-cyber-cyan/40'
                  : 'text-slate-500 hover:text-cyber-cyan/70 border border-transparent'
              }`}
            >
              {t === 'all' ? '◉ ALL' : `${TYPE_ICONS[t] || '·'} ${t.toUpperCase().replace('_', ' ')}`}
            </button>
          ))}
        </div>
      </div>

      {/* Legend bottom-left */}
      <div className="absolute bottom-8 left-4 cyber-card rounded p-3 animate-slide-in">
        <div className="font-mono text-[10px] text-cyber-cyan/60 tracking-widest mb-2">STATUS</div>
        {Object.entries(STATUS_COLORS).map(([s, c]) => (
          <div key={s} className="flex items-center gap-2 py-0.5">
            <div className="w-2 h-2 rounded-full" style={{ background: c, boxShadow: `0 0 4px ${c}` }} />
            <span className="font-mono text-[10px] text-slate-400 uppercase tracking-wider">{s}</span>
          </div>
        ))}
        <div className="mt-2 pt-2 border-t border-cyber-border font-mono text-[10px] text-cyber-cyan/60 tracking-widest mb-1">IBX OPS</div>
        {Object.entries(OPERATOR_COLORS).slice(0, 5).map(([op, c]) => (
          <div key={op} className="flex items-center gap-2 py-0.5">
            <div className="w-2 h-2 rounded-full" style={{ background: c, boxShadow: `0 0 4px ${c}` }} />
            <span className="font-mono text-[10px] text-slate-400 uppercase tracking-wider">{op}</span>
          </div>
        ))}
      </div>

      {/* Cable count bottom-right */}
      {layers.cables && cableData && (
        <div className="absolute bottom-8 right-4 cyber-card rounded p-3 animate-fade-up">
          <div className="flex items-center gap-1.5 mb-2">
            <Cable size={10} className="text-cyber-magenta" />
            <span className="font-mono text-[10px] text-cyber-magenta/60 tracking-widest">SUBMARINE CABLES</span>
          </div>
          {cableData.cables.filter(c => c.status === 'active').slice(0, 8).map(c => (
            <div key={c.id} className="flex items-center gap-2 py-0.5">
              <div className="w-4 h-0.5 rounded" style={{ background: c.color || '#00f5ff', boxShadow: `0 0 3px ${c.color || '#00f5ff'}` }} />
              <span className="font-mono text-[9px] text-slate-400">{c.name}</span>
              <span className="font-mono text-[9px] text-slate-600 ml-auto">{c.capacity_tbps}T</span>
            </div>
          ))}
        </div>
      )}

      {/* IBX summary */}
      {layers.ibx && ibxData && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 cyber-card rounded px-4 py-2 flex items-center gap-4 font-mono text-[10px] animate-fade-up">
          <Building2 size={10} className="text-cyber-orange" />
          <span className="text-cyber-orange">{ibxData.facilities.length} IBX ONLINE</span>
          <span className="text-slate-600">·</span>
          <span className="text-slate-400">{ibxData.facilities.reduce((a, f) => a + f.asn_count, 0).toLocaleString()} ASNs</span>
          <span className="text-slate-600">·</span>
          <span className="text-slate-400">{ibxData.facilities.reduce((a, f) => a + f.power_mw, 0)} MW</span>
        </div>
      )}

      {/* Reset camera button */}
      <button
        onClick={() => globeRef.current?.pointOfView({ altitude: 2.0, lat: 20, lng: 0 }, 1000)}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 cyber-card border border-cyber-border rounded px-3 py-1 font-mono text-[10px] text-slate-500 hover:text-cyber-cyan hover:border-cyber-cyan/30 transition-all flex items-center gap-1.5"
      >
        <RotateCcw size={9} /> RESET VIEW
      </button>

      {/* Selected node panel */}
      {selected && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 cyber-card rounded p-4 min-w-[320px] max-w-[400px] neon-border animate-fade-up z-10">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="font-mono text-[10px] text-cyber-cyan/60 tracking-widest">{selected.type.toUpperCase().replace('_', ' ')}</div>
              <div className="font-bold text-cyber-cyan text-sm">{selected.name}</div>
              <div className="font-mono text-[11px] text-slate-400">{selected.city}, {selected.country} · {selected.region}</div>
            </div>
            <button onClick={() => setSelected(null)} className="text-slate-500 hover:text-cyber-red transition-colors">
              <X size={14} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            {[
              { icon: Server,    label: 'CPU CORES',   val: selected.cpu_cores.toLocaleString() },
              { icon: Zap,       label: 'GPU',         val: `${selected.gpu_count}× ${selected.gpu_model}` },
              { icon: HardDrive, label: 'RAM',         val: `${selected.ram_gb.toLocaleString()} GB` },
              { icon: Wifi,      label: 'NETWORK',     val: `${selected.network_gbps} Gbps` },
            ].map(({ icon: Icon, label, val }) => (
              <div key={label} className="flex items-center gap-1.5">
                <Icon size={11} className="text-cyber-cyan/50" />
                <div>
                  <div className="text-[9px] text-slate-500 tracking-wider">{label}</div>
                  <div className="font-mono text-cyber-cyan/90">{val}</div>
                </div>
              </div>
            ))}
          </div>

          {selectedMetrics && (
            <div className="mt-3 pt-3 border-t border-cyber-border">
              <div className="font-mono text-[10px] text-cyber-cyan/60 tracking-widest mb-2">LIVE METRICS</div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
                {[
                  { label: 'STATUS',  val: selectedMetrics.status.toUpperCase(), cls: selectedMetrics.status === 'online' ? 'text-cyber-green' : selectedMetrics.status === 'warning' ? 'text-cyber-orange' : 'text-slate-500' },
                  { label: 'JOBS',    val: String(selectedMetrics.jobs_running), cls: 'text-cyber-cyan' },
                  { label: 'CPU',     val: `${(selectedMetrics.cpu_load * 100).toFixed(1)}%`, cls: 'text-cyber-cyan' },
                  { label: 'GPU',     val: `${(selectedMetrics.gpu_load * 100).toFixed(1)}%`, cls: 'text-cyber-magenta' },
                  { label: 'RAM',     val: `${selectedMetrics.ram_used_gb.toFixed(0)} GB`, cls: 'text-cyber-cyan' },
                  { label: 'TEMP',    val: `${selectedMetrics.temp_celsius}°C`, cls: selectedMetrics.temp_celsius > 70 ? 'text-cyber-orange' : 'text-cyber-green' },
                ].map(({ label, val, cls }) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-slate-500 tracking-wider">{label}</span>
                    <span className={`font-mono font-bold ${cls}`}>{val}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selected.asn && (
            <div className="mt-2 pt-2 border-t border-cyber-border font-mono text-[10px]">
              <span className="text-slate-500">ASN </span>
              <span className="text-cyber-cyan">AS{selected.asn}</span>
            </div>
          )}

          {/* PeeringDB / Connectivity Info */}
          <div className="mt-3 pt-3 border-t border-cyber-border">
            <div className="font-mono text-[10px] text-cyber-green/60 tracking-widest mb-2">PEERINGDB / CONNECTIVITY</div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[10px]">
                <span className="w-2 h-2 rounded-full bg-cyber-green" />
                <span className="text-slate-400">PeeringDB Validated:</span>
                <span className="text-cyber-green font-mono">✓ VERIFIED</span>
              </div>
              <div className="flex items-center gap-2 text-[10px]">
                <span className="w-2 h-2 rounded-full bg-cyber-cyan" />
                <span className="text-slate-400">IXP Connections:</span>
                <span className="text-cyber-cyan font-mono">{selected.type === 'ibx_facility' ? 'Direct' : selected.type === 'ixp_node' ? 'Primary' : 'Via IBX'}</span>
              </div>
              <div className="flex items-center gap-2 text-[10px]">
                <span className="w-2 h-2 rounded-full bg-cyber-purple" />
                <span className="text-slate-400">Internet Nodes:</span>
                <span className="text-cyber-purple font-mono">Connected</span>
              </div>
            </div>
          </div>

          {/* Cloud / External Systems */}
          <div className="mt-3 pt-3 border-t border-cyber-border">
            <div className="font-mono text-[10px] text-cyber-magenta/60 tracking-widest mb-2">CLOUD / EXTERNAL SYSTEMS</div>
            <div className="grid grid-cols-2 gap-1 text-[10px]">
              <div className="flex items-center gap-1">
                <span className="text-cyber-magenta">AWS:</span>
                <span className="text-slate-400">Direct Connect</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-cyber-cyan">Azure:</span>
                <span className="text-slate-400">ExpressRoute</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-cyber-green">GCP:</span>
                <span className="text-slate-400">Partner</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-cyber-purple">Oracle:</span>
                <span className="text-slate-400">FastConnect</span>
              </div>
            </div>
          </div>

          {/* Portal Login Buttons */}
          <div className="mt-3 pt-3 border-t border-cyber-border">
            <div className="font-mono text-[10px] text-cyber-orange/60 tracking-widest mb-2">PORTAL ACCESS</div>
            <div className="grid grid-cols-2 gap-2">
              <button className="cyber-button text-[10px] py-1.5" onClick={() => alert(`Login to ${selected.name} Portal\n\nUsername: admin\nMFA Required`)}>
                🔐 Local Login
              </button>
              <button className="cyber-button text-[10px] py-1.5" onClick={() => alert(`SSO Redirect to ${selected.name}\n\nOAuth2 / SAML`)}>
                🌐 SSO Access
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
