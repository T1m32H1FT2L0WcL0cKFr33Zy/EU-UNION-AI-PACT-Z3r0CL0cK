import React from 'react';
import { useHpcCluster, useMatrixNodes, useWishArchive, useHcosActions } from '@/hooks/useHcosData';
import { Activity, Shield, Terminal, Zap, BrainCircuit, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const chartData = Array.from({ length: 12 }, (_, i) => ({
  time: `${i}:00`,
  flux: Math.floor(Math.random() * 50) + 30,
  latency: Math.floor(Math.random() * 20) + 5,
}));

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, filter: 'blur(10px)' },
  visible: { 
    opacity: 1, 
    y: 0, 
    filter: 'blur(0px)',
    transition: { type: 'spring', stiffness: 100, damping: 15 }
  },
};

export default function Dashboard() {
  const { data: cluster } = useHpcCluster();
  const { data: nodes } = useMatrixNodes();
  const { data: wishes } = useWishArchive();
  const { initDemoData } = useHcosActions();

  const stats = [
    { label: 'Active Nodes', value: nodes?.length || 0, icon: Activity, borderClass: 'neon-border-green', color: 'text-primary' },
    { label: 'Cluster Load', value: '42%', icon: Zap, borderClass: 'neon-border-blue', color: 'text-secondary' },
    { label: 'Wish Queue', value: wishes?.length || 0, icon: Shield, borderClass: 'neon-border-pink', color: 'text-accent' },
    { label: 'System Uptime', value: '99.9%', icon: Terminal, borderClass: 'neon-border-green', color: 'text-primary' },
  ];

  return (
    <motion.div 
      className="space-y-8"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.header variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tighter uppercase italic flex items-center gap-3">
            System <span className="text-primary">Dashboard</span>
            <BrainCircuit className="h-8 w-8 text-primary neural-pulse" />
          </h1>
          <p className="text-muted-foreground font-mono">NEURAL INTERFACE CONNECTED // HCOS v1.0.42</p>
        </div>
        <div className="flex items-center gap-6">
          {(!nodes || nodes.length === 0) && (
            <button 
              onClick={() => initDemoData()}
              className="px-4 py-2 border border-primary text-primary hover:bg-primary hover:text-background transition-all font-mono text-xs flex items-center gap-2 neon-border-green"
            >
              <RefreshCw size={14} /> INITIALIZE SYSTEM
            </button>
          )}
          <div className="hidden md:block text-right">
            <p className="text-xs font-mono uppercase text-primary/60">Global Sync Status</p>
            <p className="text-lg font-bold font-mono text-primary">SYNCHRONIZED</p>
          </div>
        </div>
      </motion.header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <motion.div 
            key={stat.label} 
            variants={itemVariants}
            whileHover={{ scale: 1.05, translateY: -5 }}
            className={`p-6 rounded-none bg-black/40 backdrop-blur-xl relative overflow-hidden group ${stat.borderClass}`}
          >
            <div className="flex items-center justify-between mb-4">
              <stat.icon className={`${stat.color} h-6 w-6 group-hover:scale-110 transition-transform`} />
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">{stat.label}</span>
            </div>
            <p className="text-4xl font-black tracking-tighter font-mono">{stat.value}</p>
            <div className="absolute bottom-0 right-0 p-1 opacity-10">
              <stat.icon size={64} />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <motion.div variants={itemVariants} className="lg:col-span-2 p-6 rounded-none border border-primary/20 bg-black/60 backdrop-blur-xl neon-border-green h-[400px] flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold uppercase text-primary font-mono tracking-tighter">Neural Flux Status</h2>
            <div className="flex gap-4 text-[10px] font-mono">
              <div className="flex items-center gap-1"><div className="h-2 w-2 bg-primary" /> FLUX</div>
              <div className="flex items-center gap-1"><div className="h-2 w-2 bg-secondary" /> LATENCY</div>
            </div>
          </div>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorFlux" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis 
                  dataKey="time" 
                  stroke="rgba(255,255,255,0.2)" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(0,0,0,0.8)', 
                    borderColor: 'hsl(var(--primary))',
                    fontSize: '10px',
                    fontFamily: 'monospace'
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="flux" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorFlux)" 
                  animationDuration={2000}
                />
                <Area 
                  type="monotone" 
                  dataKey="latency" 
                  stroke="hsl(var(--secondary))" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorLatency)" 
                  animationDuration={2500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="p-6 rounded-none border border-primary/20 bg-black/60 backdrop-blur-xl neon-border-blue flex flex-col">
          <h2 className="text-xl font-bold uppercase mb-6 text-secondary font-mono tracking-tighter">Terminal Livefeed</h2>
          <div className="flex-1 space-y-3 font-mono text-[10px] text-muted-foreground overflow-hidden">
            <TerminalEntry status="OK" message="Secure socket layer initialized" time="14:02:11" />
            <TerminalEntry status="OK" message="Neural handshake complete" time="14:02:45" />
            <TerminalEntry status="INFO" message="Wish archive synced - 142 items" color="primary" time="14:03:01" />
            <TerminalEntry status="WARN" message="Node latency in sector 7G [34ms]" color="secondary" time="14:03:22" />
            <TerminalEntry status="OK" message="Packet injection successful" time="14:04:10" />
            <TerminalEntry status="OK" message="Global command matrix updated" time="14:04:45" />
            <TerminalEntry status="CRIT" message="Unauthorized access attempt [BLOCKED]" color="destructive" time="14:05:12" />
            <div className="h-1 w-1 bg-primary animate-pulse" />
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

function TerminalEntry({ status, message, color = 'muted', time }: { status: string; message: string; color?: string; time: string }) {
  const statusColor = {
    OK: 'text-primary',
    INFO: 'text-primary',
    WARN: 'text-secondary',
    CRIT: 'text-destructive',
  }[status] || 'text-muted-foreground';

  return (
    <div className="flex items-start gap-2 group">
      <span className="text-[8px] opacity-30 mt-0.5">{time}</span>
      <span className={`${statusColor} font-bold`}>[{status}]</span>
      <span className="group-hover:text-foreground transition-colors">{message}</span>
    </div>
  );
}