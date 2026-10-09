import { useState, useEffect, useRef } from 'react'
import { GitBranch, RefreshCw, Zap, Server, Network, Globe, Satellite, Cable, Shield, Filter } from 'lucide-react'

const API = 'http://localhost:3001'

interface TopoNode {
  id: string
  label: string
  type: 'HPC' | 'IXP' | 'IBX' | 'SUBSEA_HUB' | 'ROOT_SERVER' | 'QUANTUM' | 'LEO' | 'DC'
  continent: string
  lat: number
  lon: number
  status?: string
  peer_count?: number
  bandwidth_gbps?: number
  rpki_valid?: boolean
  operator?: string
}

interface TopoEdge {
  source: string
  target: string
  type: 'peering' | 'subsea' | 'leo' | 'cross_connect' | 'hpc_link'
  bandwidth_gbps?: number
  latency_ms?: number
  rpki_status?: 'valid' | 'invalid' | 'unknown'
}

const TYPE_COLOR: Record<string, string> = {
  HPC: '#00f5ff',
  IXP: '#39ff14',
  IBX: '#a855f7',
  SUBSEA_HUB: '#f59e0b',
  ROOT_SERVER: '#ef4444',
  QUANTUM: '#ec4899',
  LEO: '#06b6d4',
  DC: '#94a3b8',
}

const TYPE_ICON: Record<string, React.ElementType> = {
  HPC: Server,
  IXP: Network,
  IBX: Zap,
  SUBSEA_HUB: Cable,
  ROOT_SERVER: Shield,
  QUANTUM: Globe,
  LEO: Satellite,
  DC: Server,
}

const CONTINENTS = ['All', 'Europe', 'North America', 'Asia', 'South America', 'Africa', 'Middle East', 'Oceania']
const NODE_TYPES: Array<TopoNode['type'] | 'All'> = ['All', 'HPC', 'IXP', 'IBX', 'SUBSEA_HUB', 'ROOT_SERVER', 'QUANTUM', 'LEO']

const HPC_NODES: TopoNode[] = [
  { id: 'FRONTIER', label: 'Frontier ORNL', type: 'HPC', continent: 'North America', lat: 36.0, lon: -84.2, operator: 'ORNL' },
  { id: 'AURORA', label: 'Aurora ANL', type: 'HPC', continent: 'North America', lat: 41.7, lon: -87.9, operator: 'ANL' },
  { id: 'LUMI', label: 'LUMI CSC', type: 'HPC', continent: 'Europe', lat: 64.2, lon: 27.7, operator: 'CSC' },
  { id: 'JUWELS', label: 'JUWELS FZJ', type: 'HPC', continent: 'Europe', lat: 50.9, lon: 6.4, operator: 'FZJ' },
  { id: 'FUGAKU', label: 'Fugaku RIKEN', type: 'HPC', continent: 'Asia', lat: 34.7, lon: 135.2, operator: 'RIKEN' },
  { id: 'LEONARDO', label: 'Leonardo CINECA', type: 'HPC', continent: 'Europe', lat: 44.5, lon: 11.4, operator: 'CINECA' },
  { id: 'JUPITER', label: 'JUPITER FZJ', type: 'HPC', continent: 'Europe', lat: 50.9, lon: 6.4, operator: 'FZJ' },
  { id: 'IBM_QUANTUM', label: 'IBM Quantum NY', type: 'QUANTUM', continent: 'North America', lat: 41.3, lon: -73.8, operator: 'IBM' },
  { id: 'GOOGLE_Q', label: 'Google Quantum AI', type: 'QUANTUM', continent: 'North America', lat: 34.4, lon: -119.7, operator: 'Google' },
]

const LEO_NODES: TopoNode[] = [
  { id: 'LEO_STARLINK_DE', label: 'Starlink GS Frankfurt', type: 'LEO', continent: 'Europe', lat: 50.1, lon: 8.7, operator: 'SpaceX' },
  { id: 'LEO_KUIPER_US', label: 'Kuiper GS Ashburn', type: 'LEO', continent: 'North America', lat: 39.0, lon: -77.4, operator: 'Amazon' },
  { id: 'LEO_IRIS2_FR', label: 'IRIS² GS Paris', type: 'LEO', continent: 'Europe', lat: 48.9, lon: 2.4, operator: 'EU/ESA' },
  { id: 'LEO_ONEWEB_SG', label: 'OneWeb GS Singapore', type: 'LEO', continent: 'Asia', lat: 1.4, lon: 103.8, operator: 'Eutelsat' },
]

const STATIC_EDGES: TopoEdge[] = [
  { source: 'FRONTIER', target: 'ASHBURN_EQUINIX_DC5', type: 'hpc_link', bandwidth_gbps: 400, latency_ms: 2 },
  { source: 'JUWELS', target: 'FRANKFURT_DECIX', type: 'hpc_link', bandwidth_gbps: 100, latency_ms: 1 },
  { source: 'LUMI', target: 'STOCKHOLM_NETNOD', type: 'hpc_link', bandwidth_gbps: 100, latency_ms: 5 },
  { source: 'LEONARDO', target: 'MILAN_MIX', type: 'hpc_link', bandwidth_gbps: 100, latency_ms: 2 },
  { source: 'FUGAKU', target: 'JPIX_TOKYO', type: 'hpc_link', bandwidth_gbps: 100, latency_ms: 1 },
  { source: 'FRANKFURT_DECIX', target: 'AMSTERDAM_AMSIX', type: 'peering', bandwidth_gbps: 10000, latency_ms: 6, rpki_status: 'valid' },
  { source: 'FRANKFURT_DECIX', target: 'LONDON_LINX', type: 'peering', bandwidth_gbps: 5000, latency_ms: 8, rpki_status: 'valid' },
  { source: 'AMSTERDAM_AMSIX', target: 'EQUINIX_AM5', type: 'cross_connect', bandwidth_gbps: 400, latency_ms: 0.1 },
  { source: 'LONDON_LINX', target: 'EQUINIX_LD5', type: 'cross_connect', bandwidth_gbps: 400, latency_ms: 0.1 },
  { source: 'EQUINIX_FR5', target: 'EQUINIX_LD5', type: 'cross_connect', bandwidth_gbps: 400, latency_ms: 8 },
  { source: 'EQUINIX_NY5', target: 'ASHBURN_EQUINIX_DC5', type: 'cross_connect', bandwidth_gbps: 400, latency_ms: 4 },
  { source: 'MARSEILLE_SUBSEA', target: 'FORTALEZA_SUBSEA', type: 'subsea', bandwidth_gbps: 200000, latency_ms: 60 },
  { source: 'FORTALEZA_SUBSEA', target: 'MIAMI_NAP', type: 'subsea', bandwidth_gbps: 100000, latency_ms: 12 },
  { source: 'LEO_STARLINK_DE', target: 'FRANKFURT_DECIX', type: 'leo', bandwidth_gbps: 10, latency_ms: 25 },
  { source: 'LEO_KUIPER_US', target: 'ASHBURN_EQUINIX_DC5', type: 'leo', bandwidth_gbps: 10, latency_ms: 22 },
  { source: 'IBM_QUANTUM', target: 'EQUINIX_NY5', type: 'hpc_link', bandwidth_gbps: 100, latency_ms: 2 },
  { source: 'GOOGLE_Q', target: 'EQUINIX_SV5', type: 'hpc_link', bandwidth_gbps: 100, latency_ms: 2 },
  { source: 'SINGAPORE_EQUINIX_SG5', target: 'TOKYO_EQUINIX_TY5', type: 'subsea', bandwidth_gbps: 60000, latency_ms: 35 },
  { source: 'SINGAPORE_EQUINIX_SG5', target: 'MUMBAI_EQUINIX_MB1', type: 'subsea', bandwidth_gbps: 30000, latency_ms: 28 },
  { source: 'JOHANNESBURG_NAPAfrica', target: 'MARSEILLE_SUBSEA', type: 'subsea', bandwidth_gbps: 20000, latency_ms: 90 },
]

export default function TopologyGraph() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [nodes, setNodes] = useState<TopoNode[]>([])
  const [loading, setLoading] = useState(true)
  const [filterContinent, setFilterContinent] = useState('All')
  const [filterType, setFilterType] = useState<'All' | TopoNode['type']>('All')
  const [showEdges, setShowEdges] = useState(true)
  const [showRPKI, setShowRPKI] = useState(true)
  const [selected, setSelected] = useState<TopoNode | null>(null)
  const [summary, setSummary] = useState<Record<string, unknown> | null>(null)
  const [zoom, setZoom] = useState(1)

  useEffect(() => {
    async function loadNodes() {
      setLoading(true)
      try {
        const res = await fetch(`${API}/api/nodes/internet`)
        const data = await res.json()
        const all: TopoNode[] = [
          ...HPC_NODES,
          ...LEO_NODES,
          ...data.nodes.map((n: Record<string, unknown>) => ({
            id: n.id as string,
            label: n.name as string,
            type: n.type as TopoNode['type'],
            continent: n.continent as string,
            lat: n.lat as number,
            lon: n.lon as number,
            operator: n.operator as string,
            peer_count: n.peer_count as number,
            bandwidth_gbps: n.bandwidth_gbps as number,
            rpki_valid: n.rpki_valid as boolean,
          }))
        ]
        setNodes(all)
        setSummary(data.summary)
      } catch {
        setNodes([...HPC_NODES, ...LEO_NODES])
      } finally {
        setLoading(false)
      }
    }
    loadNodes()
  }, [])

  useEffect(() => {
    if (!canvasRef.current || nodes.length === 0) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = canvas.width
    const H = canvas.height

    // Project lat/lon to canvas coords
    const project = (lat: number, lon: number) => ({
      x: ((lon + 180) / 360) * W * zoom + (W * (1 - zoom)) / 2,
      y: ((90 - lat) / 180) * H * zoom + (H * (1 - zoom)) / 2,
    })

    ctx.clearRect(0, 0, W, H)

    // Background grid
    ctx.strokeStyle = 'rgba(0,245,255,0.04)'
    ctx.lineWidth = 0.5
    for (let i = 0; i < W; i += 40) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, H); ctx.stroke() }
    for (let j = 0; j < H; j += 30) { ctx.beginPath(); ctx.moveTo(0, j); ctx.lineTo(W, j); ctx.stroke() }

    // World outline approximation
    ctx.strokeStyle = 'rgba(0,245,255,0.08)'
    ctx.lineWidth = 1
    ctx.strokeRect(project(-90, -180).x, project(90, -180).y, W * zoom, H * zoom)

    const visibleNodes = nodes.filter(n => {
      if (filterContinent !== 'All' && n.continent !== filterContinent) return false
      if (filterType !== 'All' && n.type !== filterType) return false
      return true
    })

    const nodeMap = new Map(nodes.map(n => [n.id, n]))

    // Draw edges
    if (showEdges) {
      for (const edge of STATIC_EDGES) {
        const src = nodeMap.get(edge.source)
        const tgt = nodeMap.get(edge.target)
        if (!src || !tgt) continue
        const srcVis = visibleNodes.find(n => n.id === src.id)
        const tgtVis = visibleNodes.find(n => n.id === tgt.id)
        if (!srcVis || !tgtVis) continue

        const p1 = project(src.lat, src.lon)
        const p2 = project(tgt.lat, tgt.lon)

        let color = 'rgba(0,245,255,0.15)'
        if (edge.type === 'subsea') color = 'rgba(245,158,11,0.3)'
        if (edge.type === 'leo') color = 'rgba(6,182,212,0.3)'
        if (edge.type === 'hpc_link') color = 'rgba(0,245,255,0.4)'
        if (showRPKI && edge.rpki_status === 'valid') color = 'rgba(57,255,20,0.35)'
        if (showRPKI && edge.rpki_status === 'invalid') color = 'rgba(239,68,68,0.5)'

        ctx.beginPath()
        ctx.strokeStyle = color
        ctx.lineWidth = edge.type === 'subsea' ? 2 : edge.type === 'hpc_link' ? 1.5 : 1
        if (edge.type === 'leo') ctx.setLineDash([4, 4])
        else ctx.setLineDash([])

        // Curved arc
        const mx = (p1.x + p2.x) / 2
        const my = (p1.y + p2.y) / 2 - Math.abs(p2.x - p1.x) * 0.15
        ctx.moveTo(p1.x, p1.y)
        ctx.quadraticCurveTo(mx, my, p2.x, p2.y)
        ctx.stroke()
        ctx.setLineDash([])
      }
    }

    // Draw nodes
    for (const node of visibleNodes) {
      const { x, y } = project(node.lat, node.lon)
      const color = TYPE_COLOR[node.type] ?? '#94a3b8'
      const r = node.type === 'HPC' || node.type === 'QUANTUM' ? 7 :
                node.type === 'IBX' ? 6 :
                node.type === 'IXP' ? 5 : 4

      // Glow
      ctx.shadowColor = color
      ctx.shadowBlur = 12
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fillStyle = color + '33'
      ctx.fill()
      ctx.shadowBlur = 0

      // Core dot
      ctx.beginPath()
      ctx.arc(x, y, r * 0.6, 0, Math.PI * 2)
      ctx.fillStyle = color
      ctx.fill()

      // RPKI indicator
      if (showRPKI && node.rpki_valid) {
        ctx.beginPath()
        ctx.arc(x + r, y - r, 3, 0, Math.PI * 2)
        ctx.fillStyle = '#39ff14'
        ctx.fill()
      }

      // Selected highlight
      if (selected?.id === node.id) {
        ctx.beginPath()
        ctx.arc(x, y, r + 4, 0, Math.PI * 2)
        ctx.strokeStyle = color
        ctx.lineWidth = 2
        ctx.stroke()

        // Label
        ctx.font = 'bold 10px monospace'
        ctx.fillStyle = color
        ctx.fillText(node.label, x + r + 4, y + 4)
      }
    }
  }, [nodes, filterContinent, filterType, showEdges, showRPKI, selected, zoom])

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return
    const rect = canvasRef.current.getBoundingClientRect()
    const mx = (e.clientX - rect.left) * (canvasRef.current.width / rect.width)
    const my = (e.clientY - rect.top) * (canvasRef.current.height / rect.height)
    const W = canvasRef.current.width
    const H = canvasRef.current.height

    let closest: TopoNode | null = null
    let minDist = Infinity
    for (const n of nodes) {
      const px = ((n.lon + 180) / 360) * W * zoom + (W * (1 - zoom)) / 2
      const py = ((90 - n.lat) / 180) * H * zoom + (H * (1 - zoom)) / 2
      const dist = Math.hypot(px - mx, py - my)
      if (dist < minDist && dist < 20) { minDist = dist; closest = n }
    }
    setSelected(closest)
  }

  const typeCount: Record<string, number> = {}
  for (const n of nodes) typeCount[n.type] = (typeCount[n.type] ?? 0) + 1

  return (
    <div className="h-full flex flex-col bg-cyber-bg font-mono overflow-hidden">
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between px-6 py-3 border-b border-cyber-border bg-cyber-card">
        <div className="flex items-center gap-3">
          <GitBranch size={18} className="text-cyber-cyan" />
          <span className="text-cyber-cyan font-bold tracking-widest text-sm">TOPOLOGY — HPC ↔ IXP ↔ IBX ↔ SUBSEA ↔ LEO</span>
        </div>
        <div className="flex items-center gap-4 text-[10px] text-slate-500">
          {Object.entries(typeCount).map(([t, c]) => (
            <span key={t} style={{ color: TYPE_COLOR[t] ?? '#94a3b8' }}>{t}: {c}</span>
          ))}
          {summary && <span className="text-slate-500">Total: {(summary.total as number) + HPC_NODES.length + LEO_NODES.length}</span>}
        </div>
      </div>

      {/* Controls */}
      <div className="shrink-0 flex items-center gap-3 px-4 py-2 border-b border-cyber-border bg-cyber-card flex-wrap">
        <Filter size={11} className="text-slate-500" />
        <select value={filterContinent} onChange={e => setFilterContinent(e.target.value)}
          className="bg-cyber-bg border border-cyber-border text-cyber-cyan text-[10px] px-2 py-1 rounded font-mono focus:border-cyber-cyan outline-none">
          {CONTINENTS.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={filterType} onChange={e => setFilterType(e.target.value as typeof filterType)}
          className="bg-cyber-bg border border-cyber-border text-cyber-cyan text-[10px] px-2 py-1 rounded font-mono focus:border-cyber-cyan outline-none">
          {NODE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <label className="flex items-center gap-1 text-[10px] text-slate-400 cursor-pointer">
          <input type="checkbox" checked={showEdges} onChange={e => setShowEdges(e.target.checked)} className="accent-cyan-400" />
          EDGES
        </label>
        <label className="flex items-center gap-1 text-[10px] text-slate-400 cursor-pointer">
          <input type="checkbox" checked={showRPKI} onChange={e => setShowRPKI(e.target.checked)} className="accent-green-400" />
          RPKI STATUS
        </label>
        <input type="range" min={0.5} max={3} step={0.1} value={zoom} onChange={e => setZoom(Number(e.target.value))}
          className="w-20 accent-cyan-400" title="Zoom" />
        <span className="text-[10px] text-slate-500">{zoom.toFixed(1)}x</span>
        <button onClick={() => { setFilterContinent('All'); setFilterType('All'); setZoom(1); setSelected(null) }}
          className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-cyber-cyan border border-cyber-border px-2 py-1 rounded transition-colors ml-auto">
          <RefreshCw size={9} /> RESET
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Canvas */}
        <div className="flex-1 relative overflow-hidden bg-cyber-bg">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-cyber-cyan/50 text-xs animate-pulse tracking-widest">LOADING GLOBAL MESH...</span>
            </div>
          )}
          <canvas
            ref={canvasRef}
            width={1400}
            height={700}
            onClick={handleCanvasClick}
            className="w-full h-full cursor-crosshair"
            style={{ imageRendering: 'pixelated' }}
          />

          {/* Legend */}
          <div className="absolute bottom-4 left-4 p-3 bg-cyber-card/90 border border-cyber-border rounded space-y-1">
            {(Object.entries(TYPE_COLOR) as [string, string][]).map(([t, c]) => {
              const Icon = TYPE_ICON[t] ?? Server
              return (
                <div key={t} className="flex items-center gap-2 text-[9px]">
                  <Icon size={10} style={{ color: c }} />
                  <span style={{ color: c }}>{t}</span>
                </div>
              )
            })}
            <div className="border-t border-cyber-border/50 mt-1 pt-1 space-y-0.5">
              <div className="flex items-center gap-2 text-[9px] text-amber-400">── SUBSEA CABLE</div>
              <div className="flex items-center gap-2 text-[9px] text-cyan-400">--- LEO LINK</div>
              <div className="flex items-center gap-2 text-[9px] text-cyber-cyan">─── PEERING / HPC</div>
              {showRPKI && <div className="flex items-center gap-2 text-[9px] text-cyber-green">● RPKI VALID</div>}
            </div>
          </div>
        </div>

        {/* Detail panel */}
        <div className="w-64 shrink-0 border-l border-cyber-border bg-cyber-card flex flex-col overflow-y-auto">
          <div className="px-3 py-2 border-b border-cyber-border">
            <span className="text-[10px] text-cyber-cyan tracking-widest font-bold">NODE DETAILS</span>
          </div>
          {selected ? (
            <div className="p-3 space-y-2">
              <div className="flex items-center gap-2">
                {(() => { const Icon = TYPE_ICON[selected.type] ?? Server; return <Icon size={14} style={{ color: TYPE_COLOR[selected.type] }} /> })()}
                <span className="text-xs font-bold text-cyber-cyan">{selected.label}</span>
              </div>
              {[
                { k: 'ID', v: selected.id },
                { k: 'Type', v: selected.type },
                { k: 'Continent', v: selected.continent },
                { k: 'Lat/Lon', v: `${selected.lat.toFixed(4)}, ${selected.lon.toFixed(4)}` },
                { k: 'Operator', v: selected.operator ?? '—' },
                { k: 'Peers', v: selected.peer_count?.toLocaleString() ?? '—' },
                { k: 'Bandwidth', v: selected.bandwidth_gbps ? `${selected.bandwidth_gbps} Gbps` : '—' },
                { k: 'RPKI', v: selected.rpki_valid ? '✓ Valid' : '—' },
              ].map(({ k, v }) => (
                <div key={k} className="flex items-start justify-between gap-2">
                  <span className="text-[10px] text-slate-500 shrink-0">{k}</span>
                  <span className="text-[10px] text-slate-300 text-right">{String(v ?? '—')}</span>
                </div>
              ))}

              {/* Connected edges */}
              <div className="border-t border-cyber-border/50 pt-2">
                <div className="text-[9px] text-slate-500 mb-1 tracking-widest">CONNECTIONS</div>
                {STATIC_EDGES.filter(e => e.source === selected.id || e.target === selected.id).map((e, i) => (
                  <div key={i} className="text-[9px] text-slate-400 py-0.5 border-b border-cyber-border/20">
                    <span className="text-cyber-cyan">{e.source === selected.id ? e.target : e.source}</span>
                    <span className="text-slate-600 ml-1">({e.type})</span>
                    {e.latency_ms && <span className="text-slate-600 ml-1">{e.latency_ms}ms</span>}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              <p className="text-[10px] text-slate-600 italic">Click a node on the canvas to see details.</p>
              <div className="space-y-1">
                <div className="text-[9px] text-slate-500 tracking-widest mb-1">GLOBAL STATS</div>
                {summary && Object.entries(summary.by_type as Record<string,number> ?? {}).map(([t, c]) => (
                  <div key={t} className="flex items-center justify-between text-[10px]">
                    <span style={{ color: TYPE_COLOR[t] ?? '#94a3b8' }}>{t}</span>
                    <span className="text-slate-400">{c}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-1">
                <div className="text-[9px] text-slate-500 tracking-widest mb-1">EDGE TYPES</div>
                {[
                  { t: 'Subsea Cables', c: STATIC_EDGES.filter(e => e.type === 'subsea').length, col: '#f59e0b' },
                  { t: 'Peering Links', c: STATIC_EDGES.filter(e => e.type === 'peering').length, col: '#39ff14' },
                  { t: 'HPC Links', c: STATIC_EDGES.filter(e => e.type === 'hpc_link').length, col: '#00f5ff' },
                  { t: 'LEO Links', c: STATIC_EDGES.filter(e => e.type === 'leo').length, col: '#06b6d4' },
                  { t: 'Cross-Connects', c: STATIC_EDGES.filter(e => e.type === 'cross_connect').length, col: '#a855f7' },
                ].map(({ t, c, col }) => (
                  <div key={t} className="flex items-center justify-between text-[10px]">
                    <span style={{ color: col }}>{t}</span>
                    <span className="text-slate-400">{c}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
