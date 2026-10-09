import { useState, useEffect } from 'react'
import { useAPI } from '../hooks/useAPI'
import {
  Waves, Satellite, Radio, Zap, Shield, Activity,
  Cpu, Globe, Box, Anchor, ChevronLeft, ChevronRight,
  Wifi, Lock, Server, Wind, Thermometer, Droplets,
  Building2, Network, Sparkles, BookOpen, Eye
} from 'lucide-react'

/* ───────── Types ───────── */

type Tab = 'mesh' | 'links' | 'qkd' | 'repeaters' | 'weather' | 'protocols' | 'qec' | 'haps' | 'leo' | 'routing' | 'workflows' | 'teleportation' | 'formulas' | 'wave-viz'

interface MosaicSummary {
  anchor: string
  total_nodes: number
  total_links: number
  active_links: number
  avg_stability: number
  total_bandwidth_gbps: number
  total_distance_km: number
  qkd_status: {
    active_qkd_links: number
    avg_fidelity: number
    total_key_rate_kbps: number
    repeater_count: number
    protocol: string
    pqc_overlay: string
  }
  nodes_by_type: Record<string, number>
}

interface MosaicNode {
  id: string
  name: string
  lat: number
  lon: number
  type: string
  anchor: string
}

interface MosaicLink {
  from_id: string
  to_id: string
  distance_km: number
  classic_bandwidth_gbps: number
  latency_ms: number
  wave_stability: number
  quantum_fidelity?: number
  quantum_key_rate_kbps?: number
  active: boolean
}

interface Repeater {
  id: string
  node_id: string
  generation: number
  qec_code: string
  memory_coherence_ms: number
  status: string
}

interface WavePacket {
  anchor: string
  frequency: number
  amplitude: number
  phase: number
  wavelength: number
  stability: number
  timestamp: number
  source_id: string
}

interface QKDProtocol {
  id: string
  name: string
  type: string
  description: string
  security: string
  max_distance_km: number
  key_rate_per_sec: number
  status: string
}

interface QECCode {
  id: string
  name: string
  type: string
  logical_qubits: number
  physical_qubits: number
  distance: number
  threshold: number
  good_for: string
  status: string
}

interface LEOConstellation {
  name: string
  operator: string
  satellites: number
  altitude_km: number
  inclination_deg: number
  coverage: string
  laser_links: boolean
  status: string
}

interface RoutingStrategy {
  id: string
  name: string
  algorithm: string
  metric: string
  failover_trigger: string
  use_quantum: boolean
  description: string
}

interface FailoverRule {
  condition: string
  action: string
  priority: number
}

interface HPCOrchestrationTier {
  tier: string
  technologies: string[]
  function: string
  status: string
}

interface HybridWorkflow {
  id: string
  name: string
  pattern: string
  classical_phase: string
  quantum_phase: string
  teleportation_required: boolean
  hpc_resources: { cpu_cores: number; gpu_count: number; ram_gb: number }
  qpu_backend: string
  description: string
}

interface QuantumTeleportation {
  id: string
  name: string
  type: string
  description: string
  fidelity: number
  distance_km: number
  protocol: string
  status: string
}

interface WaveVisualization {
  from_node: string
  to_node: string
  wave_path: Array<{ lat: number; lon: number; amplitude: number; phase: number }>
  color: string
  animation_speed: number
  stability_class: string
}

interface MosaicFormulas {
  [key: string]: string
}

/* ───────── Constants ───────── */

const TABS: { id: Tab; icon: React.ElementType; label: string }[] = [
  { id: 'mesh', icon: Globe, label: 'MESH NODES' },
  { id: 'links', icon: Waves, label: 'WAVE LINKS' },
  { id: 'qkd', icon: Lock, label: 'QKD STATUS' },
  { id: 'protocols', icon: Shield, label: 'QKD PROTOCOLS' },
  { id: 'repeaters', icon: Satellite, label: 'REPEATERS' },
  { id: 'qec', icon: Zap, label: 'QEC CODES' },
  { id: 'haps', icon: Radio, label: 'HAPS' },
  { id: 'leo', icon: Satellite, label: 'LEO SAT' },
  { id: 'routing', icon: Network, label: 'ROUTING' },
  { id: 'workflows', icon: Server, label: 'HPC WORKFLOWS' },
  { id: 'teleportation', icon: Sparkles, label: 'TELEPORTATION' },
  { id: 'formulas', icon: BookOpen, label: 'FORMULAS' },
  { id: 'wave-viz', icon: Eye, label: 'WAVE VIZ' },
  { id: 'weather', icon: Wind, label: 'WAVE ENGINE' },
]

const ITEMS_PER_PAGE = 12

/* ───────── Main Component ───────── */

export default function MosaicWaveBrowser() {
  const [tab, setTab] = useState<Tab>('mesh')
  const [page, setPage] = useState(0)

  const { data: summary } = useAPI<MosaicSummary>('/api/mosaic/summary', 0)
  const { data: nodesData } = useAPI<{ nodes: MosaicNode[]; count: number }>('/api/mosaic/nodes', 0)
  const { data: linksData } = useAPI<{ links: MosaicLink[] }>('/api/mosaic/links', 0)
  const { data: qkdData } = useAPI<MosaicSummary['qkd_status']>('/api/mosaic/qkd', 0)
  const { data: repeatersData } = useAPI<{ repeaters: Repeater[]; online: number }>('/api/mosaic/repeaters', 0)
  const { data: protocolsData } = useAPI<{ protocols: QKDProtocol[]; deployed: number }>('/api/mosaic/qkd/protocols', 0)
  const { data: qecData } = useAPI<{ codes: QECCode[]; active: number }>('/api/mosaic/qec/codes', 0)
  const { data: hapsData } = useAPI<{ nodes: MosaicNode[]; count: number }>('/api/mosaic/haps', 0)
  const { data: leoData } = useAPI<{ constellations: LEOConstellation[]; total_satellites: number }>('/api/mosaic/leo', 0)
  const { data: routingData } = useAPI<{ strategies: RoutingStrategy[]; total: number }>('/api/mosaic/routing/strategies', 0)
  const { data: failoverData } = useAPI<{ rules: FailoverRule[]; total: number }>('/api/mosaic/routing/failover', 0)
  const { data: hpcData } = useAPI<{ tiers: HPCOrchestrationTier[]; active: number }>('/api/mosaic/hpc/orchestration', 0)
  const { data: workflowsData } = useAPI<{ workflows: HybridWorkflow[]; total: number; teleportation_based: number }>('/api/mosaic/hpc/workflows', 0)
  const { data: teleportationData } = useAPI<{ teleportations: QuantumTeleportation[]; total: number; active: number; avg_fidelity: number }>('/api/mosaic/teleportation', 0)
  const { data: formulasData } = useAPI<MosaicFormulas>('/api/mosaic/formulas', 0)
  const { data: waveVizData } = useAPI<{ visualizations: WaveVisualization[]; total_active_links: number; showing: number }>('/api/mosaic/all-waves', 0)
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [waveData, setWaveData] = useState<WavePacket | null>(null)

  useEffect(() => { setPage(0) }, [tab])

  useEffect(() => {
    if (!selectedNode) { setWaveData(null); return }
    fetch(`/api/mosaic/nodes/${selectedNode}/wave`)
      .then(r => r.json())
      .then(d => setWaveData(d.wave))
      .catch(() => setWaveData(null))
  }, [selectedNode])

  const nodes = nodesData?.nodes ?? []
  const links = linksData?.links ?? []
  const repeaters = repeatersData?.repeaters ?? []

  const protocols = protocolsData?.protocols ?? []
  const qecCodes = qecData?.codes ?? []
  const haps = hapsData?.nodes ?? []
  const constellations = leoData?.constellations ?? []
  const strategies = routingData?.strategies ?? []
  const failoverRules = failoverData?.rules ?? []
  const hpcTiers = hpcData?.tiers ?? []
  const workflows = workflowsData?.workflows ?? []
  const teleportations = teleportationData?.teleportations ?? []
  const formulas = formulasData ?? {}
  const waveVisualizations = waveVizData?.visualizations ?? []

  const filtered =
    tab === 'mesh' ? nodes :
    tab === 'links' ? links.filter(l => l.active) :
    tab === 'repeaters' ? repeaters :
    tab === 'protocols' ? protocols :
    tab === 'qec' ? qecCodes :
    tab === 'haps' ? haps :
    tab === 'leo' ? constellations :
    tab === 'routing' ? strategies :
    tab === 'workflows' ? workflows :
    tab === 'teleportation' ? teleportations :
    tab === 'wave-viz' ? waveVisualizations :
    []

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE))
  const current = filtered.slice(page * ITEMS_PER_PAGE, (page + 1) * ITEMS_PER_PAGE)

  return (
    <div className="p-6 space-y-6 overflow-auto h-full">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Waves size={20} className="text-cyber-cyan" />
        <h2 className="text-xl font-mono font-bold text-white tracking-wider">
          MOSAIC WAVE ENGINE <span className="text-cyber-cyan/70 text-xs">v2026.04</span>
        </h2>
        {summary && (
          <span className="ml-auto font-mono text-[10px] text-cyber-green bg-cyber-green/10 border border-cyber-green/30 px-2 py-0.5 rounded">
            ANCHOR: {summary.anchor}
          </span>
        )}
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <SummaryCard icon={Globe} label="MESH NODES" value={summary.total_nodes} color="text-cyber-cyan" />
          <SummaryCard icon={Activity} label="ACTIVE LINKS" value={summary.active_links} color="text-cyber-green" />
          <SummaryCard icon={Waves} label="AVG STABILITY" value={`${(summary.avg_stability * 100).toFixed(1)}%`} color="text-cyber-yellow" />
          <SummaryCard icon={Zap} label="BANDWIDTH" value={`${summary.total_bandwidth_gbps.toFixed(1)} Gbps`} color="text-cyber-magenta" />
        </div>
      )}

      {/* QKD Status Bar */}
      {qkdData && (
        <div className="flex items-center gap-4 bg-cyber-card border border-cyber-border rounded px-4 py-2 overflow-x-auto">
          <div className="flex items-center gap-2 text-[10px] font-mono">
            <Lock size={12} className="text-cyber-green" />
            <span className="text-cyber-green">QKD ACTIVE</span>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono">
            <Shield size={12} className="text-cyber-cyan" />
            <span className="text-slate-400">FIDELITY</span>
            <span className="text-cyber-cyan font-bold">{(qkdData.avg_fidelity * 100).toFixed(1)}%</span>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono">
            <Wifi size={12} className="text-cyber-magenta" />
            <span className="text-slate-400">KEY RATE</span>
            <span className="text-cyber-magenta font-bold">{qkdData.total_key_rate_kbps.toLocaleString()} kbps</span>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono">
            <Satellite size={12} className="text-cyber-orange" />
            <span className="text-slate-400">REPEATERS</span>
            <span className="text-cyber-orange font-bold">{qkdData.repeater_count}</span>
          </div>
          <div className="ml-auto flex items-center gap-2 text-[10px] font-mono text-slate-500">
            <Box size={12} />
            <span>{qkdData.protocol}</span>
            <span className="text-cyber-yellow">+ {qkdData.pqc_overlay}</span>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 border-b border-cyber-border">
        {TABS.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-1.5 px-3 py-2 font-mono text-[10px] tracking-widest transition-all ${
              tab === id
                ? 'text-cyber-cyan border-b-2 border-cyber-cyan bg-cyber-cyan/5'
                : 'text-slate-500 hover:text-cyber-cyan hover:bg-cyber-cyan/5'
            }`}
          >
            <Icon size={12} />
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="space-y-3">
        {tab === 'mesh' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {current.map(node => (
                <button
                  key={node.id}
                  onClick={() => setSelectedNode(node.id === selectedNode ? null : node.id)}
                  className={`cyber-card rounded p-3 text-left transition-all hover:border-cyber-cyan/40 ${
                    selectedNode === node.id ? 'border-cyber-cyan/60 ring-1 ring-cyber-cyan/30' : 'border-cyber-border'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <NodeIcon type={node.type} />
                    <span className="text-[10px] font-mono text-cyber-cyan font-bold">{node.id}</span>
                    <span className="ml-auto text-[9px] font-mono text-slate-500 bg-slate-800/50 px-1.5 py-0.5 rounded">{node.type}</span>
                  </div>
                  <div className="text-xs text-slate-300 mb-1 truncate">{node.name}</div>
                  <div className="flex items-center gap-2 text-[9px] font-mono text-slate-500">
                    <span>Lat {node.lat.toFixed(2)}</span>
                    <span>Lon {node.lon.toFixed(2)}</span>
                  </div>
                  <div className="mt-2 text-[9px] font-mono text-cyber-orange truncate">
                    <Anchor size={8} className="inline mr-1" />
                    {node.anchor}
                  </div>
                </button>
              ))}
            </div>

            {/* Wave Panel */}
            {selectedNode && waveData && (
              <div className="cyber-card rounded p-4 border border-cyber-cyan/30 bg-cyber-cyan/5">
                <div className="flex items-center gap-2 mb-3">
                  <Waves size={14} className="text-cyber-cyan" />
                  <span className="font-mono text-[10px] text-cyber-cyan tracking-widest">
                    WAVE PACKET — {selectedNode}
                  </span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-[10px] font-mono">
                  <WaveMetric icon={Radio} label="FREQ" value={`${waveData.frequency} Hz`} color="text-cyber-cyan" />
                  <WaveMetric icon={Activity} label="AMPLITUDE" value={waveData.amplitude.toFixed(4)} color="text-cyber-green" />
                  <WaveMetric icon={Wind} label="PHASE" value={`${waveData.phase}°`} color="text-cyber-yellow" />
                  <WaveMetric icon={Droplets} label="WAVELENGTH" value={`${waveData.wavelength} m`} color="text-cyber-magenta" />
                  <WaveMetric icon={Shield} label="STABILITY" value={`${(waveData.stability * 100).toFixed(2)}%`} color={waveData.stability > 0.7 ? 'text-cyber-green' : 'text-cyber-orange'} />
                </div>
                <div className="mt-2 text-[9px] font-mono text-slate-500">
                  ANCHOR: <span className="text-cyber-cyan">{waveData.anchor}</span> | SOURCE: <span className="text-cyber-cyan">{waveData.source_id}</span>
                </div>
              </div>
            )}
          </>
        )}

        {tab === 'links' && (
          <div className="space-y-2">
            {current.map((link: MosaicLink, i) => (
              <div key={`${link.from_id}-${link.to_id}`} className="cyber-card rounded p-3 border border-cyber-border hover:border-cyber-cyan/40 transition-all">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-mono text-slate-500 w-6">#{page * ITEMS_PER_PAGE + i + 1}</span>
                  <Server size={12} className="text-cyber-cyan" />
                  <span className="text-[11px] font-mono font-bold text-cyber-cyan">{link.from_id}</span>
                  <span className="text-slate-500">→</span>
                  <Server size={12} className="text-cyber-magenta" />
                  <span className="text-[11px] font-mono font-bold text-cyber-magenta">{link.to_id}</span>
                  <span className="ml-auto text-[10px] font-mono text-slate-400">{link.distance_km.toFixed(0)} km</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mt-2 text-[10px] font-mono">
                  <span className="text-slate-500">BW: <span className="text-cyber-cyan">{link.classic_bandwidth_gbps.toFixed(1)} Gbps</span></span>
                  <span className="text-slate-500">Lat: <span className="text-cyber-green">{link.latency_ms} ms</span></span>
                  <span className="text-slate-500">Stab: <span className={link.wave_stability > 0.7 ? 'text-cyber-green' : 'text-cyber-orange'}>{(link.wave_stability * 100).toFixed(1)}%</span></span>
                  {link.quantum_fidelity !== undefined && (
                    <span className="text-slate-500">Fid: <span className="text-cyber-magenta">{(link.quantum_fidelity * 100).toFixed(1)}%</span></span>
                  )}
                  {link.quantum_key_rate_kbps !== undefined && (
                    <span className="text-slate-500">Key: <span className="text-cyber-yellow">{link.quantum_key_rate_kbps} kbps</span></span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'qkd' && qkdData && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="cyber-card rounded p-4 border border-cyber-magenta/30">
              <div className="flex items-center gap-2 mb-3">
                <Lock size={14} className="text-cyber-magenta" />
                <span className="font-mono text-[10px] text-cyber-magenta/70 tracking-widest">QKD OVERVIEW</span>
              </div>
              <div className="space-y-2 text-[11px] font-mono">
                <StatRow label="Active QKD Links" value={qkdData.active_qkd_links} color="text-cyber-magenta" />
                <StatRow label="Avg Fidelity" value={`${(qkdData.avg_fidelity * 100).toFixed(2)}%`} color="text-cyber-green" />
                <StatRow label="Total Key Rate" value={`${qkdData.total_key_rate_kbps.toLocaleString()} kbps`} color="text-cyber-cyan" />
                <StatRow label="Online Repeaters" value={qkdData.repeater_count} color="text-cyber-orange" />
                <StatRow label="Protocol" value={qkdData.protocol} color="text-cyber-yellow" />
                <StatRow label="PQC Overlay" value={qkdData.pqc_overlay} color="text-cyber-green" />
              </div>
            </div>
            <div className="cyber-card rounded p-4 border border-cyber-cyan/30">
              <div className="flex items-center gap-2 mb-3">
                <Shield size={14} className="text-cyber-cyan" />
                <span className="font-mono text-[10px] text-cyber-cyan/70 tracking-widest">SECURITY STATUS</span>
              </div>
              <div className="space-y-3 text-[11px] font-mono text-slate-400">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-cyber-green animate-pulse" style={{ boxShadow: '0 0 6px #00ff41' }} />
                  <span>Information-theoretic security active</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-cyber-green animate-pulse" style={{ boxShadow: '0 0 6px #00ff41' }} />
                  <span>BB84 + E91 hybrid protocol running</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-cyber-green animate-pulse" style={{ boxShadow: '0 0 6px #00ff41' }} />
                  <span>ML-KEM-768 post-quantum overlay active</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-cyber-yellow animate-pulse" style={{ boxShadow: '0 0 6px #eab308' }} />
                  <span>Eavesdrop detection via QBER monitoring</span>
                </div>
                <div className="mt-4 p-2 bg-cyber-cyan/5 border border-cyber-cyan/20 rounded text-[9px]">
                  <span className="text-cyber-cyan">Hardcoded Fix Points:</span> All quantum anchors verified against <span className="text-cyber-orange">MOSAIC_WAVE_2026_FIXED</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'repeaters' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {current.map((r: Repeater) => (
              <div key={r.id} className="cyber-card rounded p-3 border border-cyber-border hover:border-cyber-cyan/40 transition-all">
                <div className="flex items-center gap-2 mb-2">
                  <Satellite size={12} className="text-cyber-cyan" />
                  <span className="text-[10px] font-mono text-cyber-cyan font-bold">{r.id}</span>
                  <span className={`ml-auto text-[9px] font-mono px-1.5 py-0.5 rounded ${
                    r.status === 'online' ? 'text-cyber-green bg-cyber-green/10 border border-cyber-green/30' :
                    r.status === 'maintenance' ? 'text-cyber-yellow bg-cyber-yellow/10 border border-cyber-yellow/30' :
                    'text-cyber-red bg-cyber-red/10 border border-cyber-red/30'
                  }`}>
                    {r.status.toUpperCase()}
                  </span>
                </div>
                <div className="space-y-1 text-[10px] font-mono text-slate-400">
                  <div>Node: <span className="text-slate-300">{r.node_id}</span></div>
                  <div>Generation: <span className="text-cyber-yellow">{r.generation}G</span></div>
                  <div>QEC Code: <span className="text-cyber-magenta">{r.qec_code}</span></div>
                  <div>Coherence: <span className="text-cyber-cyan">{r.memory_coherence_ms} ms</span></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'weather' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="cyber-card rounded p-4 border border-cyber-yellow/30">
              <div className="flex items-center gap-2 mb-3">
                <Wind size={14} className="text-cyber-yellow" />
                <span className="font-mono text-[10px] text-cyber-yellow/70 tracking-widest">WAVE PARAMETERS</span>
              </div>
              <div className="space-y-3 text-[11px] font-mono">
                <div className="flex justify-between border-b border-cyber-border pb-1">
                  <span className="text-slate-500">Base Frequency</span>
                  <span className="text-cyber-cyan font-bold">432 Hz</span>
                </div>
                <div className="flex justify-between border-b border-cyber-border pb-1">
                  <span className="text-slate-500">Modulation</span>
                  <span className="text-cyber-magenta">Temp→Freq, Pressure→Amp, Wind→Phase, Humidity→λ</span>
                </div>
                <div className="flex justify-between border-b border-cyber-border pb-1">
                  <span className="text-slate-500">Attenuation Model</span>
                  <span className="text-cyber-green">exp(-d/800) km⁻¹</span>
                </div>
                <div className="flex justify-between border-b border-cyber-border pb-1">
                  <span className="text-slate-500">Stability Floor</span>
                  <span className="text-cyber-orange">0.3 (hard minimum)</span>
                </div>
                <div className="flex justify-between border-b border-cyber-border pb-1">
                  <span className="text-slate-500">Failover Trigger</span>
                  <span className="text-cyber-red">S &lt; 0.4 → Fiber/Sat fallback</span>
                </div>
              </div>
            </div>
            <div className="cyber-card rounded p-4 border border-cyber-cyan/30">
              <div className="flex items-center gap-2 mb-3">
                <Activity size={14} className="text-cyber-cyan" />
                <span className="font-mono text-[10px] text-cyber-cyan/70 tracking-widest">FORMULA REFERENCE</span>
              </div>
              <div className="space-y-2 text-[10px] font-mono text-slate-400">
                <div className="p-2 bg-slate-900/50 rounded border border-slate-800">
                  <span className="text-cyber-cyan">f(T)</span> = 432 + 2·(T - 20) Hz
                </div>
                <div className="p-2 bg-slate-900/50 rounded border border-slate-800">
                  <span className="text-cyber-cyan">A(P)</span> = P / 1013.25
                </div>
                <div className="p-2 bg-slate-900/50 rounded border border-slate-800">
                  <span className="text-cyber-cyan">φ(v)</span> = 10·v °
                </div>
                <div className="p-2 bg-slate-900/50 rounded border border-slate-800">
                  <span className="text-cyber-cyan">λ(H)</span> = 300 / (1 + 0.01·H) m
                </div>
                <div className="p-2 bg-slate-900/50 rounded border border-slate-800">
                  <span className="text-cyber-cyan">S(T,P,v,H)</span> = max(0.3, 1 - a|T-20| - bH/100 + cP/2000 - dv)
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'protocols' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {current.map((p: QKDProtocol) => (
              <div key={p.id} className="cyber-card rounded p-3 border border-cyber-border hover:border-cyber-cyan/40 transition-all">
                <div className="flex items-center gap-2 mb-2">
                  <Shield size={12} className="text-cyber-cyan" />
                  <span className="text-[10px] font-mono text-cyber-cyan font-bold">{p.id}</span>
                  <span className={`ml-auto text-[9px] font-mono px-1.5 py-0.5 rounded ${
                    p.status === 'deployed' ? 'text-cyber-green bg-cyber-green/10 border border-cyber-green/30' :
                    'text-cyber-yellow bg-cyber-yellow/10 border border-cyber-yellow/30'
                  }`}>{p.status.toUpperCase()}</span>
                </div>
                <div className="text-xs text-slate-300 mb-1">{p.name}</div>
                <div className="text-[9px] font-mono text-slate-500 mb-2 leading-relaxed">{p.description}</div>
                <div className="flex items-center gap-3 text-[9px] font-mono text-slate-400">
                  <span>Dist: <span className="text-cyber-cyan">{p.max_distance_km} km</span></span>
                  <span>Rate: <span className="text-cyber-green">{p.key_rate_per_sec} Hz</span></span>
                  <span>Sec: <span className="text-cyber-magenta">{p.security}</span></span>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'qec' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {current.map((c: QECCode) => (
              <div key={c.id} className="cyber-card rounded p-3 border border-cyber-border hover:border-cyber-cyan/40 transition-all">
                <div className="flex items-center gap-2 mb-2">
                  <Zap size={12} className="text-cyber-magenta" />
                  <span className="text-[10px] font-mono text-cyber-magenta font-bold">{c.id}</span>
                  <span className={`ml-auto text-[9px] font-mono px-1.5 py-0.5 rounded ${
                    c.status === 'active' ? 'text-cyber-green bg-cyber-green/10 border border-cyber-green/30' :
                    'text-cyber-yellow bg-cyber-yellow/10 border border-cyber-yellow/30'
                  }`}>{c.status.toUpperCase()}</span>
                </div>
                <div className="text-xs text-slate-300 mb-1">{c.name}</div>
                <div className="text-[9px] font-mono text-slate-500 mb-2">{c.good_for}</div>
                <div className="grid grid-cols-3 gap-1 text-[9px] font-mono text-slate-400">
                  <div className="bg-slate-900/50 p-1 rounded text-center">L:{c.logical_qubits}</div>
                  <div className="bg-slate-900/50 p-1 rounded text-center">P:{c.physical_qubits}</div>
                  <div className="bg-slate-900/50 p-1 rounded text-center">d:{c.distance}</div>
                </div>
                <div className="mt-1 text-[9px] font-mono text-slate-500">
                  Thresh: <span className="text-cyber-cyan">{c.threshold}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'haps' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {current.map((n: MosaicNode) => (
              <div key={n.id} className="cyber-card rounded p-3 border border-cyber-border hover:border-cyber-cyan/40 transition-all">
                <div className="flex items-center gap-2 mb-2">
                  <Radio size={12} className="text-cyber-yellow" />
                  <span className="text-[10px] font-mono text-cyber-yellow font-bold">{n.id}</span>
                  <span className="ml-auto text-[9px] font-mono text-slate-500 bg-slate-800/50 px-1.5 py-0.5 rounded">{n.type}</span>
                </div>
                <div className="text-xs text-slate-300 mb-1">{n.name}</div>
                <div className="flex items-center gap-2 text-[9px] font-mono text-slate-500">
                  <span>Lat {n.lat.toFixed(2)}</span>
                  <span>Lon {n.lon.toFixed(2)}</span>
                </div>
                <div className="mt-1 text-[9px] font-mono text-cyber-orange truncate">
                  <Anchor size={8} className="inline mr-1" />
                  {n.anchor}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'leo' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {current.map((c: LEOConstellation) => (
              <div key={c.name} className="cyber-card rounded p-3 border border-cyber-border hover:border-cyber-cyan/40 transition-all">
                <div className="flex items-center gap-2 mb-2">
                  <Satellite size={12} className="text-cyber-cyan" />
                  <span className="text-[10px] font-mono text-cyber-cyan font-bold">{c.name}</span>
                  <span className={`ml-auto text-[9px] font-mono px-1.5 py-0.5 rounded ${
                    c.status === 'operational' ? 'text-cyber-green bg-cyber-green/10 border border-cyber-green/30' :
                    c.status === 'deploying' ? 'text-cyber-yellow bg-cyber-yellow/10 border border-cyber-yellow/30' :
                    'text-slate-500 bg-slate-800/50 border border-slate-700/30'
                  }`}>{c.status.toUpperCase()}</span>
                </div>
                <div className="text-[9px] font-mono text-slate-500 mb-1">{c.operator}</div>
                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-400">
                  <span>Sats: <span className="text-cyber-magenta font-bold">{c.satellites.toLocaleString()}</span></span>
                  <span>Alt: <span className="text-cyber-cyan">{c.altitude_km} km</span></span>
                  <span>Incl: <span className="text-cyber-yellow">{c.inclination_deg}°</span></span>
                  <span>Laser: <span className={c.laser_links ? 'text-cyber-green' : 'text-cyber-red'}>{c.laser_links ? 'YES' : 'NO'}</span></span>
                </div>
                <div className="mt-1 text-[9px] font-mono text-slate-500">Coverage: <span className="text-cyber-green">{c.coverage}</span></div>
              </div>
            ))}
          </div>
        )}

        {tab === 'routing' && (
          <div className="space-y-3">
            {current.map((s: RoutingStrategy) => (
              <div key={s.id} className="cyber-card rounded p-3 border border-cyber-border hover:border-cyber-cyan/40 transition-all">
                <div className="flex items-center gap-2 mb-2">
                  <Network size={12} className="text-cyber-cyan" />
                  <span className="text-[10px] font-mono text-cyber-cyan font-bold">{s.id}</span>
                  <span className={`ml-auto text-[9px] font-mono px-1.5 py-0.5 rounded ${
                    s.use_quantum ? 'text-cyber-green bg-cyber-green/10 border border-cyber-green/30' :
                    'text-slate-500 bg-slate-800/50 border border-slate-700/30'
                  }`}>{s.use_quantum ? 'QUANTUM' : 'CLASSICAL'}</span>
                </div>
                <div className="text-xs text-slate-300 mb-1">{s.name}</div>
                <div className="text-[9px] font-mono text-slate-500 mb-1">{s.description}</div>
                <div className="grid grid-cols-2 gap-1 text-[9px] font-mono text-slate-400">
                  <span>Algo: <span className="text-cyber-magenta">{s.algorithm}</span></span>
                  <span>Metric: <span className="text-cyber-yellow">{s.metric}</span></span>
                </div>
                <div className="mt-1 text-[9px] font-mono text-cyber-red">Failover: {s.failover_trigger}</div>
              </div>
            ))}
            {failoverRules.length > 0 && (
              <div className="cyber-card rounded p-3 border border-cyber-red/30 bg-cyber-red/5">
                <div className="flex items-center gap-2 mb-2">
                  <Shield size={12} className="text-cyber-red" />
                  <span className="font-mono text-[10px] text-cyber-red/70 tracking-widest">FAILOVER RULES</span>
                </div>
                <div className="space-y-1">
                  {failoverRules.map((r: FailoverRule, i: number) => (
                    <div key={i} className="flex items-center gap-2 text-[9px] font-mono text-slate-400">
                      <span className="w-5 text-slate-600">P{r.priority}</span>
                      <span className="text-cyber-orange">IF</span>
                      <span className="text-slate-300">{r.condition}</span>
                      <span className="text-cyber-green">→</span>
                      <span className="text-cyber-cyan">{r.action}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'workflows' && (
          <div className="space-y-3">
            {current.map((w: HybridWorkflow) => (
              <div key={w.id} className="cyber-card rounded p-3 border border-cyber-border hover:border-cyber-cyan/40 transition-all">
                <div className="flex items-center gap-2 mb-2">
                  <Server size={12} className="text-cyber-cyan" />
                  <span className="text-[10px] font-mono text-cyber-cyan font-bold">{w.id}</span>
                  <span className={`ml-auto text-[9px] font-mono px-1.5 py-0.5 rounded ${
                    w.teleportation_required ? 'text-cyber-green bg-cyber-green/10 border border-cyber-green/30' :
                    'text-slate-500 bg-slate-800/50 border border-slate-700/30'
                  }`}>{w.teleportation_required ? 'TELEPORT' : 'LOCAL'}</span>
                </div>
                <div className="text-xs text-slate-300 mb-1">{w.name}</div>
                <div className="text-[9px] font-mono text-slate-500 mb-2">{w.description}</div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-2">
                  <div className="bg-slate-900/50 p-2 rounded border border-slate-800">
                    <div className="text-[8px] font-mono text-slate-600 mb-0.5">CLASSICAL PHASE</div>
                    <div className="text-[9px] font-mono text-cyber-cyan leading-tight">{w.classical_phase}</div>
                  </div>
                  <div className="bg-slate-900/50 p-2 rounded border border-slate-800">
                    <div className="text-[8px] font-mono text-slate-600 mb-0.5">QUANTUM PHASE</div>
                    <div className="text-[9px] font-mono text-cyber-magenta leading-tight">{w.quantum_phase}</div>
                  </div>
                  <div className="bg-slate-900/50 p-2 rounded border border-slate-800">
                    <div className="text-[8px] font-mono text-slate-600 mb-0.5">HPC RESOURCES</div>
                    <div className="text-[9px] font-mono text-cyber-green leading-tight">
                      {w.hpc_resources.cpu_cores} CPU · {w.hpc_resources.gpu_count} GPU · {w.hpc_resources.ram_gb}GB
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-[9px] font-mono text-slate-400">
                  <span>Pattern: <span className="text-cyber-yellow">{w.pattern}</span></span>
                  <span>QPU: <span className="text-cyber-magenta">{w.qpu_backend}</span></span>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'teleportation' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {current.map((t: QuantumTeleportation) => (
              <div key={t.id} className="cyber-card rounded p-3 border border-cyber-border hover:border-cyber-cyan/40 transition-all">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles size={12} className="text-cyber-magenta" />
                  <span className="text-[10px] font-mono text-cyber-magenta font-bold">{t.id}</span>
                  <span className={`ml-auto text-[9px] font-mono px-1.5 py-0.5 rounded ${
                    t.status === 'active' ? 'text-cyber-green bg-cyber-green/10 border border-cyber-green/30' :
                    t.status === 'experimental' ? 'text-cyber-yellow bg-cyber-yellow/10 border border-cyber-yellow/30' :
                    'text-slate-500 bg-slate-800/50 border border-slate-700/30'
                  }`}>{t.status.toUpperCase()}</span>
                </div>
                <div className="text-xs text-slate-300 mb-1">{t.name}</div>
                <div className="text-[9px] font-mono text-slate-500 mb-2">{t.description}</div>
                <div className="grid grid-cols-3 gap-2 mb-2">
                  <div className="bg-slate-900/50 p-1.5 rounded border border-slate-800 text-center">
                    <div className="text-[8px] font-mono text-slate-600">FIDELITY</div>
                    <div className="text-[10px] font-mono text-cyber-green font-bold">{(t.fidelity * 100).toFixed(1)}%</div>
                  </div>
                  <div className="bg-slate-900/50 p-1.5 rounded border border-slate-800 text-center">
                    <div className="text-[8px] font-mono text-slate-600">DISTANCE</div>
                    <div className="text-[10px] font-mono text-cyber-cyan font-bold">{t.distance_km} km</div>
                  </div>
                  <div className="bg-slate-900/50 p-1.5 rounded border border-slate-800 text-center">
                    <div className="text-[8px] font-mono text-slate-600">TYPE</div>
                    <div className="text-[8px] font-mono text-cyber-yellow uppercase">{t.type.replace('_', ' ')}</div>
                  </div>
                </div>
                <div className="text-[9px] font-mono text-slate-400">
                  Protocol: <span className="text-cyber-magenta">{t.protocol}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'formulas' && (
          <div className="space-y-2">
            {Object.entries(formulas).map(([key, formula]) => (
              <div key={key} className="cyber-card rounded p-3 border border-cyber-border hover:border-cyber-cyan/40 transition-all">
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen size={12} className="text-cyber-cyan" />
                  <span className="text-[10px] font-mono text-cyber-cyan font-bold uppercase">{key.replace(/_/g, ' ')}</span>
                </div>
                <div className="bg-slate-900/80 p-3 rounded border border-slate-800 font-mono text-[11px] text-slate-300 overflow-x-auto">
                  {formula}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'wave-viz' && (
          <div className="space-y-3">
            {current.map((viz: WaveVisualization, idx: number) => (
              <div key={idx} className="cyber-card rounded p-3 border border-cyber-border hover:border-cyber-cyan/40 transition-all">
                <div className="flex items-center gap-2 mb-2">
                  <Eye size={12} className="text-cyber-cyan" />
                  <span className="text-[10px] font-mono text-cyber-cyan font-bold">{viz.from_node} → {viz.to_node}</span>
                  <span className={`ml-auto text-[9px] font-mono px-1.5 py-0.5 rounded ${
                    viz.stability_class === 'high' ? 'text-cyber-green bg-cyber-green/10 border border-cyber-green/30' :
                    viz.stability_class === 'medium' ? 'text-cyber-yellow bg-cyber-yellow/10 border border-cyber-yellow/30' :
                    'text-cyber-red bg-cyber-red/10 border border-cyber-red/30'
                  }`}>{viz.stability_class.toUpperCase()}</span>
                </div>
                <div className="grid grid-cols-4 gap-2 mb-2">
                  <div className="bg-slate-900/50 p-1.5 rounded border border-slate-800 text-center">
                    <div className="text-[8px] font-mono text-slate-600">PATH POINTS</div>
                    <div className="text-[10px] font-mono text-cyber-cyan font-bold">{viz.wave_path.length}</div>
                  </div>
                  <div className="bg-slate-900/50 p-1.5 rounded border border-slate-800 text-center">
                    <div className="text-[8px] font-mono text-slate-600">SPEED</div>
                    <div className="text-[10px] font-mono text-cyber-magenta font-bold">{viz.animation_speed.toFixed(2)}x</div>
                  </div>
                  <div className="bg-slate-900/50 p-1.5 rounded border border-slate-800 text-center">
                    <div className="text-[8px] font-mono text-slate-600">COLOR</div>
                    <div className="w-full h-3 rounded mt-0.5" style={{ backgroundColor: viz.color }}></div>
                  </div>
                  <div className="bg-slate-900/50 p-1.5 rounded border border-slate-800 text-center">
                    <div className="text-[8px] font-mono text-slate-600">AVG AMP</div>
                    <div className="text-[10px] font-mono text-cyber-green font-bold">
                      {(viz.wave_path.reduce((s, p) => s + p.amplitude, 0) / viz.wave_path.length).toFixed(3)}
                    </div>
                  </div>
                </div>
                <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
                  <div className="text-[8px] font-mono text-slate-600 mb-1">WAVE PATH PREVIEW (first 5 points)</div>
                  <div className="space-y-0.5">
                    {viz.wave_path.slice(0, 5).map((point, i) => (
                      <div key={i} className="text-[9px] font-mono text-slate-400 flex gap-3">
                        <span>Lat: <span className="text-cyber-cyan">{point.lat.toFixed(2)}</span></span>
                        <span>Lon: <span className="text-cyber-cyan">{point.lon.toFixed(2)}</span></span>
                        <span>Amp: <span className="text-cyber-green">{point.amplitude.toFixed(3)}</span></span>
                        <span>Phase: <span className="text-cyber-magenta">{point.phase.toFixed(1)}°</span></span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between pt-4 border-t border-cyber-border">
        <div className="text-[10px] font-mono text-slate-500">
          {filtered.length > 0 ? `Showing ${page * ITEMS_PER_PAGE + 1}–${Math.min((page + 1) * ITEMS_PER_PAGE, filtered.length)} of ${filtered.length}` : 'No data'}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0} className="p-1 text-slate-500 hover:text-cyber-cyan disabled:opacity-30">
            <ChevronLeft size={16} />
          </button>
          <span className="text-[10px] font-mono text-slate-400 w-16 text-center">
            {page + 1} / {totalPages}
          </span>
          <button onClick={() => setPage(Math.min(totalPages - 1, page + 1))} disabled={page >= totalPages - 1} className="p-1 text-slate-500 hover:text-cyber-cyan disabled:opacity-30">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}

/* ───────── Helpers ───────── */

function SummaryCard({ icon: Icon, label, value, color }: { icon: React.ElementType; label: string; value: number | string; color: string }) {
  return (
    <div className="cyber-card rounded p-3 border border-cyber-border">
      <div className="flex items-center gap-2 mb-1">
        <Icon size={12} className={color} />
        <span className="text-[9px] font-mono text-slate-500 tracking-widest">{label}</span>
      </div>
      <div className={`text-2xl font-bold font-mono ${color}`}>{value}</div>
    </div>
  )
}

function NodeIcon({ type }: { type: string }) {
  if (type === 'IBX') return <Building2 size={12} className="text-cyber-cyan" />
  if (type === 'IXP') return <Network size={12} className="text-cyber-green" />
  if (type === 'HAPS') return <Radio size={12} className="text-cyber-yellow" />
  if (type === 'LEO') return <Satellite size={12} className="text-cyber-magenta" />
  if (type === 'ROOT_SERVER') return <Server size={12} className="text-cyber-orange" />
  return <Globe size={12} className="text-slate-500" />
}

function WaveMetric({ icon: Icon, label, value, color }: { icon: React.ElementType; label: string; value: string; color: string }) {
  return (
    <div className="text-center">
      <Icon size={12} className={`mx-auto mb-1 ${color}`} />
      <div className="text-[9px] text-slate-500 mb-0.5">{label}</div>
      <div className={`text-xs font-bold ${color}`}>{value}</div>
    </div>
  )
}

function StatRow({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="flex justify-between border-b border-cyber-border pb-1">
      <span className="text-slate-500">{label}</span>
      <span className={`font-bold ${color}`}>{value}</span>
    </div>
  )
}
