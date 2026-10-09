import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { ShoppingCart, Zap, Handshake, Shield, Search, Settings, Zap as Lightning, Volume2, Bell, Map } from 'lucide-react';
import { Link } from 'react-router-dom';

// ============================================================================
// RESONANCE LAYER (Klingel-Prinzip) - abgeschottet
// ============================================================================
interface ResonanceResult {
  frequency: number;
  digital_root: number;
  sephira: string;
  quality: string;
  gematria: number;
  weight: number;
  message_seed: string;
  timestamp: string;
}

const SOLFEGGIO_MAPPING: Record<number, [string, string]> = {
  174: ["Binah", "Verständnis / Form / Schutz"],
  285: ["Tiphareth", "Schönheit / Wachstum / Heilung"],
  396: ["Yesod", "Fundament / Befreiung"],
  417: ["Binah", "Reinigung / Transformation"],
  528: ["Tiphareth", "Liebe / Wunder / Harmonie"],
  639: ["Yesod", "Verbindung / Beziehung"],
  741: ["Binah", "Wahrheit / Ausdruck"],
  852: ["Tiphareth", "Spirituelle Ordnung / Intuition"],
  963: ["Kether", "Einheit / Krone"],
};

function digitalRoot(n: number): number {
  while (n > 9) {
    n = String(n).split('').reduce((sum, d) => sum + parseInt(d), 0);
  }
  return n;
}

function gematria(text: string): number {
  return text.split('').filter(c => /[a-z]/i.test(c))
    .reduce((sum, c) => sum + (c.toUpperCase().charCodeAt(0) - 64), 0);
}

function simpleHash(input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16).padStart(16, '0');
}

function computeResonance(frequency: number, context: string = ""): ResonanceResult | null {
  if (frequency <= 0) return null;

  const closest = Object.keys(SOLFEGGIO_MAPPING)
    .map(Number)
    .reduce((prev, curr) => Math.abs(curr - frequency) < Math.abs(prev - frequency) ? curr : prev);

  const [sephira, quality] = SOLFEGGIO_MAPPING[closest];
  const root = digitalRoot(Math.round(frequency));
  const gematryValue = gematria(sephira + context);

  const weight = Math.min(1.0, (closest / 1000) * (root / 9) * 1.15);

  const seedInput = `${closest}:${sephira}:${root}:${context}`;
  const messageHash = simpleHash(seedInput);

  return {
    frequency: closest,
    digital_root: root,
    sephira,
    quality,
    gematria: gematryValue,
    weight: Math.round(weight * 10000) / 10000,
    message_seed: messageHash.substring(0, 16),
    timestamp: new Date().toISOString().split('T')[1].split('.')[0],
  };
}

// ============================================================================
// COSMIC SEED GENERATOR
// ============================================================================
interface CosmicSeed {
  timestamp: string;
  entropy: number;
  resonanceFrequency: number;
  weight: number;
  sephira: string;
  messageSeed: string;
}

function generateCosmicSeed(resonanceLayer: ResonanceLayer): CosmicSeed {
  const now = new Date();
  const timeEntropy = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const randomEntropy = Math.random() * 999;
  const combinedEntropy = Math.round((timeEntropy + randomEntropy) % 999);

  // Map entropy to Solfeggio frequency
  const frequencies = [174, 285, 396, 417, 528, 639, 741, 852, 963];
  const frequency = frequencies[combinedEntropy % frequencies.length];

  const resonance = resonanceLayer.ring(frequency, "CosmicSeed");

  return {
    timestamp: now.toISOString(),
    entropy: combinedEntropy,
    resonanceFrequency: resonance?.frequency ?? frequency,
    weight: resonance?.weight ?? 0.5,
    sephira: resonance?.sephira ?? "Unknown",
    messageSeed: resonance?.message_seed ?? "",
  };
}

// ============================================================================
// IPO ASSET GENERATOR (Mosaik-Prinzip)
// ============================================================================
interface IPOAsset {
  id: string;
  name: string;
  type: string;
  sector: string;
  valuation: number;
  weight: number;
  status: string;
  resonance: number;
  layer: string;
}

function generateIPOAssets(seed: CosmicSeed, count: number = 5): IPOAsset[] {
  const sectors = ["Tech", "Finance", "Energy", "Healthcare", "Commerce"];
  const types = ["Startup", "Scale-up", "Enterprise", "Blockchain", "AI"];
  const layers = ["L1-Data", "L2-Network", "L3-Compute", "L4-Settlement"];

  const assets: IPOAsset[] = [];
  const seedValue = parseInt(seed.messageSeed, 16);

  for (let i = 0; i < count; i++) {
    const variation = (seedValue + i * 7) % 100;
    const sector = sectors[(seedValue + i) % sectors.length];
    const type = types[(seedValue + i * 3) % types.length];
    const layer = layers[i % layers.length];

    assets.push({
      id: `IPO-${seed.messageSeed}-${i}`,
      name: `${sector} ${type} ${i + 1}`,
      type,
      sector,
      valuation: 50 + variation * 20,
      weight: seed.weight * (1 + (variation % 10) / 10),
      status: "Active",
      resonance: seed.resonanceFrequency,
      layer,
    });
  }

  return assets;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export default function Index() {
  const [resonanceLayer] = useState(() => new ResonanceLayer());
  const [cosmicSeed, setCosmicSeed] = useState<CosmicSeed | null>(null);
  const [ipoAssets, setIpoAssets] = useState<IPOAsset[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<IPOAsset | null>(null);
  const [isRinging, setIsRinging] = useState(false);
  const [lastEcho, setLastEcho] = useState<ResonanceResult | null>(null);

  // 🔔 KLINGEL-BUTTON: Cosmic Seed triggern
  const handleRingBell = useCallback(async () => {
    setIsRinging(true);
    
    // Seed erzeugen
    const seed = generateCosmicSeed(resonanceLayer);
    setCosmicSeed(seed);

    // Echo speichern
    const echo = resonanceLayer.lastEcho();
    setLastEcho(echo);

    // IPO-Assets generieren (Mosaik-Prinzip)
    const assets = generateIPOAssets(seed);
    setIpoAssets(assets);

    setTimeout(() => setIsRinging(false), 500);
  }, [resonanceLayer]);

  useEffect(() => {
    // Automatischer erster Ring beim Mount
    handleRingBell();
  }, []);

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 text-white overflow-x-hidden">
      {/* Enhanced Starfield */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            radial-gradient(1px 1px at 10% 20%, rgba(255,255,255,0.8), transparent 1px),
            radial-gradient(1px 1px at 50% 50%, rgba(255,255,255,0.7), transparent 1px),
            radial-gradient(1px 1px at 80% 10%, rgba(255,255,255,0.6), transparent 1px),
            radial-gradient(2px 2px at 30% 70%, rgba(0,217,255,0.2), transparent 2px)
          `,
          backgroundSize: '200% 200%',
          animation: 'twinkle 8s ease-in-out infinite'
        }}></div>
      </div>

      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl"></div>
      </div>

      {/* CONTENT */}
      <div className="relative z-10 w-full">
        {/* HEADER */}
        <div className="text-center pt-12 px-4 mb-8">
          <h1 className="text-5xl font-black tracking-widest mb-2" style={{
            textShadow: '0 0 30px rgba(0,217,255,0.5)'
          }}>
            IPO MAPPING SYSTEM
          </h1>
          <p className="text-lg text-cyan-400">Powered by Cosmic Resonance & Klingel-Layer</p>
        </div>

        {/* SYSTEM STATUS PANEL */}
        <div className="max-w-7xl mx-auto px-4 mb-8">
          <div className="grid grid-cols-4 gap-4 mb-8">
            {/* Cosmic Seed Display */}
            <div className="border border-cyan-500/40 rounded-lg p-4 bg-slate-800/50">
              <p className="text-xs text-cyan-300 mb-2 font-bold">COSMIC SEED</p>
              {cosmicSeed ? (
                <div className="text-xs space-y-1 text-cyan-200/70">
                  <p>Entropy: {cosmicSeed.entropy}</p>
                  <p>Freq: {cosmicSeed.resonanceFrequency} Hz</p>
                  <p>Sephira: {cosmicSeed.sephira}</p>
                </div>
              ) : (
                <p className="text-xs text-gray-400">Initializing...</p>
              )}
            </div>

            {/* Resonance Weight */}
            <div className="border border-cyan-500/40 rounded-lg p-4 bg-slate-800/50">
              <p className="text-xs text-cyan-300 mb-2 font-bold">RESONANCE</p>
              <div className="text-2xl font-bold text-orange-400">
                {cosmicSeed ? Math.round(cosmicSeed.weight * 100) : 0}%
              </div>
              <p className="text-xs text-cyan-200/50 mt-1">Harmonic Alignment</p>
            </div>

            {/* Layer Status */}
            <div className="border border-cyan-500/40 rounded-lg p-4 bg-slate-800/50">
              <p className="text-xs text-cyan-300 mb-2 font-bold">LAYERS ACTIVE</p>
              <p className="text-xl font-bold text-cyan-400">{ipoAssets.length}</p>
              <p className="text-xs text-cyan-200/50 mt-1">Assets Deployed</p>
            </div>

            {/* Klingel Button */}
            <button
              onClick={handleRingBell}
              disabled={isRinging}
              className="border-2 border-orange-500/60 rounded-lg p-4 bg-gradient-to-br from-orange-900/30 to-slate-800/50 hover:border-orange-400 transition-all duration-300 group disabled:opacity-50 flex flex-col items-center justify-center"
              style={{
                boxShadow: isRinging ? '0 0 30px rgba(255,136,0,0.6)' : 'inset 0 0 20px rgba(0,217,255,0.05)'
              }}
            >
              <Bell className={`w-6 h-6 text-orange-400 mb-2 ${isRinging ? 'animate-bounce' : ''}`} />
              <p className="text-xs font-bold text-white text-center">
                {isRinging ? 'RINGING...' : 'RING BELL'}
              </p>
            </button>
          </div>

          {/* MAIN DASHBOARD */}
          <div className="border-2 border-cyan-500/70 rounded-2xl p-8 bg-slate-900/50 backdrop-blur relative overflow-hidden" style={{
            boxShadow: '0 0 40px rgba(0,217,255,0.3), inset 0 0 40px rgba(0,217,255,0.1)'
          }}>
            {/* Corner Glow */}
            {[
              'top-0 left-0 border-t-2 border-l-2 rounded-tl-lg',
              'top-0 right-0 border-t-2 border-r-2 rounded-tr-lg',
              'bottom-0 left-0 border-b-2 border-l-2 rounded-bl-lg',
              'bottom-0 right-0 border-b-2 border-r-2 rounded-br-lg'
            ].map((cls, i) => (
              <div
                key={i}
                className={`absolute w-12 h-12 border-cyan-500 ${cls}`}
                style={{ boxShadow: '0 0 20px rgba(0,217,255,0.5)' }}
              ></div>
            ))}

            {/* IPO ASSET GRID */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-cyan-300 mb-6 uppercase tracking-widest" style={{
                textShadow: '0 0 10px rgba(0,217,255,0.5)'
              }}>
                Generated IPO Assets (Mosaik Cluster)
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {ipoAssets.map((asset) => (
                  <div
                    key={asset.id}
                    onClick={() => setSelectedAsset(asset)}
                    className="border border-cyan-500/40 rounded-lg p-4 bg-slate-800/50 hover:bg-slate-800/70 cursor-pointer transition-all group"
                    style={{
                      opacity: selectedAsset?.id === asset.id ? 1 : 0.8,
                      borderColor: selectedAsset?.id === asset.id ? 'rgba(0,217,255,0.8)' : 'rgba(0,217,255,0.4)'
                    }}
                  >
                    <p className="text-xs text-cyan-300 font-bold mb-2">{asset.sector}</p>
                    <p className="text-sm font-bold text-white mb-3 truncate">{asset.name}</p>
                    <div className="space-y-1 text-xs text-cyan-200/70">
                      <p>Valuation: ${asset.valuation}M</p>
                      <p>Layer: {asset.layer}</p>
                      <p className="text-orange-400">Weight: {(asset.weight * 100).toFixed(1)}%</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* SELECTED ASSET DETAIL */}
            {selectedAsset && (
              <div className="border-t border-cyan-500/30 pt-8 mt-8">
                <h3 className="text-xl font-bold text-cyan-300 mb-4 uppercase">Selected Asset Detail</h3>
                <div className="grid grid-cols-4 gap-4">
                  <div className="border border-cyan-500/30 rounded-lg p-4 bg-slate-900/50">
                    <p className="text-xs text-cyan-300 mb-2">Name</p>
                    <p className="text-lg font-bold text-white">{selectedAsset.name}</p>
                  </div>
                  <div className="border border-cyan-500/30 rounded-lg p-4 bg-slate-900/50">
                    <p className="text-xs text-cyan-300 mb-2">Type</p>
                    <p className="text-lg font-bold text-orange-400">{selectedAsset.type}</p>
                  </div>
                  <div className="border border-cyan-500/30 rounded-lg p-4 bg-slate-900/50">
                    <p className="text-xs text-cyan-300 mb-2">Valuation</p>
                    <p className="text-lg font-bold text-cyan-400">${selectedAsset.valuation}M</p>
                  </div>
                  <div className="border border-cyan-500/30 rounded-lg p-4 bg-slate-900/50">
                    <p className="text-xs text-cyan-300 mb-2">Layer</p>
                    <p className="text-lg font-bold text-cyan-300">{selectedAsset.layer}</p>
                  </div>
                </div>
              </div>
            )}

            {/* RESONANCE ECHO */}
            {lastEcho && (
              <div className="border-t border-cyan-500/30 pt-8 mt-8">
                <h3 className="text-xl font-bold text-cyan-300 mb-4 uppercase">Last Resonance Echo</h3>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div className="border-l-2 border-cyan-500 pl-3">
                    <p className="text-cyan-300 font-bold">Sephira</p>
                    <p className="text-white">{lastEcho.sephira}</p>
                  </div>
                  <div className="border-l-2 border-orange-500 pl-3">
                    <p className="text-orange-300 font-bold">Digital Root</p>
                    <p className="text-white">{lastEcho.digital_root}</p>
                  </div>
                  <div className="border-l-2 border-cyan-500 pl-3">
                    <p className="text-cyan-300 font-bold">Message Seed</p>
                    <p className="text-white font-mono text-xs">{lastEcho.message_seed}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* MAPPING GRAPH LINK */}
        <div className="max-w-7xl mx-auto px-4 mb-12">
          <Link
            to="/mapping-graph"
            className="inline-flex items-center gap-3 px-6 py-3 border-2 border-cyan-500/60 rounded-lg bg-gradient-to-r from-cyan-900/30 to-slate-800/50 hover:border-cyan-400 hover:from-cyan-900/50 transition-all duration-300 group"
          >
            <Map className="w-5 h-5 text-cyan-400" />
            <span className="font-bold text-cyan-300 group-hover:text-cyan-200">View Cosmic Mapping Graph</span>
          </Link>
        </div>

        {/* FOOTER STATS */}
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Total Assets', value: ipoAssets.length, unit: 'deployed' },
              { label: 'Resonance Score', value: cosmicSeed ? Math.round(cosmicSeed.weight * 100) : 0, unit: '%' },
              { label: 'System Status', value: 'ACTIVE', unit: 'Running' },
            ].map((stat, i) => (
              <div key={i} className="border border-cyan-500/40 rounded-lg p-4 bg-slate-800/50 hover:bg-slate-800/70 transition-colors">
                <p className="text-xs text-cyan-300/70 mb-2 uppercase tracking-wider">{stat.label}</p>
                <p className="text-3xl font-bold text-cyan-400">{stat.value}</p>
                <p className="text-xs text-cyan-200/50">{stat.unit}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.8; }
        }
      `}</style>
    </div>
  );
}
