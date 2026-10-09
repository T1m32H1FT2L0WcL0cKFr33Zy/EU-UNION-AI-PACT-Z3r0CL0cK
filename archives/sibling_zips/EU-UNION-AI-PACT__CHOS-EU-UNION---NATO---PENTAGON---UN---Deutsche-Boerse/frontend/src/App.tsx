import { Routes, Route, Navigate } from 'react-router-dom'
import { useState, useCallback, lazy, Suspense } from 'react'
import Layout from './components/Layout'
import ErrorBoundary from './components/ErrorBoundary'
import LoginScreen from './components/LoginScreen'
import HPCDashboard from './views/HPCDashboard'
import JobManager from './views/JobManager'
import PeeringBrowser from './views/PeeringBrowser'
import ResourcePool from './views/ResourcePool'
import NetworkMap from './views/NetworkMap'
import InfraTopology from './views/InfraTopology'
import MosaicWaveBrowser from './views/MosaicWaveBrowser'
import InstanceWizard from './views/InstanceWizard'
import RPKIBrowser from './views/RPKIBrowser'
import TopologyGraph from './views/TopologyGraph'
import AuditLogView from './views/AuditLogView'
import ChaosEngineering from './views/ChaosEngineering'
import DeadManSwitch from './views/DeadManSwitch'
import HPCFrameworks from './views/HPCFrameworks'
import HPCFrameworksFull from './views/HPCFrameworksFull'
import RepoOrchestrator from './views/RepoOrchestrator'
import GlobalMeshView from './views/GlobalMeshView'
import SecurityFrequenzView from './views/SecurityFrequenzView'
import DatabaseIntegrationView from './views/DatabaseIntegrationView'
import SystemsIntegrationView from './views/SystemsIntegrationView'
import CompleteSystemsView from './views/CompleteSystemsView'
import HPCQuantumDashboard from './views/HPCQuantumDashboard'
import InfiniteRAM from './views/InfiniteRAM'
import FractalMosaic from './views/FractalMosaic'
import type { HCOSNode, NodeMetrics, WsMessage } from './types'
import { useWebSocket } from './hooks/useWebSocket'
import { Loader } from 'lucide-react'

const GlobeView = lazy(() => import('./views/GlobeView'))

function Loading() {
  return (
    <div className="flex items-center justify-center h-full gap-3 font-mono text-cyber-cyan/50">
      <Loader size={16} className="animate-spin" />
      <span className="text-sm tracking-widest">LOADING MODULE...</span>
    </div>
  )
}

export default function App() {
  const [nodes, setNodes] = useState<HCOSNode[]>([])
  const [liveMetrics, setLiveMetrics] = useState<Map<string, NodeMetrics>>(new Map())
  const [wsConnected, setWsConnected] = useState(false)
  const [jobsRunning, setJobsRunning] = useState(0)
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('hcos_auth') === 'true'
  })
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('hcos_user')
    return saved ? JSON.parse(saved) : null
  })

  const handleWsMessage = useCallback((msg: WsMessage) => {
    setWsConnected(true)
    if (msg.type === 'init' && msg.data.nodes) {
      setNodes(msg.data.nodes)
      const map = new Map<string, NodeMetrics>()
      msg.data.nodes.forEach(n => { if (n.metrics) map.set(n.id, n.metrics) })
      setLiveMetrics(map)
    }
    if (msg.type === 'metrics_update' && msg.data.metrics) {
      setLiveMetrics(prev => {
        const next = new Map(prev)
        msg.data.metrics!.forEach(m => next.set(m.id, m))
        return next
      })
      if (msg.data.jobs_running !== undefined) setJobsRunning(msg.data.jobs_running)
    }
  }, [])

  useWebSocket(handleWsMessage)

  const handleLogin = (userData: { name: string; email: string; nickname: string; age: number }) => {
    setIsAuthenticated(true)
    setCurrentUser(userData)
    localStorage.setItem('hcos_auth', 'true')
    localStorage.setItem('hcos_user', JSON.stringify(userData))
    
    // Log login
    const logs = JSON.parse(localStorage.getItem('hcos_login_log') || '[]')
    logs.push({
      timestamp: new Date().toISOString(),
      nickname: userData.nickname,
      success: true,
      ip: '127.0.0.1'
    })
    localStorage.setItem('hcos_login_log', JSON.stringify(logs))
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    setCurrentUser(null)
    localStorage.removeItem('hcos_auth')
    localStorage.removeItem('hcos_user')
  }

  const nodesWithLive: HCOSNode[] = nodes.map(n => ({
    ...n,
    metrics: liveMetrics.get(n.id) ?? n.metrics,
  }))

  const sharedProps = { nodes: nodesWithLive, liveMetrics }

  if (!isAuthenticated) {
    return <LoginScreen onLogin={handleLogin} />
  }

  return (
    <Layout wsConnected={wsConnected} jobsRunning={jobsRunning} nodes={nodesWithLive}>
      <ErrorBoundary>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Navigate to="/globe" replace />} />
            <Route path="/globe" element={<GlobeView {...sharedProps} />} />
            <Route path="/nodes" element={<HPCDashboard {...sharedProps} />} />
            <Route path="/jobs" element={<JobManager />} />
            <Route path="/peering" element={<PeeringBrowser />} />
            <Route path="/resources" element={<ResourcePool nodes={nodesWithLive} liveMetrics={liveMetrics} />} />
            <Route path="/network" element={<NetworkMap />} />
            <Route path="/topology" element={<InfraTopology />} />
            <Route path="/mosaic" element={<MosaicWaveBrowser />} />
            <Route path="/wizard" element={<InstanceWizard />} />
            <Route path="/rpki" element={<RPKIBrowser />} />
            <Route path="/topo" element={<TopologyGraph />} />
            <Route path="/audit" element={<AuditLogView />} />
            <Route path="/chaos" element={<ChaosEngineering />} />
            <Route path="/dms" element={<DeadManSwitch />} />
            <Route path="/frameworks" element={<HPCFrameworksFull />} />
            <Route path="/frameworks-legacy" element={<HPCFrameworks />} />
            <Route path="/repos" element={<RepoOrchestrator />} />
            <Route path="/systems" element={<SystemsIntegrationView />} />
            <Route path="/all-systems" element={<CompleteSystemsView />} />
            <Route path="/hpc-quantum" element={<HPCQuantumDashboard />} />
            <Route path="/infinite-ram" element={<InfiniteRAM />} />
            <Route path="/fractal" element={<FractalMosaic />} />
            <Route path="/mesh" element={<GlobalMeshView />} />
            <Route path="/security" element={<SecurityFrequenzView />} />
            <Route path="/database" element={<DatabaseIntegrationView />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </Layout>
  )
}
