import { useState, useEffect } from 'react'
import { Orbit, GitBranch, Zap, Box, Target, Layers, Sparkles } from 'lucide-react'

export default function FractalMosaic() {
  const [code, setCode] = useState("function fractal() { return infinity; }")
  const [phase, setPhase] = useState(0)
  const [result, setResult] = useState<any>(null)
  const [dashboard, setDashboard] = useState<any>(null)

  useEffect(() => {
    fetch('http://localhost:3001/api/fractal/dashboard')
      .then(r => r.json())
      .then(d => setDashboard(d))
  }, [])

  const executePipeline = async () => {
    setPhase(1)
    
    // Phase 1: Atomize
    const atomizeRes = await fetch('http://localhost:3001/api/fractal/atomize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source_text: code })
    })
    const atoms = await atomizeRes.json()
    
    setPhase(2)
    await new Promise(r => setTimeout(r, 800))
    
    // Phase 2: Scale
    const scaleRes = await fetch('http://localhost:3001/api/fractal/scale', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        atom_matrix: atoms.output.node_matrix,
        iterations: 3,
        scale_factor: 1e15
      })
    })
    const scaled = await scaleRes.json()
    
    setPhase(3)
    await new Promise(r => setTimeout(r, 800))
    
    // Phase 3: Collapse
    const collapseRes = await fetch('http://localhost:3001/api/fractal/collapse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scaled_matrix: scaled.output.scaled_preview })
    })
    const collapsed = await collapseRes.json()
    
    setResult({ atoms, scaled, collapsed })
    setPhase(0)
  }

  return (
    <div className="h-full flex flex-col p-4 gap-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Orbit className="text-cyber-magenta" size={28} />
        <div>
          <h1 className="text-xl font-bold">FRACTAL_MOSAIC_SINGULARITY</h1>
          <p className="text-xs text-slate-500">Code → 10^15 Clones → Singularität → Backlink</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        <div className="bg-cyber-card border border-cyber-border rounded-lg p-3">
          <div className="flex items-center gap-2 text-slate-400 text-[10px]">
            <Layers size={12} />
            SCALE FACTOR
          </div>
          <div className="text-lg font-bold text-cyber-cyan">10^15</div>
        </div>
        <div className="bg-cyber-card border border-cyber-border rounded-lg p-3">
          <div className="flex items-center gap-2 text-slate-400 text-[10px]">
            <Box size={12} />
            VIRTUAL NODES
          </div>
          <div className="text-lg font-bold text-cyber-green">999...9</div>
        </div>
        <div className="bg-cyber-card border border-cyber-border rounded-lg p-3">
          <div className="flex items-center gap-2 text-slate-400 text-[10px]">
            <Zap size={12} />
            BACKLINK
          </div>
          <div className="text-lg font-bold text-cyber-magenta">INSTANT</div>
        </div>
        <div className="bg-cyber-card border border-cyber-border rounded-lg p-3">
          <div className="flex items-center gap-2 text-slate-400 text-[10px]">
            <Target size={12} />
            STRUCTURE
          </div>
          <div className="text-[10px] font-bold text-cyber-purple">Closed-Loop</div>
        </div>
      </div>

      {/* Pipeline Visualization */}
      {phase > 0 && (
        <div className="bg-cyber-card border border-cyber-border rounded-lg p-4">
          <div className="flex items-center justify-center gap-8">
            <div className={`text-center ${phase >= 1 ? 'text-cyber-cyan' : 'text-slate-600'}`}>
              <div className="w-16 h-16 rounded-full border-2 flex items-center justify-center mb-2">
                <Layers size={24} />
              </div>
              <div className="text-[10px] font-bold">PHASE 1</div>
              <div className="text-[9px]">Atomize</div>
            </div>
            <div className="text-slate-600">→</div>
            <div className={`text-center ${phase >= 2 ? 'text-cyber-magenta' : 'text-slate-600'}`}>
              <div className="w-16 h-16 rounded-full border-2 flex items-center justify-center mb-2">
                <GitBranch size={24} />
              </div>
              <div className="text-[10px] font-bold">PHASE 2</div>
              <div className="text-[9px]">Clone-Split</div>
            </div>
            <div className="text-slate-600">→</div>
            <div className={`text-center ${phase >= 3 ? 'text-cyber-green' : 'text-slate-600'}`}>
              <div className="w-16 h-16 rounded-full border-2 flex items-center justify-center mb-2">
                <Target size={24} />
              </div>
              <div className="text-[10px] font-bold">PHASE 3</div>
              <div className="text-[9px]">Collapse</div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex gap-4 min-h-0">
        {/* Input */}
        <div className="flex-1 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">SOURCE CODE</span>
            <button
              onClick={executePipeline}
              disabled={phase > 0}
              className="px-4 py-1.5 bg-cyber-magenta/20 text-cyber-magenta rounded text-[10px] font-bold hover:bg-cyber-magenta/30 disabled:opacity-50 flex items-center gap-2"
            >
              <Sparkles size={12} />
              {phase > 0 ? `EXECUTING PHASE ${phase}...` : 'EXECUTE PIPELINE'}
            </button>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="flex-1 bg-slate-900 border border-cyber-border rounded-lg p-3 font-mono text-xs text-slate-300 resize-none focus:outline-none focus:border-cyber-magenta"
            spellCheck={false}
          />
        </div>

        {/* Results */}
        <div className="w-96 flex flex-col gap-2">
          <span className="text-xs font-bold">SINGULARITY OUTPUT</span>
          <div className="flex-1 bg-slate-900 border border-cyber-border rounded-lg p-3 overflow-y-auto">
            {result ? (
              <div className="space-y-3">
                <div className="bg-cyber-magenta/10 border border-cyber-magenta/30 rounded p-2">
                  <div className="text-[10px] text-cyber-magenta font-bold">ROOT NODE</div>
                  <div className="text-[9px] text-slate-400">{result.collapsed.output.singularity.id}</div>
                  <div className="text-[9px] text-slate-500 mt-1">
                    Nodes: {result.collapsed.output.singularity.backlink.nodes_linked}
                  </div>
                </div>
                
                <div className="space-y-1">
                  <div className="text-[10px] text-slate-400">Pipeline Results:</div>
                  <div className="text-[9px] font-mono">
                    <div className="flex justify-between">
                      <span>Atoms:</span>
                      <span className="text-cyber-cyan">{result.atoms.output.total_atoms}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Virtual:</span>
                      <span className="text-cyber-magenta">{result.scaled.output.total_virtual_nodes}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Compression:</span>
                      <span className="text-cyber-green">{result.collapsed.output.compression_ratio}</span>
                    </div>
                  </div>
                </div>

                <div className="text-[9px] text-slate-500 italic border-t border-slate-700 pt-2">
                  "{result.collapsed.output.singularity.philosophy}"
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-500 italic">
                Execute pipeline to see singularity formation...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Concepts */}
      <div className="flex gap-4 text-[9px] text-slate-500">
        {dashboard?.concepts?.map((concept: string, i: number) => (
          <div key={i} className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-cyber-cyan" />
            <span>{concept}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
