import React, { useState } from 'react';
import { KnowledgeNode, MetallicGlowTheme } from '../types';
import { KNOWLEDGE_NODES_DATA } from '../data/paperContent';
import { Network, Info, Shield, Database, Cpu, Lock, Layers } from 'lucide-react';

interface InteractiveKnowledgeGraphProps {
  currentTheme: MetallicGlowTheme;
  onSelectNodeForCaseModal?: (nodeId: string) => void;
}

export const InteractiveKnowledgeGraph: React.FC<InteractiveKnowledgeGraphProps> = ({
  currentTheme,
  onSelectNodeForCaseModal,
}) => {
  const [nodes] = useState<KnowledgeNode[]>(KNOWLEDGE_NODES_DATA);
  const [selectedNode, setSelectedNode] = useState<KnowledgeNode | null>(KNOWLEDGE_NODES_DATA[0]);
  const [filterPillar, setFilterPillar] = useState<string>('ALL');

  const filteredNodes = filterPillar === 'ALL' ? nodes : nodes.filter((n) => n.pillar === filterPillar);

  const getPillarIcon = (pillar: string) => {
    switch (pillar) {
      case 'Warehouse':
        return <Database className="w-4 h-4 text-amber-400" />;
      case 'Think Tank':
        return <Network className="w-4 h-4 text-slate-300" />;
      case 'Eureka':
        return <Cpu className="w-4 h-4 text-orange-400" />;
      case 'Trusted Orbits':
        return <Lock className="w-4 h-4 text-emerald-400" />;
      default:
        return <Shield className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="w-full glass-panel rounded-2xl p-6 border border-slate-800 shadow-xl relative overflow-hidden">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300">
              <Network className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold font-heading text-white">
              Global Institutional Knowledge Graph
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono-tech">
            Dynamic Node Network :: Warehouse → Think Tank → Eureka → Trusted Orbits
          </p>
        </div>

        {/* Pillar Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono-tech">
          {['ALL', 'Warehouse', 'Think Tank', 'Eureka', 'Trusted Orbits'].map((p) => (
            <button
              key={p}
              onClick={() => setFilterPillar(p)}
              className={`px-3 py-1.5 rounded-lg border transition-all ${
                filterPillar === p
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/50 shadow-md font-bold'
                  : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Interactive Canvas + Detail Panel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* SVG Node Graph Canvas */}
        <div className="lg:col-span-2 relative bg-slate-950/90 rounded-xl border border-slate-800/80 p-4 min-h-[420px] flex items-center justify-center overflow-hidden">
          <svg className="w-full h-[400px]" viewBox="0 0 850 580">
            <defs>
              <linearGradient id="goldGlowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#B87333" stopOpacity="0.4" />
              </linearGradient>
              <radialGradient id="nodeGlow">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#1E293B" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Connection Lines */}
            {filteredNodes.map((node) =>
              node.connections.map((targetId) => {
                const targetNode = nodes.find((n) => n.id === targetId);
                if (!targetNode) return null;

                const isConnected = selectedNode?.id === node.id || selectedNode?.id === targetId;

                return (
                  <line
                    key={`${node.id}-${targetId}`}
                    x1={node.x}
                    y1={node.y}
                    x2={targetNode.x}
                    y2={targetNode.y}
                    stroke={isConnected ? '#F59E0B' : '#334155'}
                    strokeWidth={isConnected ? 2.5 : 1}
                    strokeDasharray={isConnected ? '6,4' : 'none'}
                    className="transition-all duration-300"
                    opacity={isConnected ? 0.9 : 0.4}
                  />
                );
              })
            )}

            {/* Render Nodes */}
            {filteredNodes.map((node) => {
              const isSelected = selectedNode?.id === node.id;

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={() => setSelectedNode(node)}
                  className="cursor-pointer group"
                >
                  {/* Selected Glow Ring */}
                  {isSelected && (
                    <circle
                      r={node.radius + 12}
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="2"
                      className="animate-ping opacity-40"
                    />
                  )}

                  <circle
                    r={node.radius + 6}
                    fill="url(#nodeGlow)"
                    opacity={isSelected ? 0.8 : 0.3}
                  />

                  <circle
                    r={node.radius}
                    fill={node.color}
                    stroke={isSelected ? '#FFFFFF' : 'rgba(255,255,255,0.3)'}
                    strokeWidth={isSelected ? 3 : 1.5}
                    className="transition-all duration-300 hover:scale-125"
                  />

                  {/* Node Label */}
                  <text
                    y={node.radius + 16}
                    textAnchor="middle"
                    fill={isSelected ? '#FDE68A' : '#94A3B8'}
                    fontSize="11"
                    fontFamily="Space Grotesk, monospace"
                    fontWeight={isSelected ? 'bold' : 'normal'}
                    className="pointer-events-none select-none transition-all"
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Graph Legend */}
          <div className="absolute bottom-3 left-3 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-800 text-[11px] font-mono-tech text-slate-400 flex items-center gap-3">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span> Warehouse</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-slate-300"></span> Think Tank</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-orange-400"></span> Eureka</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span> Trusted Orbits</span>
          </div>
        </div>

        {/* Selected Node Detail Pane */}
        <div className="bg-slate-900/80 rounded-xl border border-slate-800 p-5 flex flex-col justify-between">
          {selectedNode ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  {getPillarIcon(selectedNode.pillar)}
                  <span className="text-xs font-mono-tech uppercase text-amber-300 tracking-wider">
                    {selectedNode.pillar}
                  </span>
                </div>
                <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                  Node ID: {selectedNode.id}
                </span>
              </div>

              <div>
                <h3 className="text-lg font-bold font-heading text-white">{selectedNode.label}</h3>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  {selectedNode.description}
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <span className="text-xs font-mono-tech text-slate-400">Connected Interoperability Links:</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedNode.connections.map((cId) => {
                    const cNode = nodes.find((n) => n.id === cId);
                    return (
                      <span
                        key={cId}
                        onClick={() => cNode && setSelectedNode(cNode)}
                        className="px-2.5 py-1 rounded bg-slate-800/90 hover:bg-amber-500/20 text-slate-300 hover:text-amber-200 border border-slate-700 hover:border-amber-500/40 text-xs font-mono-tech cursor-pointer transition-all"
                      >
                        → {cNode?.label || cId}
                      </span>
                    );
                  })}
                </div>
              </div>

              {selectedNode.id === 'cases-pip' && onSelectNodeForCaseModal && (
                <button
                  onClick={() => onSelectNodeForCaseModal('cases-pip')}
                  className="w-full mt-4 py-2 text-xs font-mono-tech font-bold rounded-lg bg-gradient-to-r from-amber-500/30 to-orange-500/30 border border-amber-400/50 text-amber-200 hover:border-amber-400 transition-all flex items-center justify-center gap-2"
                >
                  <Layers className="w-4 h-4 text-amber-300" />
                  <span>Launch Screen-in-Screen Cases (900x1200)</span>
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-500 text-xs text-center p-6">
              <Info className="w-8 h-8 text-slate-600 mb-2" />
              <p>Click any node in the Knowledge Graph to inspect its institutional metadata.</p>
            </div>
          )}

          <div className="pt-4 mt-4 border-t border-slate-800/80 text-[11px] font-mono-tech text-slate-500 flex items-center justify-between">
            <span>Graph Format: RDF / DCAT-AP</span>
            <span>Status: Verified</span>
          </div>
        </div>

      </div>
    </div>
  );
};
