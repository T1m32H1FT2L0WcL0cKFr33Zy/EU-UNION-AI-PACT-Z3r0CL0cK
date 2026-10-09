import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { motion } from 'framer-motion';
import {
  Server,
  Thermometer,
  Lightning,
  Cpu,
  MemoryStick,
  Warning,
  CheckCircle,
  AlertTriangle,
  Eye,
  ZoomIn,
  Filter,
  MapPin
} from '@phosphor-icons/react';

interface NodeHeatMapData {
  id: string;
  name: string;
  rack: string;
  position: { x: number; y: number };
  status: 'online' | 'offline' | 'maintenance' | 'error';
  temperature: number;
  cpuUsage: number;
  memoryUsage: number;
  powerConsumption: number;
  alertLevel: 'none' | 'low' | 'medium' | 'high' | 'critical';
}

// Generate mock heat map data
const generateHeatMapData = (): NodeHeatMapData[] => {
  const racks = ['A', 'B', 'C', 'D', 'E', 'F'];
  const nodes: NodeHeatMapData[] = [];
  
  racks.forEach((rack, rackIndex) => {
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 6; col++) {
        const nodeId = `${rack}${row + 1}${col + 1}`;
        const temperature = 25 + Math.random() * 50; // 25-75°C
        const cpuUsage = Math.random() * 100;
        const memoryUsage = Math.random() * 100;
        const powerConsumption = 150 + Math.random() * 350; // 150-500W
        
        let status: 'online' | 'offline' | 'maintenance' | 'error' = 'online';
        let alertLevel: 'none' | 'low' | 'medium' | 'high' | 'critical' = 'none';
        
        // Determine status and alert level based on temperature and usage
        if (Math.random() < 0.02) status = 'offline';
        else if (Math.random() < 0.03) status = 'maintenance';
        else if (Math.random() < 0.01) status = 'error';
        
        if (temperature > 70) alertLevel = 'critical';
        else if (temperature > 65) alertLevel = 'high';
        else if (temperature > 60) alertLevel = 'medium';
        else if (temperature > 55) alertLevel = 'low';
        
        if (cpuUsage > 95 || memoryUsage > 95) {
          alertLevel = alertLevel === 'none' ? 'medium' : alertLevel;
        }
        
        nodes.push({
          id: nodeId,
          name: `Node-${nodeId}`,
          rack: `Rack ${rack}`,
          position: { x: rackIndex * 120 + col * 18, y: row * 18 },
          status,
          temperature,
          cpuUsage,
          memoryUsage,
          powerConsumption,
          alertLevel
        });
      }
    }
  });
  
  return nodes;
};

export function HPCNodeHeatMap() {
  const [nodes, setNodes] = useState<NodeHeatMapData[]>(generateHeatMapData());
  const [selectedNode, setSelectedNode] = useState<NodeHeatMapData | null>(null);
  const [viewMode, setViewMode] = useState<'temperature' | 'cpu' | 'memory' | 'power' | 'status'>('temperature');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [alertFilter, setAlertFilter] = useState<string>('all');
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Auto-refresh data
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      setNodes(generateHeatMapData());
    }, 5000);

    return () => clearInterval(interval);
  }, [autoRefresh]);

  const getNodeColor = (node: NodeHeatMapData) => {
    if (node.status !== 'online') {
      switch (node.status) {
        case 'offline': return '#6b7280'; // gray
        case 'maintenance': return '#3b82f6'; // blue
        case 'error': return '#dc2626'; // red
        default: return '#6b7280';
      }
    }

    switch (viewMode) {
      case 'temperature':
        if (node.temperature > 70) return '#dc2626'; // red
        if (node.temperature > 65) return '#ea580c'; // orange
        if (node.temperature > 60) return '#f59e0b'; // yellow
        if (node.temperature > 50) return '#10b981'; // green
        return '#06b6d4'; // cyan
      
      case 'cpu':
        if (node.cpuUsage > 90) return '#dc2626';
        if (node.cpuUsage > 75) return '#ea580c';
        if (node.cpuUsage > 50) return '#f59e0b';
        if (node.cpuUsage > 25) return '#10b981';
        return '#06b6d4';
      
      case 'memory':
        if (node.memoryUsage > 90) return '#dc2626';
        if (node.memoryUsage > 75) return '#ea580c';
        if (node.memoryUsage > 50) return '#f59e0b';
        if (node.memoryUsage > 25) return '#10b981';
        return '#06b6d4';
      
      case 'power':
        if (node.powerConsumption > 450) return '#dc2626';
        if (node.powerConsumption > 400) return '#ea580c';
        if (node.powerConsumption > 350) return '#f59e0b';
        if (node.powerConsumption > 250) return '#10b981';
        return '#06b6d4';
      
      case 'status':
        switch (node.alertLevel) {
          case 'critical': return '#dc2626';
          case 'high': return '#ea580c';
          case 'medium': return '#f59e0b';
          case 'low': return '#10b981';
          default: return '#06b6d4';
        }
      
      default:
        return '#06b6d4';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return CheckCircle;
      case 'offline': return AlertTriangle;
      case 'maintenance': return Warning;
      case 'error': return AlertTriangle;
      default: return Server;
    }
  };

  const filteredNodes = nodes.filter(node => {
    if (filterStatus !== 'all' && node.status !== filterStatus) return false;
    if (alertFilter !== 'all' && node.alertLevel !== alertFilter) return false;
    return true;
  });

  const statusCounts = {
    online: nodes.filter(n => n.status === 'online').length,
    offline: nodes.filter(n => n.status === 'offline').length,
    maintenance: nodes.filter(n => n.status === 'maintenance').length,
    error: nodes.filter(n => n.status === 'error').length
  };

  const alertCounts = {
    critical: nodes.filter(n => n.alertLevel === 'critical').length,
    high: nodes.filter(n => n.alertLevel === 'high').length,
    medium: nodes.filter(n => n.alertLevel === 'medium').length,
    low: nodes.filter(n => n.alertLevel === 'low').length,
    none: nodes.filter(n => n.alertLevel === 'none').length
  };

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Node Heat Map</h2>
          <p className="text-muted-foreground">Real-time visualization of node status across all racks</p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={viewMode} onValueChange={(value: any) => setViewMode(value)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="temperature">Temperature</SelectItem>
              <SelectItem value="cpu">CPU Usage</SelectItem>
              <SelectItem value="memory">Memory Usage</SelectItem>
              <SelectItem value="power">Power Consumption</SelectItem>
              <SelectItem value="status">Alert Status</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant={autoRefresh ? "default" : "outline"}
            onClick={() => setAutoRefresh(!autoRefresh)}
            size="sm"
          >
            {autoRefresh ? 'Auto-refresh ON' : 'Auto-refresh OFF'}
          </Button>
        </div>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Online Nodes</p>
                <p className="text-2xl font-bold text-green-600">{statusCounts.online}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Offline Nodes</p>
                <p className="text-2xl font-bold text-gray-600">{statusCounts.offline}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Maintenance</p>
                <p className="text-2xl font-bold text-blue-600">{statusCounts.maintenance}</p>
              </div>
              <Warning className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Critical Alerts</p>
                <p className="text-2xl font-bold text-red-600">{alertCounts.critical}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4" />
          <span className="text-sm font-medium">Filters:</span>
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="online">Online</SelectItem>
            <SelectItem value="offline">Offline</SelectItem>
            <SelectItem value="maintenance">Maintenance</SelectItem>
            <SelectItem value="error">Error</SelectItem>
          </SelectContent>
        </Select>
        <Select value={alertFilter} onValueChange={setAlertFilter}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Alerts" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Alerts</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="none">None</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Heat Map Visualization */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Data Center Layout
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">Viewing:</span>
                  <Badge variant="outline" className="capitalize">{viewMode}</Badge>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative bg-muted/20 rounded-lg p-6 overflow-auto" style={{ minHeight: '400px' }}>
                {/* Rack Labels */}
                {['A', 'B', 'C', 'D', 'E', 'F'].map((rack, index) => (
                  <div
                    key={rack}
                    className="absolute text-sm font-medium text-muted-foreground"
                    style={{
                      left: index * 120 + 30,
                      top: -10,
                      transform: 'translateX(-50%)'
                    }}
                  >
                    Rack {rack}
                  </div>
                ))}

                {/* Node Grid */}
                <TooltipProvider>
                  {filteredNodes.map((node) => (
                    <Tooltip key={node.id}>
                      <TooltipTrigger asChild>
                        <motion.div
                          className="absolute cursor-pointer rounded border border-gray-300"
                          style={{
                            left: node.position.x,
                            top: node.position.y + 20,
                            width: 16,
                            height: 16,
                            backgroundColor: getNodeColor(node)
                          }}
                          whileHover={{ scale: 1.2, zIndex: 10 }}
                          onClick={() => setSelectedNode(node)}
                          animate={{ opacity: filteredNodes.includes(node) ? 1 : 0.3 }}
                        />
                      </TooltipTrigger>
                      <TooltipContent side="top" className="p-3">
                        <div className="space-y-1">
                          <div className="font-medium">{node.name}</div>
                          <div className="text-sm text-muted-foreground">{node.rack}</div>
                          <div className="text-sm">Status: <span className="capitalize">{node.status}</span></div>
                          <div className="text-sm">Temperature: {node.temperature.toFixed(1)}°C</div>
                          <div className="text-sm">CPU: {node.cpuUsage.toFixed(1)}%</div>
                          <div className="text-sm">Memory: {node.memoryUsage.toFixed(1)}%</div>
                          {node.alertLevel !== 'none' && (
                            <div className="text-sm">
                              Alert: <span className="capitalize text-red-600">{node.alertLevel}</span>
                            </div>
                          )}
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  ))}
                </TooltipProvider>

                {/* Legend */}
                <div className="absolute bottom-4 right-4 bg-background border rounded-lg p-3">
                  <div className="text-sm font-medium mb-2">Legend ({viewMode})</div>
                  <div className="space-y-1">
                    {viewMode === 'temperature' && (
                      <>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-3 h-3 rounded bg-red-600"></div>
                          <span>&gt;70°C (Critical)</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-3 h-3 rounded bg-orange-600"></div>
                          <span>65-70°C (High)</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-3 h-3 rounded bg-yellow-500"></div>
                          <span>60-65°C (Warm)</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-3 h-3 rounded bg-green-500"></div>
                          <span>50-60°C (Normal)</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-3 h-3 rounded bg-cyan-500"></div>
                          <span>&lt;50°C (Cool)</span>
                        </div>
                      </>
                    )}
                    {(viewMode === 'cpu' || viewMode === 'memory') && (
                      <>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-3 h-3 rounded bg-red-600"></div>
                          <span>&gt;90% (Critical)</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-3 h-3 rounded bg-orange-600"></div>
                          <span>75-90% (High)</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-3 h-3 rounded bg-yellow-500"></div>
                          <span>50-75% (Medium)</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-3 h-3 rounded bg-green-500"></div>
                          <span>25-50% (Low)</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-3 h-3 rounded bg-cyan-500"></div>
                          <span>&lt;25% (Idle)</span>
                        </div>
                      </>
                    )}
                    {viewMode === 'status' && (
                      <>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-3 h-3 rounded bg-red-600"></div>
                          <span>Critical Alert</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-3 h-3 rounded bg-orange-600"></div>
                          <span>High Alert</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-3 h-3 rounded bg-yellow-500"></div>
                          <span>Medium Alert</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-3 h-3 rounded bg-green-500"></div>
                          <span>Low Alert</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-3 h-3 rounded bg-cyan-500"></div>
                          <span>No Alert</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Node Details Panel */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="w-5 h-5" />
                Node Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedNode ? (
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-lg">{selectedNode.name}</h4>
                    <p className="text-sm text-muted-foreground">{selectedNode.rack}</p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Status:</span>
                      <Badge variant="outline" className="capitalize">
                        {selectedNode.status}
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm flex items-center gap-1">
                        <Thermometer className="w-4 h-4" />
                        Temperature:
                      </span>
                      <span className={`text-sm font-medium ${selectedNode.temperature > 70 ? 'text-red-600' : selectedNode.temperature > 60 ? 'text-yellow-600' : 'text-green-600'}`}>
                        {selectedNode.temperature.toFixed(1)}°C
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm flex items-center gap-1">
                        <Cpu className="w-4 h-4" />
                        CPU Usage:
                      </span>
                      <span className="text-sm font-medium">
                        {selectedNode.cpuUsage.toFixed(1)}%
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm flex items-center gap-1">
                        <MemoryStick className="w-4 h-4" />
                        Memory Usage:
                      </span>
                      <span className="text-sm font-medium">
                        {selectedNode.memoryUsage.toFixed(1)}%
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm flex items-center gap-1">
                        <Lightning className="w-4 h-4" />
                        Power:
                      </span>
                      <span className="text-sm font-medium">
                        {selectedNode.powerConsumption.toFixed(0)}W
                      </span>
                    </div>

                    {selectedNode.alertLevel !== 'none' && (
                      <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                        <div className="flex items-center gap-2 text-red-700">
                          <AlertTriangle className="w-4 h-4" />
                          <span className="text-sm font-medium capitalize">
                            {selectedNode.alertLevel} Alert
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() => setSelectedNode(null)}
                  >
                    <ZoomIn className="w-4 h-4 mr-2" />
                    View Details
                  </Button>
                </div>
              ) : (
                <div className="text-center text-muted-foreground">
                  <Server className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">Click on a node in the heat map to view details</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}