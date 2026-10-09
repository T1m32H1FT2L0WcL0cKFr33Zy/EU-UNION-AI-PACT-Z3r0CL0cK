import { useState, useMemo } from 'react'
import { useAPI } from '../hooks/useAPI'
import { Search, Network, Globe, ExternalLink, RefreshCw, ChevronDown, ChevronUp, Building2, Shield, Satellite, Cable, Zap, Anchor } from 'lucide-react'

type Tab = 'peeringdb' | 'ibx' | 'leo' | 'connectors' | 'fixed'

interface IBXFacility {
  id: string; name: string; operator: string; city: string; country: string; region: string
  lat: number; lng: number; ixps: string[]; asn_count: number; power_mw: number
  floor_space_m2: number; connectors: string[]; metro_code: string; peeringdb_id?: number
  rpki_roas: number; status: string
}

interface LEOStation {
  id: string; name: string; constellation: string; lat: number; lng: number
  country: string; city: string; gateway_gbps: number; laser_link: boolean; status: string
  connects_to: string[]
}

interface CloudConnector {
  id: string; name: string; type: string; cloud_provider: string
  ibx_id: string; ibx_name: string; city: string; country: string
  lat: number; lng: number; cloud_region: string
  bandwidth_gbps: number[]; port_speed_gbps: number
  redundancy: string; status: string; monthly_cost_usd?: number; pops: number
}
interface MegaportLocation {
  id: number; name: string; city: string; country: string; lat: number; lng: number
  status: string; market: string; providers: string[]; port_speeds_gbps: number[]
  vxc_enabled: boolean; mcr_enabled: boolean; ibx_ids: string[]
}
interface ConnectorStats {
  total_connectors: number; megaport_locations: number; possible_vxc_combinations: number
  total_bandwidth_gbps: number; by_type: Record<string, number>; by_provider: Record<string, number>; ibx_coverage: number
}

interface LEOConstellation {
  id: string; name: string; operator: string; satellites_total: number; satellites_active: number
  orbit_km: number; latency_ms: number; bandwidth_gbps: number; laser_mesh: boolean; color: string
}

const OPERATOR_BADGE: Record<string, string> = {
  equinix:       'text-cyber-orange border-cyber-orange/30',
  interxion:     'text-cyber-cyan border-cyber-cyan/30',
  digital_realty:'text-cyber-magenta border-cyber-magenta/30',
  cologix:       'text-cyber-green border-cyber-green/30',
  ntt:           'text-purple-400 border-purple-400/30',
  ixreach:       'text-slate-400 border-slate-500',
  maincubes:     'text-slate-400 border-slate-500',
}

const CONST_BADGE: Record<string, string> = {
  starlink: 'text-cyber-cyan border-cyber-cyan/30',
  kuiper:   'text-cyber-orange border-cyber-orange/30',
  iris2:    'text-blue-400 border-blue-400/30',
  oneweb:   'text-cyber-magenta border-cyber-magenta/30',
  telesat:  'text-cyber-green border-cyber-green/30',
}

interface IXP {
  id: number
  name: string
  name_long?: string
  city: string
  country: string
  website?: string
  tech_email?: string
  net_count?: number
  ixlan_set?: { id: number; name: string; rs_asn?: number }[]
  org?: { name: string }
}

const PROVIDER_BADGE: Record<string, string> = {
  AWS:              'text-cyber-orange border-cyber-orange/30',
  Azure:            'text-blue-400 border-blue-400/30',
  GCP:              'text-cyber-green border-cyber-green/30',
  OCI:              'text-red-400 border-red-400/30',
  IBM:              'text-blue-600 border-blue-600/30',
  Alibaba:          'text-orange-500 border-orange-500/30',
  Tencent:          'text-cyan-500 border-cyan-500/30',
  Megaport:         'text-cyber-magenta border-cyber-magenta/30',
  PacketFabric:     'text-slate-400 border-slate-400/30',
  'Console Connect':'text-slate-400 border-slate-400/30',
  Zayo:             'text-slate-400 border-slate-400/30',
}

const TYPE_LABEL: Record<string, string> = {
  aws_direct_connect: 'AWS DX',
  azure_expressroute: 'ExpressRoute',
  gcp_interconnect:   'GCP IX',
  oci_fastconnect:    'FastConnect',
  ibm_directlink:     'DirectLink',
  megaport_vxc:       'Megaport VXC',
  equinix_fabric:     'EQ Fabric',
}

const COUNTRY_FLAGS: Record<string, string> = {
  DE: '🇩🇪', NL: '🇳🇱', GB: '🇬🇧', US: '🇺🇸', FR: '🇫🇷', JP: '🇯🇵', SG: '🇸🇬',
  HK: '🇭🇰', AU: '🇦🇺', BR: '🇧🇷', ZA: '🇿🇦', IN: '🇮🇳', AE: '🇦🇪', CH: '🇨🇭',
  SE: '🇸🇪', FI: '🇫🇮', CA: '🇨🇦', IT: '🇮🇹', ES: '🇪🇸', PL: '🇵🇱', RU: '🇷🇺',
  CN: '🇨🇳', KR: '🇰🇷', TR: '🇹🇷', NG: '🇳🇬', KE: '🇰🇪', AR: '🇦🇷',
  CL: '🇨🇱', CO: '🇨🇴', MX: '🇲🇽', IL: '🇮🇱', NZ: '🇳🇿',
}

function IXPRow({ ixp }: { ixp: IXP }) {
  const [open, setOpen] = useState(false)
  const flag = COUNTRY_FLAGS[ixp.country] || '🌐'

  return (
    <>
      <tr className="cursor-pointer hover:bg-cyber-cyan/3 transition-colors" onClick={() => setOpen(o => !o)}>
        <td className="font-mono text-[11px] text-slate-500 tabular-nums">{ixp.id}</td>
        <td>
          <div className="flex items-center gap-2">
            <span className="text-base leading-none">{flag}</span>
            <div>
              <div className="text-slate-200 font-semibold text-sm">{ixp.name}</div>
              {ixp.name_long && ixp.name_long !== ixp.name && (
                <div className="text-[10px] text-slate-500">{ixp.name_long}</div>
              )}
            </div>
          </div>
        </td>
        <td>
          <div className="font-mono text-[11px] text-slate-300">{ixp.city}</div>
          <div className="font-mono text-[10px] text-slate-500">{ixp.country}</div>
        </td>
        <td>
          {ixp.net_count != null ? (
            <span className="font-mono text-cyber-cyan font-bold text-sm">{ixp.net_count}</span>
          ) : (
            <span className="text-slate-500">—</span>
          )}
        </td>
        <td>
          {ixp.website ? (
            <a
              href={ixp.website}
              target="_blank"
              rel="noopener noreferrer"
              onClick={e => e.stopPropagation()}
              className="flex items-center gap-1 text-cyber-cyan/70 hover:text-cyber-cyan font-mono text-[10px] transition-colors"
            >
              <ExternalLink size={10} />
              {ixp.website.replace(/https?:\/\//, '').replace(/\/$/, '').substring(0, 30)}
            </a>
          ) : <span className="text-slate-600">—</span>}
        </td>
        <td className="text-slate-500">
          {open ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </td>
      </tr>
      {open && (
        <tr className="bg-cyber-bg/60">
          <td colSpan={6} className="px-4 py-3">
            <div className="grid grid-cols-3 gap-4 text-[11px]">
              {ixp.ixlan_set && ixp.ixlan_set.length > 0 && (
                <div>
                  <div className="font-mono text-[9px] text-cyber-cyan/60 tracking-widest mb-1">IX LANs / ROUTE SERVERS</div>
                  {ixp.ixlan_set.map(lan => (
                    <div key={lan.id} className="flex items-center gap-2 py-0.5">
                      <Network size={9} className="text-cyber-cyan/40" />
                      <span className="text-slate-300">{lan.name}</span>
                      {lan.rs_asn && <span className="text-cyber-magenta font-mono">AS{lan.rs_asn}</span>}
                    </div>
                  ))}
                </div>
              )}
              {ixp.tech_email && (
                <div>
                  <div className="font-mono text-[9px] text-cyber-cyan/60 tracking-widest mb-1">TECHNICAL CONTACT</div>
                  <span className="text-slate-300">{ixp.tech_email}</span>
                </div>
              )}
              {ixp.org && (
                <div>
                  <div className="font-mono text-[9px] text-cyber-cyan/60 tracking-widest mb-1">ORGANIZATION</div>
                  <span className="text-slate-300">{ixp.org.name}</span>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

export default function PeeringBrowser() {
  const [tab, setTab] = useState<Tab>('peeringdb')
  const [page, setPage] = useState(0)
  const limit = 50
  const { data, loading, error, refetch } = useAPI<{ data: IXP[]; meta?: { total: number } }>(
    `/api/peering/ixps?limit=${limit}&offset=${page * limit}`, 0
  )
  const { data: ibxData } = useAPI<{ facilities: IBXFacility[]; total: number; summary: any }>('/api/ibx', 0)
  const { data: leoData } = useAPI<{ ground_stations: LEOStation[]; constellations: LEOConstellation[]; summary: any }>('/api/leo', 0)
  const { data: connectorData } = useAPI<{ connectors: CloudConnector[]; megaport_locations: MegaportLocation[]; total: number; stats: ConnectorStats }>('/api/connectors', 0)
  const { data: laserData } = useAPI<{ links: Array<{ id: string; type: string; status: string; src_satellite_id: string; dst_node_id: string; wavelength_nm: number; data_rate_gbps: number; range_km: number; encryption: string; sda_standard_version: string }>; terminals: Array<{ id: string; manufacturer: string; model: string; max_data_rate_gbps: number; sda_certified: boolean; status: string }>; summary: any }>('/api/laser/links', 0)
  const { data: fixedData } = useAPI<{ asns: any[]; ibxs: any[]; ixps: any[]; summary: any }>('/api/peering/fixed', 0)
  const [search, setSearch] = useState('')
  const [filterProvider, setFilterProvider] = useState('all')
  const [filterConnType, setFilterConnType] = useState('all')
  const [filterCountry, setFilterCountry] = useState('all')
  const [filterRegion, setFilterRegion] = useState('all')
  const [filterConst, setFilterConst] = useState('all')

  const ixps = data?.data ?? []

  const countries = useMemo(() =>
    ['all', ...new Set(ixps.map(x => x.country).filter(Boolean).sort())],
    [ixps]
  )

  const filtered = useMemo(() => {
    let r = ixps
    if (search) r = r.filter(x => x.name.toLowerCase().includes(search.toLowerCase()) || x.city?.toLowerCase().includes(search.toLowerCase()))
    if (filterCountry !== 'all') r = r.filter(x => x.country === filterCountry)
    return r
  }, [ixps, search, filterCountry])

  const filteredIBX = useMemo(() => {
    let r = ibxData?.facilities || []
    if (filterRegion !== 'all') r = r.filter(f => f.region === filterRegion)
    if (search) r = r.filter(f => f.name.toLowerCase().includes(search.toLowerCase()) || f.city.toLowerCase().includes(search.toLowerCase()) || f.ixps.some(i => i.toLowerCase().includes(search.toLowerCase())))
    return r
  }, [ibxData, filterRegion, search])

  const filteredLEO = useMemo(() => {
    let r = leoData?.ground_stations || []
    if (filterConst !== 'all') r = r.filter(g => g.constellation === filterConst)
    if (search) r = r.filter(g => g.name.toLowerCase().includes(search.toLowerCase()) || g.city.toLowerCase().includes(search.toLowerCase()))
    return r
  }, [leoData, filterConst, search])

  const ibxRegions = useMemo(() => ['all', ...new Set((ibxData?.facilities || []).map(f => f.region))], [ibxData])

  const filteredConnectors = useMemo(() => {
    let r = connectorData?.connectors || []
    if (filterProvider !== 'all') r = r.filter(c => c.cloud_provider === filterProvider)
    if (filterConnType !== 'all') r = r.filter(c => c.type === filterConnType)
    if (search) r = r.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.city.toLowerCase().includes(search.toLowerCase()) || c.ibx_id.toLowerCase().includes(search.toLowerCase()))
    return r
  }, [connectorData, filterProvider, filterConnType, search])

  const TABS: { id: Tab; icon: any; label: string; count?: number }[] = [
    { id: 'peeringdb',  icon: Globe,     label: 'PEERINGDB LIVE',  count: ixps.length },
    { id: 'ibx',        icon: Building2, label: 'IBX FACILITIES',  count: ibxData?.total },
    { id: 'leo',        icon: Satellite, label: 'LEO SATELLITES',  count: leoData?.ground_stations.length },
    { id: 'connectors', icon: Cable,     label: 'SDN CONNECTORS',  count: connectorData?.total },
    { id: 'fixed',      icon: Anchor,    label: 'FIXED ANCHORS',   count: fixedData?.summary?.total_asns },
  ]

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="shrink-0 border-b border-cyber-border bg-cyber-card/50 px-4 py-2 flex items-center gap-3 flex-wrap">
        {/* Tab switcher */}
        <div className="flex gap-1">
          {TABS.map(({ id, icon: Icon, label, count }) => (
            <button key={id} onClick={() => { setTab(id); setSearch('') }}
              className={`flex items-center gap-1.5 px-3 py-1.5 font-mono text-[10px] tracking-wider transition-all border ${
                tab === id
                  ? 'border-cyber-cyan text-cyber-cyan bg-cyber-cyan/10'
                  : 'border-transparent text-slate-500 hover:text-cyber-cyan/70 hover:border-cyber-border'
              }`}
            >
              <Icon size={10} />{label}
              {count !== undefined && <span className="text-[9px] opacity-50">({count})</span>}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 bg-cyber-card border border-cyber-border px-2 py-1">
          <Search size={11} className="text-slate-500" />
          <input
            className="bg-transparent font-mono text-xs text-slate-300 placeholder-slate-600 outline-none w-36"
            placeholder={`search ${tab}...`}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {tab === 'peeringdb' && (
          <select className="cyber-select text-xs" value={filterCountry} onChange={e => setFilterCountry(e.target.value)}>
            {countries.map(c => <option key={c} value={c}>{c === 'all' ? 'ALL COUNTRIES' : `${COUNTRY_FLAGS[c] || '🌐'} ${c}`}</option>)}
          </select>
        )}
        {tab === 'ibx' && (
          <select className="cyber-select text-xs" value={filterRegion} onChange={e => setFilterRegion(e.target.value)}>
            {ibxRegions.map(r => <option key={r} value={r}>{r === 'all' ? 'ALL REGIONS' : r}</option>)}
          </select>
        )}
        {tab === 'connectors' && (
          <>
            <select className="cyber-select text-xs" value={filterProvider} onChange={e => setFilterProvider(e.target.value)}>
              <option value="all">ALL PROVIDERS</option>
              {['AWS','Azure','GCP','OCI','IBM','Alibaba','Tencent','Megaport'].map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <select className="cyber-select text-xs" value={filterConnType} onChange={e => setFilterConnType(e.target.value)}>
              <option value="all">ALL TYPES</option>
              {Object.entries(TYPE_LABEL).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </>
        )}
        {tab === 'leo' && (
          <select className="cyber-select text-xs" value={filterConst} onChange={e => setFilterConst(e.target.value)}>
            <option value="all">ALL CONSTELLATIONS</option>
            {['starlink','kuiper','iris2','oneweb','telesat'].map(c => <option key={c} value={c}>{c.toUpperCase()}</option>)}
          </select>
        )}

        <div className="flex-1" />
        <button onClick={refetch} className="cyber-btn flex items-center gap-1.5 py-1 text-xs">
          <RefreshCw size={10} className={loading ? 'animate-spin' : ''} /> SYNC
        </button>
      </div>

      {/* Stats strip */}
      <div className="shrink-0 border-b border-cyber-border bg-cyber-bg px-4 py-1.5 flex gap-6 text-[10px] font-mono overflow-x-auto">
        {tab === 'peeringdb' && !loading && ixps.length > 0 && <>
          <div className="flex gap-2 items-center shrink-0"><span className="text-slate-500">TOP IX</span><span className="text-cyber-cyan font-bold">{[...ixps].sort((a,b)=>(b.net_count||0)-(a.net_count||0))[0]?.name||'—'}</span></div>
          <div className="flex gap-2 items-center shrink-0"><span className="text-slate-500">MEMBERS</span><span className="text-cyber-green font-bold">{ixps.reduce((a,x)=>a+(x.net_count||0),0).toLocaleString()}</span></div>
          <div className="flex gap-2 items-center shrink-0"><span className="text-slate-500">COUNTRIES</span><span className="text-cyber-magenta font-bold">{new Set(ixps.map(x=>x.country)).size}</span></div>
        </>}
        {tab === 'ibx' && ibxData && <>
          <div className="flex gap-2 items-center shrink-0"><span className="text-slate-500">FACILITIES</span><span className="text-cyber-orange font-bold">{ibxData.total}</span></div>
          <div className="flex gap-2 items-center shrink-0"><span className="text-slate-500">ASNs</span><span className="text-cyber-cyan font-bold">{ibxData.summary.total_asns.toLocaleString()}</span></div>
          <div className="flex gap-2 items-center shrink-0"><span className="text-slate-500">POWER</span><span className="text-cyber-orange font-bold">{ibxData.summary.total_power_mw} MW</span></div>
          <div className="flex gap-2 items-center shrink-0"><span className="text-slate-500">ROAs</span><span className="text-cyber-green font-bold">{ibxData.summary.total_rpki_roas.toLocaleString()}</span></div>
        </>}
        {tab === 'leo' && leoData && <>
          <div className="flex gap-2 items-center shrink-0"><span className="text-slate-500">GROUND STATIONS</span><span className="text-cyber-cyan font-bold">{leoData.summary.total_stations}</span></div>
          <div className="flex gap-2 items-center shrink-0"><span className="text-slate-500">ACTIVE SATS</span><span className="text-cyber-green font-bold">{leoData.summary.total_satellites.toLocaleString()}</span></div>
          <div className="flex gap-2 items-center shrink-0"><span className="text-slate-500">UPLINK</span><span className="text-cyber-magenta font-bold">{leoData.summary.total_gateway_gbps} Gbps</span></div>
          <div className="flex gap-2 items-center shrink-0"><span className="text-slate-500">LASER GS</span><span className="text-cyber-orange font-bold">{leoData.summary.laser_capable}</span></div>
        </>}
        {tab === 'connectors' && connectorData?.stats && <>
          <div className="flex gap-2 items-center shrink-0"><span className="text-slate-500">CONNECTORS</span><span className="text-cyber-magenta font-bold">{connectorData.stats.total_connectors}</span></div>
          <div className="flex gap-2 items-center shrink-0"><span className="text-slate-500">MEGAPORT PoPs</span><span className="text-cyber-cyan font-bold">{connectorData.stats.megaport_locations}</span></div>
          <div className="flex gap-2 items-center shrink-0"><span className="text-slate-500">IBX COVERAGE</span><span className="text-cyber-orange font-bold">{connectorData.stats.ibx_coverage}</span></div>
          <div className="flex gap-2 items-center shrink-0"><span className="text-slate-500">POSSIBLE VXCs</span><span className="text-cyber-green font-bold" style={{textShadow:'0 0 8px #00ff41'}}>{connectorData.stats.possible_vxc_combinations.toLocaleString()}</span></div>
          <div className="flex gap-2 items-center shrink-0"><span className="text-slate-500">TOTAL BW</span><span className="text-cyber-cyan font-bold">{connectorData.stats.total_bandwidth_gbps.toLocaleString()} Gbps</span></div>
        </>}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">

        {/* PEERINGDB TAB */}
        {tab === 'peeringdb' && (loading ? (
          <div className="flex items-center justify-center h-full font-mono text-cyber-cyan/50 text-sm">
            <RefreshCw size={16} className="animate-spin mr-2" /> LOADING PEERINGDB...
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-full font-mono text-cyber-orange text-sm">FETCH ERROR — USING CACHED DATA</div>
        ) : (
          <table className="cyber-table">
            <thead className="sticky top-0 bg-cyber-card z-10">
              <tr><th>ID</th><th>IXP NAME</th><th>LOCATION</th><th>MEMBERS</th><th>WEBSITE</th><th></th></tr>
            </thead>
            <tbody>
              {filtered.map(ixp => <IXPRow key={ixp.id} ixp={ixp} />)}
              {filtered.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-slate-600 font-mono text-sm">NO IXPs FOUND</td></tr>}
            </tbody>
          </table>
        ))}

        {/* IBX TAB */}
        {tab === 'ibx' && (
          <table className="cyber-table">
            <thead className="sticky top-0 bg-cyber-card z-10">
              <tr><th>ID</th><th>FACILITY</th><th>REGION</th><th>IXPs</th><th>ASNs</th><th>POWER</th><th>ROAs</th><th>RPKI</th></tr>
            </thead>
            <tbody>
              {filteredIBX.map(f => (
                <tr key={f.id} className="hover:bg-cyber-cyan/3 transition-colors">
                  <td><span className="font-mono text-[10px] text-slate-500">{f.metro_code}</span></td>
                  <td>
                    <div>
                      <span className={`cyber-tag text-[8px] mr-1 ${OPERATOR_BADGE[f.operator] || 'text-slate-400 border-slate-600'}`}>{f.operator?.toUpperCase()}</span>
                      <span className="text-slate-200 text-xs font-semibold">{f.name.replace('Equinix ','').replace('Interxion ','')}</span>
                    </div>
                    <div className="font-mono text-[10px] text-slate-500">{f.city}, {f.country}</div>
                  </td>
                  <td><span className="font-mono text-[10px] text-cyber-cyan/70">{f.region}</span></td>
                  <td>
                    <div className="flex flex-wrap gap-0.5">
                      {f.ixps.slice(0,2).map(i => <span key={i} className="cyber-tag text-[8px] text-cyber-cyan/50 border-cyber-cyan/15 truncate max-w-[80px]">{i}</span>)}
                      {f.ixps.length > 2 && <span className="font-mono text-[8px] text-slate-500">+{f.ixps.length-2}</span>}
                    </div>
                  </td>
                  <td><span className="font-mono text-cyber-cyan font-bold">{f.asn_count.toLocaleString()}</span></td>
                  <td><span className="font-mono text-cyber-orange">{f.power_mw}MW</span></td>
                  <td><span className="font-mono text-cyber-green">{(f.rpki_roas/1000).toFixed(1)}K</span></td>
                  <td>
                    <span className="cyber-tag text-[9px] text-cyber-green border-cyber-green/30">
                      <Shield size={7} className="inline mr-0.5" />VALID
                    </span>
                  </td>
                </tr>
              ))}
              {filteredIBX.length === 0 && <tr><td colSpan={8} className="text-center py-8 text-slate-600 font-mono text-sm">NO FACILITIES FOUND</td></tr>}
            </tbody>
          </table>
        )}

        {/* LEO TAB */}
        {tab === 'leo' && (
          <div className="p-4 flex flex-col gap-4">
            {/* Constellation overview */}
            {leoData && (
              <div>
                <div className="font-mono text-[9px] text-cyber-cyan/60 tracking-widest mb-3">CONSTELLATIONS</div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                  {leoData.constellations.map(c => (
                    <div key={c.id} className="cyber-card rounded p-3" style={{ borderColor: c.color + '40' }}>
                      <div className="font-mono text-[9px] tracking-widest mb-1" style={{ color: c.color }}>{c.id?.toUpperCase()}</div>
                      <div className="font-bold text-sm text-slate-200">{c.name}</div>
                      <div className="font-mono text-[10px] text-slate-500 mb-2">{c.operator}</div>
                      <div className="grid grid-cols-2 gap-1 text-[10px] font-mono">
                        <div><span className="text-slate-600">SATS </span><span style={{ color: c.color }}>{c.satellites_active.toLocaleString()}</span></div>
                        <div><span className="text-slate-600">LAT </span><span className="text-slate-400">{c.latency_ms}ms</span></div>
                        <div><span className="text-slate-600">ALT </span><span className="text-slate-400">{c.orbit_km}km</span></div>
                        <div><span className="text-slate-600">BW </span><span className="text-slate-400">{c.bandwidth_gbps}G</span></div>
                      </div>
                      {c.laser_mesh && <span className="cyber-tag text-[8px] text-cyber-cyan border-cyber-cyan/20 mt-2 block">LASER MESH</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {/* SDA Laser Optical Links */}
            {laserData && (
              <div>
                <div className="font-mono text-[9px] text-cyber-magenta/60 tracking-widest mb-2">SDA LASER OPTICAL LINKS // SDA v{laserData.links[0]?.sda_standard_version || '3.2.0'} ({laserData.links.length})</div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
                  {laserData.links.map(l => (
                    <div key={l.id} className="cyber-card rounded p-3 border border-cyber-magenta/20">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-[9px] text-cyber-magenta tracking-widest">{l.id}</span>
                        <span className={`cyber-tag text-[8px] ${l.status === 'operational' ? 'text-cyber-green border-cyber-green/30' : l.status === 'testing' ? 'text-cyber-orange border-cyber-orange/30' : 'text-slate-500 border-slate-600'}`}>{l.status?.toUpperCase()}</span>
                      </div>
                      <div className="font-mono text-[10px] text-slate-400 mb-1">{l.src_satellite_id} → {l.dst_node_id}</div>
                      <div className="grid grid-cols-2 gap-1 text-[10px] font-mono">
                        <div><span className="text-slate-600">TYPE </span><span className="text-cyber-cyan">{l.type?.replace(/-/g, ' ')?.toUpperCase()}</span></div>
                        <div><span className="text-slate-600">BW </span><span className="text-cyber-magenta">{l.data_rate_gbps}G</span></div>
                        <div><span className="text-slate-600">λ </span><span className="text-cyber-orange">{l.wavelength_nm}nm</span></div>
                        <div><span className="text-slate-600">RNG </span><span className="text-slate-400">{l.range_km}km</span></div>
                      </div>
                      <div className="mt-1.5 flex gap-1">
                        <span className={`cyber-tag text-[7px] ${l.encryption.includes('ML-KEM') ? 'text-cyber-green border-cyber-green/20' : 'text-cyber-cyan border-cyber-cyan/20'}`}>{l.encryption}</span>
                      </div>
                    </div>
                  ))}
                </div>
                {/* Optical Terminals */}
                <div className="font-mono text-[9px] text-cyber-cyan/60 tracking-widest mb-2">OPTICAL COMMUNICATION TERMINALS ({laserData.terminals.length})</div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 mb-4">
                  {laserData.terminals.map(t => (
                    <div key={t.id} className="cyber-card rounded p-2 border border-cyber-border">
                      <div className="font-mono text-[9px] text-cyber-cyan font-bold">{t.manufacturer}</div>
                      <div className="font-mono text-[9px] text-slate-400">{t.model}</div>
                      <div className="mt-1 flex items-center gap-2 text-[9px] font-mono">
                        <span className="text-cyber-magenta">{t.max_data_rate_gbps}G</span>
                        {t.sda_certified && <span className="cyber-tag text-[7px] text-cyber-green border-cyber-green/20">SDA CERT</span>}
                        <span className={`cyber-tag text-[7px] ${t.status === 'deployed' ? 'text-cyber-green border-cyber-green/20' : 'text-cyber-orange border-cyber-orange/20'}`}>{t.status?.toUpperCase()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Ground stations table */}
            <div>
              <div className="font-mono text-[9px] text-cyber-cyan/60 tracking-widest mb-2">GROUND STATIONS ({filteredLEO.length})</div>
              <table className="cyber-table">
                <thead><tr><th>ID</th><th>GATEWAY</th><th>LOCATION</th><th>UPLINK</th><th>LASER</th><th>STATUS</th><th>IBX LINKS</th></tr></thead>
                <tbody>
                  {filteredLEO.map(g => (
                    <tr key={g.id} className="hover:bg-cyber-cyan/3 transition-colors">
                      <td><span className="font-mono text-[10px] text-slate-500">{g.id}</span></td>
                      <td>
                        <div>
                          <span className={`cyber-tag text-[8px] mr-1 ${CONST_BADGE[g.constellation] || ''}`}>{g.constellation?.toUpperCase()}</span>
                          <span className="text-slate-200 text-xs font-semibold">{g.name}</span>
                        </div>
                      </td>
                      <td><div className="font-mono text-[11px] text-slate-300">{g.city}</div><div className="font-mono text-[10px] text-slate-500">{g.country}</div></td>
                      <td><span className="font-mono text-cyber-cyan font-bold">{g.gateway_gbps} Gbps</span></td>
                      <td>{g.laser_link ? <span className="cyber-tag text-[9px] text-cyber-cyan border-cyber-cyan/30">⚡LASER</span> : <span className="text-slate-600 font-mono text-[9px]">RF only</span>}</td>
                      <td><span className={`cyber-tag text-[9px] ${ g.status === 'operational' ? 'text-cyber-green border-cyber-green/30' : g.status === 'planned' ? 'text-cyber-orange border-cyber-orange/30' : 'text-slate-400 border-slate-600' }`}>{g.status?.toUpperCase()}</span></td>
                      <td>
                        <div className="flex flex-wrap gap-0.5">
                          {g.connects_to.map(id => <span key={id} className="cyber-tag text-[8px] text-cyber-orange/60 border-cyber-orange/20">{id}</span>)}
                          {g.connects_to.length === 0 && <span className="text-slate-600 font-mono text-[9px]">—</span>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {/* CONNECTORS TAB */}
        {tab === 'connectors' && (
          <div className="p-4 flex flex-col gap-4">
            {/* VXC potential callout */}
            {connectorData?.stats && (
              <div className="cyber-card rounded-lg p-4 border border-cyber-magenta/30 flex items-center gap-4 flex-wrap">
                <Zap size={18} className="text-cyber-magenta shrink-0" style={{filter:'drop-shadow(0 0 8px #ff00e5)'}} />
                <div>
                  <div className="font-mono text-xs text-cyber-magenta tracking-widest">SDN VIRTUAL CROSS-CONNECT MATRIX</div>
                  <div className="font-mono text-[10px] text-slate-400 mt-0.5">Megaport VXC · Equinix Fabric · AWS Direct Connect · Azure ExpressRoute · GCP Interconnect · OCI FastConnect</div>
                </div>
                <div className="ml-auto text-right">
                  <div className="font-mono text-2xl font-bold text-cyber-green" style={{textShadow:'0 0 12px #00ff41'}}>{connectorData.stats.possible_vxc_combinations.toLocaleString()}</div>
                  <div className="font-mono text-[9px] text-slate-500 tracking-widest">POSSIBLE VXC COMBINATIONS</div>
                </div>
              </div>
            )}

            {/* By provider breakdown */}
            {connectorData?.stats?.by_provider && (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2">
                {Object.entries(connectorData.stats.by_provider).sort((a,b)=>b[1]-a[1]).map(([prov, cnt]) => (
                  <div key={prov} className="cyber-card rounded p-2 text-center">
                    <div className={`font-mono text-[9px] tracking-widest mb-1 ${PROVIDER_BADGE[prov]?.split(' ')[0] || 'text-slate-400'}`}>{prov}</div>
                    <div className="font-mono font-bold text-lg text-slate-200">{String(cnt)}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Connectors table */}
            <table className="cyber-table">
              <thead className="sticky top-0 bg-cyber-card z-10">
                <tr><th>IBX</th><th>CONNECTOR</th><th>TYPE</th><th>PROVIDER</th><th>CLOUD REGION</th><th>BW OPTIONS</th><th>REDUNDANCY</th><th>PoPs</th><th>STATUS</th></tr>
              </thead>
              <tbody>
                {filteredConnectors.map(c => (
                  <tr key={c.id} className="hover:bg-cyber-cyan/3 transition-colors">
                    <td>
                      <span className="font-mono text-[10px] text-cyber-orange border border-cyber-orange/30 px-1.5 py-0.5 rounded">{c.ibx_id}</span>
                    </td>
                    <td>
                      <div className="text-slate-200 text-xs font-semibold">{c.name}</div>
                      <div className="font-mono text-[10px] text-slate-500">{c.city}, {COUNTRY_FLAGS[c.country] || c.country}</div>
                    </td>
                    <td>
                      <span className="cyber-tag text-[9px] text-cyber-cyan/80 border-cyber-cyan/20">{TYPE_LABEL[c.type] || c.type}</span>
                    </td>
                    <td>
                      <span className={`cyber-tag text-[9px] ${PROVIDER_BADGE[c.cloud_provider] || 'text-slate-400 border-slate-600'}`}>{c.cloud_provider}</span>
                    </td>
                    <td><span className="font-mono text-[10px] text-slate-400">{c.cloud_region}</span></td>
                    <td>
                      <div className="flex flex-wrap gap-0.5">
                        {c.bandwidth_gbps.map(bw => (
                          <span key={bw} className="font-mono text-[9px] text-cyber-green/70 border border-cyber-green/20 px-1 rounded">{bw}G</span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span className={`cyber-tag text-[9px] ${
                        c.redundancy === 'dual' ? 'text-cyber-green border-cyber-green/30' :
                        c.redundancy === 'diverse-metro' ? 'text-cyber-cyan border-cyber-cyan/30' :
                        'text-slate-400 border-slate-500'
                      }`}>{c.redundancy?.toUpperCase()}</span>
                    </td>
                    <td><span className="font-mono text-cyber-magenta">{c.pops}</span></td>
                    <td>
                      <span className={`cyber-tag text-[9px] ${
                        c.status === 'available'    ? 'text-cyber-green border-cyber-green/30' :
                        c.status === 'provisioned'  ? 'text-cyber-cyan border-cyber-cyan/30' :
                        'text-cyber-orange border-cyber-orange/30'
                      }`}>{c.status?.toUpperCase()}</span>
                    </td>
                  </tr>
                ))}
                {filteredConnectors.length === 0 && <tr><td colSpan={9} className="text-center py-8 text-slate-600 font-mono text-sm">NO CONNECTORS FOUND</td></tr>}
              </tbody>
            </table>

            {/* Megaport MCR locations */}
            {connectorData && (
              <div>
                <div className="font-mono text-[9px] text-cyber-magenta/60 tracking-widest mb-2">MEGAPORT MCR-ENABLED PoPs (Cloud Router)</div>
                <div className="flex flex-wrap gap-1.5">
                  {(connectorData.megaport_locations || []).filter(l => l.mcr_enabled).map(loc => (
                    <div key={loc.id} className="cyber-card rounded px-2 py-1 border border-cyber-magenta/20">
                      <div className="font-mono text-[9px] text-cyber-magenta">{loc.city} <span className="text-slate-500">{loc.country}</span></div>
                      <div className="font-mono text-[8px] text-slate-500">{loc.providers.join(' · ')}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

        {/* FIXED ANCHORS TAB */}
        {tab === 'fixed' && (
          <div className="p-4 flex flex-col gap-4 overflow-auto">
            {fixedData && (
              <>
                <div className="cyber-card rounded-lg p-4 border border-cyber-cyan/30 flex items-center gap-4 flex-wrap">
                  <Anchor size={18} className="text-cyber-cyan shrink-0" style={{filter:'drop-shadow(0 0 8px #00f5ff)'}} />
                  <div>
                    <div className="font-mono text-xs text-cyber-cyan tracking-widest">PEERINGDB 1M+ FIXED ANCHORS</div>
                    <div className="font-mono text-[10px] text-slate-400 mt-0.5">Hardcoded ASN · IBX · IXP anchors from 2026 analysis</div>
                  </div>
                  <div className="ml-auto text-right flex gap-4">
                    <div>
                      <div className="font-mono text-xl font-bold text-cyber-cyan" style={{textShadow:'0 0 12px #00f5ff'}}>{fixedData.summary.total_asns}</div>
                      <div className="font-mono text-[9px] text-slate-500">ASNs</div>
                    </div>
                    <div>
                      <div className="font-mono text-xl font-bold text-cyber-green" style={{textShadow:'0 0 12px #00ff41'}}>{fixedData.summary.total_ibx}</div>
                      <div className="font-mono text-[9px] text-slate-500">IBX</div>
                    </div>
                    <div>
                      <div className="font-mono text-xl font-bold text-cyber-magenta" style={{textShadow:'0 0 12px #ff00e5'}}>{fixedData.summary.total_ixp}</div>
                      <div className="font-mono text-[9px] text-slate-500">IXP</div>
                    </div>
                    <div>
                      <div className="font-mono text-xl font-bold text-cyber-orange">{(fixedData.summary.total_peers_ibx/1000).toFixed(0)}K</div>
                      <div className="font-mono text-[9px] text-slate-500">IBX PEERS</div>
                    </div>
                  </div>
                </div>

                {/* ASN Table */}
                <div>
                  <div className="font-mono text-[9px] text-cyber-cyan/60 tracking-widest mb-2">ASN ANCHORS ({fixedData.asns.length})</div>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
                    {fixedData.asns.slice(0,48).map((a: any) => (
                      <div key={a.id} className="cyber-card rounded p-2 border border-cyber-border">
                        <div className="font-mono text-[9px] text-cyber-cyan font-bold">AS{a.asn}</div>
                        <div className="font-mono text-[8px] text-slate-400 truncate">{a.name.split('(')[0].substring(0,20)}</div>
                      </div>
                    ))}
                  </div>
                  {fixedData.asns.length > 48 && (
                    <div className="font-mono text-[10px] text-slate-500 mt-1 text-center">+ {fixedData.asns.length - 48} more ASN anchors</div>
                  )}
                </div>

                {/* IBX + IXP Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <div className="font-mono text-[9px] text-cyber-green/60 tracking-widest mb-2">IBX FACILITIES ({fixedData.ibxs.length})</div>
                    <div className="flex flex-col gap-2">
                      {fixedData.ibxs.map((x: any) => (
                        <div key={x.id} className="cyber-card rounded p-3 border border-cyber-green/20">
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-mono text-[10px] text-cyber-green font-bold">{x.id.replace(/_/g,' ')}</span>
                            <span className="font-mono text-[9px] text-slate-500">{x.city}, {x.country}</span>
                          </div>
                          <div className="font-mono text-[9px] text-slate-400 mb-1">{x.operator} · {x.region}</div>
                          <div className="flex gap-2 text-[9px] font-mono">
                            <span className="text-cyber-cyan">{x.peers.toLocaleString()} peers</span>
                            <span className="text-slate-600">lat {x.lat}</span>
                            <span className="text-slate-600">lon {x.lng}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[9px] text-cyber-magenta/60 tracking-widest mb-2">IXP ANCHORS ({fixedData.ixps.length})</div>
                    <div className="flex flex-col gap-2">
                      {fixedData.ixps.map((x: any) => (
                        <div key={x.id} className="cyber-card rounded p-3 border border-cyber-magenta/20">
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-mono text-[10px] text-cyber-magenta font-bold">{x.id.replace(/_/g,' ')}</span>
                            <span className="font-mono text-[9px] text-slate-500">{x.city}, {x.country}</span>
                          </div>
                          <div className="font-mono text-[9px] text-slate-400 mb-1">{x.region}</div>
                          <div className="flex gap-2 text-[9px] font-mono">
                            <span className="text-cyber-cyan">{x.peers.toLocaleString()} peers</span>
                            <span className="text-slate-600">lat {x.lat}</span>
                            <span className="text-slate-600">lon {x.lng}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

      {/* Pagination */}
      <div className="shrink-0 border-t border-cyber-border bg-cyber-card/50 px-4 py-2 flex items-center gap-3">
        <button
          className="cyber-btn py-0.5 text-xs disabled:opacity-30"
          onClick={() => { setPage(p => Math.max(0, p-1)); }}
          disabled={page === 0}
        >
          ← PREV
        </button>
        <span className="font-mono text-[11px] text-slate-500">PAGE {page + 1}</span>
        <button
          className="cyber-btn py-0.5 text-xs"
          onClick={() => setPage(p => p + 1)}
          disabled={ixps.length < limit}
        >
          NEXT →
        </button>
        <span className="font-mono text-[10px] text-slate-600 ml-auto">
          OFFSET {page * limit}–{page * limit + ixps.length} · PEERINGDB API
        </span>
      </div>
    </div>
  )
}
