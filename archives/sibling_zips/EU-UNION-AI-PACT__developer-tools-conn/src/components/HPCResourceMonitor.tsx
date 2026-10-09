import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { motion } from 'framer-motion';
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
  AlertTriangle
} from '@phosphor-icons/react';

interface HPCNode {
  id: string;
  name: string;
  type: 'compute' | 'gpu' | 'storage' | 'network';
  status: 'online' | 'offline' | 'maintenance' | 'error';
  cpu: {
    usage: number;
    cores: number;
    frequency: number;
    temperature: number;
  };
  memory: {
    used: number;
    total: number;
    cached: number;
  };
  gpu?: {
    model: string;
    usage: number;
    memory: number;
    temperature: number;
  }[];
  network: {
    throughput: number;
    latency: number;
    bandwidth: number;
  };
  storage?: {
    used: number;
    total: number;
    iops: number;
  };
  location: string;
  uptime: number;
}

interface HPCCluster {
  id: string;
  name: string;
  totalNodes: number;
  activeNodes: number;
  totalCores: number;
  activeCores: number;
  totalMemory: number;
  usedMemory: number;
  totalGPUs: number;
  activeGPUs: number;
  powerConsumption: number;
  efficiency: number;
  performance: number;
}

// Mock HPC cluster data
const generateMockHPCData = (): { clusters: HPCCluster[], nodes: HPCNode[] } => {
  const clusters: HPCCluster[] = [
    {
      id: 'cluster_alpha',
      name: 'Alpha Compute Cluster',
      totalNodes: 512,
      activeNodes: 487,
      totalCores: 20480,
      activeCores: 18956,
      totalMemory: 40960, // GB
      usedMemory: 32768,
      totalGPUs: 1024,
      activeGPUs: 923,
      powerConsumption: 2.4, // MW
      efficiency: 87.3,
      performance: 94.2
    },
    {
      id: 'cluster_beta',
      name: 'Beta GPU Cluster',
      totalNodes: 128,
      activeNodes: 125,
      totalCores: 8192,
      activeCores: 8000,
      totalMemory: 16384,
      usedMemory: 13107,
      totalGPUs: 512,
      activeGPUs: 502,
      powerConsumption: 1.8,
      efficiency: 91.5,
      performance: 96.8
    },
    {
      id: 'cluster_gamma',
      name: 'Gamma Storage Cluster',
      totalNodes: 64,
      activeNodes: 63,
      totalCores: 1024,
      activeCores: 1008,
      totalMemory: 4096,
      usedMemory: 2867,
      totalGPUs: 0,
      activeGPUs: 0,
      powerConsumption: 0.6,
      efficiency: 95.1,
      performance: 89.3
    }
  ];

  const nodes: HPCNode[] = Array.from({ length: 20 }, (_, i) => ({
    id: `node_${i + 1}`,
    name: `Node-${String(i + 1).padStart(3, '0')}`,
    type: ['compute', 'gpu', 'storage', 'network'][Math.floor(Math.random() * 4)] as any,
    status: Math.random() > 0.05 ? 'online' : Math.random() > 0.5 ? 'maintenance' : 'error',
    cpu: {
      usage: Math.random() * 100,
      cores: [32, 64, 128][Math.floor(Math.random() * 3)],
      frequency: 2.4 + Math.random() * 1.6,
      temperature: 35 + Math.random() * 25
    },
    memory: {
      used: Math.random() * 512,
      total: [256, 512, 1024][Math.floor(Math.random() * 3)],
      cached: Math.random() * 64
    },
    gpu: Math.random() > 0.5 ? Array.from({ length: Math.floor(Math.random() * 8) + 1 }, (_, j) => ({
      model: ['A100', 'H100', 'V100', 'RTX 4090'][Math.floor(Math.random() * 4)],
      usage: Math.random() * 100,
      memory: Math.random() * 80,
      temperature: 40 + Math.random() * 35
    })) : undefined,
    network: {
      throughput: Math.random() * 100,
      latency: Math.random() * 10,
      bandwidth: [10, 25, 40, 100][Math.floor(Math.random() * 4)]
    },
    storage: Math.random() > 0.7 ? {
      used: Math.random() * 10000,
      total: [5000, 10000, 20000][Math.floor(Math.random() * 3)],
      iops: Math.random() * 50000
    } : undefined,
    location: ['Rack A', 'Rack B', 'Rack C', 'Rack D'][Math.floor(Math.random() * 4)],
    uptime: Math.random() * 365 * 24 * 60 // minutes
  }));

  return { clusters, nodes };
};

export function HPCResourceMonitor() {
  const [hpcData, setHpcData] = useState(generateMockHPCData());
  const [selectedCluster, setSelectedCluster] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(5000);

  // Auto-refresh data
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      setHpcData(generateMockHPCData());
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval]);

  const { clusters, nodes } = hpcData;
  const filteredNodes = selectedCluster 
    ? nodes.filter(node => node.id.includes(selectedCluster.split('_')[1]))
    : nodes;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-green-600 bg-green-100';
      case 'offline': return 'text-red-600 bg-red-100';
      case 'maintenance': return 'text-yellow-600 bg-yellow-100';
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return CheckCircle;
      case 'offline': return AlertTriangle;
      case 'maintenance': return Warning;
      case 'error': return AlertTriangle;
      default: return Activity;
    }
  };

  const formatUptime = (minutes: number) => {
    const days = Math.floor(minutes / (24 * 60));
    const hours = Math.floor((minutes % (24 * 60)) / 60);
    return `${days}d ${hours}h`;
  };

  const formatBytes = (bytes: number) => {
    if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} TB`;
    return `${bytes.toFixed(1)} GB`;
  };

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">HPC Resource Monitor</h2>
          <p className="text-muted-foreground">Real-time cluster performance and resource utilization</p>
        </div>
        <div className="flex items-center gap-4">
          <Button
            variant={autoRefresh ? "default" : "outline"}
            onClick={() => setAutoRefresh(!autoRefresh)}
            size="sm"
          >
            <Activity className="w-4 h-4 mr-2" />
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

      {/* Cluster Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {clusters.map((cluster) => (
          <motion.div
            key={cluster.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card 
              className={`cursor-pointer transition-all hover:shadow-lg ${
                selectedCluster === cluster.id ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => setSelectedCluster(
                selectedCluster === cluster.id ? null : cluster.id
              )}
            >
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Server className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{cluster.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {cluster.activeNodes}/{cluster.totalNodes} nodes active
                    </p>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Performance Metrics */}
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

                {/* Status Indicators */}
                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Lightning className="w-4 h-4 text-yellow-500" />
                      <span>{cluster.powerConsumption.toFixed(1)} MW</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Gauge className="w-4 h-4 text-blue-500" />
                      <span>{cluster.efficiency.toFixed(1)}%</span>
                    </div>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={cluster.performance > 90 ? 'border-green-500 text-green-600' : 
                             cluster.performance > 75 ? 'border-yellow-500 text-yellow-600' : 
                             'border-red-500 text-red-600'}
                  >
                    {cluster.performance.toFixed(1)}% Performance
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Node Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CircuitBoard className="w-6 h-6" />
              Node Status
              {selectedCluster && (
                <Badge variant="outline">
                  {clusters.find(c => c.id === selectedCluster)?.name}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Activity className="w-4 h-4" />
              {filteredNodes.filter(n => n.status === 'online').length} Online
              <Separator orientation="vertical" className="h-4" />
              <Warning className="w-4 h-4" />
              {filteredNodes.filter(n => n.status === 'maintenance').length} Maintenance
              <Separator orientation="vertical" className="h-4" />
              <AlertTriangle className="w-4 h-4" />
              {filteredNodes.filter(n => n.status === 'error').length} Error
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredNodes.map((node) => {
              const StatusIcon = getStatusIcon(node.status);
              return (
                <motion.div
                  key={node.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card 
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      selectedNode === node.id ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => setSelectedNode(
                      selectedNode === node.id ? null : node.id
                    )}
                  >
                    <CardContent className="p-4">
                      {/* Node Header */}
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h4 className="font-semibold text-sm">{node.name}</h4>
                          <p className="text-xs text-muted-foreground">{node.location}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${getStatusColor(node.status)}`}
                          >
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {node.status}
                          </Badge>
                        </div>
                      </div>

                      {/* Resource Utilization */}
                      <div className="space-y-2">
                        {/* CPU */}
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <div className="flex items-center gap-1">
                              <Cpu className="w-3 h-3" />
                              <span>CPU</span>
                            </div>
                            <span>{node.cpu.usage.toFixed(1)}%</span>
                          </div>
                          <Progress value={node.cpu.usage} className="h-1" />
                        </div>

                        {/* Memory */}
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <div className="flex items-center gap-1">
                              <MemoryStick className="w-3 h-3" />
                              <span>Memory</span>
                            </div>
                            <span>{((node.memory.used / node.memory.total) * 100).toFixed(1)}%</span>
                          </div>
                          <Progress value={(node.memory.used / node.memory.total) * 100} className="h-1" />
                        </div>

                        {/* GPU (if available) */}
                        {node.gpu && node.gpu.length > 0 && (
                          <div>
                            <div className="flex justify-between text-xs mb-1">
                              <div className="flex items-center gap-1">
                                <Lightning className="w-3 h-3" />
                                <span>GPU ({node.gpu.length}x)</span>
                              </div>
                              <span>{(node.gpu.reduce((sum, gpu) => sum + gpu.usage, 0) / node.gpu.length).toFixed(1)}%</span>
                            </div>
                            <Progress 
                              value={node.gpu.reduce((sum, gpu) => sum + gpu.usage, 0) / node.gpu.length} 
                              className="h-1" 
                            />
                          </div>
                        )}

                        {/* Network */}
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <div className="flex items-center gap-1">
                              <Wifi className="w-3 h-3" />
                              <span>Network</span>
                            </div>
                            <span>{node.network.throughput.toFixed(1)}%</span>
                          </div>
                          <Progress value={node.network.throughput} className="h-1" />
                        </div>

                        {/* Additional Info */}
                        <div className="pt-2 border-t">
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Uptime: {formatUptime(node.uptime)}</span>
                            <span>{node.cpu.temperature.toFixed(1)}°C</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Detailed Node View */}
      {selectedNode && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Monitor className="w-6 h-6" />
                Node Details: {filteredNodes.find(n => n.id === selectedNode)?.name}
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setSelectedNode(null)}
              >
                ×
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {(() => {
              const node = filteredNodes.find(n => n.id === selectedNode);
              if (!node) return null;

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* CPU Details */}
                  <div className="space-y-4">
                    <h4 className="font-semibold flex items-center gap-2">
                      <Cpu className="w-5 h-5" />
                      CPU Information
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Cores:</span>
                        <span>{node.cpu.cores}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Frequency:</span>
                        <span>{node.cpu.frequency.toFixed(1)} GHz</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Usage:</span>
                        <span>{node.cpu.usage.toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Temperature:</span>
                        <span className={node.cpu.temperature > 70 ? 'text-red-500' : node.cpu.temperature > 60 ? 'text-yellow-500' : 'text-green-500'}>
                          {node.cpu.temperature.toFixed(1)}°C
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Memory Details */}
                  <div className="space-y-4">
                    <h4 className="font-semibold flex items-center gap-2">
                      <MemoryStick className="w-5 h-5" />
                      Memory Information
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Total:</span>
                        <span>{formatBytes(node.memory.total)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Used:</span>
                        <span>{formatBytes(node.memory.used)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Cached:</span>
                        <span>{formatBytes(node.memory.cached)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Available:</span>
                        <span>{formatBytes(node.memory.total - node.memory.used)}</span>
                      </div>
                    </div>
                  </div>

                  {/* GPU Details */}
                  {node.gpu && (
                    <div className="space-y-4">
                      <h4 className="font-semibold flex items-center gap-2">
                        <Lightning className="w-5 h-5" />
                        GPU Information
                      </h4>
                      <div className="space-y-3">
                        {node.gpu.map((gpu, index) => (
                          <div key={index} className="p-3 bg-muted rounded-lg">
                            <div className="font-medium text-sm mb-2">GPU {index + 1}: {gpu.model}</div>
                            <div className="space-y-1 text-xs">
                              <div className="flex justify-between">
                                <span>Usage:</span>
                                <span>{gpu.usage.toFixed(1)}%</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Memory:</span>
                                <span>{gpu.memory.toFixed(1)} GB</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Temperature:</span>
                                <span className={gpu.temperature > 80 ? 'text-red-500' : gpu.temperature > 70 ? 'text-yellow-500' : 'text-green-500'}>
                                  {gpu.temperature.toFixed(1)}°C
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Network Details */}
                  <div className="space-y-4">
                    <h4 className="font-semibold flex items-center gap-2">
                      <Wifi className="w-5 h-5" />
                      Network Information
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Bandwidth:</span>
                        <span>{node.network.bandwidth} Gbps</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Throughput:</span>
                        <span>{node.network.throughput.toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Latency:</span>
                        <span>{node.network.latency.toFixed(2)} ms</span>
                      </div>
                    </div>
                  </div>

                  {/* Storage Details */}
                  {node.storage && (
                    <div className="space-y-4">
                      <h4 className="font-semibold flex items-center gap-2">
                        <HardDrive className="w-5 h-5" />
                        Storage Information
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Total:</span>
                          <span>{formatBytes(node.storage.total)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Used:</span>
                          <span>{formatBytes(node.storage.used)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>IOPS:</span>
                          <span>{node.storage.iops.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* System Info */}
                  <div className="space-y-4">
                    <h4 className="font-semibold flex items-center gap-2">
                      <Activity className="w-5 h-5" />
                      System Information
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Type:</span>
                        <span className="capitalize">{node.type}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Location:</span>
                        <span>{node.location}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Uptime:</span>
                        <span>{formatUptime(node.uptime)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Status:</span>
                        <Badge variant="outline" className={getStatusColor(node.status)}>
                          {node.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </CardContent>
        </Card>
      )}
    </div>
  );
}