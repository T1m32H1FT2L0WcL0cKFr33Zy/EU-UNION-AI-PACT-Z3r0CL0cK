import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip
} from "recharts";
import { Gauge, Zap, Activity, ShieldCheck, ArrowUpRight } from "lucide-react";
import { AuditRecord } from "../types";

interface CapitalFlowVelocityGaugeProps {
  audits: AuditRecord[];
  isLive: boolean;
}

export function CapitalFlowVelocityGauge({ audits, isLive }: CapitalFlowVelocityGaugeProps) {
  // Calculate flow velocity metrics based on audit records stream
  const velocityMetrics = useMemo(() => {
    if (!audits || audits.length === 0) {
      return {
        velocityPercentage: 45,
        flowRateBillionsPerSec: 12.4,
        recordsPerMin: 15,
        totalRecentVolume: 124.5,
        statusLabel: "STABLE",
        statusColor: "#00ffcc"
      };
    }

    // Sum volume of last 5 audits
    const recentAudits = audits.slice(0, 5);
    const sumVolume = recentAudits.reduce((acc, curr) => acc + (curr.amount || 0), 0);
    
    // Average amount per transaction
    const avgAmount = sumVolume / (recentAudits.length || 1);
    
    // Map average amount / activity to gauge percentage (scaled between 15% and 95%)
    let score = Math.min(Math.max((avgAmount / 60) * 100, 20), 96);
    if (!isLive) score = score * 0.4;

    let statusLabel = "MODERATE";
    let statusColor = "#bf953f"; // Gold

    if (score > 75) {
      statusLabel = "HIGH VELOCITY";
      statusColor = "#00ffff"; // Cyan
    } else if (score > 85) {
      statusLabel = "MAXIMUM THROUGHPUT";
      statusColor = "#fcf6ba"; // Bright Gold
    } else if (score < 35) {
      statusLabel = "LOW ACTIVITY";
      statusColor = "#10b981"; // Emerald
    }

    return {
      velocityPercentage: Math.round(score),
      flowRateBillionsPerSec: parseFloat((avgAmount * 0.28).toFixed(2)),
      recordsPerMin: isLive ? Math.round(score * 0.35 + 8) : 4,
      totalRecentVolume: parseFloat(sumVolume.toFixed(1)),
      statusLabel,
      statusColor
    };
  }, [audits, isLive]);

  // Recharts Gauge data mapping (0 to 100 range split into gauge value and remainder)
  const val = velocityMetrics.velocityPercentage;
  const gaugeData = [
    { name: "Current Velocity", value: val, color: velocityMetrics.statusColor },
    { name: "Remaining Capacity", value: 100 - val, color: "rgba(255, 255, 255, 0.07)" }
  ];

  return (
    <div 
      className="w-full glass-panel p-4 font-mono text-white relative overflow-hidden"
      id="capital-flow-velocity-gauge-card"
    >
      {/* Top Header */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-amber-900/30">
        <div className="flex items-center gap-2">
          <Gauge className="w-4 h-4 text-[#bf953f] animate-pulse" />
          <h3 className="text-xs uppercase font-bold tracking-widest text-[#fcf6ba]">
            Capital Flow Velocity Gauge
          </h3>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-950/40 border border-emerald-500/30 text-[9px] font-bold text-emerald-400">
          <span className={`w-1.5 h-1.5 rounded-full ${isLive ? "bg-emerald-400 animate-ping" : "bg-gray-500"}`} />
          <span>{isLive ? "LIVE ORACLE FEED" : "PAUSED"}</span>
        </div>
      </div>

      {/* Main Gauge Display with Recharts */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Recharts Semi-Circle Pie Chart Gauge */}
        <div className="md:col-span-6 relative flex flex-col items-center justify-center">
          <div className="h-36 w-full max-w-[240px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={gaugeData}
                  cx="50%"
                  cy="80%"
                  startAngle={180}
                  endAngle={0}
                  innerRadius="68%"
                  outerRadius="92%"
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  <Cell fill={velocityMetrics.statusColor} />
                  <Cell fill="rgba(255, 255, 255, 0.08)" />
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const item = payload[0];
                      return (
                        <div className="bg-black/95 border border-[#bf953f] p-1.5 rounded text-[9px] text-[#fcf6ba] shadow-lg">
                          <p className="font-bold">{item.name}</p>
                          <p className="text-white">{item.value}% Max Index</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Centered Gauge Indicator Readout */}
            <div className="absolute inset-0 flex flex-col items-center justify-end pb-1 pointer-events-none">
              <span className="text-2xl font-black font-mono tracking-tight" style={{ color: velocityMetrics.statusColor }}>
                {velocityMetrics.velocityPercentage}%
              </span>
              <span className="text-[8px] font-bold tracking-widest text-gray-400 uppercase">
                {velocityMetrics.statusLabel}
              </span>
            </div>
          </div>

          <div className="flex justify-between w-full max-w-[220px] text-[8px] text-gray-500 font-bold px-2 mt-[-6px]">
            <span>0% MIN</span>
            <span>50% NOMINAL</span>
            <span>100% MAX</span>
          </div>
        </div>

        {/* Real-time Rate Metrics & Stat Grid */}
        <div className="md:col-span-6 flex flex-col gap-2.5">
          <div className="p-2.5 rounded bg-zinc-950/70 border border-zinc-800 flex items-center justify-between">
            <div>
              <span className="text-[8px] uppercase tracking-wider text-gray-400 block font-bold">
                Throughput Velocity
              </span>
              <span className="text-sm font-black font-mono text-[#fcf6ba]">
                € {velocityMetrics.flowRateBillionsPerSec} Mrd. / Sek
              </span>
            </div>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="p-2 rounded bg-zinc-950/70 border border-zinc-800">
              <span className="text-[7.5px] uppercase tracking-wider text-gray-400 block font-bold">
                Audit Arrival Rate
              </span>
              <span className="text-xs font-black font-mono text-cyan-300">
                {velocityMetrics.recordsPerMin} Audit-Evt/min
              </span>
            </div>

            <div className="p-2 rounded bg-zinc-950/70 border border-zinc-800">
              <span className="text-[7.5px] uppercase tracking-wider text-gray-400 block font-bold">
                Dynamic Volume (5 TX)
              </span>
              <span className="text-xs font-black font-mono text-emerald-400">
                € {velocityMetrics.totalRecentVolume} Mrd.
              </span>
            </div>
          </div>

          {/* System Status Footprint */}
          <div className="flex items-center gap-1.5 text-[8.5px] text-gray-400 pt-1">
            <ShieldCheck className="w-3 h-3 text-[#bf953f]" />
            <span>HNOSS Cryptographic Stream Indexing Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}
