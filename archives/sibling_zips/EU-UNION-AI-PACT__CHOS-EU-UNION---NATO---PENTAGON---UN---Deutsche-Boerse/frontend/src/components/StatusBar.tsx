import { useEffect, useState } from 'react'
import type { HCOSNode } from '../types'
import { Wifi, WifiOff, Clock, Cpu, Zap, Building2, Shield, Satellite, Cable, Network, Layers, Waves } from 'lucide-react'
import { useAPI } from '../hooks/useAPI'

interface Props {
  wsConnected: boolean
  jobsRunning: number
  nodes: HCOSNode[]
}

export default function StatusBar({ wsConnected, jobsRunning, nodes }: Props) {
  const [time, setTime] = useState(new Date())
  const rpki = useAPI<{ coverage_pct: string; valid: number; total_asns: number }>('/api/rpki/summary', 60000)
  const ibx = useAPI<{ total: number; summary: { total_asns: number } }>('/api/ibx', 0)
  const leo = useAPI<{ summary: { total_satellites: number; operational: number } }>('/api/leo', 0)
  const connectors = useAPI<{ total: number; stats: { possible_vxc_combinations: number; megaport_locations: number } }>('/api/connectors', 0)
  const rdma = useAPI<{ summary: { total_nics: number; active_links: number; total_bw_tbps: number; avg_latency_us: number; degraded_links: number } }>('/api/network/rdma', 0)
  const slurm = useAPI<{ summary: { running: number; pending: number; total_jobs: number } }>('/api/slurm/jobs', 0)
  const mosaic = useAPI<{ summary: { total_nodes: number; active_links: number; avg_stability: number; qkd_status: { avg_fidelity: number; active_qkd_links: number; repeater_count: number } } }>('/api/mosaic/summary', 0)

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const online = nodes.filter(n => n.metrics?.status === 'online').length
  const warning = nodes.filter(n => n.metrics?.status === 'warning').length
  const offline = nodes.filter(n => n.metrics?.status === 'offline').length
  const totalCpu = nodes.reduce((a, n) => a + n.cpu_cores, 0)
  const usedCpu = nodes.reduce((a, n) => a + Math.floor(n.cpu_cores * (n.metrics?.cpu_load || 0)), 0)

  const SEP = <div className="h-3 w-px bg-cyber-border shrink-0" />

  return (
    <footer className="h-8 shrink-0 border-t border-cyber-border bg-cyber-card flex items-center px-3 gap-4 text-[10px] font-mono overflow-hidden">

      {/* WS Connection */}
      <div className="flex items-center gap-1 shrink-0">
        {wsConnected ? <Wifi size={9} className="text-cyber-green" /> : <WifiOff size={9} className="text-cyber-red" />}
        <span className={wsConnected ? 'text-cyber-green' : 'text-cyber-red'}>{wsConnected ? 'LIVE' : 'OFFLINE'}</span>
      </div>

      {SEP}

      {/* HPC Nodes */}
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-slate-600">HPC</span>
        <span className="text-cyber-green">{online}↑</span>
        <span className="text-cyber-orange">{warning}⚠</span>
        <span className="text-slate-600">{offline}↓</span>
      </div>

      {SEP}

      {/* CPU */}
      <div className="flex items-center gap-1 shrink-0">
        <Cpu size={9} className="text-cyber-cyan" />
        <span className="text-cyber-cyan tabular-nums">{totalCpu > 0 ? ((usedCpu / totalCpu) * 100).toFixed(0) : 0}%</span>
      </div>

      {SEP}

      {/* Jobs */}
      <div className="flex items-center gap-1 shrink-0">
        <Zap size={9} className="text-cyber-magenta" />
        <span className="text-cyber-magenta">{jobsRunning}</span>
        <span className="text-slate-600">jobs</span>
      </div>

      {SEP}

      {/* IBX */}
      {ibx.data && (
        <div className="flex items-center gap-1 shrink-0">
          <Building2 size={9} className="text-cyber-orange" />
          <span className="text-cyber-orange">{ibx.data.total}</span>
          <span className="text-slate-600">IBX</span>
          <span className="text-slate-500 tabular-nums">·{ibx.data.summary?.total_asns?.toLocaleString()}ASN</span>
        </div>
      )}

      {ibx.data && SEP}

      {/* RPKI */}
      {rpki.data && (
        <div className="flex items-center gap-1 shrink-0">
          <Shield size={9} className={Number(rpki.data.coverage_pct) >= 90 ? 'text-cyber-green' : 'text-cyber-orange'} />
          <span className={Number(rpki.data.coverage_pct) >= 90 ? 'text-cyber-green' : 'text-cyber-orange'}>
            {rpki.data.coverage_pct}%
          </span>
          <span className="text-slate-600">RPKI</span>
        </div>
      )}

      {rpki.data && SEP}

      {/* LEO */}
      {leo.data && (
        <div className="flex items-center gap-1 shrink-0">
          <Satellite size={9} className="text-cyber-cyan" />
          <span className="text-cyber-cyan">{leo.data.summary?.total_satellites?.toLocaleString()}</span>
          <span className="text-slate-600">LEO-SAT</span>
        </div>
      )}

      {leo.data && connectors.data && SEP}

      {/* SDN Connectors */}
      {connectors.data && (
        <div className="flex items-center gap-1 shrink-0">
          <Cable size={9} className="text-cyber-magenta" />
          <span className="text-cyber-magenta">{connectors.data.total}</span>
          <span className="text-slate-600">SDN</span>
          <span className="text-slate-500 tabular-nums" style={{color:'#00ff4188'}}>·{connectors.data.stats?.possible_vxc_combinations?.toLocaleString()}VXC</span>
        </div>
      )}

      {connectors.data && rdma.data && SEP}

      {/* RDMA Fabric */}
      {rdma.data && (
        <div className="flex items-center gap-1.5 ml-2 border-l border-cyber-border pl-2">
          <Network size={9} className="text-cyber-cyan" />
          <span className="font-mono text-[10px] text-cyber-cyan">{rdma.data.summary?.total_nics}</span>
          <span className="font-mono text-[10px] text-slate-500">RDMA</span>
          <span className="font-mono text-[10px] text-slate-500 tabular-nums" style={{color:'#ff6b0088'}}>·{rdma.data.summary?.total_bw_tbps?.toFixed(1)}T</span>
          <span className="font-mono text-[10px] text-slate-500 tabular-nums" style={{color:'#ff00e588'}}>·{rdma.data.summary?.avg_latency_us?.toFixed(1)}µs</span>
        </div>
      )}
      {rdma.data && (
        <div className="flex items-center gap-1.5 ml-2 border-l border-cyber-border pl-2">
          <Waves size={9} className="text-cyber-cyan" />
          <span className="font-mono text-[9px] text-cyber-cyan/90 tracking-wider">
            MOSC {mosaic.data?.summary?.avg_stability != null ? `${(mosaic.data.summary.avg_stability * 100).toFixed(0)}%` : '--'}
          </span>
          {mosaic.data?.summary?.qkd_status && (
            <>
              <span className="text-cyber-border mx-1">|</span>
              <span className="font-mono text-[9px] text-cyber-magenta/90 tracking-wider">
                QKD {mosaic.data.summary.qkd_status.active_qkd_links}·F{(mosaic.data.summary.qkd_status.avg_fidelity * 100).toFixed(0)}%
              </span>
            </>
          )}
        </div>
      )}
      {rdma.data && (
        <div className="flex items-center gap-1.5 ml-4">
          <div className="w-2 h-2 rounded-full bg-cyber-cyan animate-pulse" style={{ boxShadow: '0 0 6px #00f5ff' }} />
          <span className="font-mono text-[9px] text-cyber-cyan/90 tracking-wider">brand</span>
        </div>
      )}

      {rdma.data && slurm.data && SEP}

      {/* Slurm Jobs */}
      {slurm.data && (
        <div className="flex items-center gap-1 shrink-0">
          <Layers size={9} className="text-cyber-green" />
          <span className="font-mono text-[10px] text-cyber-green">{slurm.data.summary?.running}</span>
          <span className="font-mono text-[10px] text-slate-500">Slurm</span>
          <span className="font-mono text-[10px] text-slate-500 tabular-nums" style={{color:'#ff6b0088'}}>·{slurm.data.summary?.pending}PEND</span>
        </div>
      )}

      <div className="flex-1" />

      {/* Brand */}
      <span className="text-cyber-cyan/30 tracking-widest shrink-0">HCOS v1.0 · NEON HYPER COSMIC</span>

      {SEP}

      {/* Time */}
      <div className="flex items-center gap-1 shrink-0">
        <Clock size={9} className="text-slate-600" />
        <span className="text-cyber-cyan/60 tabular-nums">
          {time.toISOString().replace('T', ' ').substring(0, 19)} UTC
        </span>
      </div>
    </footer>
  )
}
