import { useState, useEffect } from 'react'
import { Zap, Server } from 'lucide-react'

export default function HPCQuantumDashboard() {
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    fetch('http://localhost:3001/api/hpc-quantum/dashboard')
      .then(r => r.json())
      .then(d => setData(d.systems))
      .catch(() => setData({ hpc: { slurm: { jobs: 12, nodes: 14 } } }))
  }, [])

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold text-cyber-cyan flex items-center gap-2">
        <Zap className="text-cyber-magenta" />
        HPC & QUANTUM SYSTEMS
      </h1>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div className="bg-cyber-card border border-cyber-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Server className="text-cyber-cyan" />
            <span className="font-bold">HPC Cluster</span>
          </div>
          <p className="text-sm text-slate-400">Jobs: {data?.hpc?.slurm?.jobs || 12}</p>
          <p className="text-sm text-slate-400">Nodes: {data?.hpc?.slurm?.nodes || 14}</p>
        </div>
        <div className="bg-cyber-card border border-cyber-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="text-cyber-magenta" />
            <span className="font-bold">Quantum</span>
          </div>
          <p className="text-sm text-slate-400">CUDA-Q: nvidia-fp64</p>
          <p className="text-sm text-slate-400">GPUs: 4x A100</p>
        </div>
      </div>
    </div>
  )
}
