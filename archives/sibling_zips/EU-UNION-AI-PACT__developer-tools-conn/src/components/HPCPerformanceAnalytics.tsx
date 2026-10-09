import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import {
  TrendUp,
  TrendDown,
  Activity,
  Zap,
  Thermometer,
  Download,
  Clock,
  Gauge,
  ChartLine
} from '@phosphor-icons/react';

interface PerformanceDataPoint {
  timestamp: string;
  cpuUtilization: number;
  memoryUtilization: number;
  powerConsumption: number;
  temperature: number;
  networkThroughput: number;
  jobThroughput: number;
}

interface ClusterTrend {
  metric: string;
  value: number;
  change: number;
  trend: 'up' | 'down' | 'stable';
  unit: string;
  status: 'good' | 'warning' | 'critical';
}

// Generate mock performance data
const generatePerformanceData = (hours: number): PerformanceDataPoint[] => {
  const data: PerformanceDataPoint[] = [];
  const now = new Date();
  
  for (let i = hours; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 60 * 60 * 1000);
    const baseLoad = 60 + Math.sin(i / 3) * 20; // Simulate daily patterns
    
    data.push({
      timestamp: timestamp.toISOString(),
      cpuUtilization: Math.max(0, Math.min(100, baseLoad + (Math.random() - 0.5) * 20)),
      memoryUtilization: Math.max(0, Math.min(100, baseLoad + (Math.random() - 0.5) * 15)),
      powerConsumption: 1.5 + (baseLoad / 100) * 2 + (Math.random() - 0.5) * 0.5,
      temperature: 35 + (baseLoad / 100) * 25 + (Math.random() - 0.5) * 10,
      networkThroughput: baseLoad * 0.8 + (Math.random() - 0.5) * 30,
      jobThroughput: Math.floor(baseLoad * 0.5 + (Math.random() - 0.5) * 20)
    });
  }
  
  return data;
};

const generateTrends = (): ClusterTrend[] => {
  return [
    {
      metric: 'Average CPU Utilization',
      value: 73.4,
      change: 2.3,
      trend: 'up',
      unit: '%',
      status: 'good'
    },
    {
      metric: 'Memory Efficiency',
      value: 85.2,
      change: -1.1,
      trend: 'down',
      unit: '%',
      status: 'warning'
    },
    {
      metric: 'Power Consumption',
      value: 2.34,
      change: 0.12,
      trend: 'up',
      unit: 'MW',
      status: 'good'
    },
    {
      metric: 'Average Temperature',
      value: 42.8,
      change: -0.8,
      trend: 'down',
      unit: '°C',
      status: 'good'
    },
    {
      metric: 'Job Throughput',
      value: 1247,
      change: 34,
      trend: 'up',
      unit: '/hour',
      status: 'good'
    },
    {
      metric: 'Network Utilization',
      value: 67.9,
      change: 5.2,
      trend: 'up',
      unit: '%',
      status: 'warning'
    }
  ];
};

// Simple line chart component
const MiniChart: React.FC<{ data: number[]; color: string; label: string }> = ({ data, color, label }) => {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  
  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * 100;
    const y = 100 - ((value - min) / range) * 100;
    return `${x},${y}`;
  }).join(' ');
  
  return (
    <div className="relative h-16 w-full">
      <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2"
          points={points}
          className="opacity-80"
        />
        <defs>
          <linearGradient id={`gradient-${label}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <polygon
          fill={`url(#gradient-${label})`}
          points={`0,100 ${points} 100,100`}
        />
      </svg>
    </div>
  );
};

export function HPCPerformanceAnalytics() {
  const [timeRange, setTimeRange] = useState('24h');
  const [selectedMetric, setSelectedMetric] = useState('cpu');
  const [performanceData, setPerformanceData] = useState<PerformanceDataPoint[]>([]);
  const [trends, setTrends] = useState<ClusterTrend[]>(generateTrends());
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    const hours = timeRange === '1h' ? 1 : timeRange === '6h' ? 6 : timeRange === '24h' ? 24 : 168;
    setPerformanceData(generatePerformanceData(hours));
  }, [timeRange]);

  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      const hours = timeRange === '1h' ? 1 : timeRange === '6h' ? 6 : timeRange === '24h' ? 24 : 168;
      setPerformanceData(generatePerformanceData(hours));
      setTrends(generateTrends());
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, [autoRefresh, timeRange]);

  const getMetricData = (metric: string): number[] => {
    switch (metric) {
      case 'cpu': return performanceData.map(d => d.cpuUtilization);
      case 'memory': return performanceData.map(d => d.memoryUtilization);
      case 'power': return performanceData.map(d => d.powerConsumption);
      case 'temperature': return performanceData.map(d => d.temperature);
      case 'network': return performanceData.map(d => d.networkThroughput);
      case 'jobs': return performanceData.map(d => d.jobThroughput);
      default: return [];
    }
  };

  const getMetricColor = (metric: string): string => {
    switch (metric) {
      case 'cpu': return '#3b82f6';
      case 'memory': return '#10b981';
      case 'power': return '#f59e0b';
      case 'temperature': return '#ef4444';
      case 'network': return '#8b5cf6';
      case 'jobs': return '#06b6d4';
      default: return '#6b7280';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return TrendUp;
      case 'down': return TrendDown;
      default: return Activity;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'critical': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const currentData = performanceData[performanceData.length - 1];

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Performance Analytics</h2>
          <p className="text-muted-foreground">Historical performance trends and cluster efficiency metrics</p>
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
            <Activity className="w-4 h-4 mr-2" />
            {autoRefresh ? 'Live' : 'Paused'}
          </Button>
        </div>
      </div>

      {/* Key Performance Trends */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {trends.map((trend, index) => {
          const TrendIcon = getTrendIcon(trend.trend);
          return (
            <motion.div
              key={trend.metric}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-muted-foreground mb-1">
                        {trend.metric}
                      </p>
                      <div className="flex items-baseline gap-2">
                        <p className="text-2xl font-bold">
                          {trend.value}{trend.unit}
                        </p>
                        <div className={`flex items-center gap-1 text-sm ${trend.change > 0 ? 'text-green-600' : trend.change < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                          <TrendIcon className="w-4 h-4" />
                          <span>{Math.abs(trend.change)}{trend.unit}</span>
                        </div>
                      </div>
                    </div>
                    <Badge variant="outline" className={getStatusColor(trend.status)}>
                      {trend.status}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Performance Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Main Performance Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ChartLine className="w-5 h-5" />
                Performance Trends
              </div>
              <Select value={selectedMetric} onValueChange={setSelectedMetric}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cpu">CPU Utilization</SelectItem>
                  <SelectItem value="memory">Memory Utilization</SelectItem>
                  <SelectItem value="power">Power Consumption</SelectItem>
                  <SelectItem value="temperature">Temperature</SelectItem>
                  <SelectItem value="network">Network Throughput</SelectItem>
                  <SelectItem value="jobs">Job Throughput</SelectItem>
                </SelectContent>
              </Select>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <MiniChart 
                data={getMetricData(selectedMetric)} 
                color={getMetricColor(selectedMetric)}
                label={selectedMetric}
              />
            </div>
            <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
              <span>
                {timeRange === '1h' ? '1 hour ago' : 
                 timeRange === '6h' ? '6 hours ago' : 
                 timeRange === '24h' ? '24 hours ago' : '7 days ago'}
              </span>
              <span>Now</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current Performance Snapshot */}
      {currentData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gauge className="w-5 h-5" />
              Current Performance Snapshot
              <Badge variant="outline" className="ml-2">
                <Clock className="w-3 h-3 mr-1" />
                Live
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <Activity className="w-8 h-8 text-blue-500" />
                </div>
                <div className="text-2xl font-bold text-blue-600">
                  {currentData.cpuUtilization.toFixed(1)}%
                </div>
                <div className="text-sm text-muted-foreground">CPU Usage</div>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <Activity className="w-8 h-8 text-green-500" />
                </div>
                <div className="text-2xl font-bold text-green-600">
                  {currentData.memoryUtilization.toFixed(1)}%
                </div>
                <div className="text-sm text-muted-foreground">Memory Usage</div>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <Zap className="w-8 h-8 text-yellow-500" />
                </div>
                <div className="text-2xl font-bold text-yellow-600">
                  {currentData.powerConsumption.toFixed(2)} MW
                </div>
                <div className="text-sm text-muted-foreground">Power Draw</div>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <Thermometer className="w-8 h-8 text-red-500" />
                </div>
                <div className="text-2xl font-bold text-red-600">
                  {currentData.temperature.toFixed(1)}°C
                </div>
                <div className="text-sm text-muted-foreground">Avg Temp</div>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <Download className="w-8 h-8 text-purple-500" />
                </div>
                <div className="text-2xl font-bold text-purple-600">
                  {currentData.networkThroughput.toFixed(1)}%
                </div>
                <div className="text-sm text-muted-foreground">Network I/O</div>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <Activity className="w-8 h-8 text-cyan-500" />
                </div>
                <div className="text-2xl font-bold text-cyan-600">
                  {currentData.jobThroughput}
                </div>
                <div className="text-sm text-muted-foreground">Jobs/Hour</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Performance Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendUp className="w-5 h-5" />
            Performance Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
              <div>
                <h4 className="font-medium text-blue-900">Optimize Memory Usage</h4>
                <p className="text-sm text-blue-700">
                  Memory utilization is trending upward. Consider implementing memory cleanup policies for completed jobs.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
              <div>
                <h4 className="font-medium text-green-900">CPU Performance Good</h4>
                <p className="text-sm text-green-700">
                  CPU utilization is within optimal range. Current workload distribution is efficient.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
              <div>
                <h4 className="font-medium text-yellow-900">Monitor Network Traffic</h4>
                <p className="text-sm text-yellow-700">
                  Network utilization has increased 5.2% over the past period. Monitor for potential bottlenecks.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}