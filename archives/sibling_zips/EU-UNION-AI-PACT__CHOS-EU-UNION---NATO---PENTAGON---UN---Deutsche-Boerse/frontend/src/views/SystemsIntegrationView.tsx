import { useState, useEffect } from 'react'
import { useAPI } from '../hooks/useAPI'
import { 
  Cpu, Globe, Shield, Satellite, Server, 
  Activity, Zap, Lock, Radio, Network,
  ExternalLink, ChevronRight, Box, Database
} from 'lucide-react'

interface System {
  id: string
  name: string
  category: 'HPC' | 'NETWORK' | 'QUANTUM' | 'SECURITY' | 'INFRA' | 'SATELLITE'
  status: 'active' | 'planned' | 'testing' | 'deprecated'
  htmlSource?: string
  apiEndpoint?: string
  description: string
  features: string[]
  metrics?: Record<string, number>
}

interface IntegrationStatus {
  total: number
  active: number
  testing: number
  planned: number
  by_category: Record<string, number>
}

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  HPC: <Cpu size={14} />,
  NETWORK: <Network size={14} />,
  QUANTUM: <Zap size={14} />,
  SECURITY: <Shield size={14} />,
  INFRA: <Server size={14} />,
  SATELLITE: <Satellite size={14} />
}

const CATEGORY_COLORS: Record<string, string> = {
  HPC: 'text-cyber-cyan border-cyber-cyan/40',
  NETWORK: 'text-cyber-green border-cyber-green/40',
  QUANTUM: 'text-cyber-magenta border-cyber-magenta/40',
  SECURITY: 'text-cyber-orange border-cyber-orange/40',
  INFRA: 'text-cyber-purple border-cyber-purple/40',
  SATELLITE: 'text-cyber-red border-cyber-red/40'
}

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-cyber-green/20 text-cyber-green border-cyber-green/40',
  testing: 'bg-cyber-orange/20 text-cyber-orange border-cyber-orange/40',
  planned: 'bg-slate-600/20 text-slate-400 border-slate-600/40',
  deprecated: 'bg-cyber-red/20 text-cyber-red border-cyber-red/40'
}

export default function SystemsIntegrationView() {
  const { data: integrationData } = useAPI<{ status: IntegrationStatus; systems: System[] }>('/api/systems/integration', 0)
  const [selectedSystem, setSelectedSystem] = useState<System | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  
  const systems = integrationData?.systems || []
  const status = integrationData?.status

  const filtered = selectedCategory 
    ? systems.filter(s => s.category === selectedCategory)
    : systems

  const categories = [...new Set(systems.map(s => s.category))]

  return (
    <div className="h-full flex flex-col p-4 gap-4 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-bold text-cyber-cyan flex items-center gap-2">
            <Box className="text-cyber-magenta" />
            SYSTEMS INTEGRATION
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            RDMA • Mothership • Quantum • WHOIS • LEO • Mosaic
          </p>
        </div>
        
        {/* Stats */}
        <div className="flex gap-2">
          <div className="bg-cyber-card border border-cyber-border rounded-lg px-3 py-1.5">
            <div className="text-[9px] text-slate-500 uppercase">Total</div>
            <div className="text-lg font-bold text-cyber-cyan">{status?.total || 0}</div>
          </div>
          <div className="bg-cyber-card border border-cyber-border rounded-lg px-3 py-1.5">
            <div className="text-[9px] text-slate-500 uppercase">Active</div>
            <div className="text-lg font-bold text-cyber-green">{status?.active || 0}</div>
          </div>
          <div className="bg-cyber-card border border-cyber-border rounded-lg px-3 py-1.5">
            <div className="text-[9px] text-slate-500 uppercase">Testing</div>
            <div className="text-lg font-bold text-cyber-orange">{status?.testing || 0}</div>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 shrink-0">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`px-3 py-1.5 rounded border text-[10px] font-bold tracking-wider transition-all
            ${selectedCategory === null 
              ? 'text-cyber-cyan border-cyber-cyan' 
              : 'text-slate-400 border-slate-600 hover:border-slate-500'}`}
        >
          ALL
        </button>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
            className={`px-3 py-1.5 rounded border text-[10px] font-bold tracking-wider transition-all flex items-center gap-1
              ${selectedCategory === cat 
                ? CATEGORY_COLORS[cat]
                : 'text-slate-400 border-slate-600 hover:border-slate-500'}`}
          >
            {CATEGORY_ICONS[cat]}
            {cat}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex gap-4 overflow-hidden">
        {/* Systems List */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-2 gap-3">
            {filtered.map(system => (
              <div
                key={system.id}
                onClick={() => setSelectedSystem(system)}
                className={`bg-cyber-card border rounded-lg p-4 cursor-pointer transition-all
                  ${selectedSystem?.id === system.id ? 'border-cyber-cyan' : 'border-cyber-border hover:border-cyber-cyan/40'}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={`p-1.5 rounded ${CATEGORY_COLORS[system.category]}`}>
                      {CATEGORY_ICONS[system.category]}
                    </div>
                    <span className="font-bold text-sm">{system.name}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] border ${STATUS_COLORS[system.status]}`}>
                    {system.status}
                  </span>
                </div>
                
                <p className="text-[10px] text-slate-400 mb-3">{system.description}</p>
                
                <div className="flex items-center gap-2 text-[9px] text-slate-500">
                  <Activity size={10} />
                  {system.features.length} features
                  {system.apiEndpoint && (
                    <>
                      <span className="mx-1">•</span>
                      <span className="text-cyber-cyan">API ready</span>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Detail Panel */}
        {selectedSystem && (
          <div className="w-96 bg-cyber-card border border-cyber-border rounded-xl overflow-hidden flex flex-col">
            <div className="p-4 border-b border-cyber-border">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 rounded ${CATEGORY_COLORS[selectedSystem.category]}`}>
                    {CATEGORY_ICONS[selectedSystem.category]}
                  </div>
                  <span className="font-bold">{selectedSystem.name}</span>
                </div>
                <button onClick={() => setSelectedSystem(null)} className="text-slate-500 hover:text-slate-300">✕</button>
              </div>
              <span className="text-[9px] text-slate-500">{selectedSystem.id}</span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div>
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">Description</div>
                <p className="text-[11px] text-slate-300">{selectedSystem.description}</p>
              </div>
              
              <div>
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">Features</div>
                <div className="flex flex-col gap-1">
                  {selectedSystem.features.map((feature, i) => (
                    <div key={i} className="flex items-center gap-2 text-[10px] text-slate-300">
                      <ChevronRight size={10} className="text-cyber-cyan" />
                      {feature}
                    </div>
                  ))}
                </div>
              </div>
              
              {selectedSystem.metrics && (
                <div>
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">Metrics</div>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(selectedSystem.metrics).map(([key, value]) => (
                      <div key={key} className="bg-slate-900 rounded p-2">
                        <div className="text-[9px] text-slate-500 capitalize">{key.replace(/_/g, ' ')}</div>
                        <div className="text-sm font-bold text-cyber-cyan">{value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {selectedSystem.apiEndpoint && (
                <div>
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">API Endpoint</div>
                  <a 
                    href={`http://localhost:3001${selectedSystem.apiEndpoint}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-[10px] text-cyber-cyan hover:underline"
                  >
                    {selectedSystem.apiEndpoint}
                    <ExternalLink size={10} />
                  </a>
                </div>
              )}
              
              {selectedSystem.htmlSource && (
                <div>
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">HTML Source</div>
                  <span className="text-[10px] text-slate-400 italic">{selectedSystem.htmlSource}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
