import { useState } from 'react'
import { Cpu, Zap, HardDrive, Network, Shield, CheckCircle, AlertCircle, Clock, ChevronRight, ChevronLeft, Server, Atom } from 'lucide-react'

const API = 'http://localhost:3001'

type InstanceType = 'cpu' | 'gpu' | 'qpu' | 'hybrid'
type WizardStep = 'type' | 'resources' | 'network' | 'review' | 'result'

interface Resources {
  cpu_cores: number
  ram_gb: number
  gpu_count: number
  gpu_type: string
  qpu_qubits: number
  qpu_backend: string
}

interface NetworkReqs {
  preferred_ixp: string
  min_bandwidth_gbps: number
  max_latency_ms: number
  rpki_validated_only: boolean
}

interface InstanceResult {
  instance_id: string
  cluster_id: string
  cluster_name: string
  resources_allocated: Record<string, number>
  network_path: {
    ixp_used: string
    peering_point: string
    latency_ms: number
    bandwidth_gbps: number
    rpki_status: string
  }
  access_info: {
    ssh_host?: string
    api_endpoint?: string
    jupyter_url?: string
  }
  cost_estimate_usd?: number
  audit_log_id: string
  created_at: string
}

const IXP_OPTIONS = [
  'DE-CIX Frankfurt', 'AMS-IX Amsterdam', 'LINX London',
  'Equinix Ashburn (DC)', 'Equinix New York (NY)', 'JPIX Tokyo',
  'Singapore IX (SGX)', 'Sydney IX', 'Equinix Singapore (SG)'
]

const GPU_TYPES = ['NVIDIA H100', 'NVIDIA A100', 'AMD MI300X', 'Intel Max GPU', 'NVIDIA GB200']

const QPU_BACKENDS = ['IBM Eagle 127q', 'IBM Condor 1121q', 'IQM Garnet 20q', 'Quantinuum H2', 'Google Willow']

const STEPS: { key: WizardStep; label: string }[] = [
  { key: 'type', label: 'TYPE' },
  { key: 'resources', label: 'RESOURCES' },
  { key: 'network', label: 'NETWORK' },
  { key: 'review', label: 'REVIEW' },
  { key: 'result', label: 'RESULT' },
]

export default function InstanceWizard() {
  const [step, setStep] = useState<WizardStep>('type')
  const [instanceType, setInstanceType] = useState<InstanceType>('gpu')
  const [clusterId, setClusterId] = useState('')
  const [duration, setDuration] = useState(4)
  const [resources, setResources] = useState<Resources>({
    cpu_cores: 128, ram_gb: 512, gpu_count: 4,
    gpu_type: 'NVIDIA H100', qpu_qubits: 127, qpu_backend: 'IBM Eagle 127q'
  })
  const [network, setNetwork] = useState<NetworkReqs>({
    preferred_ixp: 'DE-CIX Frankfurt', min_bandwidth_gbps: 100,
    max_latency_ms: 50, rpki_validated_only: true
  })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<InstanceResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [auditLog, setAuditLog] = useState<string[]>([])

  const addLog = (msg: string) => {
    setAuditLog(prev => [...prev, `[${new Date().toISOString()}] ${msg}`])
  }

  const handleCreate = async () => {
    setLoading(true)
    setError(null)
    addLog(`Instance creation initiated — type=${instanceType}, cluster=${clusterId || 'AUTO'}`)
    addLog(`Resources: ${resources.cpu_cores} CPU, ${resources.ram_gb}GB RAM, ${instanceType !== 'cpu' ? resources.gpu_count + ' GPU' : '—'}`)
    addLog(`Network: IXP=${network.preferred_ixp}, RPKI=${network.rpki_validated_only ? 'REQUIRED' : 'optional'}`)

    try {
      const body = {
        instance_type: instanceType,
        cluster_id: clusterId || undefined,
        resources: {
          cpu_cores: resources.cpu_cores,
          ram_gb: resources.ram_gb,
          ...(instanceType === 'gpu' || instanceType === 'hybrid' ? {
            gpu_count: resources.gpu_count,
            gpu_type: resources.gpu_type
          } : {}),
          ...(instanceType === 'qpu' || instanceType === 'hybrid' ? {
            qpu_qubits: resources.qpu_qubits,
            qpu_backend: resources.qpu_backend
          } : {})
        },
        network_requirements: {
          preferred_ixp: network.preferred_ixp,
          min_bandwidth_gbps: network.min_bandwidth_gbps,
          max_latency_ms: network.max_latency_ms,
          rpki_validated_only: network.rpki_validated_only
        },
        duration_hours: duration,
        auto_optimize: true
      }

      addLog('Querying optimal cluster via SkyPilot broker...')
      addLog(`RPKI validation in progress via Routinator...`)

      const res = await fetch(`${API}/api/hpc/instances/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })

      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      setResult(data)
      addLog(`✅ Instance created: ${data.instance_id}`)
      addLog(`Cluster: ${data.cluster_name} (${data.cluster_id})`)
      addLog(`IXP path: ${data.network_path.ixp_used} → ${data.network_path.peering_point}`)
      addLog(`RPKI status: ${data.network_path.rpki_status.toUpperCase()}`)
      addLog(`Audit-Log ID: ${data.audit_log_id}`)
      setStep('result')
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e)
      setError(msg)
      addLog(`❌ ERROR: ${msg}`)
    } finally {
      setLoading(false)
    }
  }

  const stepIndex = STEPS.findIndex(s => s.key === step)

  return (
    <div className="h-full flex flex-col bg-cyber-bg font-mono overflow-hidden">
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between px-6 py-3 border-b border-cyber-border bg-cyber-card">
        <div className="flex items-center gap-3">
          <Server size={18} className="text-cyber-cyan" />
          <span className="text-cyber-cyan font-bold tracking-widest text-sm">INSTANCE CREATION WIZARD</span>
        </div>
        <div className="flex items-center gap-1">
          {STEPS.map((s, i) => (
            <div key={s.key} className="flex items-center gap-1">
              <div className={`px-2 py-0.5 text-[10px] tracking-widest rounded border ${
                s.key === step
                  ? 'border-cyber-cyan bg-cyber-cyan/10 text-cyber-cyan'
                  : i < stepIndex
                  ? 'border-cyber-green/40 bg-cyber-green/5 text-cyber-green/60'
                  : 'border-cyber-border text-slate-600'
              }`}>
                {i < stepIndex ? '✓' : i + 1} {s.label}
              </div>
              {i < STEPS.length - 1 && <ChevronRight size={10} className="text-slate-600" />}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Main wizard panel */}
        <div className="flex-1 overflow-y-auto p-6">

          {/* STEP 1: TYPE */}
          {step === 'type' && (
            <div className="space-y-6 max-w-2xl">
              <h2 className="text-cyber-cyan text-sm tracking-widest font-bold">SELECT INSTANCE TYPE</h2>
              <div className="grid grid-cols-2 gap-3">
                {([
                  { key: 'cpu', icon: Cpu, label: 'CPU INSTANCE', desc: 'High-core-count CPU workloads, simulations, batch processing', color: 'cyber-cyan' },
                  { key: 'gpu', icon: Zap, label: 'GPU INSTANCE', desc: 'Deep learning, AI inference, CUDA workloads', color: 'cyber-magenta' },
                  { key: 'qpu', icon: Atom, label: 'QUANTUM (QPU)', desc: 'Quantum circuit execution on real QPU hardware', color: 'cyber-yellow' },
                  { key: 'hybrid', icon: HardDrive, label: 'HYBRID CPU+GPU+QPU', desc: 'NVIDIA CUDA-Q hybrid quantum-classical workloads', color: 'cyber-green' },
                ] as const).map(({ key, icon: Icon, label, desc, color }) => (
                  <button
                    key={key}
                    onClick={() => setInstanceType(key)}
                    className={`p-4 rounded border text-left transition-all ${
                      instanceType === key
                        ? `border-${color} bg-${color}/10 shadow-[0_0_12px_rgba(0,245,255,0.15)]`
                        : 'border-cyber-border hover:border-cyber-cyan/40 bg-cyber-card'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Icon size={16} className={instanceType === key ? `text-${color}` : 'text-slate-500'} />
                      <span className={`text-xs font-bold tracking-widest ${instanceType === key ? `text-${color}` : 'text-slate-400'}`}>{label}</span>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-relaxed">{desc}</p>
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                <label className="text-[10px] text-slate-400 tracking-widest">DURATION (HOURS)</label>
                <div className="flex items-center gap-3">
                  <input
                    type="range" min={1} max={168} value={duration}
                    onChange={e => setDuration(Number(e.target.value))}
                    className="flex-1 accent-cyan-400"
                  />
                  <span className="text-cyber-cyan text-sm w-16 text-right">{duration}h</span>
                </div>
                <p className="text-[10px] text-slate-500">Estimated cost: <span className="text-cyber-yellow">${(duration * 2.5).toFixed(2)} USD</span></p>
              </div>
            </div>
          )}

          {/* STEP 2: RESOURCES */}
          {step === 'resources' && (
            <div className="space-y-6 max-w-2xl">
              <h2 className="text-cyber-cyan text-sm tracking-widest font-bold">CONFIGURE RESOURCES</h2>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] text-slate-400 tracking-widest">CPU CORES</label>
                  <input
                    type="number" value={resources.cpu_cores} min={1} max={32768}
                    onChange={e => setResources(r => ({ ...r, cpu_cores: Number(e.target.value) }))}
                    className="w-full bg-cyber-card border border-cyber-border rounded px-3 py-2 text-cyber-cyan text-sm font-mono focus:border-cyber-cyan outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] text-slate-400 tracking-widest">RAM (GB)</label>
                  <input
                    type="number" value={resources.ram_gb} min={1} max={131072}
                    onChange={e => setResources(r => ({ ...r, ram_gb: Number(e.target.value) }))}
                    className="w-full bg-cyber-card border border-cyber-border rounded px-3 py-2 text-cyber-cyan text-sm font-mono focus:border-cyber-cyan outline-none"
                  />
                </div>

                {(instanceType === 'gpu' || instanceType === 'hybrid') && <>
                  <div className="space-y-2">
                    <label className="text-[10px] text-slate-400 tracking-widest">GPU COUNT</label>
                    <input
                      type="number" value={resources.gpu_count} min={1} max={1024}
                      onChange={e => setResources(r => ({ ...r, gpu_count: Number(e.target.value) }))}
                      className="w-full bg-cyber-card border border-cyber-border rounded px-3 py-2 text-cyber-magenta text-sm font-mono focus:border-cyber-magenta outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] text-slate-400 tracking-widest">GPU TYPE</label>
                    <select
                      value={resources.gpu_type}
                      onChange={e => setResources(r => ({ ...r, gpu_type: e.target.value }))}
                      className="w-full bg-cyber-card border border-cyber-border rounded px-3 py-2 text-cyber-magenta text-sm font-mono focus:border-cyber-magenta outline-none"
                    >
                      {GPU_TYPES.map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>
                </>}

                {(instanceType === 'qpu' || instanceType === 'hybrid') && <>
                  <div className="space-y-2">
                    <label className="text-[10px] text-slate-400 tracking-widest">QPU QUBITS</label>
                    <input
                      type="number" value={resources.qpu_qubits} min={1} max={4096}
                      onChange={e => setResources(r => ({ ...r, qpu_qubits: Number(e.target.value) }))}
                      className="w-full bg-cyber-card border border-cyber-border rounded px-3 py-2 text-cyber-yellow text-sm font-mono focus:border-cyber-yellow outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] text-slate-400 tracking-widest">QPU BACKEND</label>
                    <select
                      value={resources.qpu_backend}
                      onChange={e => setResources(r => ({ ...r, qpu_backend: e.target.value }))}
                      className="w-full bg-cyber-card border border-cyber-border rounded px-3 py-2 text-cyber-yellow text-sm font-mono focus:border-cyber-yellow outline-none"
                    >
                      {QPU_BACKENDS.map(q => <option key={q} value={q}>{q}</option>)}
                    </select>
                  </div>
                </>}
              </div>

              <div className="space-y-2">
                <label className="text-[10px] text-slate-400 tracking-widest">CLUSTER (OPTIONAL — AUTO IF EMPTY)</label>
                <input
                  type="text" value={clusterId} placeholder="e.g. FRONTIER, LUMI, JUWELS..."
                  onChange={e => setClusterId(e.target.value.toUpperCase())}
                  className="w-full bg-cyber-card border border-cyber-border rounded px-3 py-2 text-cyber-cyan text-sm font-mono focus:border-cyber-cyan outline-none placeholder:text-slate-600"
                />
              </div>
            </div>
          )}

          {/* STEP 3: NETWORK */}
          {step === 'network' && (
            <div className="space-y-6 max-w-2xl">
              <h2 className="text-cyber-cyan text-sm tracking-widest font-bold">NETWORK & PEERING REQUIREMENTS</h2>
              <p className="text-[11px] text-slate-500">The Instance Wizard automatically optimizes routing via PeeringDB IXP data and RPKI validation.</p>

              <div className="space-y-2">
                <label className="text-[10px] text-slate-400 tracking-widest">PREFERRED IXP</label>
                <select
                  value={network.preferred_ixp}
                  onChange={e => setNetwork(n => ({ ...n, preferred_ixp: e.target.value }))}
                  className="w-full bg-cyber-card border border-cyber-border rounded px-3 py-2 text-cyber-cyan text-sm font-mono focus:border-cyber-cyan outline-none"
                >
                  {IXP_OPTIONS.map(ix => <option key={ix} value={ix}>{ix}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] text-slate-400 tracking-widest">MIN BANDWIDTH (Gbps)</label>
                  <input
                    type="number" value={network.min_bandwidth_gbps} min={1} max={400}
                    onChange={e => setNetwork(n => ({ ...n, min_bandwidth_gbps: Number(e.target.value) }))}
                    className="w-full bg-cyber-card border border-cyber-border rounded px-3 py-2 text-cyber-cyan text-sm font-mono focus:border-cyber-cyan outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] text-slate-400 tracking-widest">MAX LATENCY (ms)</label>
                  <input
                    type="number" value={network.max_latency_ms} min={1} max={500}
                    onChange={e => setNetwork(n => ({ ...n, max_latency_ms: Number(e.target.value) }))}
                    className="w-full bg-cyber-card border border-cyber-border rounded px-3 py-2 text-cyber-cyan text-sm font-mono focus:border-cyber-cyan outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded border border-cyber-border bg-cyber-card">
                <button
                  onClick={() => setNetwork(n => ({ ...n, rpki_validated_only: !n.rpki_validated_only }))}
                  className={`w-10 h-5 rounded-full transition-colors relative ${network.rpki_validated_only ? 'bg-cyber-green' : 'bg-slate-700'}`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${network.rpki_validated_only ? 'left-5' : 'left-0.5'}`} />
                </button>
                <div>
                  <div className="text-[11px] text-cyber-green font-bold tracking-widest">RPKI-VALIDATED ROUTES ONLY</div>
                  <div className="text-[10px] text-slate-500">Only use BGP paths validated by Routinator (prevents BGP hijacking)</div>
                </div>
                <Shield size={16} className={network.rpki_validated_only ? 'text-cyber-green ml-auto' : 'text-slate-600 ml-auto'} />
              </div>
            </div>
          )}

          {/* STEP 4: REVIEW */}
          {step === 'review' && (
            <div className="space-y-4 max-w-2xl">
              <h2 className="text-cyber-cyan text-sm tracking-widest font-bold">REVIEW & CONFIRM</h2>

              <div className="space-y-2">
                {[
                  { label: 'Instance Type', value: instanceType.toUpperCase(), color: 'text-cyber-cyan' },
                  { label: 'Duration', value: `${duration}h`, color: 'text-cyber-cyan' },
                  { label: 'CPU Cores', value: resources.cpu_cores.toString(), color: 'text-cyber-cyan' },
                  { label: 'RAM', value: `${resources.ram_gb} GB`, color: 'text-cyber-cyan' },
                  ...(instanceType !== 'cpu' ? [{ label: 'GPU', value: `${resources.gpu_count}× ${resources.gpu_type}`, color: 'text-cyber-magenta' }] : []),
                  ...(instanceType === 'qpu' || instanceType === 'hybrid' ? [{ label: 'QPU Backend', value: `${resources.qpu_qubits}q — ${resources.qpu_backend}`, color: 'text-cyber-yellow' }] : []),
                  { label: 'IXP', value: network.preferred_ixp, color: 'text-cyber-green' },
                  { label: 'Min Bandwidth', value: `${network.min_bandwidth_gbps} Gbps`, color: 'text-cyber-green' },
                  { label: 'Max Latency', value: `${network.max_latency_ms} ms`, color: 'text-cyber-green' },
                  { label: 'RPKI Validated', value: network.rpki_validated_only ? 'YES — Required' : 'Optional', color: network.rpki_validated_only ? 'text-cyber-green' : 'text-cyber-yellow' },
                  { label: 'Cluster', value: clusterId || 'AUTO (SkyPilot Broker)', color: 'text-slate-400' },
                  { label: 'Est. Cost', value: `$${(duration * 2.5).toFixed(2)} USD`, color: 'text-cyber-yellow' },
                ].map(({ label, value, color }) => (
                  <div key={label} className="flex items-center justify-between py-1.5 border-b border-cyber-border/40">
                    <span className="text-[11px] text-slate-500 tracking-widest">{label}</span>
                    <span className={`text-[11px] font-bold ${color}`}>{value}</span>
                  </div>
                ))}
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 rounded border border-red-500/40 bg-red-500/10 text-red-400 text-xs">
                  <AlertCircle size={14} />
                  {error}
                </div>
              )}
            </div>
          )}

          {/* STEP 5: RESULT */}
          {step === 'result' && result && (
            <div className="space-y-4 max-w-2xl">
              <div className="flex items-center gap-2">
                <CheckCircle size={18} className="text-cyber-green" />
                <h2 className="text-cyber-green text-sm tracking-widest font-bold">INSTANCE CREATED SUCCESSFULLY</h2>
              </div>

              <div className="p-4 rounded border border-cyber-green/40 bg-cyber-green/5 space-y-2">
                {[
                  { label: 'Instance ID', value: result.instance_id },
                  { label: 'Cluster', value: `${result.cluster_name} (${result.cluster_id})` },
                  { label: 'IXP Used', value: result.network_path.ixp_used },
                  { label: 'Peering Point', value: result.network_path.peering_point },
                  { label: 'Latency', value: `${result.network_path.latency_ms.toFixed(1)} ms` },
                  { label: 'Bandwidth', value: `${result.network_path.bandwidth_gbps} Gbps` },
                  { label: 'RPKI Status', value: result.network_path.rpki_status.toUpperCase() },
                  { label: 'SSH Host', value: result.access_info.ssh_host || '—' },
                  { label: 'Jupyter URL', value: result.access_info.jupyter_url || '—' },
                  { label: 'Audit Log ID', value: result.audit_log_id },
                  { label: 'Created At', value: new Date(result.created_at).toLocaleString() },
                  { label: 'Est. Cost', value: `$${result.cost_estimate_usd?.toFixed(2)} USD` },
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 tracking-widest">{label}</span>
                    <span className="text-[10px] text-cyber-green font-mono">{value}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => { setStep('type'); setResult(null); setError(null); setAuditLog([]) }}
                className="px-4 py-2 text-xs border border-cyber-cyan/40 text-cyber-cyan rounded hover:bg-cyber-cyan/10 transition-colors tracking-widest"
              >
                CREATE ANOTHER INSTANCE
              </button>
            </div>
          )}

          {/* NAV BUTTONS */}
          {step !== 'result' && (
            <div className="flex items-center justify-between mt-8 max-w-2xl">
              <button
                onClick={() => { const i = STEPS.findIndex(s => s.key === step); if (i > 0) setStep(STEPS[i - 1].key) }}
                disabled={step === 'type'}
                className="flex items-center gap-2 px-4 py-2 text-xs border border-cyber-border text-slate-400 rounded hover:border-cyber-cyan/40 hover:text-cyber-cyan transition-colors disabled:opacity-30 disabled:cursor-not-allowed tracking-widest"
              >
                <ChevronLeft size={14} /> BACK
              </button>

              {step !== 'review' ? (
                <button
                  onClick={() => { const i = STEPS.findIndex(s => s.key === step); setStep(STEPS[i + 1].key) }}
                  className="flex items-center gap-2 px-4 py-2 text-xs border border-cyber-cyan text-cyber-cyan rounded hover:bg-cyber-cyan/10 transition-colors tracking-widest"
                >
                  NEXT <ChevronRight size={14} />
                </button>
              ) : (
                <button
                  onClick={handleCreate}
                  disabled={loading}
                  className="flex items-center gap-2 px-6 py-2 text-xs border border-cyber-green bg-cyber-green/10 text-cyber-green rounded hover:bg-cyber-green/20 transition-colors disabled:opacity-50 tracking-widest font-bold"
                >
                  {loading ? <><Clock size={14} className="animate-spin" /> PROVISIONING...</> : <><Zap size={14} /> LAUNCH INSTANCE</>}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Audit Log Panel */}
        <div className="w-72 shrink-0 border-l border-cyber-border bg-cyber-card flex flex-col">
          <div className="px-3 py-2 border-b border-cyber-border flex items-center gap-2">
            <Network size={12} className="text-cyber-cyan" />
            <span className="text-[10px] text-cyber-cyan tracking-widest font-bold">AUDIT LOG</span>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-1">
            {auditLog.length === 0 ? (
              <p className="text-[10px] text-slate-600 italic">No actions yet. Start wizard to see log.</p>
            ) : auditLog.map((entry, i) => (
              <div key={i} className="text-[9px] font-mono text-slate-400 leading-relaxed break-all border-l-2 border-cyber-cyan/20 pl-2">
                {entry}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
