import { useState } from 'react'
import { Database, Server, Table, Key, Link, Activity, HardDrive, Layers, GitBranch, RefreshCw } from 'lucide-react'

interface DBConnection {
  id: string
  name: string
  type: 'kdb+' | 'postgresql' | 'redis' | 'mongodb' | 'clickhouse'
  host: string
  port: number
  status: 'connected' | 'disconnected' | 'error'
  latency: number
  tables: number
  size_gb: number
}

const DB_CONNECTIONS: DBConnection[] = [
  { id: 'kdb-main', name: 'Mothership KDB+', type: 'kdb+', host: 'localhost', port: 5000, status: 'connected', latency: 0.3, tables: 5, size_gb: 12.4 },
  { id: 'pg-nodes', name: 'HCOS Nodes', type: 'postgresql', host: 'db.hcos.internal', port: 5432, status: 'connected', latency: 1.2, tables: 12, size_gb: 2.8 },
  { id: 'redis-cache', name: 'Session Cache', type: 'redis', host: 'redis.hcos.internal', port: 6379, status: 'connected', latency: 0.1, tables: 0, size_gb: 0.5 },
  { id: 'mongo-logs', name: 'Audit Logs', type: 'mongodb', host: 'mongo.hcos.internal', port: 27017, status: 'connected', latency: 2.1, tables: 8, size_gb: 45.2 },
  { id: 'ch-metrics', name: 'Metrics Store', type: 'clickhouse', host: 'clickhouse.hcos.internal', port: 8123, status: 'testing', latency: 0.8, tables: 24, size_gb: 156.7 },
]

const KDB_SCHEMA = [
  { table: 'internet_nodes', columns: 12, rows: 400, lastUpdate: '2s ago', description: 'Global mesh nodes' },
  { table: 'hpc_clusters', columns: 18, rows: 27, lastUpdate: '1m ago', description: 'HPC + Quantum clusters' },
  { table: 'frameworks', columns: 8, rows: 126, lastUpdate: '5m ago', description: 'ML/HPC frameworks' },
  { table: 'compute_providers', columns: 15, rows: 17, lastUpdate: '10m ago', description: 'GPU cloud providers' },
  { table: 'audit_log', columns: 6, rows: 15420, lastUpdate: 'realtime', description: 'System audit trail' },
]

const TYPE_ICONS: Record<string, React.ReactNode> = {
  'kdb+': <Table size={14} />,
  'postgresql': <Database size={14} />,
  'redis': <Activity size={14} />,
  'mongodb': <HardDrive size={14} />,
  'clickhouse': <Layers size={14} />,
}

const TYPE_COLORS: Record<string, string> = {
  'kdb+': 'text-cyber-magenta border-cyber-magenta/40',
  'postgresql': 'text-cyber-cyan border-cyber-cyan/40',
  'redis': 'text-cyber-red border-cyber-red/40',
  'mongodb': 'text-cyber-green border-cyber-green/40',
  'clickhouse': 'text-cyber-orange border-cyber-orange/40',
}

export default function DatabaseIntegrationView() {
  const [selectedDB, setSelectedDB] = useState<DBConnection | null>(null)
  const [activeTab, setActiveTab] = useState<'connections' | 'schema' | 'queries'>('connections')

  return (
    <div className="h-full flex flex-col p-4 gap-4 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-cyber-cyan flex items-center gap-2">
            <Database className="text-cyber-magenta" />
            DATABASE INTEGRATION
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            kdb+ • PostgreSQL • Redis • MongoDB • ClickHouse
          </p>
        </div>
        <div className="flex gap-2">
          {['connections', 'schema', 'queries'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-3 py-1.5 rounded border text-[10px] font-bold tracking-wider transition-all capitalize
                ${activeTab === tab 
                  ? 'text-cyber-cyan border-cyber-cyan' 
                  : 'text-slate-400 border-slate-600 hover:border-slate-500'}`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-3">
        <div className="bg-cyber-card border border-cyber-border rounded-lg p-3">
          <div className="text-[10px] text-slate-500 uppercase">Connections</div>
          <div className="text-xl font-bold text-cyber-green">{DB_CONNECTIONS.filter(d => d.status === 'connected').length}/{DB_CONNECTIONS.length}</div>
        </div>
        <div className="bg-cyber-card border border-cyber-border rounded-lg p-3">
          <div className="text-[10px] text-slate-500 uppercase">Total Size</div>
          <div className="text-xl font-bold text-cyber-cyan">
            {DB_CONNECTIONS.reduce((a, d) => a + d.size_gb, 0).toFixed(1)} GB
          </div>
        </div>
        <div className="bg-cyber-card border border-cyber-border rounded-lg p-3">
          <div className="text-[10px] text-slate-500 uppercase">Avg Latency</div>
          <div className="text-xl font-bold text-cyber-orange">
            {(DB_CONNECTIONS.reduce((a, d) => a + d.latency, 0) / DB_CONNECTIONS.length).toFixed(1)} ms
          </div>
        </div>
        <div className="bg-cyber-card border border-cyber-border rounded-lg p-3">
          <div className="text-[10px] text-slate-500 uppercase">kdb+ Tables</div>
          <div className="text-xl font-bold text-cyber-magenta">{KDB_SCHEMA.length}</div>
        </div>
        <div className="bg-cyber-card border border-cyber-border rounded-lg p-3">
          <div className="text-[10px] text-slate-500 uppercase">Total Rows</div>
          <div className="text-xl font-bold text-cyber-purple">
            {(KDB_SCHEMA.reduce((a, t) => a + t.rows, 0) / 1000).toFixed(1)}K
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden flex gap-4">
        {/* Left: Connections */}
        <div className="flex-1 overflow-y-auto">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">Database Connections</div>
          <div className="flex flex-col gap-2">
            {DB_CONNECTIONS.map(db => (
              <div
                key={db.id}
                onClick={() => setSelectedDB(db)}
                className={`bg-cyber-card border rounded-lg p-3 cursor-pointer transition-all
                  ${selectedDB?.id === db.id ? 'border-cyber-cyan' : 'border-cyber-border hover:border-cyber-cyan/40'}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={`p-1.5 rounded ${TYPE_COLORS[db.type]}`}>
                      {TYPE_ICONS[db.type]}
                    </div>
                    <div>
                      <div className="font-bold text-sm">{db.name}</div>
                      <div className="text-[9px] text-slate-500 font-mono">{db.host}:{db.port}</div>
                    </div>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${db.status === 'connected' ? 'bg-cyber-green' : db.status === 'error' ? 'bg-cyber-red' : 'bg-cyber-orange'}`} 
                    style={{ boxShadow: db.status === 'connected' ? '0 0 6px #3fb950' : undefined }}/>
                </div>
                <div className="flex items-center gap-4 text-[9px]">
                  <span className="text-slate-400">{db.type}</span>
                  <span className="text-cyber-cyan font-mono">{db.latency}ms</span>
                  <span className="text-cyber-orange">{db.size_gb} GB</span>
                  {db.tables > 0 && <span className="text-cyber-magenta">{db.tables} tables</span>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: KDB+ Schema */}
        <div className="flex-1 overflow-y-auto">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">KDB+ Schema (Mothership)</div>
          <div className="flex flex-col gap-2">
            {KDB_SCHEMA.map(table => (
              <div key={table.table} className="bg-cyber-card border border-cyber-border rounded-lg p-3">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <Table size={12} className="text-cyber-magenta" />
                    <span className="font-bold text-sm font-mono">{table.table}</span>
                  </div>
                  <span className="text-[9px] text-slate-500">{table.lastUpdate}</span>
                </div>
                <p className="text-[10px] text-slate-400 mb-2">{table.description}</p>
                <div className="flex items-center gap-4 text-[9px]">
                  <span className="text-cyber-cyan">{table.columns} cols</span>
                  <span className="text-cyber-green font-mono">{table.rows.toLocaleString()} rows</span>
                </div>
              </div>
            ))}
          </div>

          {/* SQL Query Example */}
          <div className="mt-4 bg-slate-900 border border-cyber-border rounded-lg p-3">
            <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">Sample Query (q/kdb+)</div>
            <pre className="text-[9px] font-mono text-cyber-cyan overflow-x-auto">
{`// Select all HPC clusters with >1000 nodes
select from hpc_clusters 
  where total_nodes > 1000 
  order by total_cores desc

// Frameworks by category
select category, count name 
  from frameworks 
  group by category`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  )
}
