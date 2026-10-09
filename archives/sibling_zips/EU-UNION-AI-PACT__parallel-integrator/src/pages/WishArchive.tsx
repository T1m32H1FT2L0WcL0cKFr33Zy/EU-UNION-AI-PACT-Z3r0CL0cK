import React from 'react';
import { useWishArchive } from '@/hooks/useHcosData';
import { Heart, ShieldAlert, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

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
  hidden: { opacity: 0, x: -20 },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: { type: 'spring', stiffness: 100, damping: 15 }
  },
};

export default function WishArchive() {
  const { data: wishes, isLoading, updateStatus } = useWishArchive();

  const getPriorityColor = (priority: number) => {
    if (priority >= 3) return 'text-destructive border-destructive/50';
    if (priority === 2) return 'text-accent border-accent/50';
    return 'text-primary border-primary/50';
  };

  return (
    <motion.div 
      className="space-y-6"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.header variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tighter text-accent uppercase flex items-center gap-3">
            Strategic Aspirations
            <Sparkles className="h-6 w-6 text-accent animate-pulse" />
          </h1>
          <p className="text-muted-foreground font-mono text-xs">THE WISH ARCHIVE // HIGH-PRIORITY DESIRES & LONG-TERM GOALS</p>
        </div>
        <Heart className="h-10 w-10 text-accent fill-accent/20 animate-pulse" />
      </motion.header>

      <div className="grid gap-4">
        {isLoading ? (
          Array(3).fill(0).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-none border border-accent/20 bg-accent/5" />
          ))
        ) : (
          wishes?.map((wish) => (
            <motion.div 
              key={wish.id} 
              variants={itemVariants}
              whileHover={{ scale: 1.01, x: 10 }}
              className="p-5 rounded-none border border-accent/10 bg-black/60 backdrop-blur-xl hover:border-accent/30 transition-all flex items-start justify-between group neon-border-pink"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <h3 className="font-bold text-lg group-hover:text-accent transition-colors font-mono tracking-tight uppercase">{wish.title}</h3>
                  <span className={`text-[8px] uppercase px-2 py-0.5 rounded-none border font-mono ${getPriorityColor(wish.priority)}`}>
                    PRIORITY_P{wish.priority}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground max-w-2xl font-mono leading-relaxed">{wish.description}</p>
                <div className="pt-2 flex items-center gap-4 text-[8px] font-mono uppercase text-muted-foreground">
                  <span className="flex items-center gap-1"><div className="h-1 w-1 bg-accent" /> ID: {wish.id.slice(0, 8)}</span>
                  <span className="flex items-center gap-1"><div className="h-1 w-1 bg-accent" /> STATUS: {wish.status}</span>
                  <span className="flex items-center gap-1"><div className="h-1 w-1 bg-accent" /> TARGET_LOCK: CALIBRATED</span>
                </div>
              </div>

              <div className="flex flex-col gap-4 items-end">
                {wish.status === 'pending' && (
                  <button 
                    onClick={() => updateStatus.mutate({ id: wish.id, status: 'completed' })}
                    className="px-4 py-2 rounded-none border border-accent/30 text-accent hover:bg-accent hover:text-black transition-all text-[10px] font-bold uppercase tracking-widest bg-accent/5"
                  >
                    Fulfill Aspiration
                  </button>
                )}
                <div className="flex items-center gap-2">
                  <ShieldAlert className="text-muted-foreground/30 hover:text-destructive cursor-pointer transition-colors" size={14} />
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
}