import { useState } from 'react'
import { Shield, Lock, Key, Wifi, Server, Database, Globe, Activity, FileKey, Fingerprint } from 'lucide-react'

interface SecurityModule {
  id: string
  name: string
  category: 'PQC' | 'RPKI' | 'ZeroTrust' | 'Vault' | 'Encryption'
  status: 'active' | 'planned' | 'testing'
  frequency: number
  description: string
  icon: React.ReactNode
}

const SECURITY_MODULES: SecurityModule[] = [
  { id: 'pqc-ml-kem', name: 'ML-KEM', category: 'PQC', status: 'active', frequency: 768, description: 'Post-Quantum Key Encapsulation', icon: <Key size={14} /> },
  { id: 'pqc-ml-dsa', name: 'ML-DSA', category: 'PQC', status: 'testing', frequency: 1024, description: 'Post-Quantum Digital Signatures', icon: <FileKey size={14} /> },
  { id: 'pqc-slh-dsa', name: 'SLH-DSA', category: 'PQC', status: 'planned', frequency: 128, description: 'Stateless Hash-based Signatures', icon: <Fingerprint size={14} /> },
  { id: 'rpki-validator', name: 'RPKI Validator', category: 'RPKI', status: 'active', frequency: 440, description: 'Route Origin Authorization', icon: <Globe size={14} /> },
  { id: 'zero-trust-mesh', name: 'ZeroTrust Mesh', category: 'ZeroTrust', status: 'active', frequency: 888, description: 'Identity-based Network Access', icon: <Shield size={14} /> },
  { id: 'vault-hcos', name: 'HCOS Vault', category: 'Vault', status: 'active', frequency: 432, description: 'Secret Management', icon: <Lock size={14} /> },
  { id: 'quantum-rng', name: 'Quantum RNG', category: 'Encryption', status: 'testing', frequency: 777, description: 'Quantum Random Number Generator', icon: <Activity size={14} /> },
  { id: 'wireguard-mesh', name: 'WireGuard Mesh', category: 'ZeroTrust', status: 'active', frequency: 518, description: 'Encrypted Overlay Network', icon: <Wifi size={14} /> },
]

const CATEGORY_COLORS: Record<string, string> = {
  PQC: 'text-cyber-magenta border-cyber-magenta/40',
  RPKI: 'text-cyber-green border-cyber-green/40',
  ZeroTrust: 'text-cyber-cyan border-cyber-cyan/40',
  Vault: 'text-cyber-orange border-cyber-orange/40',
  Encryption: 'text-cyber-purple border-cyber-purple/40',
}

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-cyber-green/20 text-cyber-green border-cyber-green/40',
  testing: 'bg-cyber-orange/20 text-cyber-orange border-cyber-orange/40',
  planned: 'bg-slate-600/20 text-slate-400 border-slate-600/40',
}

export default function SecurityFrequenzView() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [selectedModule, setSelectedModule] = useState<SecurityModule | null>(null)

  const filtered = selectedCategory
    ? SECURITY_MODULES.filter(m => m.category === selectedCategory)
    : SECURITY_MODULES

  const categories = [...new Set(SECURITY_MODULES.map(m => m.category))]

  return (
    <div className="h-full flex flex-col p-4 gap-4 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-cyber-cyan flex items-center gap-2">
            <Shield className="text-cyber-magenta" />
            SECURITY FREQUENZ
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Post-Quantum • ZeroTrust • RPKI • Vault • Encryption
          </p>
        </div>
        <div className="flex gap-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
              className={`px-3 py-1.5 rounded border text-[10px] font-bold tracking-wider transition-all
                ${selectedCategory === cat 
                  ? CATEGORY_COLORS[cat] 
                  : 'text-slate-400 border-slate-600 hover:border-slate-500'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        <div className="bg-cyber-card border border-cyber-border rounded-lg p-3">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">Active</div>
          <div className="text-2xl font-bold text-cyber-green">
            {SECURITY_MODULES.filter(m => m.status === 'active').length}
          </div>
        </div>
        <div className="bg-cyber-card border border-cyber-border rounded-lg p-3">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">Testing</div>
          <div className="text-2xl font-bold text-cyber-orange">
            {SECURITY_MODULES.filter(m => m.status === 'testing').length}
          </div>
        </div>
        <div className="bg-cyber-card border border-cyber-border rounded-lg p-3">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">Avg Frequency</div>
          <div className="text-2xl font-bold text-cyber-cyan">
            {Math.round(SECURITY_MODULES.reduce((a, m) => a + m.frequency, 0) / SECURITY_MODULES.length)} Hz
          </div>
        </div>
        <div className="bg-cyber-card border border-cyber-border rounded-lg p-3">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">PQC Ready</div>
          <div className="text-2xl font-bold text-cyber-magenta">
            {SECURITY_MODULES.filter(m => m.category === 'PQC').length}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-2 gap-3">
          {filtered.map(module => (
            <div
              key={module.id}
              onClick={() => setSelectedModule(module)}
              className={`bg-cyber-card border rounded-lg p-4 cursor-pointer transition-all hover:border-cyber-cyan/40
                ${selectedModule?.id === module.id ? 'border-cyber-cyan' : 'border-cyber-border'}`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 rounded ${CATEGORY_COLORS[module.category]}`}>
                    {module.icon}
                  </div>
                  <span className="font-bold text-sm">{module.name}</span>
                </div>
                <span className={`px-2 py-0.5 rounded text-[9px] border ${STATUS_COLORS[module.status]}`}>
                  {module.status}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mb-2">{module.description}</p>
              <div className="flex items-center gap-2">
                <Activity size={10} className="text-cyber-cyan" />
                <span className="text-[10px] font-mono text-cyber-cyan">{module.frequency} Hz</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Panel */}
      {selectedModule && (
        <div className="bg-slate-900 border border-cyber-border rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              {selectedModule.icon}
              <span className="font-bold">{selectedModule.name}</span>
              <span className="text-[10px] text-slate-500">({selectedModule.id})</span>
            </div>
            <button onClick={() => setSelectedModule(null)} className="text-slate-500 hover:text-slate-300">✕</button>
          </div>
          <div className="grid grid-cols-3 gap-4 text-[10px]">
            <div>
              <div className="text-slate-500">Category</div>
              <div className="text-cyber-cyan">{selectedModule.category}</div>
            </div>
            <div>
              <div className="text-slate-500">Frequency</div>
              <div className="text-cyber-cyan font-mono">{selectedModule.frequency} Hz</div>
            </div>
            <div>
              <div className="text-slate-500">Status</div>
              <div className={selectedModule.status === 'active' ? 'text-cyber-green' : selectedModule.status === 'testing' ? 'text-cyber-orange' : 'text-slate-400'}>
                {selectedModule.status.toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
