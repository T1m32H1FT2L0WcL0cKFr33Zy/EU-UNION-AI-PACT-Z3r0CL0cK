import { ReactNode, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import StatusBar from './StatusBar'
import FloatingRobot from './FloatingRobot'
import CookieBanner from './CookieBanner'
import RegistrationModal from './RegistrationModal'
import type { HCOSNode } from '../types'
import { Zap, UserPlus } from 'lucide-react'

const ROUTE_TITLES: Record<string, string> = {
  '/globe':     'GLOBAL NODE MAP // 3D MESH VISUALIZER',
  '/nodes':     'HPC CLUSTER DASHBOARD // NODE CONTROL',
  '/jobs':      'JOB QUEUE MANAGER // ORBITAL SCHEDULER',
  '/peering':   'PEERINGDB INTERFACE // IXP NETWORK BROWSER',
  '/resources': 'RESOURCE POOL // COSMIC COMPUTE MATRIX',
  '/network':   'IBX · SUBMARINE CABLES · ASN/BGP // GLOBAL NETWORK MAP',
  '/topology':  'INFRA TOPOLOGY // HPC → IBX → CABLE → LEO CHAIN VIEW',
}

interface Props {
  children: ReactNode
  wsConnected: boolean
  jobsRunning: number
  nodes: HCOSNode[]
}

export default function Layout({ children, wsConnected, jobsRunning, nodes }: Props) {
  const { pathname } = useLocation()
  const title = ROUTE_TITLES[pathname] || 'HCOS'
  const [showRegistration, setShowRegistration] = useState(false)

  return (
    <div className="flex flex-col h-screen cyber-grid-bg scanlines overflow-hidden">
      {/* Top Header */}
      <header className="h-12 shrink-0 border-b border-cyber-border bg-cyber-card/90 backdrop-blur flex items-center px-4 gap-4 z-20">
        <div className="flex items-center gap-2">
          <Zap size={16} className="text-cyber-cyan" style={{ filter: 'drop-shadow(0 0 6px #00f5ff)' }} />
          <span className="font-mono text-cyber-cyan tracking-[0.3em] text-sm font-bold glitch-title">HCOS</span>
          <span className="font-mono text-[10px] text-slate-500 tracking-widest">HUMAN-COSMIC OS</span>
        </div>

        <div className="h-4 w-px bg-cyber-border" />

        <span className="font-mono text-[11px] text-cyber-cyan/60 tracking-widest uppercase truncate">
          {title}
        </span>

        <div className="flex-1" />

        {/* Live indicator */}
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-cyber-green animate-pulse' : 'bg-cyber-red'}`}
            style={{ boxShadow: wsConnected ? '0 0 6px #00ff41' : '0 0 6px #ff0054' }}
          />
          <span className="font-mono text-[10px] text-slate-500 tracking-widest">
            {wsConnected ? 'CONNECTED' : 'DISCONNECTED'}
          </span>
        </div>

        <div className="h-4 w-px bg-cyber-border" />

        {/* Node count summary */}
        <div className="flex items-center gap-1 font-mono text-[10px]">
          <span className="text-slate-500">NET</span>
          <span className="text-cyber-cyan tabular-nums">{nodes.length}</span>
          <span className="text-slate-600">nodes</span>
        </div>

        <div className="h-4 w-px bg-cyber-border" />

        {/* Registration Button */}
        <button
          onClick={() => setShowRegistration(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-cyber-magenta/20 border border-cyber-magenta/40 rounded hover:bg-cyber-magenta/30 transition-all"
        >
          <UserPlus size={12} className="text-cyber-magenta" />
          <span className="font-mono text-[10px] text-cyber-magenta font-bold tracking-wider">JOIN</span>
        </button>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <main className="flex-1 min-h-0 overflow-hidden relative">
          {children}
        </main>
      </div>

      <StatusBar wsConnected={wsConnected} jobsRunning={jobsRunning} nodes={nodes} />
      <FloatingRobot />
      <CookieBanner />
      <RegistrationModal isOpen={showRegistration} onClose={() => setShowRegistration(false)} />
    </div>
  )
}
