import React from 'react';
import { useMatrixNodes } from '@/hooks/useHcosData';
import { Globe, Crosshair } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup
} from "react-simple-maps";

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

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
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { type: 'spring', stiffness: 100, damping: 15 }
  },
};

export default function MatrixView() {
  const { data: nodes, isLoading } = useMatrixNodes();

  return (
    <motion.div 
      className="space-y-6 h-full flex flex-col"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.header variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tighter text-primary uppercase flex items-center gap-3">
            Global Command Matrix
            <Crosshair className="h-6 w-6 text-primary animate-pulse" />
          </h1>
          <p className="text-muted-foreground font-mono text-xs">REAL-TIME GEOSPATIAL NODE DISTRIBUTION // ACTIVE PROTOCOLS</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-mono text-primary/60 uppercase">System Frequency</p>
          <p className="text-lg font-bold font-mono text-primary">2.48 THz</p>
        </div>
      </motion.header>

      <motion.div 
        variants={itemVariants}
        className="flex-1 min-h-[500px] rounded-none border border-primary/20 bg-black/60 backdrop-blur-xl relative overflow-hidden neon-border-green"
      >
        <ComposableMap projection="geoMercator" projectionConfig={{ scale: 150 }}>
          <ZoomableGroup center={[0, 20]} zoom={1}>
            <Geographies geography={geoUrl}>
              {({ geographies }) =>
                geographies.map((geo) => (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill="rgba(0, 255, 142, 0.05)"
                    stroke="rgba(0, 255, 142, 0.2)"
                    strokeWidth={0.5}
                    style={{
                      default: { outline: "none" },
                      hover: { fill: "rgba(0, 255, 142, 0.1)", outline: "none" },
                      pressed: { outline: "none" },
                    }}
                  />
                ))
              }
            </Geographies>
            {nodes?.map((node) => (
              <Marker key={node.id} coordinates={[node.lng, node.lat]}>
                <motion.circle
                  r={4}
                  fill="hsl(var(--primary))"
                  stroke="#fff"
                  strokeWidth={2}
                  initial={{ scale: 0 }}
                  animate={{ scale: [1, 1.5, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                />
                <text
                  textAnchor="middle"
                  y={-12}
                  style={{ fontFamily: "monospace", fill: "hsl(var(--primary))", fontSize: "8px", fontWeight: "bold" }}
                >
                  {node.name}
                </text>
              </Marker>
            ))}
          </ZoomableGroup>
        </ComposableMap>

        {/* Map Overlays */}
        <div className="absolute top-4 left-4 p-3 bg-black/80 border border-primary/20 font-mono text-[10px] space-y-1">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            <span className="text-primary">ACTIVE NODE CONNECTION</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-secondary" />
            <span className="text-secondary">STANDBY MATRIX</span>
          </div>
        </div>

        <div className="absolute bottom-4 right-4 text-[10px] font-mono text-primary/40">
          COORDS: SCANNED // TARGETING: CALIBRATED
        </div>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-4">
        {isLoading ? (
          Array(4).fill(0).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-none border border-primary/20 bg-primary/5" />
          ))
        ) : (
          nodes?.slice(0, 4).map((node) => (
            <motion.div 
              key={node.id} 
              variants={itemVariants}
              whileHover={{ scale: 1.02 }}
              className="p-3 rounded-none border border-primary/20 bg-black/40 backdrop-blur-sm hover:border-primary/50 transition-colors group cursor-crosshair"
            >
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-bold text-xs text-primary group-hover:glow-primary">{node.name}</h3>
                <span className="text-[8px] font-mono text-primary/60 uppercase">{node.status}</span>
              </div>
              <p className="text-[10px] text-muted-foreground uppercase">{node.type}</p>
              <div className="mt-2 flex items-center justify-between text-[8px] font-mono opacity-60">
                <span>LAT: {node.lat.toFixed(2)}</span>
                <span>LNG: {node.lng.toFixed(2)}</span>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
}
