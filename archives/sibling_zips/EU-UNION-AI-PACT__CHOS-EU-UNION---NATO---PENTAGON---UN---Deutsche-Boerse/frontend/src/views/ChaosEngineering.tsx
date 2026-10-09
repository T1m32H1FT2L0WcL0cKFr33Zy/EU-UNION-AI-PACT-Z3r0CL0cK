import { useState, useEffect } from 'react'
import { Zap, Play, Square, AlertTriangle, RefreshCw, CheckCircle, Clock, Activity } from 'lucide-react'

const API = 'http://localhost:3001'

interface ChaosExperiment {
  id: string
  name: string
  type: string
  target: string
  status: 'idle' | 'running' | 'completed' | 'failed'
  severity: 'low' | 'medium' | 'high' | 'critical'
  description: string
  duration_seconds: number
  started_at?: string
  config: Record<string, unknown>
  metrics?: { affected_nodes: number; latency_increase_ms: number; packet_loss_pct: number }
}

interface ChaosSummary {
  total: number
  running: number
  completed: number
  failed: number
  high_severity: number
}

const STATUS_COLOR: Record<string, string> = {
  idle: 'text-slate-400',
  running: 'text-cyber-yellow',
  completed: 'text-cyber-green',
  failed: 'text-red-400',
}

const SEV_COLOR: Record<string, string> = {
  low: 'text-cyber-green',
  medium: 'text-cyber-yellow',
  high: 'text-orange-400',
  critical: 'text-red-400',
}

const CUSTOM_TEMPLATES = [
  { name: 'Network Latency Injection', type: 'network_chaos', config: { latency_ms: 100, jitter_ms: 20, target: 'IXP' } },
  { name: 'Packet Loss 5%', type: 'network_chaos', config: { loss_pct: 5, target: 'BGP_SESSION' } },
  { name: 'BGP Session Drop', type: 'bgp_chaos', config: { target: 'DE-CIX-RS1', hold_timer: 0 } },
  { name: 'HPC Node Kill', type: 'pod_chaos', config: { target: 'JUWELS', pods: 2 } },
  { name: 'Subsea Cable Fault', type: 'network_chaos', config: { target: 'MARSEILLE-FORTALEZA', bandwidth_limit_gbps: 1 } },
  { name: 'IXP Failover Test', type: 'network_chaos', config: { disconnect_ixp: 'AMS-IX', duration_s: 30 } },
  { name: 'RPKI Validator Offline', type: 'service_chaos', config: { kill_service: 'routinator', duration_s: 60 } },
  { name: 'Dead Man Switch Test', type: 'monitoring_chaos', config: { stop_heartbeat: true, duration_s: 90 } },
]

export default function ChaosEngineering() {
  const [experiments, setExperiments] = useState<ChaosExperiment[]>([])
  const [summary, setSummary] = useState<ChaosSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [runningId, setRunningId] = useState<string | null>(null)
  const [selectedTemplate, setSelectedTemplate] = useState(0)
  const [customDuration, setCustomDuration] = useState(60)
  const [customTarget, setCustomTarget] = useState('DE-CIX Frankfurt')
  const [log, setLog] = useState<string[]>([])

  const addLog = (msg: string) => setLog(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 50))

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const res = await fetch(`${API}/api/chaos`)
        const data = await res.json()
        setExperiments(data.experiments ?? [])
        setSummary(data.summary ?? null)
        addLog('Chaos experiments loaded from backend')
      } catch (e) {
        addLog(`Backend offline — showing simulated data`)
        // Simulated fallback
        setExperiments([
          { id: 'EXP-001', name: 'Network Latency Injection', type: 'network_chaos', target: 'DE-CIX Frankfurt', status: 'idle', severity: 'medium', description: 'Injects 100ms latency on IXP uplink', duration_seconds: 60, config: { latency_ms: 100 } },
          { id: 'EXP-002', name: 'BGP Session Flap', type: 'bgp_chaos', target: 'RS1.FRA.DE-CIX', status: 'completed', severity: 'high', description: 'Drops BGP session to test failover', duration_seconds: 30, config: { target: 'RS1' }, metrics: { affected_nodes: 3, latency_increase_ms: 45, packet_loss_pct: 0.2 } },
          { id: 'EXP-003', name: 'Packet Loss 10%', type: 'network_chaos', target: 'AMS-IX Amsterdam', status: 'idle', severity: 'medium', description: '10% packet loss on peering uplink', duration_seconds: 120, config: { loss_pct: 10 } },
          { id: 'EXP-004', name: 'RPKI Validator Kill', type: 'service_chaos', target: 'Routinator', status: 'idle', severity: 'critical', description: 'Kills Routinator to test failover to rpki-client', duration_seconds: 90, config: { service: 'routinator' } },
          { id: 'EXP-005', name: 'HPC Node Failure', type: 'pod_chaos', target: 'JUWELS-Node-42', status: 'idle', severity: 'high', description: 'Simulates HPC compute node failure', duration_seconds: 180, config: { node: 'juwels-n42' } },
          { id: 'EXP-006', name: 'Subsea Cable Fault', type: 'network_chaos', target: 'MAREA Cable', status: 'idle', severity: 'critical', description: 'Simulates partial subsea cable fault', duration_seconds: 300, config: { bandwidth_limit: '1Gbps' } },
        ])
        setSummary({ total: 6, running: 0, completed: 1, failed: 0, high_severity: 3 })
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleRunExperiment = async (exp: ChaosExperiment) => {
    setRunningId(exp.id)
    addLog(`▶ Starting experiment: ${exp.name} → target: ${exp.target}`)
    setExperiments(prev => prev.map(e => e.id === exp.id ? { ...e, status: 'running', started_at: new Date().toISOString() } : e))

    // Simulate running
    await new Promise(r => setTimeout(r, 3000))
    addLog(`⚡ ${exp.name}: Fault injected — monitoring impact...`)
    await new Promise(r => setTimeout(r, 2000))
    addLog(`✓ ${exp.name}: Completed — system recovered`)

    setExperiments(prev => prev.map(e => e.id === exp.id ? {
      ...e, status: 'completed',
      metrics: { affected_nodes: Math.floor(Math.random() * 5) + 1, latency_increase_ms: Math.floor(Math.random() * 80) + 20, packet_loss_pct: Math.random() * 5 }
    } : e))
    setRunningId(null)
  }

  const handleRunCustom = async () => {
    const tmpl = CUSTOM_TEMPLATES[selectedTemplate]
    const newExp: ChaosExperiment = {
      id: `EXP-CUSTOM-${Date.now()}`,
      name: tmpl.name,
      type: tmpl.type,
      target: customTarget,
      status: 'running',
      severity: 'medium',
      description: `Custom: ${tmpl.name} on ${customTarget} for ${customDuration}s`,
      duration_seconds: customDuration,
      started_at: new Date().toISOString(),
      config: { ...tmpl.config, duration_s: customDuration, target: customTarget }
    }
    setExperiments(prev => [newExp, ...prev])
    setRunningId(newExp.id)
    addLog(`▶ Custom experiment: ${tmpl.name} → ${customTarget} (${customDuration}s)`)
    await new Promise(r => setTimeout(r, customDuration > 60 ? 4000 : 2500))
    addLog(`✓ Custom experiment completed`)
    setExperiments(prev => prev.map(e => e.id === newExp.id ? { ...e, status: 'completed', metrics: { affected_nodes: 1, latency_increase_ms: 50, packet_loss_pct: 2 } } : e))
    setRunningId(null)
  }

  return (
    <div className="h-full flex flex-col bg-cyber-bg font-mono overflow-hidden">
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between px-6 py-3 border-b border-cyber-border bg-cyber-card">
        <div className="flex items-center gap-3">
          <Zap size={18} className="text-cyber-magenta" />
          <span className="text-cyber-magenta font-bold tracking-widest text-sm">CHAOS ENGINEERING — FAULT INJECTION</span>
        </div>
        <div className="flex items-center gap-4 text-[10px]">
          {summary && <>
            <span className="text-cyber-cyan">Total: {summary.total}</span>
            <span className="text-cyber-yellow">Running: {summary.running + (runningId ? 1 : 0)}</span>
            <span className="text-cyber-green">Completed: {summary.completed}</span>
            <span className="text-red-400">High Sev: {summary.high_severity}</span>
          </>}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Main panel */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">

          {/* Custom Experiment Builder */}
          <div className="p-4 rounded border border-cyber-magenta/30 bg-cyber-magenta/5 space-y-3">
            <h3 className="text-[11px] text-cyber-magenta font-bold tracking-widest flex items-center gap-2">
              <AlertTriangle size={12} /> CUSTOM EXPERIMENT BUILDER
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] text-slate-500 tracking-widest">EXPERIMENT TEMPLATE</label>
                <select value={selectedTemplate} onChange={e => setSelectedTemplate(Number(e.target.value))}
                  className="w-full bg-cyber-bg border border-cyber-border text-cyber-cyan text-[10px] px-2 py-1.5 rounded font-mono focus:border-cyber-magenta outline-none">
                  {CUSTOM_TEMPLATES.map((t, i) => <option key={i} value={i}>{t.name}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] text-slate-500 tracking-widest">TARGET</label>
                <input value={customTarget} onChange={e => setCustomTarget(e.target.value)}
                  className="w-full bg-cyber-bg border border-cyber-border text-cyber-cyan text-[10px] px-2 py-1.5 rounded font-mono focus:border-cyber-magenta outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] text-slate-500 tracking-widest">DURATION (s)</label>
                <input type="number" value={customDuration} onChange={e => setCustomDuration(Number(e.target.value))} min={5} max={3600}
                  className="w-full bg-cyber-bg border border-cyber-border text-cyber-cyan text-[10px] px-2 py-1.5 rounded font-mono focus:border-cyber-magenta outline-none" />
              </div>
            </div>
            <button onClick={handleRunCustom} disabled={!!runningId}
              className="flex items-center gap-2 px-4 py-2 text-xs border border-cyber-magenta bg-cyber-magenta/10 text-cyber-magenta rounded hover:bg-cyber-magenta/20 transition-colors disabled:opacity-40 tracking-widest font-bold">
              {runningId ? <><Clock size={12} className="animate-spin" /> RUNNING...</> : <><Play size={12} /> LAUNCH EXPERIMENT</>}
            </button>
          </div>

          {/* Experiment list */}
          {loading ? (
            <p className="text-slate-500 text-xs animate-pulse">Loading experiments...</p>
          ) : (
            <div className="space-y-2">
              {experiments.map(exp => (
                <div key={exp.id} className={`p-3 rounded border transition-all ${
                  exp.status === 'running' ? 'border-cyber-yellow/50 bg-cyber-yellow/5' :
                  exp.status === 'completed' ? 'border-cyber-green/30 bg-cyber-green/5' :
                  exp.status === 'failed' ? 'border-red-500/30 bg-red-500/5' :
                  'border-cyber-border bg-cyber-card'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${exp.status === 'running' ? 'bg-cyber-yellow animate-pulse' : exp.status === 'completed' ? 'bg-cyber-green' : exp.status === 'failed' ? 'bg-red-400' : 'bg-slate-600'}`} />
                      <div>
                        <div className="text-xs font-bold text-cyber-cyan">{exp.name}</div>
                        <div className="text-[9px] text-slate-500">{exp.description}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className={`text-[10px] font-bold ${SEV_COLOR[exp.severity]}`}>{exp.severity?.toUpperCase()}</div>
                        <div className={`text-[9px] ${STATUS_COLOR[exp.status]}`}>{exp.status?.toUpperCase()}</div>
                      </div>
                      <button
                        onClick={() => handleRunExperiment(exp)}
                        disabled={!!runningId || exp.status === 'running'}
                        className={`p-1.5 rounded border transition-colors ${
                          exp.status === 'running' ? 'border-cyber-yellow/40 text-cyber-yellow' :
                          'border-cyber-border text-slate-500 hover:border-cyber-magenta hover:text-cyber-magenta'
                        } disabled:opacity-30`}
                      >
                        {exp.status === 'running' ? <Square size={12} /> : <Play size={12} />}
                      </button>
                    </div>
                  </div>

                  <div className="mt-2 grid grid-cols-4 gap-2 text-[9px]">
                    <div><span className="text-slate-600">Target: </span><span className="text-slate-400">{exp.target}</span></div>
                    <div><span className="text-slate-600">Type: </span><span className="text-slate-400">{exp.type}</span></div>
                    <div><span className="text-slate-600">Duration: </span><span className="text-slate-400">{exp.duration_seconds}s</span></div>
                    <div><span className="text-slate-600">ID: </span><span className="text-slate-400">{exp.id}</span></div>
                  </div>

                  {exp.metrics && (
                    <div className="mt-2 flex gap-4 text-[9px] border-t border-cyber-border/30 pt-2">
                      <span className="text-cyber-yellow">Affected: {exp.metrics.affected_nodes} nodes</span>
                      <span className="text-orange-400">+{exp.metrics.latency_increase_ms}ms latency</span>
                      <span className="text-red-400">{exp.metrics.packet_loss_pct?.toFixed(1) ?? '0.0'}% loss</span>
                      <CheckCircle size={10} className="text-cyber-green ml-auto" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Chaos Log Panel */}
        <div className="w-72 shrink-0 border-l border-cyber-border bg-cyber-card flex flex-col">
          <div className="px-3 py-2 border-b border-cyber-border flex items-center gap-2">
            <Activity size={12} className="text-cyber-magenta" />
            <span className="text-[10px] text-cyber-magenta tracking-widest font-bold">EXPERIMENT LOG</span>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {log.length === 0 ? (
              <p className="text-[10px] text-slate-600 italic p-2">No experiments run yet.</p>
            ) : log.map((l, i) => (
              <div key={i} className="text-[9px] font-mono text-slate-400 leading-relaxed border-l-2 border-cyber-magenta/20 pl-2 break-all">
                {l}
              </div>
            ))}
          </div>

          {/* Chaos types info */}
          <div className="border-t border-cyber-border p-3 space-y-2">
            <div className="text-[9px] text-slate-500 tracking-widest font-bold mb-1">CHAOS MESH — FAULT TYPES</div>
            {[
              { t: 'network_chaos', d: 'Latency, loss, corruption', c: 'text-cyber-yellow' },
              { t: 'pod_chaos', d: 'Kill, failure, stress', c: 'text-red-400' },
              { t: 'bgp_chaos', d: 'Session flap, hijack sim', c: 'text-orange-400' },
              { t: 'service_chaos', d: 'Kill RPKI/DMS/APIs', c: 'text-cyber-magenta' },
              { t: 'monitoring_chaos', d: 'Dead man switch test', c: 'text-cyber-cyan' },
            ].map(({ t, d, c }) => (
              <div key={t}>
                <div className={`text-[9px] font-bold ${c}`}>{t}</div>
                <div className="text-[8px] text-slate-600">{d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
