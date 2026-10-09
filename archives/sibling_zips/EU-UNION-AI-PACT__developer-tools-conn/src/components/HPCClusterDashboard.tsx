import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { motion, AnimatePresence } from 'framer-motion';
import { useKV } from '@github/spark/hooks';
import { HPCNodeHeatMap } from './HPCNodeHeatMap';
import { HPCPerformanceAnalytics } from './HPCPerformanceAnalytics';
import {
  Server,
  Lightning,
  CircuitBoard,
  Activity,
  Zap,
  Monitor,
  Database,
  Cloud,
  Gauge,
  Thermometer,
  HardDrive,
  Wifi,
  Cpu,
  MemoryStick,
  ChartLine,
  Warning,
  CheckCircle,
  AlertTriangle,
  Play,
  Pause,
  Download,
  Upload,
  Timer,
  MapPin,
  Sliders,
  TrendUp,
  Eye,
  Settings,
  Bell
} from '@phosphor-icons/react';
import { toast } from 'sonner';

interface JobQueue {
  id: string;
  name: string;
  status: 'running' | 'queued' | 'completed' | 'failed';
  priority: 'high' | 'medium' | 'low';
  user: string;
  nodesRequested: number;
  nodesAllocated: number;
  wallTime: string;
  timeRemaining: string;
  progress: number;
  memory: number;
  cores: number;
  submitTime: Date;
}

interface AlertItem {
  id: string;
  type: 'error' | 'warning' | 'info';
  message: string;
  node?: string;
  timestamp: Date;
  severity: 'critical' | 'high' | 'medium' | 'low';
  acknowledged: boolean;
}

interface PerformanceMetric {
  timestamp: Date;
  cpuUsage: number;
  memoryUsage: number;
  networkIO: number;
  diskIO: number;
  powerConsumption: number;
  temperature: number;
}

interface HPCClusterExtended {
  id: string;
  name: string;
  location: string;
  totalNodes: number;
  activeNodes: number;
  totalCores: number;
  activeCores: number;
  totalMemory: number;
  usedMemory: number;
  totalGPUs: number;
  activeGPUs: number;
  powerConsumption: number;
  maxPowerConsumption: number;
  efficiency: number;
  performance: number;
  status: 'healthy' | 'warning' | 'critical' | 'maintenance';
  jobsRunning: number;
  jobsQueued: number;
  averageWaitTime: number;
  utilizationTrend: 'up' | 'down' | 'stable';
  networkBandwidth: number;
  storageCapacity: number;
  storageUsed: number;
  coolingEfficiency: number;
  maintenanceWindow?: Date;
}

// Enhanced mock data generator
const generateMockHPCData = () => {
  const clusters: HPCClusterExtended[] = [
    {
      id: 'cluster_alpha',
      name: 'Alpha Compute Cluster',
      location: 'Data Center A - Rack 1-20',
      totalNodes: 512,
      activeNodes: 487,
      totalCores: 20480,
      activeCores: 18956,
      totalMemory: 40960,
      usedMemory: 32768,
      totalGPUs: 1024,
      activeGPUs: 923,
      powerConsumption: 2.4,
      maxPowerConsumption: 3.2,
      efficiency: 87.3,
      performance: 94.2,
      status: 'healthy',
      jobsRunning: 234,
      jobsQueued: 89,
      averageWaitTime: 12.5,
      utilizationTrend: 'up',
      networkBandwidth: 100,
      storageCapacity: 500000,
      storageUsed: 387500,
      coolingEfficiency: 92.1
    },
    {
      id: 'cluster_beta',
      name: 'Beta GPU Cluster',
      location: 'Data Center B - Rack 21-35',
      totalNodes: 128,
      activeNodes: 125,
      totalCores: 8192,
      activeCores: 8000,
      totalMemory: 16384,
      usedMemory: 13107,
      totalGPUs: 512,
      activeGPUs: 502,
      powerConsumption: 1.8,
      maxPowerConsumption: 2.5,
      efficiency: 91.5,
      performance: 96.8,
      status: 'healthy',
      jobsRunning: 87,
      jobsQueued: 23,
      averageWaitTime: 5.2,
      utilizationTrend: 'stable',
      networkBandwidth: 200,
      storageCapacity: 200000,
      storageUsed: 156000,
      coolingEfficiency: 88.9
    },
    {
      id: 'cluster_gamma',
      name: 'Gamma Storage Cluster',
      location: 'Data Center C - Rack 36-50',
      totalNodes: 64,
      activeNodes: 60,
      totalCores: 1024,
      activeCores: 960,
      totalMemory: 4096,
      usedMemory: 2867,
      totalGPUs: 0,
      activeGPUs: 0,
      powerConsumption: 0.6,
      maxPowerConsumption: 1.0,
      efficiency: 95.1,
      performance: 89.3,
      status: 'warning',
      jobsRunning: 15,
      jobsQueued: 3,
      averageWaitTime: 2.1,
      utilizationTrend: 'down',
      networkBandwidth: 400,
      storageCapacity: 1000000,
      storageUsed: 750000,
      coolingEfficiency: 76.4,
      maintenanceWindow: new Date(Date.now() + 24 * 60 * 60 * 1000) // Tomorrow
    }
  ];

  const jobQueue: JobQueue[] = Array.from({ length: 15 }, (_, i) => ({
    id: `job_${i + 1}`,
    name: `Job-${String(i + 1).padStart(3, '0')}`,
    status: ['running', 'queued', 'completed', 'failed'][Math.floor(Math.random() * 4)] as any,
    priority: ['high', 'medium', 'low'][Math.floor(Math.random() * 3)] as any,
    user: [`user${Math.floor(Math.random() * 10) + 1}`, 'admin', 'researcher'][Math.floor(Math.random() * 3)],
    nodesRequested: Math.floor(Math.random() * 32) + 1,
    nodesAllocated: Math.floor(Math.random() * 32) + 1,
    wallTime: `${Math.floor(Math.random() * 48) + 1}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:00`,
    timeRemaining: `${Math.floor(Math.random() * 24)}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
    progress: Math.random() * 100,
    memory: Math.floor(Math.random() * 512) + 64,
    cores: Math.floor(Math.random() * 128) + 8,
    submitTime: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000)
  }));

  const alerts: AlertItem[] = [
    {
      id: 'alert_1',
      type: 'warning',
      message: 'Node temperature exceeding 75°C',
      node: 'Node-023',
      timestamp: new Date(Date.now() - 5 * 60 * 1000),
      severity: 'high',
      acknowledged: false
    },
    {
      id: 'alert_2',
      type: 'error',
      message: 'Storage cluster disk failure detected',
      node: 'gamma-storage-12',
      timestamp: new Date(Date.now() - 15 * 60 * 1000),
      severity: 'critical',
      acknowledged: false
    },
    {
      id: 'alert_3',
      type: 'info',
      message: 'Scheduled maintenance window starting in 24 hours',
      timestamp: new Date(Date.now() - 30 * 60 * 1000),
      severity: 'low',
      acknowledged: true
    }
  ];

  return { clusters, jobQueue, alerts };
};

export function HPCClusterDashboard() {
  const [hpcData, setHpcData] = useState(generateMockHPCData());
  const [selectedCluster, setSelectedCluster] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [autoRefresh, setAutoRefresh] = useKV('hpc-auto-refresh', true);
  const [refreshInterval, setRefreshInterval] = useKV('hpc-refresh-interval', 5000);
  const [alertFilter, setAlertFilter] = useState<string>('all');
  const [jobFilter, setJobFilter] = useState<string>('all');
  const [timeRange, setTimeRange] = useState<string>('1h');

  // Auto-refresh data
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      setHpcData(generateMockHPCData());
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval]);

  const { clusters, jobQueue, alerts } = hpcData;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-600 bg-green-100 border-green-200';
      case 'warning': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'critical': return 'text-red-600 bg-red-100 border-red-200';
      case 'maintenance': return 'text-blue-600 bg-blue-100 border-blue-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getJobStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'text-blue-600 bg-blue-100';
      case 'queued': return 'text-yellow-600 bg-yellow-100';
      case 'completed': return 'text-green-600 bg-green-100';
      case 'failed': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getAlertColor = (type: string, severity: string) => {
    if (type === 'error') return 'text-red-600 bg-red-100 border-red-200';
    if (type === 'warning') return 'text-yellow-600 bg-yellow-100 border-yellow-200';
    return 'text-blue-600 bg-blue-100 border-blue-200';
  };

  const formatBytes = (bytes: number) => {
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} PB`;
    if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} TB`;
    return `${bytes.toFixed(1)} GB`;
  };

  const formatUptime = (hours: number) => {
    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;
    return `${days}d ${remainingHours.toFixed(0)}h`;
  };

  const acknowledgeAlert = (alertId: string) => {
    setHpcData(prev => ({
      ...prev,
      alerts: prev.alerts.map(alert => 
        alert.id === alertId ? { ...alert, acknowledged: true } : alert
      )
    }));
    toast.success('Alert acknowledged');
  };

  const filteredAlerts = alerts.filter(alert => {
    if (alertFilter === 'all') return true;
    if (alertFilter === 'unacknowledged') return !alert.acknowledged;
    return alert.type === alertFilter;
  });

  const filteredJobs = jobQueue.filter(job => {
    if (jobFilter === 'all') return true;
    return job.status === jobFilter;
  });

  const totalCapacity = clusters.reduce((sum, c) => sum + c.totalCores, 0);
  const totalUsed = clusters.reduce((sum, c) => sum + c.activeCores, 0);
  const totalMemory = clusters.reduce((sum, c) => sum + c.totalMemory, 0);
  const totalMemoryUsed = clusters.reduce((sum, c) => sum + c.usedMemory, 0);
  const totalPower = clusters.reduce((sum, c) => sum + c.powerConsumption, 0);
  const totalJobsRunning = clusters.reduce((sum, c) => sum + c.jobsRunning, 0);
  const totalJobsQueued = clusters.reduce((sum, c) => sum + c.jobsQueued, 0);

  return (
    <div className="space-y-6 p-6">
      {/* Header Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">HPC Cluster Dashboard</h1>
          <p className="text-muted-foreground">Real-time monitoring and management of high-performance computing resources</p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1h">Last Hour</SelectItem>
              <SelectItem value="6h">Last 6 Hours</SelectItem>
              <SelectItem value="24h">Last 24 Hours</SelectItem>
              <SelectItem value="7d">Last 7 Days</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant={autoRefresh ? "default" : "outline"}
            onClick={() => setAutoRefresh(!autoRefresh)}
            size="sm"
          >
            {autoRefresh ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
            {autoRefresh ? 'Auto-refresh ON' : 'Auto-refresh OFF'}
          </Button>
          <Button
            variant="outline"
            onClick={() => setHpcData(generateMockHPCData())}
            size="sm"
          >
            <Zap className="w-4 h-4 mr-2" />
            Refresh Now
          </Button>
        </div>
      </div>

      {/* Global Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Compute Cores</p>
                <p className="text-2xl font-bold">{totalUsed.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">of {totalCapacity.toLocaleString()}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Cpu className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <Progress value={(totalUsed / totalCapacity) * 100} className="mt-3" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Memory Usage</p>
                <p className="text-2xl font-bold">{formatBytes(totalMemoryUsed)}</p>
                <p className="text-xs text-muted-foreground">of {formatBytes(totalMemory)}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <MemoryStick className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <Progress value={(totalMemoryUsed / totalMemory) * 100} className="mt-3" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Power Consumption</p>
                <p className="text-2xl font-bold">{totalPower.toFixed(1)} MW</p>
                <p className="text-xs text-muted-foreground">across all clusters</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Lightning className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Jobs</p>
                <p className="text-2xl font-bold">{totalJobsRunning}</p>
                <p className="text-xs text-muted-foreground">{totalJobsQueued} queued</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Activity className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="clusters">Clusters</TabsTrigger>
          <TabsTrigger value="heatmap">Heat Map</TabsTrigger>
          <TabsTrigger value="jobs">Job Queue</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Cluster Status Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Server className="w-5 h-5" />
                  Cluster Health Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {clusters.map((cluster) => (
                    <div key={cluster.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${cluster.status === 'healthy' ? 'bg-green-500' : cluster.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'}`} />
                        <div>
                          <p className="font-medium">{cluster.name}</p>
                          <p className="text-sm text-muted-foreground">{cluster.location}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{cluster.activeNodes}/{cluster.totalNodes} nodes</p>
                        <Badge variant="outline" className={getStatusColor(cluster.status)}>
                          {cluster.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Alerts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  Recent Alerts
                  {alerts.filter(a => !a.acknowledged).length > 0 && (
                    <Badge variant="destructive" className="ml-2">
                      {alerts.filter(a => !a.acknowledged).length}
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {alerts.slice(0, 5).map((alert) => (
                    <div key={alert.id} className="flex items-start justify-between p-3 border rounded-lg">
                      <div className="flex items-start gap-3">
                        <div className={`w-2 h-2 rounded-full mt-2 ${!alert.acknowledged ? 'bg-red-500' : 'bg-gray-400'}`} />
                        <div>
                          <p className="text-sm font-medium">{alert.message}</p>
                          <p className="text-xs text-muted-foreground">
                            {alert.node && `${alert.node} • `}
                            {alert.timestamp.toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                      {!alert.acknowledged && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => acknowledgeAlert(alert.id)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Clusters Tab */}
        <TabsContent value="clusters" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {clusters.map((cluster) => (
              <motion.div
                key={cluster.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card className={`cursor-pointer transition-all hover:shadow-lg ${selectedCluster === cluster.id ? 'ring-2 ring-primary' : ''}`}>
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <Server className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold">{cluster.name}</h3>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {cluster.location}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className={getStatusColor(cluster.status)}>
                        {cluster.status}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Resource Utilization */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>CPU Cores</span>
                          <span>{cluster.activeCores.toLocaleString()}/{cluster.totalCores.toLocaleString()}</span>
                        </div>
                        <Progress value={(cluster.activeCores / cluster.totalCores) * 100} className="h-2" />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Memory</span>
                          <span>{formatBytes(cluster.usedMemory)}/{formatBytes(cluster.totalMemory)}</span>
                        </div>
                        <Progress value={(cluster.usedMemory / cluster.totalMemory) * 100} className="h-2" />
                      </div>
                    </div>

                    {cluster.totalGPUs > 0 && (
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>GPUs</span>
                          <span>{cluster.activeGPUs}/{cluster.totalGPUs}</span>
                        </div>
                        <Progress value={(cluster.activeGPUs / cluster.totalGPUs) * 100} className="h-2" />
                      </div>
                    )}

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Storage</span>
                        <span>{formatBytes(cluster.storageUsed)}/{formatBytes(cluster.storageCapacity)}</span>
                      </div>
                      <Progress value={(cluster.storageUsed / cluster.storageCapacity) * 100} className="h-2" />
                    </div>

                    {/* Performance Metrics */}
                    <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-primary">{cluster.performance.toFixed(1)}%</div>
                        <div className="text-xs text-muted-foreground">Performance</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{cluster.efficiency.toFixed(1)}%</div>
                        <div className="text-xs text-muted-foreground">Efficiency</div>
                      </div>
                    </div>

                    {/* Job Information */}
                    <div className="flex items-center justify-between pt-2 border-t">
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <Play className="w-4 h-4 text-blue-500" />
                          <span>{cluster.jobsRunning} running</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Timer className="w-4 h-4 text-yellow-500" />
                          <span>{cluster.jobsQueued} queued</span>
                        </div>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Avg wait: {cluster.averageWaitTime.toFixed(1)}min
                      </div>
                    </div>

                    {/* Maintenance Window */}
                    {cluster.maintenanceWindow && (
                      <div className="p-2 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <div className="flex items-center gap-2 text-sm text-yellow-700">
                          <Settings className="w-4 h-4" />
                          <span>Maintenance: {cluster.maintenanceWindow.toLocaleDateString()}</span>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        {/* Heat Map Tab */}
        <TabsContent value="heatmap" className="space-y-6">
          <HPCNodeHeatMap />
        </TabsContent>

        {/* Jobs Tab */}
        <TabsContent value="jobs" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Job Queue Management</h3>
              <p className="text-sm text-muted-foreground">Monitor and manage running and queued jobs</p>
            </div>
            <Select value={jobFilter} onValueChange={setJobFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Jobs</SelectItem>
                <SelectItem value="running">Running</SelectItem>
                <SelectItem value="queued">Queued</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b">
                    <tr className="text-left">
                      <th className="p-4 font-medium">Job ID</th>
                      <th className="p-4 font-medium">User</th>
                      <th className="p-4 font-medium">Status</th>
                      <th className="p-4 font-medium">Priority</th>
                      <th className="p-4 font-medium">Resources</th>
                      <th className="p-4 font-medium">Progress</th>
                      <th className="p-4 font-medium">Time</th>
                      <th className="p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredJobs.map((job, index) => (
                      <motion.tr
                        key={job.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.2, delay: index * 0.05 }}
                        className="border-b hover:bg-muted/50"
                      >
                        <td className="p-4">
                          <div>
                            <div className="font-medium">{job.name}</div>
                            <div className="text-sm text-muted-foreground">{job.id}</div>
                          </div>
                        </td>
                        <td className="p-4 text-sm">{job.user}</td>
                        <td className="p-4">
                          <Badge variant="outline" className={getJobStatusColor(job.status)}>
                            {job.status}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <Badge variant="outline" className={getPriorityColor(job.priority)}>
                            {job.priority}
                          </Badge>
                        </td>
                        <td className="p-4 text-sm">
                          <div>{job.nodesAllocated}/{job.nodesRequested} nodes</div>
                          <div className="text-muted-foreground">{job.cores} cores, {job.memory}GB</div>
                        </td>
                        <td className="p-4">
                          {job.status === 'running' && (
                            <div className="w-24">
                              <Progress value={job.progress} className="h-2" />
                              <div className="text-xs text-muted-foreground mt-1">{job.progress.toFixed(1)}%</div>
                            </div>
                          )}
                        </td>
                        <td className="p-4 text-sm">
                          <div>{job.wallTime}</div>
                          {job.status === 'running' && (
                            <div className="text-muted-foreground">{job.timeRemaining} remaining</div>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Button size="sm" variant="ghost">
                              <Eye className="w-4 h-4" />
                            </Button>
                            {job.status === 'running' && (
                              <Button size="sm" variant="ghost">
                                <Pause className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Alerts Tab */}
        <TabsContent value="alerts" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">System Alerts</h3>
              <p className="text-sm text-muted-foreground">Monitor system alerts and notifications</p>
            </div>
            <Select value={alertFilter} onValueChange={setAlertFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter alerts" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Alerts</SelectItem>
                <SelectItem value="unacknowledged">Unacknowledged</SelectItem>
                <SelectItem value="error">Errors</SelectItem>
                <SelectItem value="warning">Warnings</SelectItem>
                <SelectItem value="info">Information</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-4">
            <AnimatePresence>
              {filteredAlerts.map((alert, index) => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                >
                  <Card className={`border-l-4 ${getAlertColor(alert.type, alert.severity)}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className="mt-1">
                            {alert.type === 'error' && <AlertTriangle className="w-5 h-5 text-red-500" />}
                            {alert.type === 'warning' && <Warning className="w-5 h-5 text-yellow-500" />}
                            {alert.type === 'info' && <CheckCircle className="w-5 h-5 text-blue-500" />}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium">{alert.message}</h4>
                              <Badge variant="outline" className={`text-xs ${alert.severity === 'critical' ? 'border-red-500 text-red-600' : alert.severity === 'high' ? 'border-orange-500 text-orange-600' : 'border-gray-500 text-gray-600'}`}>
                                {alert.severity}
                              </Badge>
                            </div>
                            <div className="text-sm text-muted-foreground mt-1">
                              {alert.node && `Node: ${alert.node} • `}
                              {alert.timestamp.toLocaleString()}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {alert.acknowledged ? (
                            <Badge variant="outline" className="text-green-600 bg-green-100">
                              Acknowledged
                            </Badge>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => acknowledgeAlert(alert.id)}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              Acknowledge
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-6">
          <HPCPerformanceAnalytics />
        </TabsContent>
      </Tabs>
    </div>
  );
}