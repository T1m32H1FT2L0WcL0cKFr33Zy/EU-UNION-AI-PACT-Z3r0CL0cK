import { useMemo } from 'react'
import type { HCOSNode, NodeMetrics } from '../types'
import { RadialBarChart, RadialBar, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import { useAPI } from '../hooks/useAPI'
import { Cpu, Zap, HardDrive, Server, Activity, Building2, Cable, Shield, Network, Flame, Layers, Radio, Satellite, Terminal, Code, Box, Globe } from 'lucide-react'

interface Props {
  nodes: HCOSNode[]
  liveMetrics: Map<string, NodeMetrics>
}

interface Summary { summary: { nodes: any; cpu: any; gpu: any; ram: any; storage: any; network: any; jobs: any }; by_region: Record<string, any> }
interface IBXSummary { total: number; summary: { total_asns: number; total_power_mw: number; total_rpki_roas: number; by_region: Record<string, number> } }
interface CableSummary { total: number; total_capacity_tbps: number; total_length_km: number }
interface RPKISummary { total_asns: number; valid: number; invalid: number; not_found: number; coverage_pct: string; total_roas: number }
interface ConnectorSummary { total: number; stats: { possible_vxc_combinations: number; megaport_locations: number; total_bandwidth_gbps: number; ibx_coverage: number; by_provider: Record<string, number> } }
interface HPCClusterSummary { summary: { total_clusters: number; operational: number; planned: number; total_performance_pflops: number; total_peak_pflops: number; total_cores: number; total_gpus: number; total_power_mw: number; by_region: Record<string, { count: number; perf: number }>; top5: Array<{ id: string; name: string; perf: number; country: string }> } }
interface HPCFrameworkSummary { summary: { total_frameworks: number; gpu_enabled: number; distributed_capable: number; open_source: number; proprietary: number; total_estimated_usage: number; by_category: Record<string, { count: number; critical: number }>; top5_by_usage: Array<{ id: string; name: string; usage: number; category: string }> } }

function GaugeCard({ label, used, total, unit, color, icon: Icon }: {
  label: string; used: number; total: number; unit: string; color: string; icon: any
}) {
  const pct = total > 0 ? (used / total * 100) : 0
  const barColor = pct > 85 ? '#ff0054' : pct > 70 ? '#ff6b00' : color
  const data = [{ name: label, value: pct, fill: barColor }]

  return (
    <div className="cyber-card rounded p-4 flex flex-col items-center gap-2 corner-tl corner-br">
      <div className="flex items-center gap-2 w-full">
        <Icon size={14} style={{ color }} />
        <span className="font-mono text-[11px] tracking-widest text-slate-400 uppercase">{label}</span>
        <span className="ml-auto font-mono text-[10px] text-slate-500">{unit}</span>
      </div>
      <div className="relative w-32 h-32">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            cx="50%" cy="50%"
            innerRadius="65%" outerRadius="90%"
            data={data}
            startAngle={225} endAngle={-45}
          >
            <RadialBar dataKey="value" cornerRadius={4} background={{ fill: '#1a1a3e' }} />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-bold text-2xl" style={{ color: barColor, textShadow: `0 0 10px ${barColor}` }}>
            {pct.toFixed(0)}%
          </span>
        </div>
      </div>
      <div className="w-full">
        <div className="flex justify-between text-[10px] font-mono text-slate-500 mb-1">
          <span>USED</span><span>TOTAL</span>
        </div>
        <div className="flex justify-between text-[11px] font-mono">
          <span style={{ color: barColor }}>{used.toLocaleString()}</span>
          <span className="text-slate-400">{total.toLocaleString()}</span>
        </div>
      </div>
    </div>
  )
}

export default function ResourcePool({ nodes, liveMetrics }: Props) {
  const { data } = useAPI<Summary>('/api/resources/summary', 5000)
  const { data: ibxData } = useAPI<IBXSummary>('/api/ibx', 0)
  const { data: cableData } = useAPI<CableSummary>('/api/cables', 0)
  const { data: rpkiData } = useAPI<RPKISummary>('/api/rpki/summary', 30000)
  const { data: connectorSummary } = useAPI<ConnectorSummary>('/api/connectors', 0)
  const { data: rdmaData } = useAPI<{ summary: { total_nics: number; active_links: number; total_bw_tbps: number; avg_latency_us: number; degraded_links: number; gpu_direct_enabled: number; cxl_links: number; roce_v2_links: number } }>('/api/network/rdma', 0)
  const { data: chaosData } = useAPI<{ summary: { total_experiments: number; running: number; finished: number; failed: number; by_kind: Record<string, number>; total_injected_faults: number; avg_recovery_time_seconds: number } }>('/api/chaos', 0)
  const { data: slurmData } = useAPI<{ summary: { total_jobs: number; running: number; pending: number; completed: number; failed: number; total_cpus_allocated: number; total_gpus_allocated: number; partitions: number } }>('/api/slurm/jobs', 0)
  const { data: monitorData } = useAPI<{ summary: { total_monitors: number; operational: number; degraded: number; outage: number; maintenance: number; active_incidents: number; avg_uptime_30d: number } }>('/api/external/monitors', 0)
  const { data: laserData } = useAPI<{ summary: { total_links: number; operational: number; testing: number; planned: number; total_throughput_gbps: number; terminals_deployed: number; sda_certified_terminals: number; ml_kem_encrypted: number } }>('/api/laser/links', 0)
  const { data: hpcClusterData } = useAPI<HPCClusterSummary>('/api/hpc/clusters', 0)
  const { data: hpcFrameworkData } = useAPI<HPCFrameworkSummary>('/api/hpc/frameworks', 0)

  const regionData = useMemo(() => {
    if (!data?.by_region) return []
    return Object.entries(data.by_region).map(([region, d]) => ({
      region: region.replace('_', ' '),
      online: d.online,
      offline: d.total - d.online,
      cpu: d.cpu,
      gpu: d.gpu,
    })).sort((a, b) => b.cpu - a.cpu)
  }, [data])

  const networkData = useMemo(() => {
    const onlineNodes = nodes.filter(n => liveMetrics.get(n.id)?.status === 'online')
    return onlineNodes.slice(0, 12).map(n => {
      const m = liveMetrics.get(n.id)
      return {
        name: n.id,
        in: parseFloat((m?.network_in_gbps ?? 0).toFixed(1)),
        out: parseFloat((m?.network_out_gbps ?? 0).toFixed(1)),
      }
    })
  }, [nodes, liveMetrics])

  const s = data?.summary
  const totalJobs = s?.jobs?.total ?? 0
  const runningJobs = s?.jobs?.running ?? 0
  const queuedJobs = s?.jobs?.queued ?? 0

  return (
    <div className="h-full overflow-y-auto p-4 flex flex-col gap-4">
      {/* Gauges */}
      <div>
        <div className="font-mono text-[10px] text-cyber-cyan/60 tracking-widest mb-3">GLOBAL RESOURCE UTILIZATION</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <GaugeCard
            label="CPU CORES"
            used={s?.cpu?.used ?? 0}
            total={s?.cpu?.total ?? 1}
            unit="cores"
            color="#00f5ff"
            icon={Cpu}
          />
          <GaugeCard
            label="GPU UNITS"
            used={s?.gpu?.used ?? 0}
            total={s?.gpu?.total ?? 1}
            unit="GPUs"
            color="#ff00e5"
            icon={Zap}
          />
          <GaugeCard
            label="RAM"
            used={s?.ram?.used_gb ?? 0}
            total={s?.ram?.total_gb ?? 1}
            unit="GB"
            color="#7f00ff"
            icon={HardDrive}
          />
          <div className="cyber-card rounded p-4 flex flex-col gap-3 corner-tl corner-br">
            <div className="flex items-center gap-2">
              <Server size={14} className="text-cyber-green" />
              <span className="font-mono text-[11px] tracking-widest text-slate-400 uppercase">NODES</span>
            </div>
            <div className="flex flex-col gap-2">
              {[
                { label: 'Online',    val: s?.nodes?.online ?? 0,  color: '#00ff41' },
                { label: 'Offline',   val: s?.nodes?.offline ?? 0, color: '#444' },
                { label: 'Storage',   val: `${(s?.storage?.total_tb ?? 0).toLocaleString()} TB`, color: '#00f5ff' },
                { label: 'Network',   val: `${(s?.network?.total_gbps ?? 0).toLocaleString()} Gbps`, color: '#00f5ff' },
              ].map(({ label, val, color }) => (
                <div key={label} className="flex justify-between items-center">
                  <span className="font-mono text-[10px] text-slate-500">{label}</span>
                  <span className="font-mono text-sm font-bold" style={{ color }}>{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Jobs summary */}
      <div className="cyber-card rounded p-4">
        <div className="font-mono text-[10px] text-cyber-cyan/60 tracking-widest mb-3">JOB QUEUE STATUS</div>
        <div className="flex gap-6 flex-wrap">
          {[
            { label: 'RUNNING',   val: runningJobs,          color: '#00ff41', icon: Activity },
            { label: 'QUEUED',    val: queuedJobs,           color: '#00f5ff', icon: Activity },
            { label: 'TOTAL',     val: totalJobs,            color: '#7f00ff', icon: Activity },
          ].map(({ label, val, color, icon: Icon }) => (
            <div key={label} className="flex items-center gap-3">
              <Icon size={16} style={{ color }} />
              <div>
                <div className="font-bold text-2xl" style={{ color, textShadow: `0 0 10px ${color}` }}>{val}</div>
                <div className="font-mono text-[10px] text-slate-500 tracking-wider">{label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Region breakdown */}
      {regionData.length > 0 && (
        <div className="cyber-card rounded p-4">
          <div className="font-mono text-[10px] text-cyber-cyan/60 tracking-widest mb-3">CPU CORES BY REGION</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={regionData} margin={{ top: 0, right: 0, bottom: 20, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a3e" />
              <XAxis dataKey="region" tick={{ fill: '#4a5a6a', fontSize: 9, fontFamily: 'JetBrains Mono' }} angle={-30} textAnchor="end" />
              <YAxis tick={{ fill: '#4a5a6a', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
              <Tooltip
                contentStyle={{ background: '#0a0a1e', border: '1px solid #1a1a3e', fontFamily: 'JetBrains Mono', fontSize: 11 }}
                labelStyle={{ color: '#00f5ff' }}
              />
              <Bar dataKey="cpu" fill="#00f5ff" radius={[2,2,0,0]} name="CPU Cores" />
              <Bar dataKey="gpu" fill="#ff00e5" radius={[2,2,0,0]} name="GPU Units" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Network throughput */}
      {networkData.length > 0 && (
        <div className="cyber-card rounded p-4">
          <div className="font-mono text-[10px] text-cyber-cyan/60 tracking-widest mb-3">NETWORK THROUGHPUT — TOP NODES (Gbps)</div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={networkData} margin={{ top: 0, right: 0, bottom: 20, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a3e" />
              <XAxis dataKey="name" tick={{ fill: '#4a5a6a', fontSize: 8, fontFamily: 'JetBrains Mono' }} angle={-30} textAnchor="end" />
              <YAxis tick={{ fill: '#4a5a6a', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
              <Tooltip
                contentStyle={{ background: '#0a0a1e', border: '1px solid #1a1a3e', fontFamily: 'JetBrains Mono', fontSize: 11 }}
                labelStyle={{ color: '#00f5ff' }}
              />
              <Bar dataKey="in" fill="#00f5ff" name="In (Gbps)" radius={[2,2,0,0]} />
              <Bar dataKey="out" fill="#00ff41" name="Out (Gbps)" radius={[2,2,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Global Connectivity Infrastructure */}
      <div>
        <div className="font-mono text-[10px] text-cyber-cyan/60 tracking-widest mb-3">GLOBAL CONNECTIVITY INFRASTRUCTURE</div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">

          {/* IBX panel */}
          <div className="cyber-card rounded p-4">
            <div className="flex items-center gap-2 mb-3">
              <Building2 size={13} className="text-cyber-orange" />
              <span className="font-mono text-[10px] text-cyber-orange/70 tracking-widest">IBX FACILITIES</span>
            </div>
            {ibxData ? (
              <>
                <div className="font-bold text-4xl text-cyber-orange mb-1" style={{ textShadow: '0 0 16px #ff6b00' }}>
                  {ibxData.total}
                </div>
                <div className="font-mono text-[10px] text-slate-500 mb-3">global exchange points</div>
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                  {[['ASNs', ibxData.summary.total_asns.toLocaleString(), 'text-cyber-cyan'],
                    ['Power', `${ibxData.summary.total_power_mw} MW`, 'text-cyber-orange'],
                    ['ROAs', ibxData.summary.total_rpki_roas.toLocaleString(), 'text-cyber-green'],
                    ['Regions', Object.keys(ibxData.summary.by_region).length, 'text-cyber-magenta'],
                  ].map(([l, v, c]) => (
                    <div key={String(l)} className="cyber-card rounded p-2">
                      <div className="text-[9px] text-slate-500 tracking-wider">{l}</div>
                      <div className={`font-bold ${c}`}>{v}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-1">
                  {Object.entries(ibxData.summary.by_region).map(([r, n]) => (
                    <span key={r} className="cyber-tag text-[8px] text-cyber-orange/60 border-cyber-orange/20">{r}: {n}</span>
                  ))}
                </div>
              </>
            ) : <div className="font-mono text-[11px] text-slate-600">Loading...</div>}
          </div>

          {/* Submarine cables panel */}
          <div className="cyber-card rounded p-4">
            <div className="flex items-center gap-2 mb-3">
              <Cable size={13} className="text-cyber-magenta" />
              <span className="font-mono text-[10px] text-cyber-magenta/70 tracking-widest">SUBMARINE CABLES</span>
            </div>
            {cableData ? (
              <>
                <div className="font-bold text-4xl text-cyber-magenta mb-1" style={{ textShadow: '0 0 16px #ff00e5' }}>
                  {cableData.total}
                </div>
                <div className="font-mono text-[10px] text-slate-500 mb-3">active cable systems</div>
                <div className="grid grid-cols-1 gap-2 text-[11px] font-mono">
                  {[['Total Capacity', `${cableData.total_capacity_tbps.toLocaleString()} Tbps`, 'text-cyber-cyan'],
                    ['Total Length', `${(cableData.total_length_km / 1000).toFixed(0)}K km`, 'text-cyber-magenta'],
                    ['Avg / Cable', `${Math.round(cableData.total_capacity_tbps / cableData.total)} Tbps`, 'text-cyber-green'],
                  ].map(([l, v, c]) => (
                    <div key={String(l)} className="flex justify-between border-b border-cyber-border pb-1">
                      <span className="text-slate-500">{l}</span>
                      <span className={`font-bold ${c}`}>{v}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : <div className="font-mono text-[11px] text-slate-600">Loading...</div>}
          </div>

          {/* RPKI panel */}
          <div className="cyber-card rounded p-4">
            <div className="flex items-center gap-2 mb-3">
              <Shield size={13} className="text-cyber-green" />
              <span className="font-mono text-[10px] text-cyber-green/70 tracking-widest">RPKI / BGP SECURITY</span>
            </div>
            {rpkiData ? (
              <>
                <div className="flex items-end gap-2 mb-1">
                  <div className="font-bold text-4xl text-cyber-green" style={{ textShadow: '0 0 16px #00ff41' }}>
                    {rpkiData.coverage_pct}%
                  </div>
                  <div className="font-mono text-[10px] text-slate-500 mb-1">RPKI coverage</div>
                </div>
                <div className="h-1.5 bg-cyber-border rounded-full overflow-hidden mb-3">
                  <div className="h-full bg-cyber-green rounded-full transition-all"
                    style={{ width: `${rpkiData.coverage_pct}%`, boxShadow: '0 0 6px #00ff41' }} />
                </div>
                <div className="grid grid-cols-1 gap-1 text-[11px] font-mono">
                  {[['ROAs (Total)', rpkiData.total_roas.toLocaleString(), 'text-cyber-cyan'],
                    ['Valid ASNs', rpkiData.valid, 'text-cyber-green'],
                    ['Not Found', rpkiData.not_found, 'text-cyber-orange'],
                    ['Invalid', rpkiData.invalid, rpkiData.invalid > 0 ? 'text-cyber-red' : 'text-slate-500'],
                  ].map(([l, v, c]) => (
                    <div key={String(l)} className="flex justify-between border-b border-cyber-border pb-1">
                      <span className="text-slate-500">{l}</span>
                      <span className={`font-bold ${c}`}>{v}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : <div className="font-mono text-[11px] text-slate-600">Loading...</div>}
          </div>

          {/* SDN Connectors panel */}
          <div className="cyber-card rounded p-4">
            <div className="flex items-center gap-2 mb-3">
              <Cable size={13} className="text-cyber-cyan" />
              <span className="font-mono text-[10px] text-cyber-cyan/70 tracking-widest">SDN CONNECTORS</span>
            </div>
            {connectorSummary ? (
              <>
                <div className="font-bold text-4xl text-cyber-cyan mb-0.5" style={{ textShadow: '0 0 16px #00f5ff' }}>
                  {connectorSummary.stats.possible_vxc_combinations.toLocaleString()}
                </div>
                <div className="font-mono text-[10px] text-slate-500 mb-3">possible VXC combinations</div>
                <div className="grid grid-cols-1 gap-2 text-[11px] font-mono">
                  {[['Connectors', String(connectorSummary.total), 'text-cyber-cyan'],
                    ['Megaport PoPs', String(connectorSummary.stats.megaport_locations), 'text-cyber-magenta'],
                    ['IBX Coverage', String(connectorSummary.stats.ibx_coverage), 'text-cyber-orange'],
                    ['Max BW', `${connectorSummary.stats.total_bandwidth_gbps.toLocaleString()} Gbps`, 'text-cyber-green'],
                  ].map(([l, v, c]) => (
                    <div key={l} className="flex justify-between border-b border-cyber-border pb-1">
                      <span className="text-slate-500">{l}</span>
                      <span className={`font-bold ${c}`}>{v}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-1">
                  {Object.entries(connectorSummary.stats.by_provider).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([p, n]) => (
                    <span key={p} className="cyber-tag text-[8px] text-cyber-cyan/60 border-cyber-cyan/20">{p}: {n}</span>
                  ))}
                </div>
              </>
            ) : <div className="font-mono text-[11px] text-slate-600">Loading...</div>}
          </div>

          {/* RDMA Fabric panel */}
          <div className="cyber-card rounded p-4">
            <div className="flex items-center gap-2 mb-3">
              <Network size={13} className="text-cyber-green" />
              <span className="font-mono text-[10px] text-cyber-green/70 tracking-widest">RDMA / RoCE v2 FABRIC</span>
            </div>
            {rdmaData ? (
              <>
                <div className="font-bold text-4xl text-cyber-green mb-0.5" style={{ textShadow: '0 0 16px #00ff41' }}>
                  {rdmaData.summary.total_nics}
                </div>
                <div className="font-mono text-[10px] text-slate-500 mb-3">RDMA NICs across HPC nodes</div>
                <div className="grid grid-cols-1 gap-2 text-[11px] font-mono">
                  {[['Active Links', String(rdmaData.summary.active_links), 'text-cyber-cyan'],
                    ['Total BW', `${rdmaData.summary.total_bw_tbps.toFixed(1)} Tbps`, 'text-cyber-magenta'],
                    ['Avg Latency', `${rdmaData.summary.avg_latency_us.toFixed(1)} µs`, 'text-cyber-orange'],
                    ['GPUDirect', String(rdmaData.summary.gpu_direct_enabled), 'text-cyber-green'],
                    ['RoCE v2', String(rdmaData.summary.roce_v2_links), 'text-cyber-cyan'],
                    ['CXL Fabric', String(rdmaData.summary.cxl_links), 'text-cyber-magenta'],
                    ['Degraded', String(rdmaData.summary.degraded_links), rdmaData.summary.degraded_links > 0 ? 'text-cyber-red' : 'text-slate-500'],
                  ].map(([l, v, c]) => (
                    <div key={String(l)} className="flex justify-between border-b border-cyber-border pb-1">
                      <span className="text-slate-500">{l}</span>
                      <span className={`font-bold ${c}`}>{v}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : <div className="font-mono text-[11px] text-slate-600">Loading...</div>}
          </div>

          {/* Chaos Engineering panel */}
          <div className="cyber-card rounded p-4">
            <div className="flex items-center gap-2 mb-3">
              <Flame size={13} className="text-cyber-red" />
              <span className="font-mono text-[10px] text-cyber-red/70 tracking-widest">CHAOS ENGINEERING</span>
            </div>
            {chaosData ? (
              <>
                <div className="font-bold text-4xl text-cyber-red mb-0.5" style={{ textShadow: '0 0 16px #ff0054' }}>
                  {chaosData.summary.total_experiments}
                </div>
                <div className="font-mono text-[10px] text-slate-500 mb-3">total experiments run</div>
                <div className="grid grid-cols-1 gap-2 text-[11px] font-mono">
                  {[['Running', String(chaosData.summary.running), 'text-cyber-cyan'],
                    ['Finished', String(chaosData.summary.finished), 'text-cyber-green'],
                    ['Failed', String(chaosData.summary.failed), 'text-cyber-red'],
                    ['Injected Faults', String(chaosData.summary.total_injected_faults), 'text-cyber-magenta'],
                    ['Avg Recovery', `${chaosData.summary.avg_recovery_time_seconds}s`, 'text-cyber-orange'],
                  ].map(([l, v, c]) => (
                    <div key={String(l)} className="flex justify-between border-b border-cyber-border pb-1">
                      <span className="text-slate-500">{l}</span>
                      <span className={`font-bold ${c}`}>{v}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-1">
                  {Object.entries(chaosData.summary.by_kind).sort((a, b) => b[1] - a[1]).map(([k, n]) => (
                    <span key={k} className="cyber-tag text-[8px] text-cyber-red/60 border-cyber-red/20">{k.replace(/-/g, ' ')}: {n}</span>
                  ))}
                </div>
              </>
            ) : <div className="font-mono text-[11px] text-slate-600">Loading...</div>}
          </div>

          {/* Slurm Jobs panel */}
          <div className="cyber-card rounded p-4">
            <div className="flex items-center gap-2 mb-3">
              <Layers size={13} className="text-cyber-cyan" />
              <span className="font-mono text-[10px] text-cyber-cyan/70 tracking-widest">SLURM WORKLOAD</span>
            </div>
            {slurmData ? (
              <>
                <div className="font-bold text-4xl text-cyber-cyan mb-0.5" style={{ textShadow: '0 0 16px #00f5ff' }}>
                  {slurmData.summary.running}
                </div>
                <div className="font-mono text-[10px] text-slate-500 mb-3">jobs running / {slurmData.summary.total_jobs} total</div>
                <div className="grid grid-cols-1 gap-2 text-[11px] font-mono">
                  {[['Pending', String(slurmData.summary.pending), 'text-cyber-orange'],
                    ['Completed', String(slurmData.summary.completed), 'text-cyber-green'],
                    ['Failed', String(slurmData.summary.failed), 'text-cyber-red'],
                    ['CPUs Alloc', String(slurmData.summary.total_cpus_allocated), 'text-cyber-cyan'],
                    ['GPUs Alloc', String(slurmData.summary.total_gpus_allocated), 'text-cyber-magenta'],
                    ['Partitions', String(slurmData.summary.partitions), 'text-slate-400'],
                  ].map(([l, v, c]) => (
                    <div key={String(l)} className="flex justify-between border-b border-cyber-border pb-1">
                      <span className="text-slate-500">{l}</span>
                      <span className={`font-bold ${c}`}>{v}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : <div className="font-mono text-[11px] text-slate-600">Loading...</div>}
          </div>

          {/* External Monitors panel */}
          <div className="cyber-card rounded p-4">
            <div className="flex items-center gap-2 mb-3">
              <Radio size={13} className="text-cyber-orange" />
              <span className="font-mono text-[10px] text-cyber-orange/70 tracking-widest">EXT MONITORS</span>
            </div>
            {monitorData ? (
              <>
                <div className="font-bold text-4xl text-cyber-orange mb-0.5" style={{ textShadow: '0 0 16px #ff6b00' }}>
                  {monitorData.summary.operational}
                </div>
                <div className="font-mono text-[10px] text-slate-500 mb-3">operational / {monitorData.summary.total_monitors} total</div>
                <div className="grid grid-cols-1 gap-2 text-[11px] font-mono">
                  {[['Degraded', String(monitorData.summary.degraded), 'text-cyber-orange'],
                    ['Maintenance', String(monitorData.summary.maintenance), 'text-cyber-yellow'],
                    ['Outage', String(monitorData.summary.outage), 'text-cyber-red'],
                    ['Active Incidents', String(monitorData.summary.active_incidents), monitorData.summary.active_incidents > 0 ? 'text-cyber-red' : 'text-cyber-green'],
                    ['Avg Uptime 30d', `${monitorData.summary.avg_uptime_30d}%`, 'text-cyber-green'],
                  ].map(([l, v, c]) => (
                    <div key={String(l)} className="flex justify-between border-b border-cyber-border pb-1">
                      <span className="text-slate-500">{l}</span>
                      <span className={`font-bold ${c}`}>{v}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : <div className="font-mono text-[11px] text-slate-600">Loading...</div>}
          </div>

          {/* SDA Laser Optical panel */}
          <div className="cyber-card rounded p-4">
            <div className="flex items-center gap-2 mb-3">
              <Satellite size={13} className="text-cyber-cyan" />
              <span className="font-mono text-[10px] text-cyber-cyan/70 tracking-widest">SDA LASER MESH</span>
            </div>
            {laserData ? (
              <>
                <div className="font-bold text-4xl text-cyber-cyan mb-0.5" style={{ textShadow: '0 0 16px #00f5ff' }}>
                  {laserData.summary.operational}
                </div>
                <div className="font-mono text-[10px] text-slate-500 mb-3">links active / {laserData.summary.total_links} total</div>
                <div className="grid grid-cols-1 gap-2 text-[11px] font-mono">
                  {[['Throughput', `${laserData.summary.total_throughput_gbps} Gbps`, 'text-cyber-magenta'],
                    ['Testing', String(laserData.summary.testing), 'text-cyber-orange'],
                    ['Planned', String(laserData.summary.planned), 'text-slate-400'],
                    ['Terminals', String(laserData.summary.terminals_deployed), 'text-cyber-cyan'],
                    ['SDA Certified', String(laserData.summary.sda_certified_terminals), 'text-cyber-green'],
                    ['PQC Encrypted', String(laserData.summary.ml_kem_encrypted), 'text-cyber-green'],
                  ].map(([l, v, c]) => (
                    <div key={String(l)} className="flex justify-between border-b border-cyber-border pb-1">
                      <span className="text-slate-500">{l}</span>
                      <span className={`font-bold ${c}`}>{v}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : <div className="font-mono text-[11px] text-slate-600">Loading...</div>}
          </div>

        </div>
      </div>
    </div>
  )
}
