import { useState, useEffect } from 'react'
import { Server, Code, Cpu, Globe, Github, ExternalLink, CheckCircle, Clock, AlertTriangle, Package } from 'lucide-react'

const API = 'http://localhost:3001'

interface Framework {
  id: string
  name: string
  category: 'SCHEDULER' | 'GPU_COMPUTE' | 'QUANTUM' | 'MPI' | 'CONTAINER' | 'MONITORING' | 'PROVISIONING' | 'PEERING' | 'SECURITY'
  version: string
  description: string
  status: 'available' | 'installed' | 'configuring' | 'error'
  install_cmd?: string
  github_url?: string
  docs_url?: string
  hpc_systems: string[]
  tags: string[]
  languages: string[]
}

const FRAMEWORKS: Framework[] = [
  // SCHEDULERS
  { id: 'slurm', name: 'Slurm Workload Manager', category: 'SCHEDULER', version: '23.11', description: 'De-facto HPC job scheduler. Used on 95% of Top500 systems. Full REST API.', status: 'available', install_cmd: 'dnf install ohpc-slurm-server', github_url: 'https://github.com/SchedMD/slurm', docs_url: 'https://slurm.schedmd.com/', hpc_systems: ['FRONTIER', 'LUMI', 'AURORA', 'JUWELS', 'FUGAKU', 'LEONARDO'], tags: ['scheduler', 'hpc', 'rest-api', 'openhpc'], languages: ['C'] },
  { id: 'openhpc', name: 'OpenHPC Community Stack', category: 'SCHEDULER', version: '3.0', description: 'Complete HPC bundle: Slurm + Warewulf + MPI + Lustre + Monitoring. Rocky/Alma Linux.', status: 'available', install_cmd: 'dnf install ohpc-base', github_url: 'https://github.com/openhpc/ohpc', docs_url: 'https://openhpc.community/', hpc_systems: ['FRONTIER', 'LUMI', 'JUWELS'], tags: ['hpc', 'bundle', 'provisioning', 'monitoring'], languages: ['C', 'Bash'] },
  { id: 'kubernetes', name: 'Kubernetes + GPU Operator', category: 'CONTAINER', version: '1.30', description: 'Cloud-native container orchestration. NVIDIA GPU Operator + Kueue for batch HPC workloads.', status: 'available', install_cmd: 'helm install nvidia-gpu-operator nvidia/gpu-operator', github_url: 'https://github.com/kubernetes/kubernetes', docs_url: 'https://kubernetes.io/', hpc_systems: ['AURORA', 'EAGLE', 'FRONTIER'], tags: ['container', 'orchestration', 'gpu', 'cloud-native'], languages: ['Go'] },
  { id: 'kueue', name: 'Kueue (Kubernetes Batch)', category: 'SCHEDULER', version: '0.8', description: 'Kubernetes-native job queuing for HPC workloads. Integrates with Slurm operators.', status: 'available', install_cmd: 'kubectl apply -f https://github.com/kubernetes-sigs/kueue/releases/latest', github_url: 'https://github.com/kubernetes-sigs/kueue', docs_url: 'https://kueue.sigs.k8s.io/', hpc_systems: ['AURORA', 'EAGLE'], tags: ['kubernetes', 'batch', 'hpc'], languages: ['Go'] },

  // GPU COMPUTE
  { id: 'cuda-toolkit', name: 'NVIDIA CUDA Toolkit', category: 'GPU_COMPUTE', version: '12.6', description: 'GPU-accelerated computing platform. Foundation for all NVIDIA GPU workloads.', status: 'available', install_cmd: 'dnf install cuda-toolkit-12-6', github_url: 'https://github.com/NVIDIA/cuda-samples', docs_url: 'https://developer.nvidia.com/cuda-toolkit', hpc_systems: ['FRONTIER', 'AURORA', 'LUMI', 'JUWELS', 'LEONARDO'], tags: ['gpu', 'cuda', 'nvidia', 'compute'], languages: ['C++', 'Python'] },
  { id: 'cuda-q', name: 'NVIDIA CUDA-Q', category: 'QUANTUM', version: '0.9', description: 'Hybrid Quantum-Classical computing platform. Integrates QPUs + GPUs via Slurm.', status: 'available', install_cmd: 'pip install cudaq', github_url: 'https://github.com/NVIDIA/cuda-quantum', docs_url: 'https://developer.nvidia.com/cuda-q', hpc_systems: ['FRONTIER', 'AURORA', 'ORNL-QUANTUM'], tags: ['quantum', 'hybrid', 'gpu', 'hpc', 'nvidia'], languages: ['C++', 'Python'] },
  { id: 'cuquantum', name: 'NVIDIA cuQuantum SDK', category: 'QUANTUM', version: '24.3', description: 'GPU-accelerated quantum circuit simulation. Up to 450x faster than CPU simulators.', status: 'available', install_cmd: 'pip install cuquantum-python', github_url: 'https://github.com/NVIDIA/cuQuantum', docs_url: 'https://developer.nvidia.com/cuquantum-sdk', hpc_systems: ['FRONTIER', 'AURORA', 'LUMI'], tags: ['quantum', 'simulation', 'gpu', 'nvidia'], languages: ['C++', 'Python'] },
  { id: 'deepops', name: 'NVIDIA DeepOps', category: 'PROVISIONING', version: '24.04', description: 'Automated deployment tool for GPU/Slurm/K8s clusters. Ansible + Terraform.', status: 'available', install_cmd: 'git clone https://github.com/NVIDIA/deepops', github_url: 'https://github.com/NVIDIA/deepops', docs_url: 'https://github.com/NVIDIA/deepops/tree/master/docs', hpc_systems: ['FRONTIER', 'AURORA', 'EAGLE'], tags: ['provisioning', 'gpu', 'ansible', 'automation'], languages: ['Python', 'Ansible'] },

  // QUANTUM
  { id: 'qiskit', name: 'Qiskit Runtime', category: 'QUANTUM', version: '1.2', description: 'IBM Quantum SDK + Runtime primitives. Supports real QPU + simulators via REST API.', status: 'available', install_cmd: 'pip install qiskit qiskit-ibm-runtime', github_url: 'https://github.com/Qiskit/qiskit', docs_url: 'https://docs.quantum.ibm.com/', hpc_systems: ['IBM_QUANTUM_NY', 'LUMI_Q'], tags: ['quantum', 'ibm', 'qpu', 'rest-api'], languages: ['Python'] },
  { id: 'pennylane', name: 'PennyLane', category: 'QUANTUM', version: '0.38', description: 'Differentiable quantum computing. Works with CUDA-Q, Qiskit, Cirq backends.', status: 'available', install_cmd: 'pip install pennylane pennylane-lightning-gpu', github_url: 'https://github.com/PennyLaneAI/pennylane', docs_url: 'https://pennylane.ai/', hpc_systems: ['FRONTIER', 'LUMI_Q', 'IBM_QUANTUM_NY'], tags: ['quantum', 'ml', 'hybrid', 'autodiff'], languages: ['Python'] },

  // MPI / INTERCONNECT
  { id: 'openmpi', name: 'OpenMPI', category: 'MPI', version: '5.0', description: 'High-performance MPI implementation. InfiniBand, Slingshot, RoCE support.', status: 'available', install_cmd: 'dnf install ohpc-openmpi', github_url: 'https://github.com/open-mpi/ompi', docs_url: 'https://www.open-mpi.org/', hpc_systems: ['FRONTIER', 'LUMI', 'AURORA', 'JUWELS', 'FUGAKU'], tags: ['mpi', 'hpc', 'interconnect', 'infiniband'], languages: ['C'] },
  { id: 'ucx', name: 'UCX (Unified Comm X)', category: 'MPI', version: '1.17', description: 'Optimized communication library for InfiniBand, RoCE, CXL. Used by OpenMPI/NCCL.', status: 'available', install_cmd: 'dnf install ucx-devel', github_url: 'https://github.com/openucx/ucx', docs_url: 'https://openucx.org/', hpc_systems: ['FRONTIER', 'AURORA', 'LUMI', 'JUWELS'], tags: ['rdma', 'infiniband', 'roce', 'cxl'], languages: ['C'] },

  // MONITORING
  { id: 'prometheus-slurm', name: 'Slurm Prometheus Exporter', category: 'MONITORING', version: '0.20', description: 'Exports Slurm metrics (jobs, partitions, nodes) to Prometheus. Full GPU/CPU visibility.', status: 'available', install_cmd: 'pip install prometheus-slurm-exporter', github_url: 'https://github.com/vpenso/prometheus-slurm-exporter', docs_url: 'https://github.com/vpenso/prometheus-slurm-exporter', hpc_systems: ['FRONTIER', 'LUMI', 'AURORA', 'JUWELS'], tags: ['monitoring', 'prometheus', 'slurm', 'metrics'], languages: ['Python', 'Go'] },
  { id: 'grafana', name: 'Grafana + HPC Dashboards', category: 'MONITORING', version: '11.0', description: 'Visualization platform. Pre-built dashboards for Slurm, NVIDIA GPU, K8s, BGP monitoring.', status: 'available', install_cmd: 'helm install grafana grafana/grafana', github_url: 'https://github.com/grafana/grafana', docs_url: 'https://grafana.com/', hpc_systems: ['FRONTIER', 'LUMI', 'AURORA', 'JUWELS', 'LEONARDO'], tags: ['monitoring', 'visualization', 'dashboards', 'hpc'], languages: ['Go', 'TypeScript'] },

  // PEERING / NETWORK
  { id: 'arouteserver', name: 'ARouteServer', category: 'PEERING', version: '1.8', description: 'Auto-generates BIRD/OpenBGPD route server configs from PeeringDB. RPKI + IRR filtering.', status: 'available', install_cmd: 'pip install arouteserver', github_url: 'https://github.com/pierky/arouteserver', docs_url: 'https://arouteserver.readthedocs.io/', hpc_systems: ['FRANKFURT_DECIX', 'AMSTERDAM_AMSIX', 'LONDON_LINX'], tags: ['bgp', 'rpki', 'ixp', 'peering', 'arouteserver'], languages: ['Python'] },
  { id: 'peering-manager', name: 'Peering Manager', category: 'PEERING', version: '1.9', description: 'BGP session management portal. PeeringDB sync, policies, IXP tracking.', status: 'available', install_cmd: 'docker run -p 8080:8080 ghcr.io/peering-manager/peering-manager', github_url: 'https://github.com/peering-manager/peering-manager', docs_url: 'https://peering-manager.net/', hpc_systems: ['FRANKFURT_DECIX', 'AMSTERDAM_AMSIX'], tags: ['peering', 'bgp', 'ixp', 'peeringdb'], languages: ['Python', 'Django'] },
  { id: 'routinator', name: 'Routinator RPKI Validator', category: 'SECURITY', version: '0.13.2', description: 'NLnet Labs RPKI relying party software. Web UI + RTR protocol support.', status: 'available', install_cmd: 'cargo install routinator', github_url: 'https://github.com/NLnetLabs/routinator', docs_url: 'https://routinator.docs.nlnetlabs.nl/', hpc_systems: ['FRANKFURT_DECIX', 'AMSTERDAM_AMSIX', 'LONDON_LINX'], tags: ['rpki', 'bgp', 'security', 'rtr', 'nlnetlabs'], languages: ['Rust'] },

  // SECURITY
  { id: 'chaos-mesh', name: 'Chaos Mesh', category: 'MONITORING', version: '2.7', description: 'Kubernetes-native chaos engineering. Network faults, pod failures, BGP simulation.', status: 'available', install_cmd: 'helm install chaos-mesh chaos-mesh/chaos-mesh', github_url: 'https://github.com/chaos-mesh/chaos-mesh', docs_url: 'https://chaos-mesh.org/', hpc_systems: ['AURORA', 'EAGLE'], tags: ['chaos', 'kubernetes', 'fault-injection', 'testing'], languages: ['Go'] },
  { id: 'skypilot', name: 'SkyPilot', category: 'CONTAINER', version: '0.6', description: 'Multi-cloud HPC/AI job orchestration. AWS, GCP, Azure + on-prem HPC clusters.', status: 'available', install_cmd: 'pip install skypilot[all]', github_url: 'https://github.com/skypilot-org/skypilot', docs_url: 'https://skypilot.readthedocs.io/', hpc_systems: ['FRONTIER', 'AURORA', 'EAGLE'], tags: ['multi-cloud', 'orchestration', 'ai', 'ml'], languages: ['Python'] },
  { id: 'unicore', name: 'UNICORE Middleware', category: 'SCHEDULER', version: '10.0', description: 'EU HPC middleware. REST API for JUWELS, LUMI, HLRS. Federated job submission.', status: 'available', install_cmd: 'apt install unicore-server', github_url: 'https://github.com/UNICORE-EU/server-bundle', docs_url: 'https://www.unicore.eu/', hpc_systems: ['JUWELS', 'LUMI', 'HLRS', 'CINECA'], tags: ['hpc', 'eu', 'rest-api', 'federated'], languages: ['Java'] },
]

const GITHUB_REPOS = [
  { name: 'NVIDIA/cuda-quantum', desc: 'Hybrid Quantum-Classical Computing', stars: '4.2k', url: 'https://github.com/NVIDIA/cuda-quantum', tags: ['quantum', 'gpu'] },
  { name: 'NVIDIA/deepops', desc: 'GPU Cluster Automation (Slurm + K8s)', stars: '3.8k', url: 'https://github.com/NVIDIA/deepops', tags: ['hpc', 'gpu'] },
  { name: 'pierky/arouteserver', desc: 'Route Server Config Generator', stars: '0.5k', url: 'https://github.com/pierky/arouteserver', tags: ['bgp', 'ixp'] },
  { name: 'peering-manager/peering-manager', desc: 'BGP Peering Management Portal', stars: '0.8k', url: 'https://github.com/peering-manager/peering-manager', tags: ['peering'] },
  { name: 'NLnetLabs/routinator', desc: 'RPKI Validator (Rust)', stars: '0.4k', url: 'https://github.com/NLnetLabs/routinator', tags: ['rpki', 'security'] },
  { name: 'chaos-mesh/chaos-mesh', desc: 'Cloud-native Chaos Engineering', stars: '6.1k', url: 'https://github.com/chaos-mesh/chaos-mesh', tags: ['chaos'] },
  { name: 'openucx/ucx', desc: 'Unified Communication X', stars: '1.5k', url: 'https://github.com/openucx/ucx', tags: ['rdma', 'mpi'] },
  { name: 'skypilot-org/skypilot', desc: 'Multi-Cloud HPC/AI Orchestration', stars: '7.3k', url: 'https://github.com/skypilot-org/skypilot', tags: ['cloud', 'ai'] },
  { name: 'Qiskit/qiskit', desc: 'IBM Quantum SDK', stars: '4.8k', url: 'https://github.com/Qiskit/qiskit', tags: ['quantum'] },
  { name: 'openhpc/ohpc', desc: 'Community HPC Stack', stars: '0.9k', url: 'https://github.com/openhpc/ohpc', tags: ['hpc', 'slurm'] },
  { name: 'PennyLaneAI/pennylane', desc: 'Differentiable Quantum Computing', stars: '2.3k', url: 'https://github.com/PennyLaneAI/pennylane', tags: ['quantum', 'ml'] },
  { name: 'vpenso/prometheus-slurm-exporter', desc: 'Slurm Metrics for Prometheus', stars: '0.3k', url: 'https://github.com/vpenso/prometheus-slurm-exporter', tags: ['monitoring', 'slurm'] },
]

const CAT_COLOR: Record<string, string> = {
  SCHEDULER: '#00f5ff', GPU_COMPUTE: '#a855f7', QUANTUM: '#ec4899',
  MPI: '#f59e0b', CONTAINER: '#06b6d4', MONITORING: '#39ff14',
  PROVISIONING: '#e879f9', PEERING: '#3b82f6', SECURITY: '#ef4444'
}

const CATEGORIES = ['ALL', 'SCHEDULER', 'GPU_COMPUTE', 'QUANTUM', 'MPI', 'CONTAINER', 'MONITORING', 'PROVISIONING', 'PEERING', 'SECURITY']

export default function HPCFrameworks() {
  const [filterCat, setFilterCat] = useState('ALL')
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState<'frameworks' | 'github' | 'install'>('frameworks')
  const [installing, setInstalling] = useState<string | null>(null)
  const [installed, setInstalled] = useState<Set<string>>(new Set())
  const [installLog, setInstallLog] = useState<string[]>([])

  const addLog = (msg: string) => setInstallLog(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 100))

  const filtered = FRAMEWORKS.filter(f => {
    if (filterCat !== 'ALL' && f.category !== filterCat) return false
    if (search && !f.name.toLowerCase().includes(search.toLowerCase()) &&
        !f.description.toLowerCase().includes(search.toLowerCase()) &&
        !f.tags.some(t => t.includes(search.toLowerCase()))) return false
    return true
  })

  const handleInstall = async (fw: Framework) => {
    setInstalling(fw.id)
    addLog(`▶ Installing ${fw.name} v${fw.version}...`)
    addLog(`  $ ${fw.install_cmd}`)
    await new Promise(r => setTimeout(r, 1500))
    addLog(`  Resolving dependencies...`)
    await new Promise(r => setTimeout(r, 1000))
    addLog(`  Installing packages...`)
    await new Promise(r => setTimeout(r, 1500))
    addLog(`✓ ${fw.name} installed successfully`)
    setInstalled(prev => new Set([...prev, fw.id]))
    setInstalling(null)
  }

  return (
    <div className="h-full flex flex-col bg-cyber-bg font-mono overflow-hidden">
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between px-6 py-3 border-b border-cyber-border bg-cyber-card">
        <div className="flex items-center gap-3">
          <Package size={18} className="text-cyber-magenta" />
          <span className="text-cyber-magenta font-bold tracking-widest text-sm">HPC FRAMEWORKS · GITHUB REPOS · INSTALL MANAGER</span>
        </div>
        <div className="flex items-center gap-3 text-[10px]">
          {CATEGORIES.slice(1).map(c => (
            <span key={c} style={{ color: CAT_COLOR[c] }}>{FRAMEWORKS.filter(f => f.category === c).length} {c}</span>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="shrink-0 flex gap-0 border-b border-cyber-border bg-cyber-card">
        {([['frameworks', 'FRAMEWORKS', Server], ['github', 'GITHUB REPOS', Github], ['install', 'INSTALL LOG', Code]] as [string, string, React.ElementType][]).map(([id, label, Icon]) => (
          <button key={id} onClick={() => setActiveTab(id as typeof activeTab)}
            className={`flex items-center gap-2 px-4 py-2 text-[10px] font-bold tracking-widest transition-colors border-b-2 ${activeTab === id ? 'border-cyber-magenta text-cyber-magenta' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>
            <Icon size={11} /> {label}
          </button>
        ))}
      </div>

      {activeTab === 'frameworks' && (
        <>
          {/* Filters */}
          <div className="shrink-0 flex items-center gap-3 px-4 py-2 border-b border-cyber-border">
            <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
              className="bg-cyber-bg border border-cyber-border text-cyber-cyan text-[10px] px-2 py-1 rounded font-mono focus:border-cyber-cyan outline-none">
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="search frameworks..."
              className="bg-cyber-bg border border-cyber-border text-cyber-cyan text-[10px] px-2 py-1 rounded font-mono focus:border-cyber-cyan outline-none w-40 placeholder:text-slate-600" />
            <span className="text-[10px] text-slate-500 ml-auto">{filtered.length} frameworks</span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 gap-3">
            {filtered.map(fw => {
              const isInst = installed.has(fw.id)
              const isInstalling = installing === fw.id
              return (
                <div key={fw.id} className="p-3 rounded border border-cyber-border bg-cyber-card hover:border-cyber-magenta/40 transition-all">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-bold text-cyber-cyan">{fw.name}</span>
                        <span className="text-[9px] text-slate-500">v{fw.version}</span>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded" style={{ color: CAT_COLOR[fw.category], backgroundColor: CAT_COLOR[fw.category] + '20', border: `1px solid ${CAT_COLOR[fw.category]}50` }}>{fw.category}</span>
                    </div>
                    <div className="flex gap-1">
                      {fw.github_url && <a href={fw.github_url} target="_blank" rel="noreferrer" className="text-slate-600 hover:text-cyber-cyan transition-colors" onClick={e => e.stopPropagation()}><Github size={12} /></a>}
                      {fw.docs_url && <a href={fw.docs_url} target="_blank" rel="noreferrer" className="text-slate-600 hover:text-cyber-cyan transition-colors" onClick={e => e.stopPropagation()}><ExternalLink size={12} /></a>}
                    </div>
                  </div>
                  <p className="text-[9px] text-slate-400 mb-2 leading-relaxed">{fw.description}</p>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {fw.tags.slice(0, 4).map(t => <span key={t} className="text-[8px] px-1 py-0.5 rounded bg-cyber-bg border border-cyber-border text-slate-500">{t}</span>)}
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {fw.hpc_systems.slice(0, 3).map(s => <span key={s} className="text-[8px] text-cyber-cyan border border-cyber-cyan/20 rounded px-1 py-0.5">{s}</span>)}
                      {fw.hpc_systems.length > 3 && <span className="text-[8px] text-slate-600">+{fw.hpc_systems.length - 3}</span>}
                    </div>
                    <button onClick={() => handleInstall(fw)} disabled={isInst || !!installing}
                      className={`flex items-center gap-1 text-[9px] px-2 py-1 rounded border transition-colors ${
                        isInst ? 'border-cyber-green text-cyber-green' :
                        isInstalling ? 'border-cyber-yellow text-cyber-yellow' :
                        'border-cyber-border text-slate-400 hover:border-cyber-magenta hover:text-cyber-magenta'
                      } disabled:opacity-40`}>
                      {isInst ? <><CheckCircle size={9} /> INSTALLED</> : isInstalling ? <><Clock size={9} className="animate-spin" /> INSTALLING</> : <><Server size={9} /> INSTALL</>}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}

      {activeTab === 'github' && (
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 gap-3">
          {GITHUB_REPOS.map(repo => (
            <a key={repo.name} href={repo.url} target="_blank" rel="noreferrer"
              className="p-3 rounded border border-cyber-border bg-cyber-card hover:border-cyber-cyan/40 transition-all group block">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <Github size={12} className="text-slate-500 group-hover:text-cyber-cyan transition-colors" />
                  <span className="text-[10px] font-bold text-cyber-cyan">{repo.name}</span>
                </div>
                <span className="text-[9px] text-slate-500">⭐ {repo.stars}</span>
              </div>
              <p className="text-[9px] text-slate-400 mb-2">{repo.desc}</p>
              <div className="flex flex-wrap gap-1">
                {repo.tags.map(t => <span key={t} className="text-[8px] px-1 py-0.5 rounded bg-cyber-bg border border-cyber-border text-slate-500">{t}</span>)}
              </div>
            </a>
          ))}
        </div>
      )}

      {activeTab === 'install' && (
        <div className="flex-1 overflow-y-auto p-4">
          <div className="p-4 bg-cyber-bg rounded border border-cyber-border min-h-64 font-mono text-[10px] space-y-0.5">
            {installLog.length === 0 ? (
              <p className="text-slate-600 italic">No installations run yet. Click INSTALL on any framework.</p>
            ) : installLog.map((l, i) => (
              <div key={i} className={`${l.startsWith('✓') ? 'text-cyber-green' : l.startsWith('▶') ? 'text-cyber-cyan' : 'text-slate-400'}`}>{l}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
