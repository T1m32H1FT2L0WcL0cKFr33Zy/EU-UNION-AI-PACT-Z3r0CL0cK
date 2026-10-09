import { useState, useEffect, useRef, useCallback } from 'react'
import {
  Github, Package, RefreshCw, Play, Download, Search,
  CheckCircle, Clock, AlertTriangle, XCircle,
  ChevronDown, ChevronRight, Zap,
  HardDrive, Activity, Box
} from 'lucide-react'

const API = 'http://localhost:3001'

interface RepoEntry {
  id: string; slug: string; url: string; category: string
  local_path: string
  clone_status: 'pending' | 'cloning' | 'cloned' | 'error' | 'skipped'
  install_status: 'pending' | 'installing' | 'installed' | 'error' | 'skipped'
  last_checked?: string; error?: string
}
interface LiveStatus {
  cloned_total: number
  by_category: Record<string, number>
  log_ok: number
  log_errors: number
  log_skipped: number
  docker_images_local: number
  docker_images_list: string[]
  docker_pull_ok: number
  docker_pull_errors: number
  clone_running: boolean
  timestamp: string
}
interface DockerImage {
  id: string; image: string; tag: string; category: string
  pull_status: 'pending' | 'pulling' | 'pulled' | 'error'
  purpose: string; compose_service?: string
}
interface Summary {
  total_repos: number; total_docker_images: number
  by_category: Record<string, number>
  by_clone_status: Record<string, number>
  docker_pulled: number
}

const CAT_COLORS: Record<string, string> = {
  MCP_SERVER:         'text-purple-400 bg-purple-900/30 border-purple-700',
  AI_SDK:             'text-cyan-400 bg-cyan-900/30 border-cyan-700',
  AI_AGENT:           'text-blue-400 bg-blue-900/30 border-blue-700',
  LLM_INFERENCE:      'text-green-400 bg-green-900/30 border-green-700',
  ML_TRAINING:        'text-orange-400 bg-orange-900/30 border-orange-700',
  ML_DATASETS:        'text-yellow-400 bg-yellow-900/30 border-yellow-700',
  HPC_SCHEDULER:      'text-red-400 bg-red-900/30 border-red-700',
  QUANTUM:            'text-violet-400 bg-violet-900/30 border-violet-700',
  KUBERNETES:         'text-sky-400 bg-sky-900/30 border-sky-700',
  CONTAINER:          'text-teal-400 bg-teal-900/30 border-teal-700',
  IAC:                'text-amber-400 bg-amber-900/30 border-amber-700',
  MONITORING:         'text-lime-400 bg-lime-900/30 border-lime-700',
  CHAOS:              'text-rose-400 bg-rose-900/30 border-rose-700',
  WORKFLOW:           'text-indigo-400 bg-indigo-900/30 border-indigo-700',
  NETWORK_BGP:        'text-pink-400 bg-pink-900/30 border-pink-700',
  DISTRIBUTED_COMPUTE:'text-emerald-400 bg-emerald-900/30 border-emerald-700',
  DATABASE:           'text-fuchsia-400 bg-fuchsia-900/30 border-fuchsia-700',
  BACKEND_PLATFORM:   'text-slate-400 bg-slate-900/30 border-slate-700',
  SECURITY:           'text-red-300 bg-red-900/20 border-red-600',
  MLOPS:              'text-cyan-300 bg-cyan-900/20 border-cyan-600',
  COLLABORATION:      'text-green-300 bg-green-900/20 border-green-600',
  WEB_FRAMEWORK:      'text-blue-300 bg-blue-900/20 border-blue-600',
  WEB3:               'text-purple-300 bg-purple-900/20 border-purple-600',
  AWESOME_LIST:       'text-gray-400 bg-gray-800 border-gray-600',
  GPU_CLOUD:          'text-yellow-300 bg-yellow-900/20 border-yellow-600',
  GENERAL:            'text-gray-500 bg-gray-900 border-gray-700',
}

const STATUS_ICON: Record<string, React.ReactNode> = {
  pending:    <Clock size={12} className="text-gray-500"/>,
  cloning:    <RefreshCw size={12} className="text-blue-400 animate-spin"/>,
  pulling:    <RefreshCw size={12} className="text-cyan-400 animate-spin"/>,
  cloned:     <CheckCircle size={12} className="text-green-400"/>,
  pulled:     <CheckCircle size={12} className="text-green-400"/>,
  installed:  <CheckCircle size={12} className="text-green-500"/>,
  error:      <XCircle size={12} className="text-red-400"/>,
  skipped:    <AlertTriangle size={12} className="text-yellow-400"/>,
}

export default function RepoOrchestrator() {
  const [summary, setSummary]         = useState<Summary | null>(null)
  const [repos, setRepos]             = useState<RepoEntry[]>([])
  const [images, setImages]           = useState<DockerImage[]>([])
  const [activeTab, setActiveTab]     = useState<'live'|'repos'|'docker'|'compose'|'log'>('live')
  const [search, setSearch]           = useState('')
  const [catFilter, setCatFilter]     = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage]               = useState(1)
  const [totalPages, setTotalPages]   = useState(1)
  const [totalRepos, setTotalRepos]   = useState(0)
  const [loading, setLoading]         = useState(false)
  const [logLines, setLogLines]       = useState<string[]>([])
  const [liveStatus, setLiveStatus]   = useState<LiveStatus | null>(null)
  const [expandedCats, setExpandedCats] = useState<Set<string>>(new Set())
  const [actionMsg, setActionMsg]     = useState('')
  const logRef = useRef<HTMLDivElement>(null)

  const LIMIT = 50

  const loadSummary = async () => {
    const r = await fetch(`${API}/api/repos/summary`)
    if (r.ok) setSummary(await r.json())
  }

  const loadLiveStatus = useCallback(async () => {
    const r = await fetch(`${API}/api/repos/live-status`)
    if (r.ok) setLiveStatus(await r.json())
  }, [])

  const loadRepos = async (p = page) => {
    setLoading(true)
    const params = new URLSearchParams({
      page: String(p), limit: String(LIMIT),
      ...(catFilter !== 'all' && { category: catFilter }),
      ...(statusFilter !== 'all' && { clone_status: statusFilter }),
      ...(search && { search }),
    })
    const r = await fetch(`${API}/api/repos/list?${params}`)
    if (r.ok) {
      const d = await r.json()
      setRepos(d.repos)
      setTotalPages(d.pages)
      setTotalRepos(d.total)
    }
    setLoading(false)
  }

  const loadImages = async () => {
    const r = await fetch(`${API}/api/repos/docker/images`)
    if (r.ok) { const d = await r.json(); setImages(d.images) }
  }

  const loadLog = async () => {
    const r = await fetch(`${API}/api/repos/clone-log`)
    if (r.ok) { const d = await r.json(); setLogLines(d.lines) }
  }

  useEffect(() => {
    loadSummary(); loadImages(); loadLiveStatus()
    const interval = setInterval(loadLiveStatus, 5000)
    return () => clearInterval(interval)
  }, [loadLiveStatus])

  useEffect(() => {
    loadRepos(1); setPage(1)
  }, [catFilter, statusFilter, search])

  useEffect(() => {
    loadRepos(page)
  }, [page])

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
  }, [logLines])

  const cloneRepo = async (id: string) => {
    setActionMsg(`Cloning ${id}...`)
    const r = await fetch(`${API}/api/repos/${id}/clone`, { method: 'POST' })
    const d = await r.json()
    setActionMsg(d.message || d.error || '')
    loadRepos(page); loadSummary()
  }

  const cloneBatch = async (cat?: string) => {
    setActionMsg(`Starting batch clone${cat ? ` (${cat})` : ''}...`)
    const r = await fetch(`${API}/api/repos/clone-batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category: cat, limit: 20, concurrency: 4 }),
    })
    const d = await r.json()
    setActionMsg(d.message || `Started ${d.count} clones`)
    setTimeout(() => { loadRepos(page); loadSummary() }, 3000)
  }

  const pullImage = async (id: string) => {
    setActionMsg(`Pulling ${id}...`)
    await fetch(`${API}/api/repos/docker/${id}/pull`, { method: 'POST' })
    setActionMsg(`docker pull ${id} started`)
    setTimeout(loadImages, 2000)
  }

  const pullAllImages = async (cat?: string) => {
    setActionMsg(`Pulling all Docker images${cat ? ` (${cat})` : ''}...`)
    await fetch(`${API}/api/repos/docker/pull-all`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category: cat }),
    })
    setTimeout(loadImages, 2000)
  }

  const categories = summary ? Object.keys(summary.by_category).sort((a,b) =>
    summary.by_category[b] - summary.by_category[a]) : []

  const imgByCategory = images.reduce((acc, img) => {
    acc[img.category] = [...(acc[img.category] || []), img]
    return acc
  }, {} as Record<string, DockerImage[]>)

  return (
    <div className="p-6 space-y-4 text-white">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-cyan-400">HCOS Repo Orchestrator</h1>
          <p className="text-gray-400 text-sm mt-1">
            810 GitHub Repos · 37 Docker Images · content-based aus 3.494 Dateien
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { loadSummary(); loadRepos(page); loadImages() }}
            className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded text-sm">
            <RefreshCw size={13}/> Refresh
          </button>
          <button onClick={() => cloneBatch()}
            className="flex items-center gap-2 bg-cyan-700 hover:bg-cyan-600 px-3 py-1.5 rounded text-sm">
            <Github size={13}/> Clone Batch (20)
          </button>
          <button onClick={() => pullAllImages()}
            className="flex items-center gap-2 bg-blue-700 hover:bg-blue-600 px-3 py-1.5 rounded text-sm">
            <Download size={13}/> Pull All Images
          </button>
        </div>
      </div>

      {/* Action Message */}
      {actionMsg && (
        <div className="bg-cyan-900/30 border border-cyan-700 rounded px-3 py-2 text-cyan-300 text-sm font-mono">
          {actionMsg}
        </div>
      )}

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          {[
            { label: 'Total Repos', val: summary.total_repos, color: 'text-cyan-400' },
            { label: 'Docker Images', val: summary.total_docker_images, color: 'text-blue-400' },
            { label: 'Cloned', val: summary.by_clone_status.cloned || 0, color: 'text-green-400' },
            { label: 'Pending', val: summary.by_clone_status.pending || 0, color: 'text-gray-400' },
            { label: 'Images Pulled', val: summary.docker_pulled, color: 'text-purple-400' },
          ].map(c => (
            <div key={c.label} className="bg-gray-800 border border-gray-700 rounded p-3 text-center">
              <div className={`text-2xl font-bold ${c.color}`}>{c.val?.toLocaleString()}</div>
              <div className="text-gray-500 text-xs mt-1">{c.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-700 pb-2">
        {(['live','repos','docker','compose','log'] as const).map(t => (
          <button key={t} onClick={() => { setActiveTab(t as typeof activeTab); if (t === 'log') loadLog(); if (t === 'live') loadLiveStatus() }}
            className={`px-4 py-1.5 rounded-t text-sm capitalize ${activeTab === t
              ? 'bg-gray-800 text-cyan-400 border-b-2 border-cyan-500'
              : 'text-gray-500 hover:text-gray-300'}`}>
            {t === 'live' ? <span className="flex items-center gap-1"><Activity size={11}/> Live {liveStatus?.clone_running ? <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse inline-block"/> : ''}</span>
              : t === 'repos' ? `Repos (${totalRepos || summary?.total_repos || 814})`
              : t === 'docker' ? `Docker (${images.length})`
              : t === 'compose' ? 'docker-compose.yml'
              : 'Clone Log'}
          </button>
        ))}
      </div>

      {/* ── LIVE STATUS TAB ──────────────────────────────────────────────── */}
      {activeTab === 'live' && (
        <div className="space-y-4">
          {!liveStatus ? (
            <div className="text-center py-8 text-gray-500"><RefreshCw size={18} className="animate-spin mx-auto mb-2"/>Loading live status...</div>
          ) : (
            <>
              {/* Status Banner */}
              <div className={`flex items-center gap-3 px-4 py-2 rounded border ${
                liveStatus.clone_running
                  ? 'bg-green-900/20 border-green-700 text-green-300'
                  : 'bg-gray-800 border-gray-700 text-gray-400'
              }`}>
                {liveStatus.clone_running
                  ? <><RefreshCw size={14} className="animate-spin"/> Cloning in progress — auto-refresh every 5s</>
                  : <><CheckCircle size={14}/> Clone process idle</>}
                <span className="ml-auto text-xs text-gray-600">{new Date(liveStatus.timestamp).toLocaleTimeString()}</span>
              </div>

              {/* Big Numbers */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-gray-800 border border-green-800 rounded p-4 text-center">
                  <div className="text-3xl font-bold text-green-400">{liveStatus.cloned_total}</div>
                  <div className="text-xs text-gray-500 mt-1">Repos on Disk</div>
                  <div className="text-xs text-green-600 mt-0.5">✓ {liveStatus.log_ok} cloned · ✗ {liveStatus.log_errors} errors</div>
                </div>
                <div className="bg-gray-800 border border-blue-800 rounded p-4 text-center">
                  <div className="text-3xl font-bold text-blue-400">{liveStatus.docker_images_local}</div>
                  <div className="text-xs text-gray-500 mt-1">Docker Images Local</div>
                  <div className="text-xs text-blue-600 mt-0.5">{liveStatus.docker_pull_ok} pulled · {liveStatus.docker_pull_errors} errors</div>
                </div>
                <div className="bg-gray-800 border border-yellow-800 rounded p-4 text-center">
                  <div className="text-3xl font-bold text-yellow-400">{liveStatus.log_skipped}</div>
                  <div className="text-xs text-gray-500 mt-1">Already Cloned (skip)</div>
                </div>
                <div className="bg-gray-800 border border-cyan-800 rounded p-4 text-center">
                  <div className="text-3xl font-bold text-cyan-400">
                    {Math.round((liveStatus.cloned_total / 814) * 100)}%
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Progress (814 total)</div>
                  <div className="w-full bg-gray-700 rounded-full h-1 mt-2">
                    <div className="bg-cyan-500 h-1 rounded-full transition-all"
                      style={{ width: `${Math.min((liveStatus.cloned_total / 814) * 100, 100)}%` }}/>
                  </div>
                </div>
              </div>

              {/* By Category */}
              <div className="bg-gray-900 border border-gray-700 rounded p-4">
                <div className="text-sm text-gray-400 mb-3 flex items-center gap-2"><HardDrive size={13}/> Repos on Disk by Category</div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {Object.entries(liveStatus.by_category)
                    .sort(([,a],[,b]) => b - a)
                    .map(([cat, count]) => (
                      <div key={cat} className={`flex items-center justify-between px-2 py-1.5 rounded border text-xs ${CAT_COLORS[cat] || 'text-gray-400 bg-gray-800 border-gray-700'}`}>
                        <span className="truncate">{cat.replace(/_/g,' ')}</span>
                        <span className="font-bold ml-1">{count}</span>
                      </div>
                    ))}
                </div>
              </div>

              {/* Docker Images on disk */}
              <div className="bg-gray-900 border border-gray-700 rounded p-4">
                <div className="text-sm text-gray-400 mb-3 flex items-center gap-2"><Box size={13}/> Docker Images on Disk ({liveStatus.docker_images_local})</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                  {liveStatus.docker_images_list.map(img => (
                    <div key={img} className="flex items-center gap-2 text-xs font-mono bg-gray-800 border border-gray-700 rounded px-2 py-1">
                      <CheckCircle size={10} className="text-green-400 flex-shrink-0"/>
                      <span className="text-green-300 truncate">{img}</span>
                    </div>
                  ))}
                  {liveStatus.docker_images_local === 0 && (
                    <div className="text-gray-600 text-xs col-span-2">No images pulled yet — docker-pull-all.sh running...</div>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap gap-2">
                <button onClick={() => cloneBatch()}
                  className="flex items-center gap-2 bg-cyan-800 hover:bg-cyan-700 px-3 py-2 rounded text-sm text-cyan-200">
                  <Github size={13}/> Clone Next Batch (20)
                </button>
                <button onClick={loadLiveStatus}
                  className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 px-3 py-2 rounded text-sm">
                  <RefreshCw size={13}/> Refresh Now
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* ── REPOS TAB ─────────────────────────────────────────────────────── */}
      {activeTab === 'repos' && (
        <div className="space-y-3">
          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-2">
            <div className="relative flex-1">
              <Search size={13} className="absolute left-3 top-2.5 text-gray-500"/>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search repos..."
                className="w-full bg-gray-800 border border-gray-700 rounded pl-8 pr-3 py-2 text-sm text-white placeholder-gray-600"/>
            </div>
            <select value={catFilter} onChange={e => setCatFilter(e.target.value)}
              className="bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-white">
              <option value="all">All categories</option>
              {categories.map(c => (
                <option key={c} value={c}>{c.replace(/_/g,' ')} ({summary?.by_category[c]})</option>
              ))}
            </select>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-white">
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="cloned">Cloned</option>
              <option value="error">Error</option>
            </select>
            {catFilter !== 'all' && (
              <button onClick={() => cloneBatch(catFilter)}
                className="bg-cyan-800 hover:bg-cyan-700 px-3 py-2 rounded text-sm text-cyan-300 whitespace-nowrap">
                Clone {catFilter}
              </button>
            )}
          </div>

          {/* Category Summary Chips */}
          {catFilter === 'all' && summary && (
            <div className="flex flex-wrap gap-1.5">
              {categories.filter(c => c !== 'GENERAL').map(c => (
                <button key={c} onClick={() => setCatFilter(c)}
                  className={`text-xs px-2 py-0.5 rounded border ${CAT_COLORS[c] || 'text-gray-400 bg-gray-800 border-gray-700'}`}>
                  {c.replace(/_/g,' ')} <span className="opacity-70">{summary.by_category[c]}</span>
                </button>
              ))}
            </div>
          )}

          {/* Repo Grid */}
          {loading ? (
            <div className="text-center py-8 text-gray-500">
              <RefreshCw size={20} className="animate-spin mx-auto mb-2"/>Loading repos...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
              {repos.map(r => (
                <div key={r.id} className="bg-gray-800 border border-gray-700 rounded p-3 space-y-2 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-xs text-cyan-300 truncate">{r.slug}</div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {STATUS_ICON[r.clone_status]}
                      <a href={r.url} target="_blank" rel="noreferrer"
                        className="text-gray-600 hover:text-cyan-400">
                        <Github size={12}/>
                      </a>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-1.5 py-0.5 rounded border ${CAT_COLORS[r.category] || 'text-gray-500 bg-gray-900 border-gray-700'}`}>
                      {r.category.replace(/_/g,' ')}
                    </span>
                    <span className={`text-xs ${r.clone_status === 'cloned' ? 'text-green-400' : r.clone_status === 'error' ? 'text-red-400' : 'text-gray-500'}`}>
                      {r.clone_status}
                    </span>
                  </div>
                  {r.error && <div className="text-xs text-red-400 font-mono truncate">{r.error}</div>}
                  <div className="mt-auto pt-1 border-t border-gray-700 flex gap-2">
                    {r.clone_status !== 'cloned' && (
                      <button onClick={() => cloneRepo(r.id)}
                        className="text-xs bg-gray-700 hover:bg-cyan-800 px-2 py-1 rounded flex items-center gap-1">
                        <Download size={10}/> Clone
                      </button>
                    )}
                    {r.clone_status === 'cloned' && (
                      <span className="text-xs text-green-500 flex items-center gap-1">
                        <CheckCircle size={10}/> {r.local_path.split('/').slice(-2).join('/')}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between text-sm text-gray-500">
            <span>{totalRepos} repos total · Page {page}/{totalPages}</span>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                className="px-3 py-1 rounded bg-gray-800 disabled:opacity-40 hover:bg-gray-700">← Prev</button>
              <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}
                className="px-3 py-1 rounded bg-gray-800 disabled:opacity-40 hover:bg-gray-700">Next →</button>
            </div>
          </div>
        </div>
      )}

      {/* ── DOCKER TAB ──────────────────────────────────────────────────────── */}
      {activeTab === 'docker' && (
        <div className="space-y-3">
          {/* By Category */}
          {Object.entries(imgByCategory).map(([cat, imgs]) => (
            <div key={cat} className="bg-gray-900 border border-gray-700 rounded">
              <button onClick={() => setExpandedCats(prev => {
                  const s = new Set(prev); s.has(cat) ? s.delete(cat) : s.add(cat); return s
                })}
                className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-gray-800">
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-0.5 rounded border ${CAT_COLORS[cat] || 'text-gray-400 bg-gray-800 border-gray-700'}`}>
                    {cat}
                  </span>
                  <span className="text-gray-500 text-xs">{imgs.length} images</span>
                  <span className="text-green-500 text-xs">
                    {imgs.filter(i => i.pull_status === 'pulled').length} pulled
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={e => { e.stopPropagation(); pullAllImages(cat) }}
                    className="text-xs bg-blue-900 hover:bg-blue-700 text-blue-300 px-2 py-1 rounded">
                    Pull All
                  </button>
                  {expandedCats.has(cat) ? <ChevronDown size={13} className="text-gray-500"/> : <ChevronRight size={13} className="text-gray-500"/>}
                </div>
              </button>
              {expandedCats.has(cat) && (
                <div className="px-4 pb-4 grid grid-cols-1 md:grid-cols-2 gap-2">
                  {imgs.map(img => (
                    <div key={img.id} className="bg-gray-800 border border-gray-700 rounded p-3 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-mono text-xs text-white">{img.image}:{img.tag}</div>
                          <div className="text-xs text-gray-500">{img.compose_service}</div>
                        </div>
                        {STATUS_ICON[img.pull_status]}
                      </div>
                      <p className="text-xs text-gray-400 leading-relaxed">{img.purpose}</p>
                      <div className="flex gap-2 pt-1 border-t border-gray-700">
                        <button onClick={() => pullImage(img.id)}
                          className={`text-xs px-2 py-1 rounded flex items-center gap-1 ${
                            img.pull_status === 'pulled'
                              ? 'bg-green-900 text-green-400'
                              : img.pull_status === 'pulling'
                              ? 'bg-blue-900 text-blue-300'
                              : 'bg-gray-700 hover:bg-blue-800 text-gray-300'
                          }`}>
                          <Download size={10}/>
                          {img.pull_status === 'pulled' ? 'Pulled ✓' : img.pull_status === 'pulling' ? 'Pulling...' : 'docker pull'}
                        </button>
                        <span className="text-xs text-gray-600 font-mono self-center truncate">
                          service: {img.compose_service}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ── COMPOSE TAB ─────────────────────────────────────────────────────── */}
      {activeTab === 'compose' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-gray-400 text-sm">
              <code className="text-cyan-400">/home/adldlp/Schreibtisch/HCOS/docker/docker-compose.yml</code>
              <span className="ml-3">— {images.length} services</span>
            </div>
            <div className="flex gap-2">
              <div className="text-xs text-gray-500 font-mono bg-gray-800 border border-gray-700 rounded px-3 py-2">
                docker-compose -f docker/docker-compose.yml up -d
              </div>
            </div>
          </div>
          <div className="bg-gray-900 border border-gray-700 rounded p-4">
            <div className="text-sm text-gray-400 mb-3">Services im Stack:</div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {images.map(img => (
                <div key={img.id} className="bg-gray-800 border border-gray-700 rounded px-3 py-2 flex items-center gap-2">
                  {STATUS_ICON[img.pull_status]}
                  <span className="text-xs font-mono text-white truncate">{img.compose_service}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-black border border-gray-700 rounded p-3 text-xs font-mono text-gray-400">
            <div className="text-green-400 mb-2"># Starten (alle Services):</div>
            <div className="text-white">docker-compose -f /home/adldlp/Schreibtisch/HCOS/docker/docker-compose.yml up -d</div>
            <div className="text-green-400 mt-3 mb-2"># Nur Monitoring:</div>
            <div className="text-white">docker-compose up -d prometheus grafana victoriametrics loki otel-collector gatus</div>
            <div className="text-green-400 mt-3 mb-2"># Nur Network/BGP:</div>
            <div className="text-white">docker-compose up -d postgres redis netbox peering-manager traefik</div>
            <div className="text-green-400 mt-3 mb-2"># Nur Security/PQC:</div>
            <div className="text-white">docker-compose up -d vault opa pqc-proxy</div>
            <div className="text-green-400 mt-3 mb-2"># Workflow Automation:</div>
            <div className="text-white">docker-compose up -d n8n postgres</div>
          </div>
        </div>
      )}

      {/* ── LOG TAB ─────────────────────────────────────────────────────────── */}
      {activeTab === 'log' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-gray-400 text-sm">{logLines.length} log lines</span>
            <button onClick={loadLog} className="text-xs text-gray-500 hover:text-white flex items-center gap-1">
              <RefreshCw size={11}/> Refresh
            </button>
          </div>
          <div ref={logRef} className="bg-black border border-gray-700 rounded p-3 font-mono text-xs text-green-400 space-y-0.5 h-96 overflow-y-auto">
            {logLines.length === 0
              ? <div className="text-gray-600">No clone log yet. Start cloning repos to see output here.</div>
              : logLines.map((l, i) => (
                <div key={i} className={l.includes('ERROR') ? 'text-red-400' : l.includes('SKIP') ? 'text-yellow-400' : l.includes('✓') ? 'text-green-300' : ''}>
                  {l}
                </div>
              ))
            }
          </div>
        </div>
      )}
    </div>
  )
}
