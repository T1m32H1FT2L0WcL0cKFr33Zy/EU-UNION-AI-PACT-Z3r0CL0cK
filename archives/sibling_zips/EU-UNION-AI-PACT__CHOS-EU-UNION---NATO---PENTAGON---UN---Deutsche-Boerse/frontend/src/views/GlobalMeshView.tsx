import { useState, useEffect, useRef, useCallback } from 'react'
import { Globe, Zap, Radio, Satellite, Activity, Wifi, RefreshCw, Filter } from 'lucide-react'

const API = 'http://localhost:3001'

// Anchor: GLOBAL_MESH_LINE_2026_HCOS_FIXED
const MESH_ANCHOR = 'GLOBAL_MESH_LINE_2026_HCOS_FIXED'

interface MeshNode {
  id: string; name: string; anchor: string
  lat: number; lon: number
  type: 'IBX' | 'IXP' | 'SUBSEA_HUB' | 'HPC' | 'QUANTUM' | 'LEO_GS' | 'ROOT_SERVER'
  continent: string; country: string; tier?: number
}
interface MeshLink {
  id: string; anchor: string; from: string; to: string
  type: 'SUBMARINE_CABLE' | 'TERRESTRIAL_FIBER' | 'SATELLITE_MESH' | 'LASER_LINK'
  latency_ms: number; bandwidth_gbps: number; status: string
}
interface Constellation { id: string; name: string; count: number; altitude_km: number; latency_ms: number; bandwidth_gbps: number }
interface WaveData { frequency: number; amplitude: number; phase: number; wavelength: number; stability: number }
interface MeshSummary {
  anchor: string; total_nodes: number; total_links: number; total_constellations: number
  by_type: Record<string, number>; by_continent: Record<string, number>; by_link_type: Record<string, number>
  total_bandwidth_tbps: number; avg_latency_ms: number
}

const NODE_COLOR: Record<string, string> = {
  IBX: '#00f5ff', IXP: '#00ff41', SUBSEA_HUB: '#ff6b00', HPC: '#ff00e5',
  QUANTUM: '#ffe100', LEO_GS: '#7b5ea7', ROOT_SERVER: '#ff4444',
}
const LINK_COLOR: Record<string, string> = {
  SUBMARINE_CABLE: '#00f5ff', TERRESTRIAL_FIBER: '#00ff41', SATELLITE_MESH: '#ff6b00', LASER_LINK: '#ff00e5',
}

function latLonToCanvas(lat: number, lon: number, w: number, h: number): [number, number] {
  const x = ((lon + 180) / 360) * w
  const y = ((90 - lat) / 180) * h
  return [x, y]
}

export default function GlobalMeshView() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animRef = useRef<number>(0)
  const tickRef = useRef(0)

  const [nodes, setNodes] = useState<MeshNode[]>([])
  const [links, setLinks] = useState<MeshLink[]>([])
  const [constellations, setConstellations] = useState<Constellation[]>([])
  const [summary, setSummary] = useState<MeshSummary | null>(null)
  const [wave, setWave] = useState<WaveData | null>(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'map' | 'nodes' | 'links' | 'wave' | 'sat'>('map')
  const [filterType, setFilterType] = useState<string>('ALL')
  const [filterLink, setFilterLink] = useState<string>('ALL')
  const [hoveredNode, setHoveredNode] = useState<MeshNode | null>(null)
  const [search, setSearch] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [meshRes, waveRes] = await Promise.all([
        fetch(`${API}/api/global-mesh`),
        fetch(`${API}/api/global-mesh/wave`),
      ])
      if (meshRes.ok) {
        const d = await meshRes.json()
        setNodes(d.nodes || [])
        setLinks(d.links || [])
        setConstellations(d.constellations || [])
        setSummary(d.summary || null)
      }
      if (waveRes.ok) {
        const d = await waveRes.json()
        setWave(d.wave || null)
      }
    } catch { /* offline */ }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  // ── Canvas rendering ──────────────────────────────────────────────────────
  useEffect(() => {
    if (tab !== 'map') return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const draw = () => {
      const W = canvas.width
      const H = canvas.height
      tickRef.current++
      const t = tickRef.current

      ctx.clearRect(0, 0, W, H)

      // Background
      ctx.fillStyle = '#080d14'
      ctx.fillRect(0, 0, W, H)

      // Grid
      ctx.strokeStyle = 'rgba(0,245,255,0.04)'
      ctx.lineWidth = 1
      for (let lon = -180; lon <= 180; lon += 30) {
        const x = ((lon + 180) / 360) * W
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke()
      }
      for (let lat = -90; lat <= 90; lat += 30) {
        const y = ((90 - lat) / 180) * H
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke()
      }

      // Continent outlines (simplified bounding boxes for visual reference)
      const continentBoxes = [
        { name: 'EU', x1: -25, y1: 34, x2: 40, y2: 71 },
        { name: 'NA', x1: -168, y1: 15, x2: -52, y2: 72 },
        { name: 'AS', x1: 25, y1: -10, x2: 180, y2: 77 },
        { name: 'AF', x1: -20, y1: -35, x2: 52, y2: 37 },
        { name: 'SA', x1: -82, y1: -56, x2: -34, y2: 13 },
        { name: 'OC', x1: 110, y1: -47, x2: 180, y2: -10 },
      ]
      ctx.strokeStyle = 'rgba(0,245,255,0.06)'
      ctx.lineWidth = 1
      continentBoxes.forEach(b => {
        const [x1, y1] = latLonToCanvas(b.y2, b.x1, W, H)
        const [x2, y2] = latLonToCanvas(b.y1, b.x2, W, H)
        ctx.strokeRect(x1, y1, x2 - x1, y2 - y1)
      })

      // Draw filtered links
      const visLinks = filterLink === 'ALL' ? links : links.filter(l => l.type === filterLink)
      visLinks.forEach(link => {
        const fromNode = nodes.find(n => n.id === link.from)
        const toNode = nodes.find(n => n.id === link.to)
        if (!fromNode || !toNode) return

        const [x1, y1] = latLonToCanvas(fromNode.lat, fromNode.lon, W, H)
        const [x2, y2] = latLonToCanvas(toNode.lat, toNode.lon, W, H)
        const color = LINK_COLOR[link.type] || '#ffffff'

        // Animated dash for active links
        const dash = link.type === 'LASER_LINK' ? 4 : link.type === 'SATELLITE_MESH' ? 6 : 0
        const offset = (t * (link.type === 'LASER_LINK' ? 2 : 1)) % 20

        ctx.save()
        ctx.beginPath()
        if (dash > 0) {
          ctx.setLineDash([dash, dash])
          ctx.lineDashOffset = -offset
        } else {
          ctx.setLineDash([])
        }
        ctx.strokeStyle = color + '60'
        ctx.lineWidth = link.bandwidth_gbps > 100 ? 2.5 : link.bandwidth_gbps > 50 ? 1.8 : 1.2
        ctx.shadowColor = color
        ctx.shadowBlur = link.tier === 0 ? 8 : 3

        // Curved arc for submarine cables
        if (link.type === 'SUBMARINE_CABLE') {
          const mx = (x1 + x2) / 2
          const my = (y1 + y2) / 2 - Math.abs(x2 - x1) * 0.08
          ctx.moveTo(x1, y1)
          ctx.quadraticCurveTo(mx, my, x2, y2)
        } else {
          ctx.moveTo(x1, y1)
          ctx.lineTo(x2, y2)
        }
        ctx.stroke()
        ctx.restore()

        // Animated packet along link
        const prog = ((t * 0.8 + (link.latency_ms * 2)) % 100) / 100
        const px = x1 + (x2 - x1) * prog
        const py = y1 + (y2 - y1) * prog
        ctx.beginPath()
        ctx.arc(px, py, 2, 0, Math.PI * 2)
        ctx.fillStyle = color
        ctx.shadowColor = color
        ctx.shadowBlur = 6
        ctx.fill()
      })

      // Draw nodes
      const visNodes = filterType === 'ALL' ? nodes : nodes.filter(n => n.type === filterType)
      visNodes.forEach(node => {
        const [x, y] = latLonToCanvas(node.lat, node.lon, W, H)
        const color = NODE_COLOR[node.type] || '#ffffff'
        const isHovered = hoveredNode?.id === node.id
        const r = node.tier === 0 ? 7 : node.tier === 1 ? 5 : 3.5

        // Pulse for tier-0/1 nodes
        if (node.tier != null && node.tier <= 1) {
          const pulseR = r + 4 + Math.sin(t * 0.05 + node.lat) * 3
          ctx.beginPath()
          ctx.arc(x, y, pulseR, 0, Math.PI * 2)
          ctx.strokeStyle = color + '30'
          ctx.lineWidth = 1
          ctx.stroke()
        }

        ctx.beginPath()
        ctx.arc(x, y, isHovered ? r + 3 : r, 0, Math.PI * 2)
        ctx.fillStyle = color
        ctx.shadowColor = color
        ctx.shadowBlur = isHovered ? 20 : 8
        ctx.fill()

        // Label for hovered or tier-0
        if (isHovered || node.tier === 0) {
          ctx.font = `${isHovered ? 10 : 8}px monospace`
          ctx.fillStyle = '#ffffff'
          ctx.shadowBlur = 0
          ctx.fillText(node.name.replace(' IXP', '').replace(' IBX', '').substring(0, 20), x + r + 3, y + 3)
        }
      })

      // Wave overlay (Mosaic Wave — animated sine)
      if (wave) {
        const freq = wave.frequency / 100
        const amp = wave.amplitude * 8
        ctx.save()
        ctx.globalAlpha = 0.12
        ctx.strokeStyle = '#ff00e5'
        ctx.lineWidth = 1.5
        ctx.setLineDash([])
        ctx.beginPath()
        for (let px = 0; px < W; px++) {
          const py = H / 2 + Math.sin((px / W) * freq * Math.PI * 2 + t * 0.02) * amp
          if (px === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py)
        }
        ctx.stroke()
        ctx.restore()
      }

      // Anchor watermark
      ctx.font = '9px monospace'
      ctx.fillStyle = 'rgba(0,245,255,0.15)'
      ctx.fillText(`⚓ ${MESH_ANCHOR}`, 8, H - 8)

      animRef.current = requestAnimationFrame(draw)
    }

    animRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(animRef.current)
  }, [tab, nodes, links, filterType, filterLink, hoveredNode, wave])

  // Mouse hover on canvas
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width)
    const my = (e.clientY - rect.top) * (canvas.height / rect.height)
    const found = nodes.find(n => {
      const [x, y] = latLonToCanvas(n.lat, n.lon, canvas.width, canvas.height)
      return Math.hypot(x - mx, y - my) < 12
    })
    setHoveredNode(found || null)
  }, [nodes])

  const filteredNodes = nodes.filter(n =>
    (filterType === 'ALL' || n.type === filterType) &&
    (!search || n.name.toLowerCase().includes(search.toLowerCase()) || n.country.toLowerCase().includes(search.toLowerCase()))
  )

  const NODE_TYPES = ['ALL', 'IBX', 'IXP', 'SUBSEA_HUB', 'HPC', 'QUANTUM', 'LEO_GS', 'ROOT_SERVER']
  const LINK_TYPES = ['ALL', 'SUBMARINE_CABLE', 'TERRESTRIAL_FIBER', 'SATELLITE_MESH', 'LASER_LINK']

  return (
    <div className="h-full flex flex-col bg-cyber-bg font-mono overflow-hidden">

      {/* Header */}
      <div className="shrink-0 flex items-center justify-between px-6 py-3 border-b border-cyber-border bg-cyber-card">
        <div className="flex items-center gap-3">
          <Globe size={18} className="text-cyber-cyan" />
          <span className="text-cyber-cyan font-bold tracking-widest text-sm">GLOBAL MESH LINE</span>
          <span className="text-[9px] text-slate-500 font-mono">⚓ {MESH_ANCHOR}</span>
        </div>
        <div className="flex items-center gap-4 text-[10px]">
          {summary && <>
            <span className="text-cyber-cyan">Nodes: <strong>{summary.total_nodes}</strong></span>
            <span className="text-cyber-green">Links: <strong>{summary.total_links}</strong></span>
            <span className="text-cyber-orange">BW: <strong>{summary.total_bandwidth_tbps.toFixed(1)} Tbps</strong></span>
            <span className="text-cyber-magenta">Ø Lat: <strong>{summary.avg_latency_ms}ms</strong></span>
          </>}
          <button onClick={load} className="flex items-center gap-1 text-slate-500 hover:text-cyber-cyan border border-cyber-border px-2 py-1 rounded transition-colors">
            <RefreshCw size={10} /> REFRESH
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="shrink-0 flex gap-1 px-4 pt-2 border-b border-cyber-border bg-cyber-card">
        {[
          { id: 'map', icon: Globe, label: 'MAP' },
          { id: 'nodes', icon: Activity, label: `NODES (${nodes.length})` },
          { id: 'links', icon: Wifi, label: `LINKS (${links.length})` },
          { id: 'wave', icon: Zap, label: 'MOSAIC WAVE' },
          { id: 'sat', icon: Satellite, label: 'SATELLITES' },
        ].map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setTab(id as typeof tab)}
            className={`flex items-center gap-1.5 px-3 py-2 text-[10px] font-bold tracking-widest border-b-2 transition-colors ${
              tab === id ? 'border-cyber-cyan text-cyber-cyan' : 'border-transparent text-slate-500 hover:text-slate-300'
            }`}
          >
            <Icon size={10} /> {label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-hidden">

        {/* MAP TAB */}
        {tab === 'map' && (
          <div className="relative h-full flex flex-col">
            {/* Filter bar */}
            <div className="shrink-0 flex items-center gap-3 px-4 py-2 border-b border-cyber-border bg-cyber-bg/50">
              <Filter size={10} className="text-slate-500" />
              <span className="text-[9px] text-slate-500">NODES:</span>
              <div className="flex gap-1">
                {NODE_TYPES.map(t => (
                  <button key={t} onClick={() => setFilterType(t)}
                    className={`px-2 py-0.5 text-[9px] rounded border transition-colors ${filterType === t ? 'border-cyber-cyan text-cyber-cyan' : 'border-cyber-border text-slate-500 hover:text-slate-300'}`}
                    style={filterType === t && t !== 'ALL' ? { borderColor: NODE_COLOR[t], color: NODE_COLOR[t] } : {}}
                  >{t.replace('_', ' ')}</button>
                ))}
              </div>
              <span className="text-[9px] text-slate-500 ml-2">LINKS:</span>
              <div className="flex gap-1">
                {LINK_TYPES.map(t => (
                  <button key={t} onClick={() => setFilterLink(t)}
                    className={`px-2 py-0.5 text-[9px] rounded border transition-colors ${filterLink === t ? 'border-cyber-cyan text-cyber-cyan' : 'border-cyber-border text-slate-500 hover:text-slate-300'}`}
                    style={filterLink === t && t !== 'ALL' ? { borderColor: LINK_COLOR[t], color: LINK_COLOR[t] } : {}}
                  >{t.replace('_', ' ')}</button>
                ))}
              </div>
            </div>

            {/* Canvas */}
            <div className="flex-1 relative">
              {loading && (
                <div className="absolute inset-0 flex items-center justify-center z-10 bg-cyber-bg/80">
                  <span className="text-cyber-cyan animate-pulse font-mono text-sm">LOADING MESH DATA...</span>
                </div>
              )}
              <canvas
                ref={canvasRef}
                width={1600} height={800}
                className="w-full h-full"
                style={{ imageRendering: 'pixelated' }}
                onMouseMove={handleMouseMove}
                onMouseLeave={() => setHoveredNode(null)}
              />
              {/* Hovered node info */}
              {hoveredNode && (
                <div className="absolute bottom-4 left-4 bg-cyber-card border border-cyber-cyan/40 rounded p-3 font-mono text-[10px] z-10 min-w-[200px]">
                  <div className="text-cyber-cyan font-bold mb-1">{hoveredNode.name}</div>
                  <div className="text-slate-400">ID: <span className="text-slate-200">{hoveredNode.id}</span></div>
                  <div className="text-slate-400">Type: <span style={{ color: NODE_COLOR[hoveredNode.type] }}>{hoveredNode.type}</span></div>
                  <div className="text-slate-400">Continent: <span className="text-slate-200">{hoveredNode.continent}</span></div>
                  <div className="text-slate-400">Country: <span className="text-slate-200">{hoveredNode.country}</span></div>
                  <div className="text-slate-400">Lat/Lon: <span className="text-slate-200">{hoveredNode.lat.toFixed(4)}, {hoveredNode.lon.toFixed(4)}</span></div>
                  {hoveredNode.tier != null && <div className="text-slate-400">Tier: <span className="text-cyber-orange">{hoveredNode.tier}</span></div>}
                  <div className="text-[8px] text-slate-600 mt-1">⚓ {hoveredNode.anchor}</div>
                </div>
              )}
              {/* Legend */}
              <div className="absolute top-4 right-4 bg-cyber-card/90 border border-cyber-border rounded p-2 text-[9px]">
                {Object.entries(NODE_COLOR).map(([type, color]) => (
                  <div key={type} className="flex items-center gap-1.5 mb-0.5">
                    <div className="w-2 h-2 rounded-full" style={{ background: color, boxShadow: `0 0 4px ${color}` }} />
                    <span className="text-slate-400">{type.replace('_', ' ')}</span>
                  </div>
                ))}
                <div className="border-t border-cyber-border/30 mt-1 pt-1">
                  {Object.entries(LINK_COLOR).map(([type, color]) => (
                    <div key={type} className="flex items-center gap-1.5 mb-0.5">
                      <div className="w-4 h-0.5" style={{ background: color }} />
                      <span className="text-slate-500">{type.replace(/_/g, ' ')}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* NODES TAB */}
        {tab === 'nodes' && (
          <div className="h-full flex flex-col overflow-hidden">
            <div className="shrink-0 flex items-center gap-3 px-4 py-2 border-b border-cyber-border">
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search nodes..."
                className="bg-cyber-bg border border-cyber-border text-cyber-cyan text-[10px] px-3 py-1.5 rounded font-mono focus:border-cyber-cyan outline-none w-64"
              />
              <select value={filterType} onChange={e => setFilterType(e.target.value)}
                className="bg-cyber-bg border border-cyber-border text-cyber-cyan text-[10px] px-2 py-1.5 rounded font-mono focus:border-cyber-cyan outline-none">
                {NODE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <span className="text-[10px] text-slate-500">{filteredNodes.length} nodes</span>
            </div>
            <div className="flex-1 overflow-y-auto">
              <table className="cyber-table">
                <thead className="sticky top-0 bg-cyber-card z-10">
                  <tr><th>ANCHOR</th><th>NAME</th><th>TYPE</th><th>CONTINENT</th><th>COUNTRY</th><th>LAT</th><th>LON</th><th>TIER</th></tr>
                </thead>
                <tbody>
                  {filteredNodes.map(n => (
                    <tr key={n.id} className="hover:bg-cyber-cyan/3 transition-colors">
                      <td><span className="font-mono text-[8px] text-slate-600 truncate max-w-[120px] block">{n.anchor}</span></td>
                      <td><span className="text-slate-200 text-xs font-semibold">{n.name}</span></td>
                      <td><span className="cyber-tag text-[8px]" style={{ color: NODE_COLOR[n.type], borderColor: NODE_COLOR[n.type] + '40' }}>{n.type}</span></td>
                      <td><span className="text-slate-400 text-[10px]">{n.continent}</span></td>
                      <td><span className="font-mono text-cyber-cyan text-[10px]">{n.country}</span></td>
                      <td><span className="font-mono text-slate-500 text-[10px]">{n.lat.toFixed(4)}</span></td>
                      <td><span className="font-mono text-slate-500 text-[10px]">{n.lon.toFixed(4)}</span></td>
                      <td>{n.tier != null && <span className="font-mono text-cyber-orange text-[10px]">T{n.tier}</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* LINKS TAB */}
        {tab === 'links' && (
          <div className="h-full flex flex-col overflow-hidden">
            <div className="shrink-0 flex items-center gap-3 px-4 py-2 border-b border-cyber-border">
              <select value={filterLink} onChange={e => setFilterLink(e.target.value)}
                className="bg-cyber-bg border border-cyber-border text-cyber-cyan text-[10px] px-2 py-1.5 rounded font-mono focus:border-cyber-cyan outline-none">
                {LINK_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <span className="text-[10px] text-slate-500">
                {(filterLink === 'ALL' ? links : links.filter(l => l.type === filterLink)).length} links
              </span>
            </div>
            <div className="flex-1 overflow-y-auto">
              <table className="cyber-table">
                <thead className="sticky top-0 bg-cyber-card z-10">
                  <tr><th>ANCHOR</th><th>FROM</th><th>TO</th><th>TYPE</th><th>LATENCY</th><th>BANDWIDTH</th><th>STATUS</th></tr>
                </thead>
                <tbody>
                  {(filterLink === 'ALL' ? links : links.filter(l => l.type === filterLink)).map(l => (
                    <tr key={l.id} className="hover:bg-cyber-cyan/3 transition-colors">
                      <td><span className="font-mono text-[8px] text-slate-600">{l.anchor.substring(0, 28)}…</span></td>
                      <td><span className="font-mono text-[10px] text-cyber-cyan">{l.from}</span></td>
                      <td><span className="font-mono text-[10px] text-cyber-cyan">{l.to}</span></td>
                      <td><span className="cyber-tag text-[8px]" style={{ color: LINK_COLOR[l.type], borderColor: LINK_COLOR[l.type] + '40' }}>{l.type.replace('_', ' ')}</span></td>
                      <td><span className="font-mono text-cyber-orange text-[10px]">{l.latency_ms}ms</span></td>
                      <td><span className="font-mono text-cyber-green text-[10px]">{l.bandwidth_gbps >= 1000 ? `${l.bandwidth_gbps / 1000}Tbps` : `${l.bandwidth_gbps}Gbps`}</span></td>
                      <td><span className={`cyber-tag text-[8px] ${l.status === 'active' ? 'text-cyber-green border-cyber-green/30' : 'text-cyber-orange border-cyber-orange/30'}`}>{l.status?.toUpperCase()}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MOSAIC WAVE TAB */}
        {tab === 'wave' && (
          <div className="p-6 space-y-6 overflow-y-auto h-full">
            <div className="flex items-center gap-3 mb-2">
              <Zap size={16} className="text-cyber-magenta" />
              <h2 className="text-cyber-magenta font-bold tracking-widest text-sm">MOSAIC WAVE — WETTERBASIERTE FREQUENZMODULATION</h2>
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed max-w-2xl">
              Anchor: <span className="text-cyber-cyan">MOSAIC_WAVE_ANCHOR_2026_FIXED</span> — 
              Die Wellenbasis nutzt Wetterdaten (Temperatur, Druck, Wind, Feuchtigkeit) zur Frequenzmodulation. 
              Basis-Frequenz: <span className="text-cyber-magenta">432 Hz</span>. 
              Formel: <span className="text-cyber-cyan font-mono">f = 432 + (T − 20) × 2</span>
            </p>

            {wave && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'FREQUENCY', value: `${wave.frequency.toFixed(1)} Hz`, color: 'text-cyber-magenta', formula: '432 + (T-20)×2' },
                  { label: 'AMPLITUDE', value: wave.amplitude.toFixed(3), color: 'text-cyber-cyan', formula: 'P / 1013.25' },
                  { label: 'PHASE SHIFT', value: `${wave.phase.toFixed(1)}°`, color: 'text-cyber-orange', formula: 'v_wind × 10' },
                  { label: 'WAVELENGTH', value: `${wave.wavelength.toFixed(1)} m`, color: 'text-cyber-green', formula: '300 / (1 + H/100)' },
                ].map(({ label, value, color, formula }) => (
                  <div key={label} className="cyber-card rounded p-4 border border-cyber-magenta/20">
                    <div className="text-[9px] text-slate-500 tracking-widest mb-1">{label}</div>
                    <div className={`text-xl font-bold ${color} mb-1`}>{value}</div>
                    <div className="text-[8px] text-slate-600 font-mono">{formula}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Wave stability bar */}
            {wave && (
              <div className="cyber-card rounded p-4 border border-cyber-magenta/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] text-cyber-magenta tracking-widest">WAVE STABILITY</span>
                  <span className="text-cyber-magenta font-bold">{(wave.stability * 100).toFixed(1)}%</span>
                </div>
                <div className="w-full h-2 bg-cyber-bg rounded overflow-hidden">
                  <div className="h-full bg-cyber-magenta rounded transition-all duration-500" style={{ width: `${wave.stability * 100}%` }} />
                </div>
              </div>
            )}

            {/* Wave parameters table */}
            <div className="cyber-card rounded p-4 border border-cyber-border">
              <div className="text-[9px] text-cyber-cyan tracking-widest mb-3">HARDCODED WAVE PARAMETERS — MOSAIC_WAVE_ANCHOR_2026_FIXED</div>
              <div className="grid grid-cols-3 gap-3 text-[10px]">
                {[
                  ['BASE_FREQUENCY', '432 Hz'], ['AMPLITUDE_MIN', '0.8'], ['AMPLITUDE_MAX', '1.2'],
                  ['PHASE_MIN', '5°'], ['PHASE_MAX', '15°'], ['WAVELENGTH_BASE', '300 m'],
                  ['FREQ_FORMULA', '432 + (T-20)×2'], ['AMP_FORMULA', 'P/1013.25'], ['PHASE_FORMULA', 'v×10'],
                  ['WAVE_FORMULA', '300/(1+H/100)'], ['ATTENUATION', 'e^(-d/1000)'], ['INTERFERENCE', 'constructive/destructive'],
                ].map(([k, v]) => (
                  <div key={k} className="bg-cyber-bg/50 rounded p-2">
                    <div className="text-[8px] text-slate-500">{k}</div>
                    <div className="font-mono text-cyber-cyan">{v}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Global Mesh Line world tour */}
            <div className="cyber-card rounded p-4 border border-cyber-border">
              <div className="text-[9px] text-cyber-cyan tracking-widest mb-3">GLOBAL MESH LINE — WORLD TOUR PATH</div>
              <div className="flex flex-wrap gap-1 font-mono text-[9px]">
                {['Frankfurt', 'London', 'New York', 'Chicago', 'Los Angeles', 'Tokyo', 'Hong Kong', 'Singapore',
                  'Mumbai', 'Dubai', 'Istanbul', 'Paris', 'Amsterdam', 'Stockholm', 'Cape Town',
                  'São Paulo', 'Buenos Aires', 'Santiago', 'Bogotá', 'Toronto', 'Frankfurt'].map((city, i, arr) => (
                  <span key={i} className="flex items-center gap-1">
                    <span className="text-cyber-cyan">{city}</span>
                    {i < arr.length - 1 && <span className="text-slate-600">→</span>}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SATELLITES TAB */}
        {tab === 'sat' && (
          <div className="p-6 space-y-4 overflow-y-auto h-full">
            <div className="flex items-center gap-3 mb-2">
              <Satellite size={16} className="text-cyber-cyan" />
              <h2 className="text-cyber-cyan font-bold tracking-widest text-sm">SATELLITEN-KONSTELLATIONEN — BACKBONE</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {constellations.map(c => (
                <div key={c.id} className="cyber-card rounded p-4 border border-cyber-cyan/20 space-y-2">
                  <div className="font-bold text-cyber-cyan text-sm">{c.name}</div>
                  <div className="text-[8px] text-slate-500 truncate">⚓ {c.id}_2026_FIXED</div>
                  <div className="grid grid-cols-2 gap-1 text-[10px] font-mono">
                    <div><span className="text-slate-600">SATS</span><br /><span className="text-cyber-cyan font-bold">{c.count.toLocaleString()}</span></div>
                    <div><span className="text-slate-600">ALT</span><br /><span className="text-slate-300">{c.altitude_km.toLocaleString()} km</span></div>
                    <div><span className="text-slate-600">LAT</span><br /><span className="text-cyber-orange">{c.latency_ms} ms</span></div>
                    <div><span className="text-slate-600">BW</span><br /><span className="text-cyber-green">{c.bandwidth_gbps} Gbps</span></div>
                  </div>
                </div>
              ))}
            </div>

            {/* Ground stations */}
            <div className="cyber-card rounded p-4 border border-cyber-border">
              <div className="text-[9px] text-cyber-cyan tracking-widest mb-3">LEO GROUND STATIONS ({nodes.filter(n => n.type === 'LEO_GS').length})</div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {nodes.filter(n => n.type === 'LEO_GS').map(gs => (
                  <div key={gs.id} className="bg-cyber-bg/50 rounded p-2 border border-cyber-border">
                    <div className="text-[9px] text-cyber-cyan font-bold">{gs.name}</div>
                    <div className="text-[8px] text-slate-500">{gs.country} · {gs.lat.toFixed(2)}, {gs.lon.toFixed(2)}</div>
                    <div className="text-[8px] text-slate-600 truncate">⚓ {gs.anchor}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Constellation connection matrix */}
            <div className="cyber-card rounded p-4 border border-cyber-border">
              <div className="text-[9px] text-cyber-magenta tracking-widest mb-3">INTER-SATELLITE LASER LINKS (ISL) — ISL_ANCHOR: INTER_SATELLITE_LINK_2026_FIXED</div>
              <div className="space-y-1">
                {links.filter(l => l.type === 'LASER_LINK').map(l => (
                  <div key={l.id} className="flex items-center gap-3 text-[10px] font-mono border-b border-cyber-border/20 pb-1">
                    <Radio size={8} className="text-cyber-magenta shrink-0" />
                    <span className="text-cyber-cyan w-24 shrink-0">{l.from.replace('GS_', '')}</span>
                    <span className="text-slate-600">→</span>
                    <span className="text-cyber-cyan w-24 shrink-0">{l.to.replace('GS_', '')}</span>
                    <span className="text-cyber-magenta">{l.latency_ms}ms</span>
                    <span className="text-cyber-green">{l.bandwidth_gbps}G</span>
                    <span className="text-[8px] text-slate-600 truncate">⚓ {l.anchor}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
