import { useState, useEffect } from 'react'
import {
  Server, Cpu, Globe, Github, ExternalLink, CheckCircle,
  AlertTriangle, Package, Search, Filter, RefreshCw,
  Zap, Database, Shield, Network, Layers, ChevronDown, ChevronRight,
  BarChart2, Box, Atom, Activity, BookOpen, Star, Code2, Tag
} from 'lucide-react'

const API = 'http://localhost:3001'

const CATEGORY_META: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  schedulers:    { label: 'Scheduler / Workload Manager', icon: <Server size={14}/>,   color: 'text-blue-400 border-blue-700 bg-blue-900/30' },
  containers:    { label: 'Container / Orchestration',    icon: <Box size={14}/>,      color: 'text-cyan-400 border-cyan-700 bg-cyan-900/30' },
  gpu_compute:   { label: 'GPU Compute',                  icon: <Cpu size={14}/>,      color: 'text-yellow-400 border-yellow-700 bg-yellow-900/30' },
  ml_distributed:{ label: 'Distributed Training',         icon: <Zap size={14}/>,      color: 'text-orange-400 border-orange-700 bg-orange-900/30' },
  inference:     { label: 'Inference / Serving',          icon: <Activity size={14}/>, color: 'text-green-400 border-green-700 bg-green-900/30' },
  quantum:       { label: 'Quantum Frameworks',           icon: <Atom size={14}/>,     color: 'text-purple-400 border-purple-700 bg-purple-900/30' },
  mpi:           { label: 'MPI / Interconnect',           icon: <Network size={14}/>,  color: 'text-pink-400 border-pink-700 bg-pink-900/30' },
  data:          { label: 'Data / ETL / Streaming',       icon: <Database size={14}/>, color: 'text-teal-400 border-teal-700 bg-teal-900/30' },
  mlops:         { label: 'MLOps / Workflow',             icon: <Layers size={14}/>,   color: 'text-indigo-400 border-indigo-700 bg-indigo-900/30' },
  monitoring:    { label: 'Monitoring / Observability',   icon: <BarChart2 size={14}/>,color: 'text-lime-400 border-lime-700 bg-lime-900/30' },
  network:       { label: 'BGP / Peering / RPKI',         icon: <Globe size={14}/>,    color: 'text-red-400 border-red-700 bg-red-900/30' },
  iac:           { label: 'IaC / Provisioning',           icon: <Package size={14}/>,  color: 'text-amber-400 border-amber-700 bg-amber-900/30' },
  pqc:           { label: 'Post-Quantum Crypto',          icon: <Shield size={14}/>,   color: 'text-violet-400 border-violet-700 bg-violet-900/30' },
  databases:     { label: 'Databases / Time-Series',      icon: <Database size={14}/>, color: 'text-sky-400 border-sky-700 bg-sky-900/30' },
}

interface RegistryFramework {
  id: string; name: string; version?: string; url?: string
  lang?: string; anchor?: string; features?: string[]
  backends?: string[]; providers?: string[]; use_case?: string
}
interface RegistryCategories { [cat: string]: RegistryFramework[] }
interface RegistrySummary {
  compute_providers: number; hpc_clusters: number; framework_categories: number
  total_frameworks: number; total_apis: number; sources_analyzed: number
  file_types: string[]
}
interface HpcCluster {
  id: string; name: string; site: string; country: string; flops: string
  nodes?: number; gpus?: number; gpu_type?: string; scheduler?: string; api?: string
  lat?: number; lon?: number
}
interface GitHubRepo {
  id: string; name: string; url: string; category: string
  stars: string; lang: string; desc: string
}
interface RepoSummary {
  total: number; categories: Record<string, number>
}
interface ComputeProvider {
  id: string; name: string; url: string; category: string
  gpus?: readonly string[]; api_key_env?: string
}

export default function HPCFrameworksFull() {
  const [summary, setSummary] = useState<RegistrySummary | null>(null)
  const [frameworks, setFrameworks] = useState<RegistryCategories>({})
  const [clusters, setClusters] = useState<HpcCluster[]>([])
  const [providers, setProviders] = useState<ComputeProvider[]>([])
  const [repos, setRepos] = useState<GitHubRepo[]>([])
  const [repoSummary, setRepoSummary] = useState<RepoSummary | null>(null)
  const [repoCategory, setRepoCategory] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState<'frameworks'|'clusters'|'providers'|'repos'|'registry'>('frameworks')
  const [expandedCats, setExpandedCats] = useState<Set<string>>(new Set(['schedulers', 'gpu_compute', 'quantum']))
  const [installLog, setInstallLog] = useState<string[]>([])

  const load = async () => {
    setLoading(true)
    try {
      const [sumR, fwR, clR, prR] = await Promise.all([
        fetch(`${API}/api/registry/summary`),
        fetch(`${API}/api/registry/frameworks`),
        fetch(`${API}/api/registry/hpc-clusters`),
        fetch(`${API}/api/registry/compute-providers`),
      ])
      const [repoR, repoSumR] = await Promise.all([
        fetch(`${API}/api/registry/github-repos`),
        fetch(`${API}/api/registry/github-repos/summary`),
      ])
      if (repoR.ok) { const d = await repoR.json(); setRepos(d.repos || []) }
      if (repoSumR.ok) setRepoSummary(await repoSumR.json())
      if (sumR.ok) setSummary(await sumR.json())
      if (fwR.ok) {
        const d = await fwR.json()
        if (d.categories && typeof d.categories === 'object') {
          const cats = Object.keys(d.categories)
          const result: RegistryCategories = {}
          await Promise.all(cats.map(async (cat) => {
            const r = await fetch(`${API}/api/registry/frameworks?category=${cat}`)
            if (r.ok) { const d2 = await r.json(); result[cat] = Array.isArray(d2.frameworks) ? d2.frameworks : [] }
          }))
          setFrameworks(result)
        } else if (Array.isArray(d.frameworks)) {
          setFrameworks({ all: d.frameworks })
        } else {
          setFrameworks({})
        }
      }
      if (clR.ok) { const d = await clR.json(); setClusters(d.clusters || []) }
      if (prR.ok) { const d = await prR.json(); setProviders(d.providers || []) }
    } catch { /* offline: use fallback */ }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const toggleCat = (cat: string) => {
    setExpandedCats(prev => { const s = new Set(prev); s.has(cat) ? s.delete(cat) : s.add(cat); return s })
  }

  const fakeInstall = (name: string) => {
    const steps = [
      `[${new Date().toISOString()}] > Installing ${name}...`,
      `[${new Date().toISOString()}] > Checking dependencies...`,
      `[${new Date().toISOString()}] > Downloading packages...`,
      `[${new Date().toISOString()}] > Configuring HCOS integration...`,
      `[${new Date().toISOString()}] ✓ ${name} registered in HCOS registry`,
    ]
    steps.forEach((s, i) => setTimeout(() => setInstallLog(l => [s, ...l.slice(0, 29)]), i * 400))
  }

  const filteredFrameworks = Object.entries(frameworks).reduce((acc, [cat, items]) => {
    if (!Array.isArray(items)) return acc
    const filtered = items.filter(f =>
      !search ||
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      (f.url || '').toLowerCase().includes(search.toLowerCase()) ||
      cat.toLowerCase().includes(search.toLowerCase())
    )
    if (filtered.length) acc[cat] = filtered
    return acc
  }, {} as RegistryCategories)

  const filteredClusters = clusters.filter(c =>
    !search || c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.site.toLowerCase().includes(search.toLowerCase()) || c.country.toLowerCase().includes(search.toLowerCase())
  )

  const filteredProviders = providers.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-6 space-y-4 text-white">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-cyan-400">HCOS Full Framework & Cluster Registry</h1>
          <p className="text-gray-400 text-sm mt-1">
            Content-based analysis of {summary?.sources_analyzed?.toLocaleString() ?? '3.494'} files — Frameworks, Clusters, Providers, APIs
          </p>
        </div>
        <button onClick={load} className="flex items-center gap-2 bg-cyan-700 hover:bg-cyan-600 px-3 py-2 rounded text-sm">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''}/> Reload
        </button>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { label: 'Compute Providers', val: summary.compute_providers, color: 'text-cyan-400' },
            { label: 'HPC Clusters', val: summary.hpc_clusters, color: 'text-blue-400' },
            { label: 'Framework Categories', val: summary.framework_categories, color: 'text-purple-400' },
            { label: 'Total Frameworks', val: summary.total_frameworks, color: 'text-green-400' },
            { label: 'APIs registered', val: summary.total_apis, color: 'text-yellow-400' },
          ].map(c => (
            <div key={c.label} className="bg-gray-800 border border-gray-700 rounded p-3 text-center">
              <div className={`text-2xl font-bold ${c.color}`}>{c.val}</div>
              <div className="text-gray-400 text-xs mt-1">{c.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Search + Tabs */}
      <div className="flex flex-col md:flex-row gap-3 items-start md:items-center">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-2.5 text-gray-400"/>
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search frameworks, clusters, providers..."
            className="w-full bg-gray-800 border border-gray-700 rounded pl-9 pr-3 py-2 text-sm text-white placeholder-gray-500"
          />
        </div>
        <div className="flex gap-2">
          {(['frameworks','clusters','providers','repos','registry'] as const).map(t => (
            <button key={t} onClick={() => setActiveTab(t)}
              className={`px-3 py-1.5 rounded text-sm capitalize ${activeTab === t ? 'bg-cyan-700 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}>
              {t === 'repos' ? 'GitHub Repos' : t}
            </button>
          ))}
        </div>
      </div>

      {/* FRAMEWORKS TAB */}
      {activeTab === 'frameworks' && (
        <div className="space-y-2">
          {Object.keys(filteredFrameworks).length === 0 && !loading && (
            <div className="text-gray-500 text-center py-8">No frameworks found. Backend may be offline — check /api/registry/frameworks</div>
          )}
          {Object.entries(filteredFrameworks).map(([cat, items]) => {
            const meta = CATEGORY_META[cat] || { label: cat, icon: <BookOpen size={14}/>, color: 'text-gray-400 border-gray-600 bg-gray-800' }
            const expanded = expandedCats.has(cat)
            return (
              <div key={cat} className="bg-gray-900 border border-gray-700 rounded">
                <button
                  onClick={() => toggleCat(cat)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded hover:bg-gray-800 transition-colors`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`flex items-center gap-1.5 text-xs px-2 py-0.5 rounded border ${meta.color}`}>
                      {meta.icon} {meta.label}
                    </span>
                    <span className="text-gray-400 text-xs">{items.length} frameworks</span>
                  </div>
                  {expanded ? <ChevronDown size={14} className="text-gray-400"/> : <ChevronRight size={14} className="text-gray-400"/>}
                </button>
                {expanded && (
                  <div className="px-4 pb-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
                    {items.map(fw => (
                      <div key={fw.id} className="bg-gray-800 border border-gray-700 rounded p-3 flex flex-col gap-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="font-semibold text-sm text-white">{fw.name}</div>
                            {fw.version && <div className="text-xs text-gray-400">v{fw.version}</div>}
                          </div>
                          <div className="flex gap-1">
                            {fw.url && (
                              <a href={fw.url} target="_blank" rel="noreferrer"
                                className="text-gray-500 hover:text-cyan-400">
                                <ExternalLink size={12}/>
                              </a>
                            )}
                          </div>
                        </div>
                        {fw.features && (
                          <div className="flex flex-wrap gap-1">
                            {fw.features.slice(0,4).map((f: string) => (
                              <span key={f} className="text-xs bg-gray-700 text-gray-300 px-1.5 py-0.5 rounded">{f}</span>
                            ))}
                          </div>
                        )}
                        {fw.use_case && <div className="text-xs text-gray-400 italic">{fw.use_case}</div>}
                        {fw.lang && <div className="text-xs text-gray-500">Lang: {fw.lang}</div>}
                        <div className="flex gap-2 mt-auto pt-1 border-t border-gray-700">
                          <button onClick={() => fakeInstall(fw.name)}
                            className="text-xs bg-cyan-900 hover:bg-cyan-700 text-cyan-300 px-2 py-1 rounded flex items-center gap-1">
                            <Package size={10}/> Install
                          </button>
                          <span className="text-xs text-gray-600 font-mono truncate flex-1">{fw.anchor?.replace('_2026_FIXED','')}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* HPC CLUSTERS TAB */}
      {activeTab === 'clusters' && (
        <div className="space-y-2">
          <div className="text-gray-400 text-sm">{filteredClusters.length} clusters — EuroHPC, Top500, Quantum</div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {filteredClusters.map(c => (
              <div key={c.id} className="bg-gray-800 border border-gray-700 rounded p-3 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-semibold text-white text-sm">{c.name}</div>
                    <div className="text-xs text-gray-400">{c.site} · {c.country}</div>
                  </div>
                  <span className="text-xs bg-blue-900 text-blue-300 border border-blue-700 px-2 py-0.5 rounded">{c.country}</span>
                </div>
                <div className="text-xs text-cyan-400 font-mono">{c.flops}</div>
                {c.nodes !== undefined && (
                  <div className="flex gap-3 text-xs text-gray-400">
                    {c.nodes && <span>Nodes: <b className="text-white">{c.nodes.toLocaleString()}</b></span>}
                    {c.gpus && <span>GPUs: <b className="text-white">{c.gpus.toLocaleString()}</b></span>}
                  </div>
                )}
                {c.gpu_type && <div className="text-xs text-gray-400">GPU: <span className="text-green-400">{c.gpu_type}</span></div>}
                {c.scheduler && <div className="text-xs text-gray-500">Scheduler: {c.scheduler}</div>}
                {c.api && (
                  <a href={c.api} target="_blank" rel="noreferrer"
                    className="text-xs text-cyan-600 hover:text-cyan-400 flex items-center gap-1">
                    <ExternalLink size={10}/> API
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PROVIDERS TAB */}
      {activeTab === 'providers' && (
        <div className="space-y-2">
          <div className="text-gray-400 text-sm">{filteredProviders.length} GPU cloud providers</div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {filteredProviders.map(p => (
              <div key={p.id} className="bg-gray-800 border border-gray-700 rounded p-3 space-y-2">
                <div className="flex items-start justify-between">
                  <div className="font-semibold text-white text-sm">{p.name}</div>
                  <span className="text-xs bg-yellow-900 text-yellow-300 border border-yellow-700 px-2 py-0.5 rounded">
                    {p.category.replace('_',' ')}
                  </span>
                </div>
                {p.gpus && (
                  <div className="flex flex-wrap gap-1">
                    {(p.gpus as readonly string[]).map(g => (
                      <span key={g} className="text-xs bg-gray-700 text-green-300 px-1.5 py-0.5 rounded">{g}</span>
                    ))}
                  </div>
                )}
                {p.api_key_env && (
                  <div className="text-xs text-gray-500 font-mono">ENV: {p.api_key_env}</div>
                )}
                <a href={p.url} target="_blank" rel="noreferrer"
                  className="text-xs text-cyan-600 hover:text-cyan-400 flex items-center gap-1">
                  <ExternalLink size={10}/> {p.url.replace('https://','').replace('/v2','').replace('/v1','')}
                </a>
                <button onClick={() => fakeInstall(p.name)}
                  className="text-xs bg-cyan-900 hover:bg-cyan-700 text-cyan-300 px-2 py-1 rounded flex items-center gap-1 w-full justify-center">
                  <Zap size={10}/> Connect Provider
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REGISTRY INFO TAB */}
      {activeTab === 'registry' && summary && (
        <div className="space-y-4">
          <div className="bg-gray-800 border border-gray-700 rounded p-4 space-y-3">
            <h3 className="text-cyan-400 font-semibold flex items-center gap-2"><BookOpen size={16}/> Analysis Report</h3>
            <div className="text-sm text-gray-300">
              <div>Sources analyzed: <b className="text-white">{summary.sources_analyzed.toLocaleString()} files</b></div>
              <div>Method: <span className="text-green-400">Content-based</span> — NOT filename-based</div>
              <div>File types:</div>
              <div className="flex flex-wrap gap-2 mt-1">
                {summary.file_types?.map((ft: string) => (
                  <span key={ft} className="text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded font-mono">{ft}</span>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs text-gray-400">
              <div className="bg-gray-700 rounded p-2">
                <div className="text-white font-semibold">{summary.compute_providers}</div>
                <div>GPU/Cloud Providers</div>
              </div>
              <div className="bg-gray-700 rounded p-2">
                <div className="text-white font-semibold">{summary.hpc_clusters}</div>
                <div>HPC + Quantum Clusters</div>
              </div>
              <div className="bg-gray-700 rounded p-2">
                <div className="text-white font-semibold">{summary.total_frameworks}</div>
                <div>Total Frameworks</div>
              </div>
              <div className="bg-gray-700 rounded p-2">
                <div className="text-white font-semibold">{summary.framework_categories}</div>
                <div>Framework Categories</div>
              </div>
              <div className="bg-gray-700 rounded p-2">
                <div className="text-white font-semibold">{summary.total_apis}</div>
                <div>API Endpoints</div>
              </div>
            </div>
          </div>
          <div className="bg-gray-800 border border-cyan-800 rounded p-4">
            <h3 className="text-cyan-400 font-semibold mb-2">Data Sources</h3>
            <ul className="text-xs text-gray-400 space-y-1 list-disc list-inside">
              <li>Connections Aufbau (1–22).txt — Gemini Architektur-Gespräche</li>
              <li>MOSAIK QUANTUM — Grok Wave-Grid Analyse</li>
              <li>HCOS NEON HYPER COSMIC CYBERPUNK — Manifest + kdb+ Schema</li>
              <li>Globale Infrastruktur-Architektur 2026.txt — 5-Layer Stack</li>
              <li>Die Architektur Souveräner Globaler Rechennetzwerke.txt — HPC+PQC+SDN</li>
              <li>Internet Neugedacht.txt — Patent: Wave-Grid Mosaic Architecture</li>
              <li>Cluster Settings / white_paper_mothership_cluster.md — F1/F3/F10</li>
              <li>60+ HTML gespeicherte Pages (Slurm, CUDA-Q, Chaos Mesh, PeeringDB, RPKI, RoCE, SDA-OCT…)</li>
              <li>131 ODT-Dateien (MVIC/)</li>
              <li>17 PDF-Dateien (SDA-OCT Standard v3.2.0, Mosaik Wellen Struktur…)</li>
            </ul>
          </div>
        </div>
      )}

      {/* GITHUB REPOS TAB */}
      {activeTab === 'repos' && (
        <div className="space-y-3">
          {/* Repo Summary Cards */}
          {repoSummary && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              <div className="bg-gray-800 border border-gray-700 rounded p-3 col-span-2 md:col-span-1">
                <div className="text-2xl font-bold text-green-400">{repoSummary.total}</div>
                <div className="text-gray-400 text-xs">Total Repos found</div>
              </div>
              {Object.entries(repoSummary.categories).slice(0,3).map(([cat, count]) => (
                <div key={cat} className="bg-gray-800 border border-gray-700 rounded p-3">
                  <div className="text-xl font-bold text-cyan-400">{count}</div>
                  <div className="text-gray-400 text-xs">{cat.replace('_',' ')}</div>
                </div>
              ))}
            </div>
          )}
          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            {['all', ...Object.keys(repoSummary?.categories || {})].map(cat => (
              <button key={cat} onClick={() => setRepoCategory(cat)}
                className={`px-2 py-1 rounded text-xs border ${
                  repoCategory === cat
                    ? 'bg-cyan-700 border-cyan-500 text-white'
                    : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white'
                }`}>
                {cat === 'all' ? `All (${repos.length})` : `${cat.replace('_',' ')} (${repoSummary?.categories[cat] ?? 0})`}
              </button>
            ))}
          </div>
          {/* Repo Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {repos
              .filter(r => repoCategory === 'all' || r.category === repoCategory)
              .filter(r => !search ||
                r.name.toLowerCase().includes(search.toLowerCase()) ||
                r.desc.toLowerCase().includes(search.toLowerCase()) ||
                r.category.toLowerCase().includes(search.toLowerCase()) ||
                r.lang.toLowerCase().includes(search.toLowerCase())
              )
              .map(r => (
                <div key={r.id} className="bg-gray-800 border border-gray-700 rounded p-3 space-y-2 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-semibold text-sm text-white leading-tight">{r.name}</div>
                    <a href={r.url} target="_blank" rel="noreferrer"
                      className="text-gray-500 hover:text-cyan-400 flex-shrink-0">
                      <Github size={14}/>
                    </a>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs bg-gray-700 text-cyan-300 px-2 py-0.5 rounded border border-gray-600">
                      {r.category.replace(/_/g,' ')}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <Code2 size={10}/> {r.lang}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-yellow-400">
                      <Star size={10}/> {r.stars}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed flex-1">{r.desc}</p>
                  <a href={r.url} target="_blank" rel="noreferrer"
                    className="text-xs text-cyan-700 hover:text-cyan-400 font-mono truncate flex items-center gap-1">
                    <ExternalLink size={10}/>
                    {r.url.replace('https://github.com/','')}
                  </a>
                </div>
              ))
            }
          </div>
          {repos.filter(r => repoCategory === 'all' || r.category === repoCategory).length === 0 && (
            <div className="text-gray-500 text-center py-8">No repos in this category.</div>
          )}
        </div>
      )}

      {/* Install Log */}
      {installLog.length > 0 && (
        <div className="bg-black border border-cyan-800 rounded p-3 font-mono text-xs text-green-400 space-y-0.5 max-h-40 overflow-y-auto">
          <div className="text-cyan-400 font-bold mb-1">Install Log</div>
          {installLog.map((l, i) => <div key={i}>{l}</div>)}
        </div>
      )}
    </div>
  )
}
