import React, { useState } from 'react';
import { INFRASTRUCTURE_METRICS_DATA } from '../data/paperContent';
import { InfrastructureMetric } from '../types';
import { Cpu, Search, CheckCircle, Clock, ShieldCheck, Database, Landmark, Building2 } from 'lucide-react';

export const MetricsTable: React.FC = () => {
  const [search, setSearch] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const filteredMetrics = INFRASTRUCTURE_METRICS_DATA.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.providerOrLocation.toLowerCase().includes(search.toLowerCase()) ||
      m.capacityValue.toLowerCase().includes(search.toLowerCase());

    const matchesCategory = categoryFilter === 'ALL' || m.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'HPC Compute':
        return <Cpu className="w-4 h-4 text-orange-400" />;
      case 'Cloud Storage':
        return <Database className="w-4 h-4 text-sky-400" />;
      case 'Digital Asset':
        return <ShieldCheck className="w-4 h-4 text-emerald-400" />;
      case 'Financial Settlement':
        return <Landmark className="w-4 h-4 text-amber-400" />;
      case 'Heritage Twin':
        return <Building2 className="w-4 h-4 text-purple-400" />;
      default:
        return <CheckCircle className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="w-full glass-panel rounded-2xl p-6 border border-slate-800 shadow-xl space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300">
              <Cpu className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold font-heading text-white">
              HPC Compute, Cloud Storage & Asset Registries
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono-tech">
            Live Federated Capacity Matrix & Provenance Verification Registry
          </p>
        </div>

        {/* Search & Category Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter assets or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs bg-slate-900 border border-slate-700 rounded-lg text-slate-200 font-mono-tech focus:outline-none focus:border-amber-400"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-900 border border-slate-700 rounded-lg text-slate-200 font-mono-tech focus:outline-none focus:border-amber-400"
          >
            <option value="ALL">All Categories</option>
            <option value="HPC Compute">HPC Compute</option>
            <option value="Cloud Storage">Cloud Storage</option>
            <option value="Digital Asset">Digital Asset</option>
            <option value="Financial Settlement">Financial Settlement</option>
            <option value="Heritage Twin">Heritage Twin</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left border-collapse text-xs font-mono-tech">
          <thead>
            <tr className="bg-slate-900/90 text-slate-400 border-b border-slate-800">
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Resource / Infrastructure Name</th>
              <th className="py-3 px-4">Federated Location</th>
              <th className="py-3 px-4">Capacity / Metrics</th>
              <th className="py-3 px-4">Provenance Source</th>
              <th className="py-3 px-4 text-right">Freezy Wave</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 bg-slate-950/60">
            {filteredMetrics.map((m) => (
              <tr key={m.id} className="hover:bg-slate-900/60 transition-colors">
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-1.5">
                    {getCategoryIcon(m.category)}
                    <span className="font-semibold text-slate-200">{m.category}</span>
                  </div>
                </td>

                <td className="py-3.5 px-4 font-bold text-white">
                  {m.name}
                </td>

                <td className="py-3.5 px-4 text-slate-300">
                  {m.providerOrLocation}
                </td>

                <td className="py-3.5 px-4 text-amber-300 font-semibold">
                  {m.capacityValue}
                </td>

                <td className="py-3.5 px-4 text-slate-400">
                  {m.provenance}
                </td>

                <td className="py-3.5 px-4 text-right">
                  <span className="px-2 py-1 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30 text-[10px]">
                    {m.freezyTimestamp}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
};
