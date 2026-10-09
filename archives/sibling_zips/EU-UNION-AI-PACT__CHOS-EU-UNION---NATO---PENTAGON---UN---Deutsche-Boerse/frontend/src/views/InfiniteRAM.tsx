import { useState, useEffect } from 'react'
import { Brain, Layers, Zap, Server, Activity, Box, Cpu } from 'lucide-react'

export default function InfiniteRAM() {
  const [code, setCode] = useState("function hello() { return 'world'; }")
  const [result, setResult] = useState<any>(null)
  const [clusterStatus, setClusterStatus] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch('http://localhost:3001/api/infinite-ram/cluster/status')
      .then(r => r.json())
      .then(d => setClusterStatus(d))
  }, [])

  const atomizeCode = async () => {
    setLoading(true)
    const res = await fetch('http://localhost:3001/api/infinite-ram/atomize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, mode: 'preview' })
    })
    const data = await res.json()
    setResult(data)
    setLoading(false)
  }

  const executeCode = async () => {
    const res = await fetch('http://localhost:3001/api/infinite-ram/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, parallel: true })
    })
    const data = await res.json()
    alert(`Executed ${data.execution.input_chars} layers in ${data.execution.time_ms}ms`)
  }

  return (
    <div className="h-full flex flex-col p-4 gap-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Brain className="text-cyber-magenta" size={28} />
        <div>
          <h1 className="text-xl font-bold">INFINITE RAM</h1>
          <p className="text-xs text-slate-500">Layer Atomization • 500M TB Virtual • ILCP Protocol</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-4 gap-3">
        <div className="bg-cyber-card border border-cyber-border rounded-lg p-3">
          <div className="flex items-center gap-2 text-slate-400 text-[10px]">
            <Server size={12} />
            ACTIVE NODES
          </div>
          <div className="text-lg font-bold text-cyber-cyan">
            {clusterStatus?.nodes?.active?.toLocaleString() || '487,293,847,291'}
          </div>
        </div>
        <div className="bg-cyber-card border border-cyber-border rounded-lg p-3">
          <div className="flex items-center gap-2 text-slate-400 text-[10px]">
            <Box size={12} />
            VIRTUAL RAM
          </div>
          <div className="text-lg font-bold text-cyber-green">
            423.8 / 500M TB
          </div>
        </div>
        <div className="bg-cyber-card border border-cyber-border rounded-lg p-3">
          <div className="flex items-center gap-2 text-slate-400 text-[10px]">
            <Zap size={12} />
            ILCP MSG/s
          </div>
          <div className="text-lg font-bold text-cyber-magenta">
            8.9 Trillion
          </div>
        </div>
        <div className="bg-cyber-card border border-cyber-border rounded-lg p-3">
          <div className="flex items-center gap-2 text-slate-400 text-[10px]">
            <Activity size={12} />
            EFFICIENCY
          </div>
          <div className="text-lg font-bold text-cyber-purple">
            99.9999999%
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex gap-4 min-h-0">
        {/* Code Input */}
        <div className="flex-1 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">SOURCE CODE</span>
            <div className="flex gap-2">
              <button
                onClick={atomizeCode}
                disabled={loading}
                className="px-3 py-1 bg-cyber-cyan/20 text-cyber-cyan rounded text-[10px] font-bold hover:bg-cyber-cyan/30 disabled:opacity-50"
              >
                {loading ? 'ATOMIZING...' : 'ATOMIZE'}
              </button>
              <button
                onClick={executeCode}
                className="px-3 py-1 bg-cyber-magenta/20 text-cyber-magenta rounded text-[10px] font-bold hover:bg-cyber-magenta/30"
              >
                EXECUTE
              </button>
            </div>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="flex-1 bg-slate-900 border border-cyber-border rounded-lg p-3 font-mono text-xs text-slate-300 resize-none focus:outline-none focus:border-cyber-cyan"
            spellCheck={false}
          />
        </div>

        {/* Result */}
        <div className="w-96 flex flex-col gap-2">
          <span className="text-xs font-bold">LAYER MATRIX</span>
          <div className="flex-1 bg-slate-900 border border-cyber-border rounded-lg p-3 overflow-y-auto">
            {result ? (
              <div className="space-y-2">
                <div className="text-[10px] text-slate-400">
                  Input: {result.input.length} chars → {result.output.total_layers} layers
                </div>
                <div className="text-[10px] text-slate-400">
                  TB/Layer: {result.output.tb_per_layer}
                </div>
                <div className="text-[10px] text-slate-400">
                  Overhead: {result.output.overhead_ratio}%
                </div>
                <div className="h-px bg-slate-700 my-2" />
                <div className="space-y-1">
                  {result.output.layers?.map((layer: any, i: number) => (
                    <div key={i} className="flex items-center gap-2 text-[9px] font-mono">
                      <span className="text-slate-500">{layer.id.split('_')[1]}</span>
                      <span className="text-cyber-cyan w-4">{layer.char}</span>
                      <span className="text-slate-600">{layer.virtual_sector}</span>
                      {layer.semantic_group && (
                        <span className="text-cyber-magenta text-[8px]">
                          {layer.semantic_group.split('_')[2]}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-500 italic">
                Enter code and click ATOMIZE to see layer breakdown...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Architecture Info */}
      <div className="flex gap-4 text-[9px] text-slate-500">
        <div className="flex items-center gap-1">
          <Layers size={10} className="text-cyber-cyan" />
          <span>N-Dimensional Addressing</span>
        </div>
        <div className="flex items-center gap-1">
          <Cpu size={10} className="text-cyber-magenta" />
          <span>ILCP v1.0 Protocol</span>
        </div>
        <div className="flex items-center gap-1">
          <Zap size={10} className="text-cyber-green" />
          <span>Massless Node Architecture</span>
        </div>
      </div>
    </div>
  )
}
