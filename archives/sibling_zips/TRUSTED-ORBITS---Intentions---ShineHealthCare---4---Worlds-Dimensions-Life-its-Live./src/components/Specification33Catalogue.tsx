import React, { useState } from 'react';
import { SPECIFICATIONS_33_DATA } from '../data/specification33Data';
import { Layers, Search, Check, Copy, Sparkles, Filter, Database, Palette, Eye, Activity } from 'lucide-react';

export const Specification33Catalogue: React.FC = () => {
  const categories = Object.keys(SPECIFICATIONS_33_DATA);
  const [selectedCategory, setSelectedCategory] = useState<string>(categories[0]);
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [copiedItem, setCopiedItem] = useState<string | null>(null);

  const currentItems = SPECIFICATIONS_33_DATA[selectedCategory] || [];
  const filteredItems = currentItems.filter(item =>
    item.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const handleCopy = (item: string) => {
    navigator.clipboard.writeText(`${item} [${selectedCategory}] - TRUSTED ORBITS Specification by Daniel Pohl`);
    setCopiedItem(item);
    setTimeout(() => setCopiedItem(null), 2000);
  };

  const getCategoryIcon = (cat: string) => {
    if (cat.includes('TABLES') || cat.includes('MAPPINGS')) return <Database className="w-4 h-4 text-amber-400" />;
    if (cat.includes('GRAPHS') || cat.includes('DIAGRAMS') || cat.includes('TREEMAPS')) return <Layers className="w-4 h-4 text-sky-400" />;
    if (cat.includes('DESIGN') || cat.includes('STYLES') || cat.includes('EFFECTS')) return <Palette className="w-4 h-4 text-purple-400" />;
    if (cat.includes('ANIMATIONS') || cat.includes('MOVEMENT')) return <Activity className="w-4 h-4 text-emerald-400" />;
    return <Sparkles className="w-4 h-4 text-amber-400" />;
  };

  return (
    <div className="w-full glass-panel rounded-2xl p-6 border border-slate-800 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300">
              <Sparkles className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold font-heading text-white">
              33× System Design & Architecture Specifications
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono-tech">
            14 Comprehensive Taxonomies × 33 Definitive Items (462 Formal Architectural Factors)
          </p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search specification items..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="pl-8 pr-3 py-1.5 text-xs bg-slate-900 border border-slate-700 rounded-lg text-slate-200 font-mono-tech focus:outline-none focus:border-amber-400"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none font-mono-tech text-xs">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-2 rounded-xl border flex items-center gap-1.5 whitespace-nowrap transition-all ${
                isSelected
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/50 shadow-md font-bold scale-[1.02]'
                  : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              {getCategoryIcon(cat)}
              <span>{cat}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-950 text-amber-400/80 border border-slate-700">
                33
              </span>
            </button>
          );
        })}
      </div>

      {/* Item Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {filteredItems.map((item, idx) => {
          const isCopied = copiedItem === item;
          return (
            <div
              key={item}
              onClick={() => handleCopy(item)}
              className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800/90 hover:border-amber-500/40 hover:bg-slate-850 transition-all cursor-pointer flex items-center justify-between group shadow-sm hover:shadow-md hover:shadow-amber-500/5"
            >
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-mono-tech font-bold text-amber-400/80 w-6 text-right">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-xs font-medium text-slate-200 group-hover:text-amber-200 transition-colors">
                  {item}
                </span>
              </div>

              <button
                className="opacity-40 group-hover:opacity-100 transition-opacity p-1 text-slate-400 hover:text-amber-300"
                title="Copy Specification"
              >
                {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          );
        })}
      </div>

      {/* Footer Info */}
      <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between text-xs font-mono-tech text-slate-400">
        <span>Active Category: <strong className="text-slate-200">{selectedCategory}</strong> ({filteredItems.length} of 33)</span>
        <span className="text-amber-300">Click any specification item to copy formal reference</span>
      </div>
    </div>
  );
};
