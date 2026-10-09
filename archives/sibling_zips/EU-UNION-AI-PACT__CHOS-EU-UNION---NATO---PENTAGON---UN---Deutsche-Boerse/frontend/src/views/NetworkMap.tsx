import { useState, useMemo } from 'react'
import { useAPI } from '../hooks/useAPI'
import { Search, Building2, Cable, Shield, Globe, ChevronDown, ChevronUp, RefreshCw, Zap, Wifi, Server, GitBranch } from 'lucide-react'

// ── Types ──────────────────────────────────────────────────
interface IBXFacility {
  id: string; name: string; operator: string; city: string; country: string
  region: string; lat: number; lng: number; ixps: string[]; asn_count: number
  power_mw: number; floor_space_m2: number; connectors: string[]
  metro_code: string; peeringdb_id?: number; rpki_roas: number; status: string
}

interface SubmarineCable {
  id: string; name: string; rfs_year: number; length_km: number; capacity_tbps: number
  landing_points: { city: string; country: string; lat: number; lng: number }[]
  owners: string[]; status: string; color?: string
}

interface ASNRecord {
  asn: number; name: string; country: string; type: string
  ipv4_prefixes: number; ipv6_prefixes: number; peering_policy: string
  rpki_status: string; rpki_roas: number; facilities: string[]
  peers: number; ixps: string[]; description: string
}

const OPERATOR_COLORS: Record<string, string> = {
  equinix:      'text-cyber-orange border-cyber-orange/40',
  interxion:    'text-cyber-cyan border-cyber-cyan/40',
  digital_realty: 'text-cyber-magenta border-cyber-magenta/40',
  cologix:      'text-cyber-green border-cyber-green/40',
  ntt:          'text-cyber-purple border-cyber-purple/40',
  ixreach:      'text-slate-400 border-slate-500',
  maincubes:    'text-slate-400 border-slate-500',
}

const RPKI_STYLE: Record<string, string> = {
  valid:     'text-cyber-green border-cyber-green/40',
  invalid:   'text-cyber-red border-cyber-red/40',
  not_found: 'text-cyber-orange border-cyber-orange/40',
  unknown:   'text-slate-500 border-slate-600',
}

const POLICY_STYLE: Record<string, string> = {
  open:        'text-cyber-green',
  selective:   'text-cyber-cyan',
  restrictive: 'text-cyber-orange',
  no_peering:  'text-slate-500',
}

// ── Sub-Components ──────────────────────────────────────────

function IBXCard({ facility, onClick, selected }: { facility: IBXFacility; onClick: () => void; selected: boolean }) {
  const operatorColor = OPERATOR_COLORS[facility.operator] || 'text-slate-400 border-slate-500'
  return (
    <div
      onClick={onClick}
      className={`cyber-card rounded p-3 cursor-pointer transition-all duration-200 hover:border-cyber-cyan/30 animate-fade-up ${selected ? 'neon-border' : ''}`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className={`cyber-tag text-[8px] ${operatorColor}`}>{facility.operator?.toUpperCase()}</span>
            <span className="font-mono text-[9px] text-slate-500">{facility.metro_code}</span>
            {facility.status === 'expanding' && <span className="font-mono text-[8px] text-cyber-green">↑EXP</span>}
          </div>
          <div className="font-semibold text-xs text-slate-200 leading-tight">{facility.name.replace('Equinix ', '').replace('Interxion ', '')}</div>
          <div className="font-mono text-[10px] text-slate-500">{facility.city}, {facility.country}</div>
        </div>
        <div className="shrink-0 text-right">
          <div className="font-bold text-sm text-cyber-cyan tabular-nums">{facility.asn_count.toLocaleString()}</div>
          <div className="font-mono text-[9px] text-slate-500">ASNs</div>
        </div>
      </div>

      {/* IXPs */}
      <div className="flex flex-wrap gap-1 mb-2">
        {facility.ixps.slice(0, 3).map(ixp => (
          <span key={ixp} className="cyber-tag text-[8px] text-cyber-cyan/60 border-cyber-cyan/20 truncate max-w-[100px]">{ixp}</span>
        ))}
        {facility.ixps.length > 3 && <span className="font-mono text-[8px] text-slate-500">+{facility.ixps.length - 3}</span>}
      </div>

      <div className="grid grid-cols-3 gap-1 text-[9px] font-mono border-t border-cyber-border pt-2">
        <div><span className="text-slate-500">PWR </span><span className="text-cyber-orange">{facility.power_mw}MW</span></div>
        <div><span className="text-slate-500">ROA </span><span className="text-cyber-green">{(facility.rpki_roas / 1000).toFixed(1)}K</span></div>
        <div><span className="text-slate-500">CNX </span><span className="text-cyber-cyan">{facility.connectors.length}</span></div>
      </div>
    </div>
  )
}

function CableRow({ cable }: { cable: SubmarineCable }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <tr className="cursor-pointer hover:bg-cyber-cyan/3 transition-colors" onClick={() => setOpen(o => !o)}>
        <td>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full shrink-0" style={{ background: cable.color || '#00f5ff', boxShadow: `0 0 4px ${cable.color || '#00f5ff'}` }} />
            <div>
              <div className="text-slate-200 font-semibold">{cable.name}</div>
              <div className="font-mono text-[10px] text-slate-500">{cable.rfs_year} · {cable.owners[0]}{cable.owners.length > 1 ? ` +${cable.owners.length - 1}` : ''}</div>
            </div>
          </div>
        </td>
        <td><span className="font-mono text-cyber-cyan font-bold">{cable.capacity_tbps} Tbps</span></td>
        <td><span className="font-mono text-slate-400">{cable.length_km.toLocaleString()} km</span></td>
        <td><span className="font-mono text-[11px] text-slate-400">{cable.landing_points.length} points</span></td>
        <td><span className={`cyber-tag text-[9px] ${cable.status === 'active' ? 'text-cyber-green border-cyber-green/30' : cable.status === 'planned' ? 'text-cyber-orange border-cyber-orange/30' : 'text-slate-500 border-slate-600'}`}>{cable.status?.toUpperCase()}</span></td>
        <td>{open ? <ChevronUp size={11} className="text-slate-500" /> : <ChevronDown size={11} className="text-slate-500" />}</td>
      </tr>
      {open && (
        <tr className="bg-cyber-bg/60">
          <td colSpan={6} className="px-4 py-2">
            <div className="flex flex-wrap gap-2">
              {cable.landing_points.map((p, i) => (
                <div key={i} className="flex items-center gap-1 font-mono text-[10px]">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: cable.color || '#00f5ff' }} />
                  <span className="text-slate-300">{p.city}, {p.country}</span>
                  {i < cable.landing_points.length - 1 && <span className="text-slate-600 ml-1">→</span>}
                </div>
              ))}
            </div>
            <div className="mt-1 font-mono text-[10px] text-slate-500">Owners: {cable.owners.join(' · ')}</div>
          </td>
        </tr>
      )}
    </>
  )
}

function ASNRow({ record }: { record: ASNRecord }) {
  return (
    <tr className="hover:bg-cyber-cyan/3 transition-colors">
      <td><span className="font-mono text-cyber-cyan font-bold text-xs">AS{record.asn}</span></td>
      <td>
        <div className="font-semibold text-xs text-slate-200">{record.name}</div>
        <div className="font-mono text-[10px] text-slate-500">{record.description}</div>
      </td>
      <td><span className={`cyber-tag text-[9px] ${record.type === 'tier1' ? 'text-cyber-magenta border-cyber-magenta/30' : record.type === 'cdn' ? 'text-cyber-orange border-cyber-orange/30' : 'text-slate-400 border-slate-600'}`}>{record.type?.toUpperCase()?.replace('_', '')}</span></td>
      <td>
        <div className="font-mono text-[10px]">
          <span className="text-cyber-cyan">v4: {record.ipv4_prefixes.toLocaleString()}</span>
          <span className="text-slate-500 mx-1">/</span>
          <span className="text-cyber-magenta">v6: {record.ipv6_prefixes.toLocaleString()}</span>
        </div>
      </td>
      <td><span className={`font-mono text-[11px] ${POLICY_STYLE[record.peering_policy]}`}>{record.peering_policy?.toUpperCase()}</span></td>
      <td><span className={`cyber-tag text-[9px] ${RPKI_STYLE[record.rpki_status]}`}>{record.rpki_status?.toUpperCase()?.replace('_', ' ')}</span></td>
      <td><span className="font-mono text-cyber-green font-bold text-sm">{record.peers.toLocaleString()}</span></td>
    </tr>
  )
}

interface CloudConnector {
  id: string; name: string; type: string; cloud_provider: string
  ibx_id: string; ibx_name: string; city: string; country: string
  bandwidth_gbps: number[]; port_speed_gbps: number
  redundancy: string; status: string; cloud_region: string; pops: number
}
interface ConnectorStats {
  total_connectors: number; megaport_locations: number
  possible_vxc_combinations: number; total_bandwidth_gbps: number
  by_type: Record<string, number>; by_provider: Record<string, number>; ibx_coverage: number
}

const PROV_COLOR: Record<string, string> = {
  AWS: 'text-cyber-orange border-cyber-orange/30',
  Azure: 'text-blue-400 border-blue-400/30',
  GCP: 'text-cyber-green border-cyber-green/30',
  OCI: 'text-red-400 border-red-400/30',
  IBM: 'text-blue-600 border-blue-600/30',
  Alibaba: 'text-orange-500 border-orange-500/30',
  Tencent: 'text-cyan-500 border-cyan-500/30',
  Megaport: 'text-cyber-magenta border-cyber-magenta/30',
}
const PROV_DOT: Record<string, string> = {
  AWS: '#ff6b00', Azure: '#3b82f6', GCP: '#00ff41',
  OCI: '#ef4444', IBM: '#2563eb', Alibaba: '#f97316',
  Tencent: '#06b6d4', Megaport: '#ff00e5',
}
const TYPE_SHORT: Record<string, string> = {
  aws_direct_connect: 'AWS DX', azure_expressroute: 'ExpressRoute',
  gcp_interconnect: 'GCP IX', oci_fastconnect: 'FastConnect',
  ibm_directlink: 'DirectLink', megaport_vxc: 'MP VXC', equinix_fabric: 'EQ Fabric',
}

// ── Main View ───────────────────────────────────────────────
type Tab = 'ibx' | 'cables' | 'asn' | 'rpki' | 'connectors' | 'pqc'

export default function NetworkMap() {
  const [tab, setTab] = useState<Tab>('ibx')
  const [search, setSearch] = useState('')
  const [filterRegion, setFilterRegion] = useState('all')
  const [filterOperator, setFilterOperator] = useState('all')
  const [filterRPKI, setFilterRPKI] = useState('all')
  const [filterPolicy, setFilterPolicy] = useState('all')
  const [selectedIBX, setSelectedIBX] = useState<IBXFacility | null>(null)

  const { data: ibxData, loading: ibxLoading, refetch: ibxRefetch } = useAPI<{ facilities: IBXFacility[]; summary: any; total: number }>('/api/ibx', 0)
  const { data: cableData, loading: cableLoading } = useAPI<{ cables: SubmarineCable[]; total_capacity_tbps: number; total_length_km: number }>('/api/cables', 0)
  const { data: asnData, loading: asnLoading } = useAPI<{ records: ASNRecord[]; stats: any }>('/api/asn', 0)
  const { data: rpkiData } = useAPI<any>('/api/rpki/summary', 10000)
  const { data: connectorData } = useAPI<{ connectors: CloudConnector[]; total: number; stats: ConnectorStats }>('/api/connectors', 0)
  const { data: pqcData } = useAPI<{ deployments: any[]; vendors: any[]; summary: any }>('/api/security/pqc', 0)

  const regions = useMemo(() => ['all', ...new Set((ibxData?.facilities || []).map(f => f.region))], [ibxData])

  const filteredIBX = useMemo(() => {
    let r = ibxData?.facilities || []
    if (filterRegion !== 'all') r = r.filter(f => f.region === filterRegion)
    if (filterOperator !== 'all') r = r.filter(f => f.operator === filterOperator)
    if (search) r = r.filter(f => f.name.toLowerCase().includes(search.toLowerCase()) || f.city.toLowerCase().includes(search.toLowerCase()) || f.ixps.some(i => i.toLowerCase().includes(search.toLowerCase())))
    return r
  }, [ibxData, filterRegion, filterOperator, search])

  const filteredASN = useMemo(() => {
    let r = asnData?.records || []
    if (filterRPKI !== 'all') r = r.filter(a => a.rpki_status === filterRPKI)
    if (filterPolicy !== 'all') r = r.filter(a => a.peering_policy === filterPolicy)
    if (search) r = r.filter(a => a.name.toLowerCase().includes(search.toLowerCase()) || String(a.asn).includes(search))
    return r
  }, [asnData, filterRPKI, filterPolicy, search])

  // Group connectors by IBX
  const connectorsByIBX = useMemo(() => {
    const map: Record<string, CloudConnector[]> = {}
    ;(connectorData?.connectors || []).forEach(c => {
      if (!map[c.ibx_id]) map[c.ibx_id] = []
      map[c.ibx_id].push(c)
    })
    return map
  }, [connectorData])

  const TABS: { id: Tab; icon: any; label: string; count?: number }[] = [
    { id: 'ibx',        icon: Building2,  label: 'IBX FACILITIES',   count: ibxData?.total },
    { id: 'cables',     icon: Cable,      label: 'SUBMARINE CABLES', count: cableData?.cables.length },
    { id: 'asn',        icon: Globe,      label: 'ASN / BGP',        count: asnData?.records.length },
    { id: 'rpki',       icon: Shield,     label: 'RPKI STATUS' },
    { id: 'connectors', icon: GitBranch,  label: 'SDN CONNECTORS',   count: connectorData?.total },
    { id: 'pqc',        icon: Shield,     label: 'PQC STATUS',       count: pqcData?.summary?.total_deployments },
  ]

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="shrink-0 border-b border-cyber-border bg-cyber-card/50 px-4 py-2">
        <div className="flex items-center gap-4 flex-wrap">
          {/* Tabs */}
          <div className="flex gap-1">
            {TABS.map(({ id, icon: Icon, label, count }) => (
              <button
                key={id}
                onClick={() => { setTab(id); setSearch('') }}
                className={`flex items-center gap-1.5 px-3 py-1.5 font-mono text-[10px] tracking-wider transition-all border ${
                  tab === id
                    ? 'border-cyber-cyan text-cyber-cyan bg-cyber-cyan/10'
                    : 'border-transparent text-slate-500 hover:text-cyber-cyan/70 hover:border-cyber-border'
                }`}
              >
                <Icon size={11} />
                {label}
                {count !== undefined && <span className="text-[9px] opacity-60">({count})</span>}
              </button>
            ))}
          </div>

          {/* Search */}
          {tab !== 'rpki' && (
            <div className="flex items-center gap-2 bg-cyber-card border border-cyber-border px-2 py-1 flex-1 min-w-[140px] max-w-[200px]">
              <Search size={11} className="text-slate-500" />
              <input
                className="bg-transparent font-mono text-xs text-slate-300 placeholder-slate-600 outline-none flex-1"
                placeholder={`search ${tab}...`}
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          )}

          {/* Filters */}
          {tab === 'ibx' && (
            <>
              <select className="cyber-select text-xs" value={filterRegion} onChange={e => setFilterRegion(e.target.value)}>
                {regions.map(r => <option key={r} value={r}>{r === 'all' ? 'ALL REGIONS' : r}</option>)}
              </select>
              <select className="cyber-select text-xs" value={filterOperator} onChange={e => setFilterOperator(e.target.value)}>
                <option value="all">ALL OPERATORS</option>
                {['equinix','interxion','digital_realty','cologix','ntt','ixreach','maincubes'].map(o => <option key={o} value={o}>{o.toUpperCase()}</option>)}
              </select>
            </>
          )}
          {tab === 'asn' && (
            <>
              <select className="cyber-select text-xs" value={filterRPKI} onChange={e => setFilterRPKI(e.target.value)}>
                <option value="all">ALL RPKI</option>
                {['valid','invalid','not_found','unknown'].map(r => <option key={r} value={r}>{r.toUpperCase().replace('_', ' ')}</option>)}
              </select>
              <select className="cyber-select text-xs" value={filterPolicy} onChange={e => setFilterPolicy(e.target.value)}>
                <option value="all">ALL POLICIES</option>
                {['open','selective','restrictive','no_peering'].map(p => <option key={p} value={p}>{p.toUpperCase()}</option>)}
              </select>
            </>
          )}
          {tab === 'connectors' && connectorData?.stats && (
            <div className="flex gap-4 text-[10px] font-mono ml-2">
              <span className="text-slate-500">CONNECTORS <span className="text-cyber-magenta font-bold">{connectorData.stats.total_connectors}</span></span>
              <span className="text-slate-500">VXC MATRIX <span className="text-cyber-green font-bold" style={{textShadow:'0 0 8px #00ff41'}}>{connectorData.stats.possible_vxc_combinations.toLocaleString()}</span></span>
              <span className="text-slate-500">IBX COVERAGE <span className="text-cyber-orange font-bold">{connectorData.stats.ibx_coverage}</span></span>
              <span className="text-slate-500">BW <span className="text-cyber-cyan font-bold">{connectorData.stats.total_bandwidth_gbps.toLocaleString()} Gbps</span></span>
            </div>
          )}

          <button onClick={ibxRefetch} className="cyber-btn py-1 flex items-center gap-1 text-xs ml-auto">
            <RefreshCw size={10} /> SYNC
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      {tab === 'ibx' && ibxData && (
        <div className="shrink-0 border-b border-cyber-border bg-cyber-bg px-4 py-2 flex gap-6 text-[10px] font-mono overflow-x-auto">
          {[
            { label: 'FACILITIES',  val: ibxData.total,                                    color: 'text-cyber-cyan' },
            { label: 'TOTAL ASNs',  val: ibxData.summary.total_asns.toLocaleString(),       color: 'text-cyber-magenta' },
            { label: 'TOTAL POWER', val: `${ibxData.summary.total_power_mw} MW`,            color: 'text-cyber-orange' },
            { label: 'TOTAL ROAs',  val: ibxData.summary.total_rpki_roas.toLocaleString(),  color: 'text-cyber-green' },
          ].map(({ label, val, color }) => (
            <div key={label} className="flex gap-2 items-center shrink-0">
              <span className="text-slate-500">{label}</span>
              <span className={`font-bold ${color}`}>{val}</span>
            </div>
          ))}
          <div className="flex gap-1 flex-wrap ml-4">
            {Object.entries(ibxData.summary.by_region).map(([region, count]) => (
              <span key={region} className="cyber-tag text-[8px] text-cyber-cyan/60 border-cyber-cyan/20">{region}: {String(count)}</span>
            ))}
          </div>
        </div>
      )}

      {tab === 'cables' && cableData && (
        <div className="shrink-0 border-b border-cyber-border bg-cyber-bg px-4 py-2 flex gap-6 text-[10px] font-mono">
          <div className="flex gap-2 items-center"><span className="text-slate-500">CABLES</span><span className="text-cyber-cyan font-bold">{cableData.cables.length}</span></div>
          <div className="flex gap-2 items-center"><span className="text-slate-500">TOTAL CAPACITY</span><span className="text-cyber-magenta font-bold">{cableData.total_capacity_tbps.toLocaleString()} Tbps</span></div>
          <div className="flex gap-2 items-center"><span className="text-slate-500">TOTAL LENGTH</span><span className="text-cyber-orange font-bold">{(cableData.total_length_km / 1000).toFixed(0)}K km</span></div>
        </div>
      )}

      {tab === 'asn' && asnData && (
        <div className="shrink-0 border-b border-cyber-border bg-cyber-bg px-4 py-2 flex gap-6 text-[10px] font-mono">
          {[
            { label: 'NETWORKS',     val: asnData.stats.total_peers.toLocaleString() + ' peers',      color: 'text-cyber-cyan' },
            { label: 'IPv4 PFXS',    val: asnData.stats.total_ipv4_prefixes.toLocaleString(),         color: 'text-cyber-magenta' },
            { label: 'IPv6 PFXS',    val: asnData.stats.total_ipv6_prefixes.toLocaleString(),         color: 'text-cyber-orange' },
            { label: 'RPKI VALID',   val: `${asnData.stats.rpki_valid}/${asnData.records.length}`,   color: 'text-cyber-green' },
          ].map(({ label, val, color }) => (
            <div key={label} className="flex gap-2 items-center">
              <span className="text-slate-500">{label}</span>
              <span className={`font-bold ${color}`}>{val}</span>
            </div>
          ))}
        </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-hidden flex">
        {/* IBX Grid */}
        {tab === 'ibx' && (
          <div className="flex-1 overflow-y-auto p-4">
            {ibxLoading ? (
              <div className="flex items-center justify-center h-full font-mono text-cyber-cyan/50 text-sm">
                <RefreshCw size={14} className="animate-spin mr-2" /> LOADING IBX DATA...
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {filteredIBX.map(f => (
                  <IBXCard key={f.id} facility={f} selected={selectedIBX?.id === f.id} onClick={() => setSelectedIBX(selectedIBX?.id === f.id ? null : f)} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* IBX Detail Panel */}
        {tab === 'ibx' && selectedIBX && (
          <div className="w-72 shrink-0 border-l border-cyber-border bg-cyber-card overflow-y-auto p-4 animate-slide-in">
            <div className="font-mono text-[9px] text-cyber-cyan/60 tracking-widest mb-2">{selectedIBX.metro_code} // IBX DETAIL</div>
            <div className="font-bold text-cyber-cyan text-sm mb-1">{selectedIBX.name}</div>
            <div className="font-mono text-[11px] text-slate-400 mb-3">{selectedIBX.city}, {selectedIBX.country} · {selectedIBX.region}</div>

            <div className="grid grid-cols-2 gap-2 text-[11px] mb-3">
              {[
                { icon: Server,  label: 'ASNs',     val: selectedIBX.asn_count.toLocaleString(),    color: 'text-cyber-cyan' },
                { icon: Zap,     label: 'Power',    val: `${selectedIBX.power_mw} MW`,              color: 'text-cyber-orange' },
                { icon: Shield,  label: 'ROAs',     val: selectedIBX.rpki_roas.toLocaleString(),    color: 'text-cyber-green' },
                { icon: Globe,   label: 'Floor m²', val: selectedIBX.floor_space_m2.toLocaleString(), color: 'text-cyber-magenta' },
              ].map(({ icon: Icon, label, val, color }) => (
                <div key={label} className="cyber-card rounded p-2">
                  <div className="flex items-center gap-1 mb-0.5">
                    <Icon size={9} className="text-slate-500" />
                    <span className="font-mono text-[9px] text-slate-500 tracking-wider">{label}</span>
                  </div>
                  <div className={`font-mono font-bold text-sm ${color}`}>{val}</div>
                </div>
              ))}
            </div>

            <div className="mb-3">
              <div className="font-mono text-[9px] text-cyber-cyan/60 tracking-widest mb-1.5">IXPs PRESENT</div>
              <div className="flex flex-wrap gap-1">
                {selectedIBX.ixps.map(ixp => (
                  <span key={ixp} className="cyber-tag text-[9px] text-cyber-cyan border-cyber-cyan/30">{ixp}</span>
                ))}
              </div>
            </div>

            <div className="mb-3">
              <div className="font-mono text-[9px] text-cyber-cyan/60 tracking-widest mb-1.5">CONNECTORS</div>
              <div className="flex flex-col gap-1">
                {selectedIBX.connectors.map(c => (
                  <div key={c} className="flex items-center gap-2 font-mono text-[11px]">
                    <Wifi size={9} className="text-cyber-green" />
                    <span className="text-slate-300">{c}</span>
                  </div>
                ))}
              </div>
            </div>

            {selectedIBX.peeringdb_id && (
              <a
                href={`https://www.peeringdb.com/fac/${selectedIBX.peeringdb_id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="cyber-btn w-full text-center block py-1 text-xs"
              >
                VIEW ON PEERINGDB →
              </a>
            )}
          </div>
        )}

        {/* SDN CONNECTORS Tab */}
        {tab === 'connectors' && (
          <div className="flex-1 overflow-y-auto p-4">
            {/* Provider summary row */}
            {connectorData?.stats?.by_provider && (
              <div className="flex gap-2 flex-wrap mb-4">
                {Object.entries(connectorData.stats.by_provider).sort((a,b)=>b[1]-a[1]).map(([prov, cnt]) => (
                  <div key={prov} className={`cyber-tag text-[10px] ${PROV_COLOR[prov] || 'text-slate-400 border-slate-500'} px-2 py-1`}>
                    <span className="font-bold">{prov}</span>
                    <span className="opacity-60 ml-1">×{String(cnt)}</span>
                  </div>
                ))}
              </div>
            )}

            {/* IBX connector grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {Object.entries(connectorsByIBX).map(([ibxId, conns]) => {
                const ibxFacility = ibxData?.facilities.find(f => f.id === ibxId)
                const providers = [...new Set(conns.map(c => c.cloud_provider))]
                const totalBW = Math.max(...conns.map(c => Math.max(...c.bandwidth_gbps)))
                return (
                  <div key={ibxId} className="cyber-card rounded p-3 border border-cyber-border hover:border-cyber-magenta/30 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-[11px] font-bold text-cyber-orange border border-cyber-orange/30 px-1.5 py-0.5 rounded">{ibxId}</span>
                      <span className="font-mono text-[9px] text-slate-500">{conns[0].city}</span>
                    </div>
                    {ibxFacility && (
                      <div className="font-mono text-[10px] text-slate-400 mb-2 truncate">{ibxFacility.name}</div>
                    )}
                    <div className="flex flex-wrap gap-1 mb-2">
                      {providers.map(p => (
                        <span key={p} className="inline-flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: PROV_DOT[p] || '#888', boxShadow: `0 0 4px ${PROV_DOT[p] || '#888'}` }} />
                          <span className={`font-mono text-[9px] ${PROV_COLOR[p]?.split(' ')[0] || 'text-slate-400'}`}>{p}</span>
                        </span>
                      ))}
                    </div>
                    <div className="flex justify-between items-end">
                      <div className="flex flex-col gap-0.5">
                        {conns.map(c => (
                          <span key={c.id} className="font-mono text-[9px] text-slate-500">{TYPE_SHORT[c.type] || c.type}</span>
                        ))}
                      </div>
                      <span className="font-mono text-[11px] text-cyber-green font-bold">{totalBW}G</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Cables Table */}
        {tab === 'cables' && (
          <div className="flex-1 overflow-y-auto">
            {cableLoading ? (
              <div className="flex items-center justify-center h-full font-mono text-cyber-cyan/50 text-sm">
                <RefreshCw size={14} className="animate-spin mr-2" /> LOADING CABLE DATA...
              </div>
            ) : (
              <table className="cyber-table">
                <thead className="sticky top-0 bg-cyber-card z-10">
                  <tr>
                    <th>CABLE NAME</th><th>CAPACITY</th><th>LENGTH</th><th>LANDING PTS</th><th>STATUS</th><th></th>
                  </tr>
                </thead>
                <tbody>
                  {(cableData?.cables || []).map(c => <CableRow key={c.id} cable={c} />)}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* ASN Table */}
        {tab === 'asn' && (
          <div className="flex-1 overflow-y-auto">
            {asnLoading ? (
              <div className="flex items-center justify-center h-full font-mono text-cyber-cyan/50 text-sm">
                <RefreshCw size={14} className="animate-spin mr-2" /> LOADING ASN DATA...
              </div>
            ) : (
              <table className="cyber-table">
                <thead className="sticky top-0 bg-cyber-card z-10">
                  <tr>
                    <th>ASN</th><th>NETWORK</th><th>TYPE</th><th>PREFIXES</th><th>POLICY</th><th>RPKI</th><th>PEERS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredASN.map(r => <ASNRow key={r.asn} record={r} />)}
                  {filteredASN.length === 0 && (
                    <tr><td colSpan={7} className="text-center py-8 text-slate-600 font-mono text-sm">NO RECORDS FOUND</td></tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* RPKI Dashboard */}
        {/* PQC Tab */}
        {tab === 'pqc' && (
          <div className="flex-1 overflow-y-auto p-6">
            {pqcData && (
              <div className="max-w-4xl mx-auto flex flex-col gap-6">
                <div>
                  <div className="font-mono text-[10px] text-cyber-cyan/60 tracking-widest mb-3">POST-QUANTUM CRYPTOGRAPHY // NIST FIPS 203/204/205 ROLLOUT</div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: 'DEPLOYED', val: pqcData.summary.by_status.deployed || 0, color: '#00ff41', bg: 'bg-cyber-green/10 border-cyber-green/30' },
                      { label: 'PILOT', val: pqcData.summary.by_status.pilot || 0, color: '#00f5ff', bg: 'bg-cyber-cyan/10 border-cyber-cyan/30' },
                      { label: 'PLANNED', val: pqcData.summary.by_status.planned || 0, color: '#ff6b00', bg: 'bg-cyber-orange/10 border-cyber-orange/30' },
                      { label: 'EVALUATING', val: pqcData.summary.by_status.evaluating || 0, color: '#7f00ff', bg: 'bg-purple-900/30 border-purple-500/30' },
                    ].map(({ label, val, color, bg }) => (
                      <div key={label} className={`cyber-card rounded p-4 border ${bg}`}>
                        <div className="font-mono text-[9px] tracking-widest mb-2" style={{ color }}>{label}</div>
                        <div className="font-bold text-3xl mb-1" style={{ color, textShadow: `0 0 12px ${color}` }}>{val}</div>
                        <div className="font-mono text-[11px] text-slate-500">deployments</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="cyber-card rounded p-4">
                    <div className="font-mono text-[9px] text-cyber-cyan/60 tracking-widest mb-3">NODES WITH PQC</div>
                    <div className="font-bold text-4xl text-cyber-cyan" style={{ textShadow: '0 0 16px #00f5ff' }}>{pqcData.summary.nodes_with_pqc}</div>
                    <div className="font-mono text-[11px] text-slate-500 mt-1">HPC nodes with at least one PQC layer</div>
                  </div>
                  <div className="cyber-card rounded p-4">
                    <div className="font-mono text-[9px] text-cyber-orange/60 tracking-widest mb-3">PERFORMANCE IMPACT</div>
                    <div className="font-bold text-4xl text-cyber-orange" style={{ textShadow: '0 0 16px #ff6b00' }}>{pqcData.summary.avg_performance_impact}%</div>
                    <div className="font-mono text-[11px] text-slate-500 mt-1">average latency overhead</div>
                  </div>
                </div>

                <div className="cyber-card rounded p-4">
                  <div className="font-mono text-[9px] text-cyber-cyan/60 tracking-widest mb-3">DEPLOYMENT MATRIX // BY PROTOCOL LAYER</div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-[11px] font-mono">
                    {Object.entries(pqcData.summary.by_layer).sort((a, b) => b[1] - a[1]).map(([layer, count]) => (
                      <div key={layer} className="flex items-center justify-between border-b border-cyber-border pb-2">
                        <span className="text-slate-500 uppercase">{layer.replace(/-/g, ' ')}</span>
                        <span className="font-bold text-cyber-cyan">{String(count)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="cyber-card rounded p-4">
                  <div className="font-mono text-[9px] text-cyber-magenta/60 tracking-widest mb-3">ALGORITHM DISTRIBUTION</div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-[11px] font-mono">
                    {Object.entries(pqcData.summary.by_algorithm).sort((a, b) => b[1] - a[1]).map(([alg, count]) => (
                      <div key={alg} className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full shrink-0" style={{
                          background: alg.includes('ML-KEM') ? '#00f5ff' : alg.includes('ML-DSA') ? '#ff00e5' : '#ff6b00',
                          boxShadow: `0 0 4px ${alg.includes('ML-KEM') ? '#00f5ff' : alg.includes('ML-DSA') ? '#ff00e5' : '#ff6b00'}`
                        }} />
                        <span className="text-slate-400 flex-1">{alg}</span>
                        <span className="font-bold text-cyber-cyan">{String(count)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="cyber-card rounded p-4">
                  <div className="font-mono text-[9px] text-cyber-green/60 tracking-widest mb-3">VENDOR READINESS</div>
                  <div className="space-y-2 text-[11px] font-mono">
                    {pqcData.vendors.map((v: any) => (
                      <div key={v.vendor + v.product} className="flex items-center gap-3 border-b border-cyber-border pb-2">
                        <div className="w-24 shrink-0">
                          <div className="text-slate-300 font-bold">{v.vendor}</div>
                          <div className="text-[9px] text-slate-500">{v.product}</div>
                        </div>
                        <div className="flex-1 flex gap-2 flex-wrap">
                          {[
                            { k: 'ML-KEM', s: v.ml_kem_status },
                            { k: 'ML-DSA', s: v.ml_dsa_status },
                            { k: 'SLH-DSA', s: v.slh_dsa_status },
                          ].map(({ k, s }) => (
                            <span key={k} className={`cyber-tag text-[8px] px-1.5 py-0.5 ${
                              s === 'deployed' ? 'text-cyber-green border-cyber-green/30' :
                              s === 'pilot' ? 'text-cyber-cyan border-cyber-cyan/30' :
                              s === 'evaluating' ? 'text-cyber-orange border-cyber-orange/30' :
                              'text-slate-500 border-slate-600'
                            }`}>{k}: {s?.toUpperCase()}</span>
                          ))}
                        </div>
                        <span className="text-[9px] text-slate-500 w-48 truncate">{v.notes}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'rpki' && (
          <div className="flex-1 overflow-y-auto p-6">
            {rpkiData && (
              <div className="max-w-3xl mx-auto flex flex-col gap-6">
                <div>
                  <div className="font-mono text-[10px] text-cyber-cyan/60 tracking-widest mb-3">RPKI VALIDATION SUMMARY // ROUTE ORIGIN AUTHORIZATION</div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: 'VALID ASNs',  val: rpkiData.valid,     pct: ((rpkiData.valid / rpkiData.total_asns) * 100).toFixed(0), color: '#00ff41', bg: 'bg-cyber-green/10 border-cyber-green/30' },
                      { label: 'INVALID',     val: rpkiData.invalid,   pct: ((rpkiData.invalid / rpkiData.total_asns) * 100).toFixed(0), color: '#ff0054', bg: 'bg-cyber-red/10 border-cyber-red/30' },
                      { label: 'NOT FOUND',   val: rpkiData.not_found, pct: ((rpkiData.not_found / rpkiData.total_asns) * 100).toFixed(0), color: '#ff6b00', bg: 'bg-cyber-orange/10 border-cyber-orange/30' },
                      { label: 'UNKNOWN',     val: rpkiData.unknown,   pct: ((rpkiData.unknown / rpkiData.total_asns) * 100).toFixed(0), color: '#444', bg: 'bg-slate-800/50 border-slate-600' },
                    ].map(({ label, val, pct, color, bg }) => (
                      <div key={label} className={`cyber-card rounded p-4 border ${bg}`}>
                        <div className="font-mono text-[9px] tracking-widest mb-2" style={{ color }}>{label}</div>
                        <div className="font-bold text-3xl mb-1" style={{ color, textShadow: `0 0 12px ${color}` }}>{val}</div>
                        <div className="font-mono text-[11px] text-slate-500">{pct}%</div>
                        <div className="mt-2 h-1 bg-cyber-border rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color, boxShadow: `0 0 4px ${color}` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="cyber-card rounded p-4">
                    <div className="font-mono text-[9px] text-cyber-cyan/60 tracking-widest mb-3">GLOBAL ROA OBJECTS</div>
                    <div className="font-bold text-4xl text-cyber-cyan" style={{ textShadow: '0 0 16px #00f5ff' }}>{rpkiData.total_roas.toLocaleString()}</div>
                    <div className="font-mono text-[11px] text-slate-500 mt-1">Route Origin Authorizations in database</div>
                  </div>
                  <div className="cyber-card rounded p-4">
                    <div className="font-mono text-[9px] text-cyber-cyan/60 tracking-widest mb-3">COVERAGE</div>
                    <div className="font-bold text-4xl text-cyber-green" style={{ textShadow: '0 0 16px #00ff41' }}>{rpkiData.coverage_pct}%</div>
                    <div className="font-mono text-[11px] text-slate-500 mt-1">of tracked ASNs have valid RPKI</div>
                  </div>
                </div>

                <div className="cyber-card rounded p-4">
                  <div className="font-mono text-[9px] text-cyber-cyan/60 tracking-widest mb-3">SECURITY POSTURE // BGP HIJACKING PREVENTION</div>
                  <div className="grid grid-cols-3 gap-4 text-[11px]">
                    {[
                      { label: 'RPKI-ROV Enforcement', val: 'Active', status: 'ok' },
                      { label: 'BGP Session Auth', val: 'MD5 + PQC', status: 'ok' },
                      { label: 'ML-KEM TLS 1.3', val: 'FIPS 203', status: 'ok' },
                      { label: 'Route Leak Detection', val: 'Monitoring', status: 'warn' },
                      { label: 'AS-PATH Validation', val: 'Partial', status: 'warn' },
                      { label: 'IRR Filtering', val: 'Active', status: 'ok' },
                    ].map(({ label, val, status }) => (
                      <div key={label} className="flex items-center justify-between border-b border-cyber-border pb-2">
                        <div>
                          <div className="text-slate-500 font-mono text-[9px] tracking-wider">{label}</div>
                          <div className="text-slate-300 font-mono">{val}</div>
                        </div>
                        <div className={`w-2 h-2 rounded-full ${status === 'ok' ? 'bg-cyber-green' : 'bg-cyber-orange'}`}
                          style={{ boxShadow: status === 'ok' ? '0 0 6px #00ff41' : '0 0 6px #ff6b00' }} />
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 font-mono text-[10px] text-slate-600">Last validated: {rpkiData.timestamp?.substring(0, 19)} UTC</div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
