import { NavLink } from 'react-router-dom'
import { Globe, Globe2, Server, Briefcase, Network, BarChart3, Zap, Building2, GitBranch, Waves, PlusSquare, Shield, FileText, AlertTriangle, Heart, Package, Github, Lock, Database, Box, Layers, Zap as ZapIcon, Brain, Orbit, Radio } from 'lucide-react'

const NAV = [
  { to: '/globe',     icon: Globe,     label: 'GLOBE',     desc: 'World View' },
  { to: '/nodes',     icon: Server,    label: 'NODES',     desc: 'HPC Cluster' },
  { to: '/jobs',      icon: Briefcase, label: 'JOBS',      desc: 'Job Queue' },
  { to: '/peering',   icon: Network,   label: 'PEERING',   desc: 'IXP Network' },
  { to: '/resources', icon: BarChart3, label: 'RESOURCES', desc: 'Resource Pool' },
  { to: '/network',   icon: Building2, label: 'IBX/ASN',   desc: 'IBX · Cables · BGP' },
  { to: '/topology',  icon: GitBranch, label: 'TOPOLOGY',  desc: 'Infra Chain View' },
  { to: '/wizard',    icon: PlusSquare,label: 'WIZARD',    desc: 'Instance Creation · IXP · RPKI' },
  { to: '/rpki',      icon: Shield,    label: 'RPKI',      desc: 'RPKI · ARouteServer · BGP Security' },
  { to: '/topo',      icon: GitBranch, label: 'TOPO-MAP',  desc: 'HPC ↔ IXP ↔ IBX ↔ Subsea ↔ LEO' },
  { to: '/audit',     icon: FileText,  label: 'AUDIT',     desc: 'Audit-Log · Trace · Replay' },
  { to: '/chaos',     icon: AlertTriangle, label: 'CHAOS',  desc: 'Chaos Mesh · Fault Injection' },
  { to: '/dms',       icon: Heart,     label: 'DMS',       desc: 'Dead Man Switch · Monitoring' },
  { to: '/frameworks',icon: Package,   label: 'FRAMEWORKS',desc: 'HPC · GPU · Quantum · Peering' },
  { to: '/repos',      icon: Github,    label: 'REPOS',     desc: '810 Repos · 37 Docker Images · Orchestration' },
  { to: '/security',   icon: Lock,      label: 'SECURITY',  desc: 'PQC · ZeroTrust · RPKI · Vault · Encryption' },
  { to: '/database',   icon: Database,  label: 'DATABASE',  desc: 'kdb+ · PostgreSQL · Redis · MongoDB · ClickHouse' },
  { to: '/systems',    icon: Box,       label: 'SYSTEMS',   desc: 'RDMA • Mothership • Quantum • WHOIS • LEO • Mosaic' },
  { to: '/hpc-quantum', icon: ZapIcon,  label: 'HPC+Q',     desc: 'Slurm • CUDA-Q • Qiskit • RoCE • Chaos • GPFS' },
  { to: '/infinite-ram', icon: Brain,    label: '∞RAM',      desc: 'Layer Atomization • 500M TB • ILCP Protocol' },
  { to: '/fractal',    icon: Orbit,     label: 'FRACTAL',   desc: '10^15 Clones • Singularity • Backlink • Lazy' },
  { to: '/mosaic',     icon: Radio,     label: 'MOSAIC',    desc: 'Maxwell • QED • QKD • Wave Physics • 400+ Nodes' },
  { to: '/all-systems', icon: Layers,    label: 'ALL',       desc: 'Complete Registry · HPC • GitHub • DNS • IBX • Blockchain • Banks' },
  { to: '/mesh',       icon: Globe2,    label: 'MESH',      desc: 'Global Mesh Line · 400+ Nodes · Mosaic Wave · Satellites' },
]

export default function Sidebar() {
  return (
    <aside className="flex flex-col w-16 shrink-0 border-r border-cyber-border bg-cyber-card relative z-10">
      {/* Logo */}
      <div className="flex flex-col items-center justify-center h-16 border-b border-cyber-border shrink-0">
        <Zap size={20} className="text-cyber-cyan drop-shadow-[0_0_8px_rgba(0,245,255,0.8)]" />
      </div>

      {/* Nav */}
      <nav className="flex flex-col items-center gap-1 py-4 flex-1 overflow-y-auto scrollbar-thin">
        {NAV.map(({ to, icon: Icon, label, desc }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `group relative flex flex-col items-center justify-center w-12 h-12 rounded transition-all duration-200 ${
                isActive
                  ? 'bg-cyber-cyan/10 text-cyber-cyan border border-cyber-cyan/40 shadow-[0_0_12px_rgba(0,245,255,0.2)]'
                  : 'text-slate-500 hover:text-cyber-cyan hover:bg-cyber-cyan/5 border border-transparent'
              }`
            }
            title={desc}
          >
            {({ isActive }) => (
              <>
                <Icon size={18} className={isActive ? 'neon-cyan' : ''} />
                <span className="text-[8px] mt-0.5 font-mono tracking-widest opacity-70">{label}</span>
                {/* Tooltip */}
                <span className="absolute left-full ml-3 px-2 py-1 bg-cyber-card border border-cyber-border text-xs text-cyber-cyan font-mono whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-lg">
                  {desc}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom pulse */}
      <div className="flex items-center justify-center h-12 border-t border-cyber-border shrink-0">
        <div className="w-2 h-2 rounded-full bg-cyber-green animate-pulse" style={{ boxShadow: '0 0 6px #00ff41' }} />
      </div>
    </aside>
  )
}
