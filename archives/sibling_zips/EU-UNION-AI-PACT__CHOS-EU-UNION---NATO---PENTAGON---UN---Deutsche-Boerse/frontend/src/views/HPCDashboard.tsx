import { useState, useMemo } from 'react'
import type { HCOSNode, NodeMetrics, NodeStatus } from '../types'
import { Search, Server, Zap, Cpu, Thermometer, Activity, Globe, Radio } from 'lucide-react'

interface Props { nodes: HCOSNode[]; liveMetrics: Map<string, NodeMetrics> }

const STATUS_COLOR: Record<NodeStatus, string> = {
  online: 'text-cyber-green',
  warning: 'text-cyber-orange',
  offline: 'text-slate-500',
  glitching: 'text-cyber-magenta',
}

const TYPE_COLOR: Record<string, string> = {
  hpc_cluster: 'text-cyber-cyan border-cyber-cyan/30',
  ibx_facility: 'text-cyber-magenta border-cyber-magenta/30',
  ixp_node: 'text-cyber-purple border-cyber-purple/30',
  subsea_landing: 'text-cyber-orange border-cyber-orange/30',
  edge_node: 'text-slate-400 border-slate-600',
}

function MiniBar({ value, color = '#00f5ff', label }: { value: number; color?: string; label: string }) {
  const pct = Math.min(100, Math.max(0, value * 100))
  const barColor = pct > 85 ? '#ff0054' : pct > 70 ? '#ff6b00' : color
  return (
    <div>
      <div className="flex justify-between items-center mb-0.5">
        <span className="font-mono text-[9px] text-slate-500 tracking-wider">{label}</span>
        <span className="font-mono text-[10px]" style={{ color: barColor }}>{pct.toFixed(0)}%</span>
      </div>
      <div className="h-1 bg-cyber-border rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: barColor, boxShadow: `0 0 4px ${barColor}55` }}
        />
      </div>
    </div>
  )
}

function NodeCard({ node }: { node: HCOSNode }) {
  const m = node.metrics
  const status = m?.status ?? 'offline'
  const cpuPct = ((m?.cpu_load ?? 0) * 100)
  const gpuPct = ((m?.gpu_load ?? 0) * 100)
  const ramPct = node.ram_gb > 0 ? ((m?.ram_used_gb ?? 0) / node.ram_gb * 100) : 0

  return (
    <div className={`cyber-card rounded p-3 flex flex-col gap-2 hover:border-cyber-cyan/30 transition-all duration-300 animate-fade-up relative corner-tl corner-br ${status === 'offline' ? 'opacity-50' : ''}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            <div
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                status === 'online' ? 'bg-cyber-green' : status === 'warning' ? 'bg-cyber-orange' : status === 'glitching' ? 'bg-cyber-magenta' : 'bg-slate-600'
              }`}
              style={{
                boxShadow: status === 'online' ? '0 0 4px #00ff41' : status === 'warning' ? '0 0 4px #ff6b00' : status === 'glitching' ? '0 0 4px #ff00e5' : 'none',
                animation: status === 'online' ? 'pulse-neon 2s infinite' : undefined,
              }}
            />
            <span className="font-mono text-[9px] tracking-wider text-slate-500">{node.id}</span>
          </div>
          <div className="font-semibold text-sm text-slate-200 truncate leading-tight">{node.name}</div>
          <div className="font-mono text-[10px] text-slate-500">{node.city}, {node.country}</div>
        </div>
        <div>
          <span className={`cyber-tag ${TYPE_COLOR[node.type] || 'text-slate-400 border-slate-600'} text-[8px]`}>
            {node.type.replace('_', ' ')}
          </span>
        </div>
      </div>

      {/* Metrics bars */}
      {status !== 'offline' && m && (
        <div className="flex flex-col gap-1.5">
          <MiniBar value={m.cpu_load} color="#00f5ff" label="CPU" />
          {node.gpu_count > 0 && <MiniBar value={m.gpu_load} color="#ff00e5" label="GPU" />}
          <MiniBar value={ramPct / 100} color="#7f00ff" label="RAM" />
        </div>
      )}

      {/* Footer stats */}
      <div className="flex items-center justify-between text-[10px] font-mono pt-1 border-t border-cyber-border">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-0.5 text-slate-500">
            <Cpu size={8} />
            <span className="text-cyber-cyan/80">{node.cpu_cores.toLocaleString()}</span>
          </span>
          {node.gpu_count > 0 && (
            <span className="flex items-center gap-0.5 text-slate-500">
              <Zap size={8} />
              <span className="text-cyber-magenta/80">{node.gpu_count}×{node.gpu_model}</span>
            </span>
          )}
        </div>
        {m && status !== 'offline' && (
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-0.5">
              <Thermometer size={8} className={m.temp_celsius > 70 ? 'text-cyber-orange' : 'text-slate-500'} />
              <span className={m.temp_celsius > 70 ? 'text-cyber-orange' : 'text-slate-400'}>{m.temp_celsius}°</span>
            </span>
            <span className="flex items-center gap-0.5">
              <Activity size={8} className="text-cyber-green" />
              <span className="text-cyber-green">{m.jobs_running}</span>
            </span>
          </div>
        )}
      </div>

      {status === 'glitching' && (
        <div className="absolute inset-0 pointer-events-none animate-pulse rounded" style={{ background: 'rgba(255,0,229,0.04)', border: '1px solid rgba(255,0,229,0.3)' }} />
      )}
    </div>
  )
}

export default function HPCDashboard({ nodes, liveMetrics }: Props) {
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterType, setFilterType] = useState<string>('all')
  const [filterRegion, setFilterRegion] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'name' | 'cpu' | 'gpu' | 'status'>('cpu')

  const nodesWithLive = useMemo(() =>
    nodes.map(n => ({ ...n, metrics: liveMetrics.get(n.id) ?? n.metrics })),
    [nodes, liveMetrics]
  )

  const regions = useMemo(() => ['all', ...new Set(nodes.map(n => n.region))], [nodes])
  const types = useMemo(() => ['all', ...new Set(nodes.map(n => n.type))], [nodes])

  const filtered = useMemo(() => {
    let result = nodesWithLive
    if (search) result = result.filter(n => n.name.toLowerCase().includes(search.toLowerCase()) || n.city.toLowerCase().includes(search.toLowerCase()) || n.id.toLowerCase().includes(search.toLowerCase()))
    if (filterStatus !== 'all') result = result.filter(n => (n.metrics?.status ?? 'offline') === filterStatus)
    if (filterType !== 'all') result = result.filter(n => n.type === filterType)
    if (filterRegion !== 'all') result = result.filter(n => n.region === filterRegion)
    return result.sort((a, b) => {
      if (sortBy === 'cpu') return (b.metrics?.cpu_load ?? 0) - (a.metrics?.cpu_load ?? 0)
      if (sortBy === 'gpu') return (b.metrics?.gpu_load ?? 0) - (a.metrics?.gpu_load ?? 0)
      if (sortBy === 'status') return (a.metrics?.status ?? '').localeCompare(b.metrics?.status ?? '')
      return a.name.localeCompare(b.name)
    })
  }, [nodesWithLive, search, filterStatus, filterType, filterRegion, sortBy])

  const totals = useMemo(() => ({
    online:  nodesWithLive.filter(n => n.metrics?.status === 'online').length,
    warning: nodesWithLive.filter(n => n.metrics?.status === 'warning').length,
    offline: nodesWithLive.filter(n => n.metrics?.status === 'offline').length,
  }), [nodesWithLive])

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Resource Stats Header */}
      <div className="shrink-0 border-b border-cyber-border/50 bg-gradient-to-r from-cyber-card via-cyber-card/90 to-cyber-card px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-bold text-cyber-cyan flex items-center gap-2">
            <Server size={20} className="text-cyber-magenta" />
            HCOS INFRASTRUCTURE - REAL DATA INTEGRATION
          </h2>
          <span className="font-mono text-xs text-slate-500">HPC • IBX • IXP • PeeringDB</span>
        </div>
        {/* Aggregate Stats */}
        {(() => {
          const stats = {
            totalNodes: nodes.length,
            totalCpu: nodes.reduce((a, n) => a + (n.cpu_cores || 0), 0),
            totalGpu: nodes.reduce((a, n) => a + (n.gpu_count || 0), 0),
            totalRam: nodes.reduce((a, n) => a + (n.ram_gb || 0), 0),
            hpcCount: nodes.filter(n => n.type === 'hpc_cluster').length,
            ibxCount: nodes.filter(n => n.type === 'ibx_facility').length,
            ixpCount: nodes.filter(n => n.type === 'ixp_node').length,
            top500: nodes.filter(n => n.type === 'hpc_cluster' && n.metrics?.status === 'online').length
          }
          return (
            <div className="grid grid-cols-7 gap-2">
              <div className="bg-cyber-card border border-cyber-border rounded p-2 text-center">
                <div className="text-[10px] text-slate-500 font-mono">TOTAL NODES</div>
                <div className="text-lg font-bold text-cyber-cyan">{stats.totalNodes}</div>
              </div>
              <div className="bg-cyber-card border border-cyber-border rounded p-2 text-center">
                <div className="text-[10px] text-slate-500 font-mono">CPU CORES</div>
                <div className="text-lg font-bold text-cyber-cyan">{(stats.totalCpu / 1000000).toFixed(1)}M</div>
              </div>
              <div className="bg-cyber-card border border-cyber-border rounded p-2 text-center">
                <div className="text-[10px] text-slate-500 font-mono">GPUs</div>
                <div className="text-lg font-bold text-cyber-magenta">{stats.totalGpu.toLocaleString()}</div>
              </div>
              <div className="bg-cyber-card border border-cyber-border rounded p-2 text-center">
                <div className="text-[10px] text-slate-500 font-mono">RAM (TB)</div>
                <div className="text-lg font-bold text-cyber-purple">{(stats.totalRam / 1024).toFixed(0)}</div>
              </div>
              <div className="bg-cyber-card border border-cyber-border rounded p-2 text-center">
                <div className="text-[10px] text-slate-500 font-mono">HPC</div>
                <div className="text-lg font-bold text-cyber-green">{stats.hpcCount}</div>
              </div>
              <div className="bg-cyber-card border border-cyber-border rounded p-2 text-center">
                <div className="text-[10px] text-slate-500 font-mono">IBX</div>
                <div className="text-lg font-bold text-cyber-orange">{stats.ibxCount}</div>
              </div>
              <div className="bg-cyber-card border border-cyber-border rounded p-2 text-center">
                <div className="text-[10px] text-slate-500 font-mono">IXP</div>
                <div className="text-lg font-bold text-cyber-purple">{stats.ixpCount}</div>
              </div>
            </div>
          )
        })()}
      </div>

      {/* Toolbar */}
      <div className="shrink-0 border-b border-cyber-border bg-cyber-card/50 px-4 py-3 flex items-center gap-3 flex-wrap">
        {/* Summary pills */}
        <div className="flex gap-2 mr-2">
          {[
            { label: 'ONLINE',  val: totals.online,  cls: 'text-cyber-green border-cyber-green/30' },
            { label: 'WARN',    val: totals.warning, cls: 'text-cyber-orange border-cyber-orange/30' },
            { label: 'OFFLINE', val: totals.offline, cls: 'text-slate-500 border-slate-600' },
          ].map(({ label, val, cls }) => (
            <div key={label} className={`cyber-tag ${cls} flex gap-1 items-center`}>
              <span>{val}</span><span className="opacity-60">{label}</span>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="flex items-center gap-2 bg-cyber-card border border-cyber-border px-2 py-1 flex-1 min-w-[160px] max-w-[220px]">
          <Search size={12} className="text-slate-500" />
          <input
            className="bg-transparent font-mono text-xs text-slate-300 placeholder-slate-600 outline-none flex-1"
            placeholder="search nodes..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Filters */}
        {[
          { val: filterStatus, set: setFilterStatus, opts: ['all', 'online', 'warning', 'offline', 'glitching'] },
          { val: filterType,   set: setFilterType,   opts: types },
          { val: filterRegion, set: setFilterRegion, opts: regions },
        ].map((f, i) => (
          <select key={i} className="cyber-select text-xs" value={f.val} onChange={e => f.set(e.target.value)}>
            {f.opts.map(o => <option key={o} value={o}>{o.toUpperCase()}</option>)}
          </select>
        ))}

        <select className="cyber-select text-xs" value={sortBy} onChange={e => setSortBy(e.target.value as any)}>
          <option value="cpu">SORT: CPU</option>
          <option value="gpu">SORT: GPU</option>
          <option value="name">SORT: NAME</option>
          <option value="status">SORT: STATUS</option>
        </select>

        <span className="font-mono text-[10px] text-slate-500 ml-auto">{filtered.length} / {nodes.length} nodes</span>
      </div>

      {/* Top 5 HPC Clusters */}
      <div className="shrink-0 border-b border-cyber-border/30 px-4 py-3">
        <h3 className="text-sm font-bold text-cyber-cyan mb-2 flex items-center gap-2">
          <Zap size={14} className="text-cyber-magenta" />
          TOP 5 HPC CLUSTERS (TOP500 Real Data)
        </h3>
        <div className="grid grid-cols-5 gap-2">
          {(() => {
            const hpcNodes = nodes.filter(n => n.type === 'hpc_cluster')
              .sort((a, b) => (b.gpu_count || 0) - (a.gpu_count || 0))
              .slice(0, 5)
            return hpcNodes.map((node, idx) => (
              <div key={node.id} className="bg-gradient-to-br from-cyber-card to-cyber-card/80 border border-cyber-border rounded p-2 relative overflow-hidden">
                <div className="absolute top-1 right-1 text-[10px] font-mono text-cyber-orange">#{idx + 1}</div>
                <div className="text-xs font-bold text-cyber-cyan truncate">{node.name}</div>
                <div className="text-[10px] text-slate-500 font-mono">{node.city}</div>
                <div className="mt-1 flex items-center gap-2 text-[9px] font-mono">
                  <span className="text-cyber-magenta">{node.gpu_count} GPUs</span>
                  <span className="text-slate-600">|</span>
                  <span className="text-cyber-cyan">{(node.cpu_cores / 1000000).toFixed(1)}M Cores</span>
                </div>
                <div className="text-[9px] text-slate-500 mt-0.5">{node.gpu_model}</div>
              </div>
            ))
          })()}
        </div>
      </div>

      {/* IBX/IXP Network Overview */}
      <div className="shrink-0 border-b border-cyber-border/30 px-4 py-3">
        <h3 className="text-sm font-bold text-cyber-cyan mb-2 flex items-center gap-2">
          <Activity size={14} className="text-cyber-green" />
          IBX FACILITIES & IXP NODES (PeeringDB Integration)
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {/* IBX Column */}
          <div className="bg-cyber-card/50 border border-cyber-border rounded p-3">
            <div className="text-xs font-bold text-cyber-orange mb-2">IBX FACILITIES ({nodes.filter(n => n.type === 'ibx_facility').length})</div>
            <div className="space-y-1 max-h-24 overflow-y-auto">
              {nodes.filter(n => n.type === 'ibx_facility').slice(0, 5).map(ibx => (
                <div key={ibx.id} className="flex justify-between text-[10px] font-mono">
                  <span className="text-slate-300">{ibx.name}</span>
                  <span className="text-cyber-cyan">{ibx.city}, {ibx.country}</span>
                </div>
              ))}
            </div>
          </div>
          {/* IXP Column */}
          <div className="bg-cyber-card/50 border border-cyber-border rounded p-3">
            <div className="text-xs font-bold text-cyber-purple mb-2">IXP NODES ({nodes.filter(n => n.type === 'ixp_node').length})</div>
            <div className="space-y-1 max-h-24 overflow-y-auto">
              {nodes.filter(n => n.type === 'ixp_node').slice(0, 5).map(ixp => (
                <div key={ixp.id} className="flex justify-between text-[10px] font-mono">
                  <span className="text-slate-300">{ixp.name}</span>
                  <span className="text-cyber-cyan">{ixp.city}, {ixp.country}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* MOSAIK Quantum Data */}
      <div className="shrink-0 border-b border-cyber-border/30 px-4 py-3">
        <h3 className="text-sm font-bold text-cyber-cyan mb-2 flex items-center gap-2">
          <Server size={14} className="text-cyber-magenta" />
          MOSAIK QUANTUM SYSTEM (Maxwell • QED • QKD • 400+ Nodes)
        </h3>
        <div className="grid grid-cols-5 gap-2">
          <div className="bg-gradient-to-r from-cyber-magenta/20 to-cyber-card border border-cyber-magenta/30 rounded p-2 text-center">
            <div className="text-[10px] text-slate-500 font-mono">WAVE NODES</div>
            <div className="text-lg font-bold text-cyber-magenta">400+</div>
          </div>
          <div className="bg-gradient-to-r from-cyber-cyan/20 to-cyber-card border border-cyber-cyan/30 rounded p-2 text-center">
            <div className="text-[10px] text-slate-500 font-mono">BASE FREQ</div>
            <div className="text-lg font-bold text-cyber-cyan">432 Hz</div>
          </div>
          <div className="bg-gradient-to-r from-cyber-purple/20 to-cyber-card border border-cyber-purple/30 rounded p-2 text-center">
            <div className="text-[10px] text-slate-500 font-mono">QKD LINKS</div>
            <div className="text-lg font-bold text-cyber-purple">∞</div>
          </div>
          <div className="bg-gradient-to-r from-cyber-green/20 to-cyber-card border border-cyber-green/30 rounded p-2 text-center">
            <div className="text-[10px] text-slate-500 font-mono">HAPS NODES</div>
            <div className="text-lg font-bold text-cyber-green">12</div>
          </div>
          <div className="bg-gradient-to-r from-cyber-orange/20 to-cyber-card border border-cyber-orange/30 rounded p-2 text-center">
            <div className="text-[10px] text-slate-500 font-mono">SATELLITES</div>
            <div className="text-lg font-bold text-cyber-orange">LEO</div>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        {filtered.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Server size={32} className="text-slate-600 mx-auto mb-2" />
              <div className="font-mono text-slate-500 text-sm">No nodes match filter</div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {filtered.map(node => <NodeCard key={node.id} node={node} />)}
          </div>
        )}
      </div>
    </div>
  )
}
