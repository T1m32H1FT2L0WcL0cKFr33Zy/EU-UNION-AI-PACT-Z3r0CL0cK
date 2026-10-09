import { useState } from 'react'
import { useAPI, postJob, deleteJob } from '../hooks/useAPI'
import type { Job, JobStatus, Priority } from '../types'
import { Plus, Trash2, RefreshCw, Cpu, Zap, HardDrive, Clock, ChevronDown, ChevronUp } from 'lucide-react'

const STATUS_STYLE: Record<JobStatus, string> = {
  running:   'text-cyber-green border-cyber-green/40',
  queued:    'text-cyber-cyan border-cyber-cyan/40',
  pending:   'text-cyber-cyan/50 border-cyber-cyan/20',
  completed: 'text-slate-400 border-slate-600',
  failed:    'text-cyber-red border-cyber-red/40',
}

const PRIORITY_STYLE: Record<Priority, string> = {
  critical: 'text-cyber-red',
  high:     'text-cyber-orange',
  normal:   'text-cyber-cyan',
  low:      'text-slate-500',
}

function JobRow({ job, onDelete }: { job: Job; onDelete: () => void }) {
  const [expanded, setExpanded] = useState(false)
  const dur = job.started_at
    ? `${Math.round((new Date(job.completed_at ?? Date.now()).getTime() - new Date(job.started_at).getTime()) / 1000)}s`
    : '—'

  return (
    <>
      <tr
        className="cursor-pointer hover:bg-cyber-cyan/3 transition-colors"
        onClick={() => setExpanded(e => !e)}
      >
        <td>
          <div className="flex items-center gap-1.5">
            <span className={`cyber-tag text-[9px] ${STATUS_STYLE[job.status]}`}>{job.status.toUpperCase()}</span>
          </div>
        </td>
        <td>
          <div className="flex items-center gap-1">
            <span className="text-slate-200">{job.name}</span>
            {expanded ? <ChevronUp size={10} className="text-slate-500" /> : <ChevronDown size={10} className="text-slate-500" />}
          </div>
          <div className="text-[10px] text-slate-500">{job.type} · {job.id.substring(0, 8)}</div>
        </td>
        <td>
          <span className={`font-mono text-[11px] ${PRIORITY_STYLE[job.priority]}`}>{job.priority.toUpperCase()}</span>
        </td>
        <td>
          {job.status === 'running' ? (
            <div className="flex items-center gap-2">
              <div className="progress-bar-cyber rounded-full h-1.5 flex-1 min-w-[60px]">
                <div className="fill rounded-full" style={{ width: `${job.progress}%` }} />
              </div>
              <span className="text-cyber-green text-[10px] tabular-nums">{job.progress.toFixed(0)}%</span>
            </div>
          ) : (
            <span className="text-[11px] text-slate-500">{job.status === 'completed' ? '100%' : '—'}</span>
          )}
        </td>
        <td>
          <div className="flex items-center gap-1.5 text-[10px]">
            <Cpu size={9} className="text-cyber-cyan/50" />
            <span className="text-cyber-cyan">{job.cpu_cores}</span>
            {job.gpu_count > 0 && <>
              <Zap size={9} className="text-cyber-magenta/50" />
              <span className="text-cyber-magenta">{job.gpu_count}</span>
            </>}
            <HardDrive size={9} className="text-slate-500" />
            <span className="text-slate-400">{job.ram_gb}GB</span>
          </div>
        </td>
        <td>
          <div className="text-[10px] text-slate-500 flex items-center gap-1">
            <Clock size={9} />
            {new Date(job.submitted_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
          {job.started_at && <div className="text-[9px] text-slate-600">dur: {dur}</div>}
        </td>
        <td>
          <span className="text-[10px] text-slate-500 truncate max-w-[80px] block">{job.owner}</span>
        </td>
        <td>
          <button
            onClick={e => { e.stopPropagation(); onDelete() }}
            className="text-slate-600 hover:text-cyber-red transition-colors p-1"
          >
            <Trash2 size={12} />
          </button>
        </td>
      </tr>
      {expanded && (
        <tr className="bg-cyber-bg/50">
          <td colSpan={8} className="px-4 py-2">
            <div className="grid grid-cols-4 gap-3 text-[11px]">
              <div><span className="text-slate-500">NODE: </span><span className="text-cyber-cyan font-mono">{job.node_id}</span></div>
              <div><span className="text-slate-500">REGION: </span><span className="text-cyber-cyan font-mono">{job.region}</span></div>
              <div><span className="text-slate-500">SUBMITTED: </span><span className="text-slate-300 font-mono">{new Date(job.submitted_at).toISOString().substring(0, 19)}</span></div>
              {job.completed_at && <div><span className="text-slate-500">COMPLETED: </span><span className="text-slate-300 font-mono">{new Date(job.completed_at).toISOString().substring(0, 19)}</span></div>}
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

export default function JobManager() {
  const { data, loading, refetch } = useAPI<{ jobs: Job[] }>('/api/jobs', 5000)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', type: 'analytics', cpu_cores: 16, gpu_count: 0, ram_gb: 64, priority: 'normal', owner: 'user@hcos' })
  const [filterStatus, setFilterStatus] = useState('all')
  const [sortCol, setSortCol] = useState<'status' | 'name' | 'priority' | 'submitted_at'>('submitted_at')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  const jobs = data?.jobs ?? []
  const filtered = jobs
    .filter(j => filterStatus === 'all' || j.status === filterStatus)
    .sort((a, b) => {
      let cmp = 0
      if (sortCol === 'status') cmp = a.status.localeCompare(b.status)
      else if (sortCol === 'name') cmp = a.name.localeCompare(b.name)
      else if (sortCol === 'priority') cmp = a.priority.localeCompare(b.priority)
      else cmp = new Date(a.submitted_at).getTime() - new Date(b.submitted_at).getTime()
      return sortDir === 'asc' ? cmp : -cmp
    })

  const statusCounts = {
    running:   jobs.filter(j => j.status === 'running').length,
    queued:    jobs.filter(j => j.status === 'queued').length,
    pending:   jobs.filter(j => j.status === 'pending').length,
    completed: jobs.filter(j => j.status === 'completed').length,
    failed:    jobs.filter(j => j.status === 'failed').length,
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await postJob(form)
    setShowForm(false)
    refetch()
  }

  const handleDelete = async (id: string) => {
    await deleteJob(id)
    refetch()
  }

  const toggleSort = (col: typeof sortCol) => {
    if (sortCol === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortCol(col); setSortDir('asc') }
  }

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Toolbar */}
      <div className="shrink-0 border-b border-cyber-border bg-cyber-card/50 px-4 py-3 flex items-center gap-3 flex-wrap">
        <div className="flex gap-2">
          {Object.entries(statusCounts).map(([s, v]) => (
            <button
              key={s}
              onClick={() => setFilterStatus(filterStatus === s ? 'all' : s)}
              className={`cyber-tag text-[10px] transition-all ${STATUS_STYLE[s as JobStatus]} ${filterStatus === s ? 'bg-current/10' : 'opacity-60 hover:opacity-100'}`}
            >
              {v} {s.toUpperCase()}
            </button>
          ))}
        </div>
        <div className="flex-1" />
        <button onClick={refetch} className="cyber-btn flex items-center gap-1.5 py-1">
          <RefreshCw size={11} /> REFRESH
        </button>
        <button onClick={() => setShowForm(s => !s)} className="cyber-btn cyber-btn-green flex items-center gap-1.5 py-1">
          <Plus size={11} /> SUBMIT JOB
        </button>
      </div>

      {/* Submit form */}
      {showForm && (
        <div className="shrink-0 border-b border-cyber-border bg-cyber-card/80 p-4">
          <div className="font-mono text-[10px] text-cyber-cyan/60 tracking-widest mb-3">NEW JOB // ORBITAL SCHEDULER</div>
          <form onSubmit={handleSubmit} className="grid grid-cols-4 gap-3">
            <input className="cyber-input col-span-2 text-xs" placeholder="Job name..." value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            <select className="cyber-select text-xs" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              {['analytics', 'ai_training', 'etl', 'rendering', 'simulation', 'inference'].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <select className="cyber-select text-xs" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
              {['low', 'normal', 'high', 'critical'].map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <input className="cyber-input text-xs" type="number" placeholder="CPU cores" value={form.cpu_cores} onChange={e => setForm(f => ({ ...f, cpu_cores: Number(e.target.value) }))} min={1} />
            <input className="cyber-input text-xs" type="number" placeholder="GPU count" value={form.gpu_count} onChange={e => setForm(f => ({ ...f, gpu_count: Number(e.target.value) }))} min={0} />
            <input className="cyber-input text-xs" type="number" placeholder="RAM GB" value={form.ram_gb} onChange={e => setForm(f => ({ ...f, ram_gb: Number(e.target.value) }))} min={1} />
            <input className="cyber-input text-xs" placeholder="owner@hcos" value={form.owner} onChange={e => setForm(f => ({ ...f, owner: e.target.value }))} />
            <div className="col-span-4 flex gap-2">
              <button type="submit" className="cyber-btn cyber-btn-green py-1 text-xs">⚡ LAUNCH JOB</button>
              <button type="button" onClick={() => setShowForm(false)} className="cyber-btn cyber-btn-danger py-1 text-xs">CANCEL</button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-full font-mono text-cyber-cyan/50 text-sm">
            <RefreshCw size={16} className="animate-spin mr-2" /> LOADING JOB QUEUE...
          </div>
        ) : (
          <table className="cyber-table">
            <thead className="sticky top-0 bg-cyber-card z-10">
              <tr>
                {[
                  { key: 'status', label: 'STATUS' },
                  { key: 'name',   label: 'JOB NAME' },
                  { key: 'priority', label: 'PRIORITY' },
                  { key: null,     label: 'PROGRESS' },
                  { key: null,     label: 'RESOURCES' },
                  { key: 'submitted_at', label: 'SUBMITTED' },
                  { key: null,     label: 'OWNER' },
                  { key: null,     label: '' },
                ].map(({ key, label }, i) => (
                  <th
                    key={i}
                    className={key ? 'cursor-pointer hover:text-cyber-cyan transition-colors select-none' : ''}
                    onClick={() => key && toggleSort(key as any)}
                  >
                    {label}{key === sortCol ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ''}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(job => (
                <JobRow key={job.id} job={job} onDelete={() => handleDelete(job.id)} />
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="text-center py-8 text-slate-600 font-mono text-sm">NO JOBS IN QUEUE</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
