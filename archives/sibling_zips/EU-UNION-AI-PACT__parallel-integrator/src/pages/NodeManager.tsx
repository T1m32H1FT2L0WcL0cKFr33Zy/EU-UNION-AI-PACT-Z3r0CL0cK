import React from 'react';
import { useHpcCluster } from '@/hooks/useHcosData';
import { Cpu, Activity, HardDrive, Zap, Server } from 'lucide-react';
import { motion } from 'framer-motion';
import { Progress } from '@blinkdotnew/ui';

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
  hidden: { opacity: 0, scale: 0.95 },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: { type: 'spring', stiffness: 100, damping: 15 }
  },
};

export default function NodeManager() {
  const { data: cluster, isLoading } = useHpcCluster();

  return (
    <motion.div 
      className="space-y-6"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.header variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tighter text-secondary uppercase flex items-center gap-3">
            Cluster Management
            <Server className="h-6 w-6 text-secondary animate-pulse" />
          </h1>
          <p className="text-muted-foreground font-mono text-xs">HIGH-PERFORMANCE COMPUTING // NEURAL INJECTION NODES</p>
        </div>
        <div className="flex gap-4">
          <div className="text-right">
            <p className="text-[10px] font-mono text-secondary/60 uppercase">Total Nodes</p>
            <p className="text-lg font-bold font-mono text-secondary">{cluster?.length || 0}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-mono text-secondary/60 uppercase">Cluster Load</p>
            <p className="text-lg font-bold font-mono text-secondary">78.4%</p>
          </div>
        </div>
      </motion.header>

      <div className="grid gap-6">
        {isLoading ? (
          Array(3).fill(0).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-none border border-secondary/20 bg-secondary/5" />
          ))
        ) : (
          cluster?.map((node) => (
            <motion.div 
              key={node.id} 
              variants={itemVariants}
              whileHover={{ scale: 1.01 }}
              className="group relative overflow-hidden p-6 rounded-none border border-secondary/20 bg-black/60 backdrop-blur-xl neon-border-blue"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-secondary/10 rounded-none border border-secondary/30">
                    <Cpu className="text-secondary h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-xl tracking-tight text-foreground uppercase">{node.nodeName}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="flex h-2 w-2 rounded-full bg-secondary animate-pulse" />
                      <span className="text-[10px] font-mono uppercase text-secondary tracking-widest">
                        {node.status} // ID: {node.id.slice(0, 8)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right font-mono">
                  <p className="text-[10px] text-muted-foreground uppercase mb-1">Deployment Location</p>
                  <p className="text-sm font-bold text-secondary">{node.location || 'ORBITAL-STATION-01'}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <ResourceMeter 
                  label="CPU CORE" 
                  value={node.cpuUsage} 
                  icon={Activity} 
                  color="secondary" 
                />
                <ResourceMeter 
                  label="GPU FLUX" 
                  value={(node.gpuFlux / 1000) * 100} 
                  displayValue={`${node.gpuFlux} THz`}
                  icon={Zap} 
                  color="primary" 
                />
                <ResourceMeter 
                  label="RAM FLOW" 
                  value={(node.ramFlow / 128) * 100} 
                  displayValue={`${node.ramFlow} GB`}
                  icon={Server} 
                  color="secondary" 
                />
                <ResourceMeter 
                  label="STORAGE" 
                  value={(node.storageVault / 10) * 100} 
                  displayValue={`${node.storageVault} PB`}
                  icon={HardDrive} 
                  color="primary" 
                />
              </div>

              {/* Decorative side element */}
              <div className="absolute top-0 right-0 p-2 opacity-5">
                <Server size={120} />
              </div>
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
}

function ResourceMeter({ 
  label, 
  value, 
  displayValue, 
  icon: Icon, 
  color 
}: { 
  label: string; 
  value: number; 
  displayValue?: string;
  icon: any; 
  color: 'primary' | 'secondary' 
}) {
  const colorClass = color === 'primary' ? 'text-primary' : 'text-secondary';
  const bgClass = color === 'primary' ? 'bg-primary' : 'bg-secondary';
  
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className={`${colorClass} h-3 w-3`} />
          <span className="text-[10px] font-mono text-muted-foreground tracking-tighter">{label}</span>
        </div>
        <span className={`text-[10px] font-mono font-bold ${colorClass}`}>
          {displayValue || `${Math.round(value)}%`}
        </span>
      </div>
      <div className="h-1.5 w-full bg-white/5 relative overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(value, 100)}%` }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className={`h-full ${bgClass} shadow-[0_0_10px_rgba(0,255,142,0.5)]`} 
        />
      </div>
    </div>
  );
}