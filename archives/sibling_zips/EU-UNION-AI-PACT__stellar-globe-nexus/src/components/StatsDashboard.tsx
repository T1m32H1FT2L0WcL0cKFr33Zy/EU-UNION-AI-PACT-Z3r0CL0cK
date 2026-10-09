import { Card } from '@/components/ui/card';
import { X, TrendingUp, Activity, Globe2, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useMemo } from 'react';

interface StatsDashboardProps {
  onClose: () => void;
  timelineValue: number;
}

export function StatsDashboard({ onClose, timelineValue }: StatsDashboardProps) {
  // Generate mock real-time data based on timeline
  const activityData = useMemo(() => {
    return Array.from({ length: 24 }, (_, i) => ({
      hour: `${i}:00`,
      traffic: Math.floor(Math.random() * 1000 * (1 + timelineValue / 100)) + 200,
      connections: Math.floor(Math.random() * 500 * (1 + timelineValue / 100)) + 100,
    }));
  }, [timelineValue]);

  const topConnections = useMemo(() => [
    { from: 'New York', to: 'London', traffic: Math.floor(1250 * (1 + timelineValue / 100)), status: 'active' },
    { from: 'Tokyo', to: 'Singapore', traffic: Math.floor(980 * (1 + timelineValue / 100)), status: 'active' },
    { from: 'Dubai', to: 'Mumbai', traffic: Math.floor(875 * (1 + timelineValue / 100)), status: 'active' },
    { from: 'London', to: 'Paris', traffic: Math.floor(720 * (1 + timelineValue / 100)), status: 'warning' },
    { from: 'Sydney', to: 'Tokyo', traffic: Math.floor(650 * (1 + timelineValue / 100)), status: 'active' },
  ], [timelineValue]);

  const globalMetrics = useMemo(() => ({
    totalConnections: Math.floor(8247 * (1 + timelineValue / 100)),
    activeNodes: Math.floor(152 * (1 + timelineValue / 100)),
    dataFlow: (2.4 * (1 + timelineValue / 100)).toFixed(1),
    uptime: '99.9%',
  }), [timelineValue]);

  return (
    <div className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-sm overflow-y-auto">
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-primary">Network Dashboard</h2>
            <p className="text-muted-foreground">Real-time global network analytics</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="hover:bg-primary/10"
          >
            <X className="w-6 h-6" />
          </Button>
        </div>

        {/* Global Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/30 hover:border-primary/50 transition-all">
            <div className="flex items-center justify-between mb-2">
              <Globe2 className="w-5 h-5 text-primary" />
              <TrendingUp className="w-4 h-4 text-green-500" />
            </div>
            <div className="text-2xl font-bold text-primary">{globalMetrics.totalConnections.toLocaleString()}</div>
            <div className="text-sm text-muted-foreground">Total Connections</div>
          </Card>

          <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/30 hover:border-primary/50 transition-all">
            <div className="flex items-center justify-between mb-2">
              <Activity className="w-5 h-5 text-network" />
              <TrendingUp className="w-4 h-4 text-green-500" />
            </div>
            <div className="text-2xl font-bold text-primary">{globalMetrics.activeNodes}</div>
            <div className="text-sm text-muted-foreground">Active Nodes</div>
          </Card>

          <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/30 hover:border-primary/50 transition-all">
            <div className="flex items-center justify-between mb-2">
              <Zap className="w-5 h-5 text-primary" />
              <TrendingUp className="w-4 h-4 text-green-500" />
            </div>
            <div className="text-2xl font-bold text-primary">{globalMetrics.dataFlow} Gbps</div>
            <div className="text-sm text-muted-foreground">Data Throughput</div>
          </Card>

          <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/30 hover:border-primary/50 transition-all">
            <div className="flex items-center justify-between mb-2">
              <Activity className="w-5 h-5 text-green-500" />
              <div className="text-xs text-green-500 font-medium">HEALTHY</div>
            </div>
            <div className="text-2xl font-bold text-primary">{globalMetrics.uptime}</div>
            <div className="text-sm text-muted-foreground">Network Uptime</div>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/30">
            <h3 className="text-lg font-semibold text-foreground mb-4">Network Traffic (24h)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={activityData}>
                <defs>
                  <linearGradient id="colorTraffic" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="hour" 
                  stroke="hsl(var(--muted-foreground))"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="traffic" 
                  stroke="hsl(var(--primary))" 
                  fillOpacity={1} 
                  fill="url(#colorTraffic)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/30">
            <h3 className="text-lg font-semibold text-foreground mb-4">Active Connections (24h)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="hour" 
                  stroke="hsl(var(--muted-foreground))"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="connections" 
                  stroke="hsl(var(--network))" 
                  strokeWidth={2}
                  dot={{ fill: 'hsl(var(--network))' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Top Connections */}
        <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/30">
          <h3 className="text-lg font-semibold text-foreground mb-4">Busiest Routes</h3>
          <div className="space-y-3">
            {topConnections.map((conn, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-background/50 rounded-lg hover:bg-background/70 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="text-2xl font-bold text-muted-foreground">#{idx + 1}</div>
                  <div>
                    <div className="font-medium text-foreground">
                      {conn.from} → {conn.to}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {conn.traffic.toLocaleString()} Mbps
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${conn.status === 'active' ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`} />
                  <span className="text-xs text-muted-foreground capitalize">{conn.status}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
