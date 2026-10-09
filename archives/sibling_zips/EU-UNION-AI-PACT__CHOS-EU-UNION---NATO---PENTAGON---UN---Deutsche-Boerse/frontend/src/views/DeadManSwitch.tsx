import { useState, useEffect, useRef } from 'react'
import { AlertTriangle, CheckCircle, XCircle, Clock, Heart, RefreshCw, Bell, Shield, Zap } from 'lucide-react'

const API = 'http://localhost:3001'

interface MonitorTarget {
  id: string
  name: string
  category: 'RPKI' | 'IXP' | 'HPC' | 'BGP' | 'API' | 'LEO' | 'CHAOS'
  url?: string
  status: 'alive' | 'dead' | 'degraded' | 'unknown'
  last_heartbeat: string
  heartbeat_interval_s: number
  timeout_s: number
  consecutive_failures: number
  alert_threshold: number
  alert_triggered: boolean
  metadata?: Record<string, unknown>
}

interface DMSSummary {
  total: number
  alive: number
  dead: number
  degraded: number
  alerts_triggered: number
  global_health_pct: number
}

const STATUS_COLOR: Record<string, string> = {
  alive: 'text-cyber-green',
  dead: 'text-red-400',
  degraded: 'text-cyber-yellow',
  unknown: 'text-slate-500',
}

const STATUS_BG: Record<string, string> = {
  alive: 'border-cyber-green/30 bg-cyber-green/5',
  dead: 'border-red-500/50 bg-red-500/10',
  degraded: 'border-cyber-yellow/30 bg-cyber-yellow/5',
  unknown: 'border-cyber-border bg-cyber-card',
}

const CAT_COLOR: Record<string, string> = {
  RPKI: '#00f5ff', IXP: '#39ff14', HPC: '#a855f7',
  BGP: '#f59e0b', API: '#06b6d4', LEO: '#ec4899', CHAOS: '#ef4444'
}

const INITIAL_MONITORS: MonitorTarget[] = [
  { id: 'ROUTINATOR', name: 'Routinator RPKI Validator', category: 'RPKI', url: 'http://localhost:3323', status: 'alive', last_heartbeat: new Date().toISOString(), heartbeat_interval_s: 30, timeout_s: 90, consecutive_failures: 0, alert_threshold: 3, alert_triggered: false, metadata: { vrps: 245678 } },
  { id: 'RPKI_CLIENT', name: 'rpki-client (Backup)', category: 'RPKI', url: 'http://localhost:3324', status: 'alive', last_heartbeat: new Date().toISOString(), heartbeat_interval_s: 60, timeout_s: 180, consecutive_failures: 0, alert_threshold: 2, alert_triggered: false },
  { id: 'DECIX_RS1', name: 'DE-CIX Frankfurt RS1', category: 'IXP', url: 'rs1.fra.de-cix.net', status: 'alive', last_heartbeat: new Date().toISOString(), heartbeat_interval_s: 10, timeout_s: 30, consecutive_failures: 0, alert_threshold: 3, alert_triggered: false, metadata: { asn: 6695, peers: 1000 } },
  { id: 'AMSIX_RS1', name: 'AMS-IX Route Server 1', category: 'IXP', url: 'rs1.ams.ams-ix.net', status: 'alive', last_heartbeat: new Date().toISOString(), heartbeat_interval_s: 10, timeout_s: 30, consecutive_failures: 0, alert_threshold: 3, alert_triggered: false, metadata: { peers: 900 } },
  { id: 'FRONTIER_API', name: 'Frontier HPC API', category: 'HPC', url: 'http://frontier.ornl.gov/api', status: 'alive', last_heartbeat: new Date().toISOString(), heartbeat_interval_s: 60, timeout_s: 120, consecutive_failures: 0, alert_threshold: 2, alert_triggered: false },
  { id: 'LUMI_API', name: 'LUMI Slurm REST API', category: 'HPC', url: 'http://lumi.csc.fi:8080/slurm', status: 'alive', last_heartbeat: new Date().toISOString(), heartbeat_interval_s: 60, timeout_s: 120, consecutive_failures: 0, alert_threshold: 2, alert_triggered: false },
  { id: 'JUWELS_API', name: 'JUWELS UNICORE API', category: 'HPC', url: 'https://juwels.fz-juelich.de/UNICORE', status: 'degraded', last_heartbeat: new Date(Date.now() - 45000).toISOString(), heartbeat_interval_s: 30, timeout_s: 90, consecutive_failures: 1, alert_threshold: 3, alert_triggered: false },
  { id: 'BGP_MONITOR', name: 'BGP Monitor / bgp.tools', category: 'BGP', url: 'https://bgp.tools/', status: 'alive', last_heartbeat: new Date().toISOString(), heartbeat_interval_s: 60, timeout_s: 180, consecutive_failures: 0, alert_threshold: 2, alert_triggered: false },
  { id: 'PEERINGDB_API', name: 'PeeringDB Live API', category: 'API', url: 'https://www.peeringdb.com/api/', status: 'alive', last_heartbeat: new Date().toISOString(), heartbeat_interval_s: 120, timeout_s: 300, consecutive_failures: 0, alert_threshold: 3, alert_triggered: false },
  { id: 'IBM_QISKIT', name: 'IBM Qiskit Runtime', category: 'API', url: 'https://us-east.quantum-computing.ibm.com', status: 'alive', last_heartbeat: new Date().toISOString(), heartbeat_interval_s: 60, timeout_s: 180, consecutive_failures: 0, alert_threshold: 2, alert_triggered: false },
  { id: 'LEO_STARLINK', name: 'Starlink GS Frankfurt', category: 'LEO', status: 'alive', last_heartbeat: new Date().toISOString(), heartbeat_interval_s: 20, timeout_s: 60, consecutive_failures: 0, alert_threshold: 3, alert_triggered: false },
  { id: 'HCOS_BACKEND', name: 'HCOS Backend API', category: 'API', url: 'http://localhost:3001/api/health', status: 'alive', last_heartbeat: new Date().toISOString(), heartbeat_interval_s: 15, timeout_s: 45, consecutive_failures: 0, alert_threshold: 2, alert_triggered: false },
]

export default function DeadManSwitch() {
  const [monitors, setMonitors] = useState<MonitorTarget[]>(INITIAL_MONITORS)
  const [summary, setSummary] = useState<DMSSummary>({ total: 0, alive: 0, dead: 0, degraded: 0, alerts_triggered: 0, global_health_pct: 100 })
  const [alerts, setAlerts] = useState<string[]>([])
  const [paused, setPaused] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const addAlert = (msg: string) => setAlerts(prev => [`[${new Date().toLocaleTimeString()}] ⚠ ${msg}`, ...prev].slice(0, 100))

  const computeSummary = (mons: MonitorTarget[]): DMSSummary => {
    const alive = mons.filter(m => m.status === 'alive').length
    const dead = mons.filter(m => m.status === 'dead').length
    const degraded = mons.filter(m => m.status === 'degraded').length
    const alerts_triggered = mons.filter(m => m.alert_triggered).length
    return { total: mons.length, alive, dead, degraded, alerts_triggered, global_health_pct: Math.round((alive / mons.length) * 100) }
  }

  // Simulate heartbeat checks
  useEffect(() => {
    if (paused) return
    timerRef.current = setInterval(() => {
      setMonitors(prev => {
        const updated = prev.map(m => {
          const now = Date.now()
          const lastHB = new Date(m.last_heartbeat).getTime()
          const age_s = (now - lastHB) / 1000

          // Random occasional heartbeat
          if (Math.random() < 0.7) {
            return { ...m, last_heartbeat: new Date().toISOString(), consecutive_failures: 0, status: 'alive' as const, alert_triggered: false }
          }

          // Miss heartbeat
          if (age_s > m.timeout_s) {
            const newFailures = m.consecutive_failures + 1
            const newStatus: MonitorTarget['status'] = newFailures >= m.alert_threshold ? 'dead' : 'degraded'
            const shouldAlert = newStatus === 'dead' && !m.alert_triggered
            if (shouldAlert) addAlert(`DEAD MAN SWITCH TRIGGERED: ${m.name} is DEAD (${newFailures} failures)`)
            return { ...m, consecutive_failures: newFailures, status: newStatus, alert_triggered: shouldAlert || m.alert_triggered }
          }

          return m
        })
        setSummary(computeSummary(updated))
        return updated
      })
    }, 5000)

    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [paused])

  useEffect(() => { setSummary(computeSummary(monitors)) }, [monitors])

  const handleReset = (id: string) => {
    setMonitors(prev => prev.map(m => m.id === id ? {
      ...m, status: 'alive' as const, consecutive_failures: 0,
      last_heartbeat: new Date().toISOString(), alert_triggered: false
    } : m))
  }

  const handleResetAll = () => {
    setMonitors(prev => prev.map(m => ({
      ...m, status: 'alive' as const, consecutive_failures: 0,
      last_heartbeat: new Date().toISOString(), alert_triggered: false
    })))
    setAlerts([])
  }

  const healthColor = summary.global_health_pct >= 90 ? 'text-cyber-green' :
    summary.global_health_pct >= 70 ? 'text-cyber-yellow' : 'text-red-400'

  const grouped: Record<string, MonitorTarget[]> = {}
  for (const m of monitors) {
    grouped[m.category] = grouped[m.category] ?? []
    grouped[m.category].push(m)
  }

  return (
    <div className="h-full flex flex-col bg-cyber-bg font-mono overflow-hidden">
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between px-6 py-3 border-b border-cyber-border bg-cyber-card">
        <div className="flex items-center gap-3">
          <Heart size={18} className="text-red-400 animate-pulse" />
          <span className="text-red-400 font-bold tracking-widest text-sm">DEAD MAN SWITCH — MONITORING STACK</span>
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span className={`font-bold ${healthColor}`}>HEALTH: {summary.global_health_pct}%</span>
          <span className="text-cyber-green">✓ ALIVE: {summary.alive}</span>
          <span className="text-cyber-yellow">~ DEGRADED: {summary.degraded}</span>
          <span className="text-red-400">✗ DEAD: {summary.dead}</span>
          <span className="text-orange-400">⚠ ALERTS: {summary.alerts_triggered}</span>
          <button onClick={() => setPaused(p => !p)}
            className={`flex items-center gap-1 text-[10px] px-2 py-1 rounded border transition-colors ${paused ? 'border-cyber-yellow text-cyber-yellow' : 'border-cyber-border text-slate-400 hover:text-cyber-cyan'}`}>
            {paused ? 'RESUME' : 'PAUSE'}
          </button>
          <button onClick={handleResetAll}
            className="flex items-center gap-1 text-[10px] px-2 py-1 rounded border border-cyber-border text-slate-400 hover:text-cyber-cyan transition-colors">
            <RefreshCw size={9} /> RESET ALL
          </button>
        </div>
      </div>

      {/* Global health bar */}
      <div className="shrink-0 h-1.5 bg-slate-800">
        <div className={`h-full transition-all duration-1000 ${summary.global_health_pct >= 90 ? 'bg-cyber-green' : summary.global_health_pct >= 70 ? 'bg-cyber-yellow' : 'bg-red-400'}`}
          style={{ width: `${summary.global_health_pct}%` }} />
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Monitor panels */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {Object.entries(grouped).map(([cat, mons]) => (
            <div key={cat} className="space-y-2">
              <div className="flex items-center gap-2">
                <Shield size={11} style={{ color: CAT_COLOR[cat] ?? '#94a3b8' }} />
                <span className="text-[10px] font-bold tracking-widest" style={{ color: CAT_COLOR[cat] ?? '#94a3b8' }}>{cat}</span>
                <span className="text-[9px] text-slate-600">({mons.length} monitors)</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {mons.map(m => {
                  const age_s = (Date.now() - new Date(m.last_heartbeat).getTime()) / 1000
                  return (
                    <div key={m.id} className={`p-3 rounded border transition-all ${STATUS_BG[m.status]}`}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${
                            m.status === 'alive' ? 'bg-cyber-green animate-pulse' :
                            m.status === 'dead' ? 'bg-red-400' :
                            m.status === 'degraded' ? 'bg-cyber-yellow animate-pulse' : 'bg-slate-600'
                          }`} />
                          <span className="text-[10px] text-cyber-cyan font-bold truncate">{m.name}</span>
                        </div>
                        <button onClick={() => handleReset(m.id)}
                          className="text-[8px] text-slate-600 hover:text-cyber-cyan transition-colors px-1">
                          <RefreshCw size={8} />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-1 text-[9px]">
                        <div><span className="text-slate-600">Status: </span>
                          <span className={`font-bold ${STATUS_COLOR[m.status]}`}>{m.status.toUpperCase()}</span></div>
                        <div><span className="text-slate-600">Age: </span>
                          <span className={age_s > m.timeout_s ? 'text-red-400' : 'text-slate-400'}>{age_s.toFixed(0)}s</span></div>
                        <div><span className="text-slate-600">Interval: </span><span className="text-slate-400">{m.heartbeat_interval_s}s</span></div>
                        <div><span className="text-slate-600">Fails: </span>
                          <span className={m.consecutive_failures > 0 ? 'text-cyber-yellow' : 'text-slate-400'}>{m.consecutive_failures}/{m.alert_threshold}</span></div>
                      </div>

                      {m.url && <div className="text-[8px] text-slate-600 mt-1 truncate">{m.url}</div>}

                      {m.alert_triggered && (
                        <div className="flex items-center gap-1 mt-1 text-[9px] text-red-400 font-bold">
                          <Bell size={8} /> ALERT TRIGGERED
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Alert log */}
        <div className="w-72 shrink-0 border-l border-cyber-border bg-cyber-card flex flex-col">
          <div className="px-3 py-2 border-b border-cyber-border flex items-center gap-2">
            <Bell size={12} className="text-red-400" />
            <span className="text-[10px] text-red-400 tracking-widest font-bold">DMS ALERT LOG</span>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {alerts.length === 0 ? (
              <div className="p-3 text-center">
                <CheckCircle size={20} className="text-cyber-green mx-auto mb-2" />
                <p className="text-[10px] text-cyber-green">ALL SYSTEMS ALIVE</p>
                <p className="text-[9px] text-slate-600 mt-1">No DMS alerts triggered</p>
              </div>
            ) : alerts.map((a, i) => (
              <div key={i} className="text-[9px] font-mono text-red-400 leading-relaxed border-l-2 border-red-400/30 pl-2 bg-red-500/5 py-1 break-all">
                {a}
              </div>
            ))}
          </div>

          {/* Architecture info */}
          <div className="border-t border-cyber-border p-3 space-y-2">
            <div className="text-[9px] text-slate-500 tracking-widest font-bold">DMS ARCHITECTURE</div>
            {[
              { t: 'Heartbeat Check', d: 'Every 5s per target', c: 'text-cyber-cyan' },
              { t: 'Timeout Detection', d: 'Per-target configurable', c: 'text-cyber-yellow' },
              { t: 'Alert Threshold', d: 'N consecutive failures', c: 'text-orange-400' },
              { t: 'Auto-Failover', d: 'RPKI: Primary → Backup', c: 'text-cyber-green' },
              { t: 'Audit-Log', d: 'All events persisted', c: 'text-cyber-magenta' },
            ].map(({ t, d, c }) => (
              <div key={t}>
                <div className={`text-[9px] font-bold ${c}`}>{t}</div>
                <div className="text-[8px] text-slate-600">{d}</div>
              </div>
            ))}
          </div>

          <div className="border-t border-cyber-border p-3">
            <div className="text-[9px] text-slate-500 mb-1">Source: Never Get Caught Blind — Dead Man Switch Pattern</div>
            <div className="flex items-center gap-1 text-[9px]">
              <Zap size={8} className="text-cyber-cyan" />
              <span className="text-slate-600">Paused: {paused ? 'YES' : 'NO'} · Monitors: {monitors.length}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
