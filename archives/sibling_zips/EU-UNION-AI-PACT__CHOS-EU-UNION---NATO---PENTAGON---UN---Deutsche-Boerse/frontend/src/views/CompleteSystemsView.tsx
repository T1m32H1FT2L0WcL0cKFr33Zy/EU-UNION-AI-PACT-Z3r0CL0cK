import { useState } from 'react'
import { useAPI } from '../hooks/useAPI'
import { 
  Cpu, Globe, Shield, Server, Database, 
  Activity, Zap, Lock, Radio, Network,
  ExternalLink, ChevronRight, Box, Layers,
  Github, Landmark, Bell, HardDrive, Cloud
} from 'lucide-react'

interface System {
  id: string
  name: string
  category: string
  status: string
  description?: string
  features?: string[]
  specs?: Record<string, number>
  operator?: string
  locations?: number
  type?: string
  apiEndpoints?: string[]
}

interface SystemStats {
  total: number
  byCategory: Record<string, number>
  operational: number
  betaTesting: number
}

const CATEGORY_CONFIG: Record<string, { icon: React.ReactNode; color: string; label: string }> = {
  HPC: { icon: <Cpu size={14} />, color: 'text-cyber-cyan border-cyber-cyan/40', label: 'HPC Clusters' },
  GITHUB: { icon: <Github size={14} />, color: 'text-slate-400 border-slate-400/40', label: 'GitHub Security' },
  DNS: { icon: <Globe size={14} />, color: 'text-cyber-green border-cyber-green/40', label: 'DNS Root' },
  IBX: { icon: <Server size={14} />, color: 'text-cyber-magenta border-cyber-magenta/40', label: 'IBX Facilities' },
  BLOCKCHAIN: { icon: <Layers size={14} />, color: 'text-cyber-purple border-cyber-purple/40', label: 'Blockchain' },
  CENTRAL_BANK: { icon: <Landmark size={14} />, color: 'text-cyber-orange border-cyber-orange/40', label: 'Central Banks' },
  MONITORING: { icon: <Activity size={14} />, color: 'text-cyber-red border-cyber-red/40', label: 'Monitoring' },
  NETWORK: { icon: <Network size={14} />, color: 'text-cyber-cyan border-cyber-cyan/40', label: 'Network' },
  QUANTUM: { icon: <Zap size={14} />, color: 'text-cyber-magenta border-cyber-magenta/40', label: 'Quantum' },
  SECURITY: { icon: <Shield size={14} />, color: 'text-cyber-green border-cyber-green/40', label: 'Security' },
  INFRA: { icon: <HardDrive size={14} />, color: 'text-cyber-orange border-cyber-orange/40', label: 'Infrastructure' },
  SATELLITE: { icon: <Radio size={14} />, color: 'text-cyber-red border-cyber-red/40', label: 'Satellite' }
}

const STATUS_COLORS: Record<string, string> = {
  operational: 'bg-cyber-green/20 text-cyber-green border-cyber-green/40',
  active: 'bg-cyber-green/20 text-cyber-green border-cyber-green/40',
  mainnet: 'bg-cyber-green/20 text-cyber-green border-cyber-green/40',
  ga: 'bg-cyber-green/20 text-cyber-green border-cyber-green/40',
  testing: 'bg-cyber-orange/20 text-cyber-orange border-cyber-orange/40',
  beta: 'bg-cyber-orange/20 text-cyber-orange border-cyber-orange/40',
  testnet: 'bg-cyber-orange/20 text-cyber-orange border-cyber-orange/40',
  pilot: 'bg-cyber-orange/20 text-cyber-orange border-cyber-orange/40',
  maintenance: 'bg-cyber-red/20 text-cyber-red border-cyber-red/40',
  offline: 'bg-slate-600/20 text-slate-400 border-slate-600/40',
  planning: 'bg-slate-600/20 text-slate-400 border-slate-600/40'
}

export default function CompleteSystemsView() {
  const { data } = useAPI<{ stats: SystemStats; systems: System[] }>('/api/registry/complete-systems', 0)
  const [selectedSystem, setSelectedSystem] = useState<System | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  
  const systems = data?.systems || []
  const stats = data?.stats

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
            COMPLETE SYSTEMS REGISTRY
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            HPC • GitHub • DNS • IBX • Blockchain • Central Banks • Monitoring • Quantum • Security
          </p>
        </div>
        
        {/* Stats */}
        <div className="flex gap-2">
          <div className="bg-cyber-card border border-cyber-border rounded-lg px-3 py-1.5">
            <div className="text-[9px] text-slate-500 uppercase">Total Systems</div>
            <div className="text-lg font-bold text-cyber-cyan">{stats?.total || 0}</div>
          </div>
          <div className="bg-cyber-card border border-cyber-border rounded-lg px-3 py-1.5">
            <div className="text-[9px] text-slate-500 uppercase">Operational</div>
            <div className="text-lg font-bold text-cyber-green">{stats?.operational || 0}</div>
          </div>
          <div className="bg-cyber-card border border-cyber-border rounded-lg px-3 py-1.5">
            <div className="text-[9px] text-slate-500 uppercase">Categories</div>
            <div className="text-lg font-bold text-cyber-magenta">{Object.keys(stats?.byCategory || {}).length}</div>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 flex-wrap shrink-0">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`px-3 py-1.5 rounded border text-[10px] font-bold tracking-wider transition-all
            ${selectedCategory === null 
              ? 'text-cyber-cyan border-cyber-cyan' 
              : 'text-slate-400 border-slate-600 hover:border-slate-500'}`}
        >
          ALL ({stats?.total || 0})
        </button>
        {categories.map(cat => {
          const config = CATEGORY_CONFIG[cat] || { icon: <Box size={14} />, color: 'text-slate-400 border-slate-400', label: cat }
          const count = stats?.byCategory[cat] || 0
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
              className={`px-3 py-1.5 rounded border text-[10px] font-bold tracking-wider transition-all flex items-center gap-1
                ${selectedCategory === cat 
                  ? config.color
                  : 'text-slate-400 border-slate-600 hover:border-slate-500'}`}
            >
              {config.icon}
              {config.label} ({count})
            </button>
          )
        })}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex gap-4 overflow-hidden">
        {/* Systems Grid */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-3 gap-3">
            {filtered.map(system => {
              const config = CATEGORY_CONFIG[system.category] || { icon: <Box size={14} />, color: 'text-slate-400', label: system.category }
              return (
                <div
                  key={system.id}
                  onClick={() => setSelectedSystem(system)}
                  className={`bg-cyber-card border rounded-lg p-3 cursor-pointer transition-all
                    ${selectedSystem?.id === system.id ? 'border-cyber-cyan' : 'border-cyber-border hover:border-cyber-cyan/40'}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded ${config.color}`}>
                        {config.icon}
                      </div>
                      <span className="font-bold text-xs">{system.name}</span>
                    </div>
                    <span className={`px-1.5 py-0.5 rounded text-[8px] border ${STATUS_COLORS[system.status] || 'text-slate-400 border-slate-600'}`}>
                      {system.status}
                    </span>
                  </div>
                  
                  <p className="text-[9px] text-slate-400 mb-2 line-clamp-2">{system.description || system.type}</p>
                  
                  <div className="flex items-center gap-2 text-[8px] text-slate-500">
                    <span className="text-cyber-cyan">{system.category}</span>
                    {system.locations && <span>• {system.locations} locs</span>}
                    {system.features && <span>• {system.features.length} feat</span>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Detail Panel */}
        {selectedSystem && (
          <div className="w-80 bg-cyber-card border border-cyber-border rounded-xl overflow-hidden flex flex-col">
            <div className="p-4 border-b border-cyber-border">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  {CATEGORY_CONFIG[selectedSystem.category]?.icon || <Box size={14} />}
                  <span className="font-bold text-sm">{selectedSystem.name}</span>
                </div>
                <button onClick={() => setSelectedSystem(null)} className="text-slate-500 hover:text-slate-300">✕</button>
              </div>
              <span className="text-[9px] text-slate-500">{selectedSystem.id}</span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div>
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">Category & Type</div>
                <div className="text-[11px] text-slate-300">
                  {selectedSystem.category} • {selectedSystem.type || 'Standard'}
                </div>
              </div>
              
              <div>
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">Status</div>
                <span className={`px-2 py-0.5 rounded text-[10px] border ${STATUS_COLORS[selectedSystem.status]}`}>
                  {selectedSystem.status.toUpperCase()}
                </span>
              </div>
              
              {selectedSystem.description && (
                <div>
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">Description</div>
                  <p className="text-[10px] text-slate-300">{selectedSystem.description}</p>
                </div>
              )}
              
              {selectedSystem.features && (
                <div>
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">Features</div>
                  <div className="flex flex-col gap-1">
                    {selectedSystem.features.map((feature, i) => (
                      <div key={i} className="flex items-center gap-2 text-[9px] text-slate-300">
                        <ChevronRight size={8} className="text-cyber-cyan" />
                        {feature}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {selectedSystem.specs && (
                <div>
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">Specifications</div>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(selectedSystem.specs).map(([key, value]) => (
                      <div key={key} className="bg-slate-900 rounded p-2">
                        <div className="text-[8px] text-slate-500 capitalize">{key.replace(/_/g, ' ')}</div>
                        <div className="text-xs font-bold text-cyber-cyan">
                          {value >= 1000 ? `${(value/1000).toFixed(1)}K` : value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {selectedSystem.apiEndpoints && (
                <div>
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">API Endpoints</div>
                  <div className="flex flex-col gap-1">
                    {selectedSystem.apiEndpoints.map((endpoint, i) => (
                      <a key={i} href={`http://localhost:3001${endpoint}`} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[9px] text-cyber-cyan hover:underline">
                        {endpoint}
                        <ExternalLink size={8} />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
