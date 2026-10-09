import { useState, useMemo } from 'react'
import { useAPI } from '../hooks/useAPI'
import {
  Cable, Building2, Server, Satellite, Shield, Globe,
  ChevronRight, TrendingUp, Zap, Activity, GitBranch,
} from 'lucide-react'

interface IBXFacility {
  id: string; name: string; operator: string; city: string; country: string
  region: string; lat: number; lng: number; asn_count: number; power_mw: number
  ixps: string[]; rpki_roas: number; status: string
}
interface SubmarineCable {
  id: string; name: string; capacity_tbps: number; length_km: number; rfs_year: number
  landing_points: { city: string; country: string; lat: number; lng: number }[]
  owners: string[]; status: string; color?: string
}
interface ASNRecord {
  asn: number; name: string; type: string; rpki_status: string
  ipv4_prefixes: number; peers: number; facilities: string[]
}
interface LEOStation {
  id: string; name: string; constellation: string; city: string; country: string
  gateway_gbps: number; laser_link: boolean; status: string; connects_to: string[]
}
interface CloudConnector {
  id: string; name: string; type: string; cloud_provider: string
  ibx_id: string; ibx_name: string; city: string; country: string
  lat: number; lng: number; cloud_region: string
  bandwidth_gbps: number[]; port_speed_gbps: number
  redundancy: string; status: string; pops: number
}

const REGION_COLORS: Record<string, string> = {
  EMEA: '#00f5ff', NA_EAST: '#ff6b00', NA_WEST: '#ff6b00', NA_CENTRAL: '#ff6b00',
  NA_SOUTH: '#ff6b00', APAC: '#00ff41', LATAM: '#ff00e5', AFRICA: '#ffd700',
}
const CABLE_COLORS = ['#00f5ff','#ff00e5','#ff6b00','#00ff41','#7f00ff','#ffd700']

function MetricChip({ label, value, color = '#00f5ff' }: { label: string; value: string | number; color?: string }) {
  return (
    <div className="cyber-card rounded px-3 py-2 flex flex-col gap-0.5 min-w-[90px]">
      <div className="font-mono text-[9px] text-slate-500 tracking-widest">{label}</div>
      <div className="font-mono font-bold text-sm tabular-nums" style={{ color }}>{value}</div>
    </div>
  )
}

const PROV_COLORS: Record<string, string> = {
  AWS: '#ff6b00', Azure: '#3b82f6', GCP: '#00ff41',
  OCI: '#ef4444', IBM: '#2563eb', Alibaba: '#f97316',
  Tencent: '#06b6d4', Megaport: '#ff00e5',
}

function RegionBlock({
  region, facilities, cables, leoStations, connectors, selected, onSelect,
}: {
  region: string
  facilities: IBXFacility[]
  cables: SubmarineCable[]
  leoStations: LEOStation[]
  connectors: CloudConnector[]
  selected: string | null
  onSelect: (id: string) => void
}) {
  const color = REGION_COLORS[region] || '#aaaaaa'
  const totalAsns = facilities.reduce((s, f) => s + f.asn_count, 0)
  const totalPower = facilities.reduce((s, f) => s + f.power_mw, 0)
  const totalRoas = facilities.reduce((s, f) => s + f.rpki_roas, 0)
  const regionLeo = leoStations.filter(g => g.connects_to.some(id => facilities.find(f => f.id === id)))
  const regionConnectors = connectors.filter(c => facilities.some(f => f.id === c.ibx_id))

  return (
    <div className="cyber-card rounded-lg p-4 border" style={{ borderColor: color + '44' }}>
      {/* Region header */}
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 rounded-full" style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
        <span className="font-mono text-xs font-bold tracking-widest" style={{ color }}>{region}</span>
        <span className="font-mono text-[10px] text-slate-500 ml-auto">{facilities.length} IBX · {cables.length} cables</span>
      </div>
      {regionConnectors.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {Object.entries(
            regionConnectors.reduce((acc, c) => {
              acc[c.cloud_provider] = (acc[c.cloud_provider] || 0) + 1
              return acc
            }, {} as Record<string, number>)
          ).sort((a, b) => b[1] - a[1]).map(([provider, count]) => (
            <span key={provider} className="inline-flex items-center gap-1 cyber-tag text-[9px] border-cyber-border px-1.5 py-0.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: PROV_COLORS[provider] || '#888', boxShadow: `0 0 4px ${PROV_COLORS[provider] || '#888'}` }} />
              <span style={{ color: PROV_COLORS[provider] || '#888' }} className="font-mono">{provider}</span>
              <span className="text-slate-500">×{count}</span>
            </span>
          ))}
        </div>
      )}

      {/* Layer 1: IBX Facilities */}
      <div className="mb-3">
        <div className="font-mono text-[9px] text-slate-500 tracking-widest mb-2 flex items-center gap-1">
          <Building2 size={9} /> IBX FACILITIES
        </div>
        <div className="flex flex-wrap gap-1">
          {facilities.map(f => (
            <button
              key={f.id}
              onClick={() => onSelect(f.id)}
              className={`font-mono text-[10px] px-2 py-0.5 rounded border transition-all ${
                selected === f.id
                  ? 'border-cyber-cyan/80 bg-cyber-cyan/10 text-cyber-cyan'
                  : 'border-cyber-border text-slate-400 hover:border-cyber-cyan/40 hover:text-cyber-cyan/80'
              }`}
            >
              {f.id}
              <span className="text-[8px] text-slate-600 ml-1">{f.city}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Layer 2: Connected cables */}
      {cables.length > 0 && (
        <div className="mb-3">
          <div className="font-mono text-[9px] text-slate-500 tracking-widest mb-2 flex items-center gap-1">
            <Cable size={9} /> SUBMARINE CABLES
          </div>
          <div className="flex flex-col gap-1">
            {cables.slice(0, 4).map((c, i) => (
              <div key={c.id} className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: CABLE_COLORS[i % CABLE_COLORS.length] }} />
                <span className="font-mono text-[10px] text-slate-300 truncate">{c.name}</span>
                <span className="font-mono text-[9px] text-slate-600 ml-auto shrink-0">{c.capacity_tbps}Tbps</span>
              </div>
            ))}
            {cables.length > 4 && (
              <div className="font-mono text-[9px] text-slate-600">+{cables.length - 4} more</div>
            )}
          </div>
        </div>
      )}

      {/* Layer 3: LEO gateways */}
      {regionLeo.length > 0 && (
        <div className="mb-3">
          <div className="font-mono text-[9px] text-slate-500 tracking-widest mb-2 flex items-center gap-1">
            <Satellite size={9} /> LEO GATEWAYS
          </div>
          <div className="flex flex-wrap gap-1">
            {regionLeo.map(g => (
              <span key={g.id} className="font-mono text-[9px] px-1.5 py-0.5 rounded border border-cyber-cyan/20 text-cyber-cyan/60">
                {g.constellation?.toUpperCase()}
                {g.laser_link && <Zap size={7} className="inline ml-0.5" />}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Stats strip */}
      <div className="flex gap-2 pt-2 border-t border-cyber-border">
        <div className="font-mono text-[9px] text-slate-500">ASNs: <span style={{ color }}>{totalAsns.toLocaleString()}</span></div>
        <div className="font-mono text-[9px] text-slate-500">ROAs: <span className="text-cyber-green">{totalRoas.toLocaleString()}</span></div>
        <div className="font-mono text-[9px] text-slate-500">PWR: <span className="text-cyber-orange">{totalPower}MW</span></div>
      </div>
    </div>
  )
}

function CableFlowBar({ cables, total }: { cables: SubmarineCable[]; total: number }) {
  return (
    <div className="cyber-card rounded-lg p-4">
      <div className="font-mono text-[10px] text-cyber-magenta tracking-widest mb-3 flex items-center gap-2">
        <Cable size={11} />
        GLOBAL SUBMARINE CABLE CAPACITY MATRIX
        <span className="ml-auto text-slate-500">{cables.length} cables · {total.toFixed(0)} Tbps total</span>
      </div>
      <div className="space-y-1.5">
        {cables.slice(0, 15).map((c, i) => {
          const pct = Math.min(100, (c.capacity_tbps / Math.max(...cables.map(x => x.capacity_tbps))) * 100)
          const color = CABLE_COLORS[i % CABLE_COLORS.length]
          return (
            <div key={c.id} className="flex items-center gap-2">
              <div className="font-mono text-[10px] text-slate-400 w-40 truncate shrink-0">{c.name}</div>
              <div className="flex-1 h-2 bg-cyber-border rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${pct}%`, background: color, boxShadow: `0 0 4px ${color}88` }}
                />
              </div>
              <div className="font-mono text-[9px] text-slate-500 w-16 text-right shrink-0">{c.capacity_tbps}Tbps</div>
              <div className="font-mono text-[9px] text-slate-600 w-14 text-right shrink-0">{c.length_km.toLocaleString()}km</div>
              <div className="font-mono text-[9px] text-slate-600 w-8 text-right shrink-0">{c.rfs_year}</div>
            </div>
          )
        })}
        {cables.length > 15 && (
          <div className="font-mono text-[9px] text-slate-600 pt-1">+{cables.length - 15} more cables</div>
        )}
      </div>
    </div>
  )
}

function IBXDetailPanel({ id, facilities, cables, asns, leoStations, connectors }: {
  id: string
  facilities: IBXFacility[]
  cables: SubmarineCable[]
  asns: ASNRecord[]
  leoStations: LEOStation[]
  connectors: CloudConnector[]
}) {
  const ibx = facilities.find(f => f.id === id)
  if (!ibx) return null

  const connectedCables = cables.filter(c =>
    c.landing_points.some(lp => {
      const d = Math.sqrt((lp.lat - ibx.lat) ** 2 + (lp.lng - ibx.lng) ** 2)
      return d < 5
    })
  )
  const ibxAsns = asns.filter(a => a.facilities.includes(id))
  const ibxLeo = leoStations.filter(g => g.connects_to.includes(id))
  const ibxConnectors = connectors.filter(c => c.ibx_id === id)
  const rpkiValid = ibxAsns.filter(a => a.rpki_status === 'valid').length

  return (
    <div className="cyber-card rounded-lg p-4 border border-cyber-cyan/30">
      <div className="flex items-start gap-3 mb-4">
        <Building2 size={20} className="text-cyber-orange mt-0.5 shrink-0" />
        <div>
          <div className="font-mono text-sm text-cyber-orange font-bold">{ibx.name}</div>
          <div className="font-mono text-[10px] text-slate-400">{ibx.city}, {ibx.country} · {ibx.operator?.toUpperCase()}</div>
        </div>
        <span className={`ml-auto font-mono text-[9px] px-2 py-0.5 rounded border ${
          ibx.status === 'operational' ? 'border-cyber-green/40 text-cyber-green' : 'border-cyber-orange/40 text-cyber-orange'
        }`}>{ibx.status?.toUpperCase()}</span>
      </div>

      <div className="grid grid-cols-4 gap-2 mb-4">
        <MetricChip label="ASNs" value={ibx.asn_count.toLocaleString()} color="#00f5ff" />
        <MetricChip label="POWER" value={`${ibx.power_mw}MW`} color="#ff6b00" />
        <MetricChip label="ROAs" value={ibx.rpki_roas.toLocaleString()} color="#00ff41" />
        <MetricChip label="IXPs" value={ibx.ixps.length} color="#ff00e5" />
      </div>

      {/* Connectors */}
      {ibxConnectors.length > 0 && (
        <div className="mb-3">
          <div className="font-mono text-[9px] text-cyber-cyan/60 tracking-widest mb-1.5 flex items-center gap-1">
            <GitBranch size={9} /> SDN CONNECTORS
          </div>
          <div className="flex flex-wrap gap-1">
            {ibxConnectors.map(c => (
              <span key={c.id} className="inline-flex items-center gap-1 cyber-tag text-[9px] border-cyber-border px-1.5 py-0.5">
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: PROV_COLORS[c.cloud_provider] || '#888', boxShadow: `0 0 4px ${PROV_COLORS[c.cloud_provider] || '#888'}` }} />
                <span style={{ color: PROV_COLORS[c.cloud_provider] || '#888' }} className="font-mono">{c.cloud_provider}</span>
                <span className="text-slate-500">{Math.max(...c.bandwidth_gbps)}G</span>
                <span className="text-[8px] text-slate-600 uppercase">{c.redundancy}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* IXPs */}
      <div className="mb-3">
        <div className="font-mono text-[9px] text-slate-500 tracking-widest mb-1">INTERNET EXCHANGE POINTS</div>
        <div className="flex flex-wrap gap-1">
          {ibx.ixps.map(ixp => (
            <span key={ixp} className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-cyber-cyan/5 border border-cyber-cyan/20 text-cyber-cyan/70">{ixp}</span>
          ))}
        </div>
      </div>

      {/* Connected cables */}
      {connectedCables.length > 0 && (
        <div className="mb-3">
          <div className="font-mono text-[9px] text-slate-500 tracking-widest mb-1">CABLE LANDING POINTS NEARBY</div>
          <div className="flex flex-col gap-1">
            {connectedCables.map((c, i) => (
              <div key={c.id} className="flex items-center gap-2 font-mono text-[10px]">
                <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: CABLE_COLORS[i % CABLE_COLORS.length] }} />
                <span className="text-slate-300">{c.name}</span>
                <span className="text-slate-600 ml-auto">{c.capacity_tbps} Tbps · {c.rfs_year}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* LEO */}
      {ibxLeo.length > 0 && (
        <div className="mb-3">
          <div className="font-mono text-[9px] text-slate-500 tracking-widest mb-1">LEO GATEWAY UPLINKS</div>
          <div className="flex flex-col gap-1">
            {ibxLeo.map(g => (
              <div key={g.id} className="flex items-center gap-2 font-mono text-[10px]">
                <Satellite size={10} className="text-cyber-cyan/60 shrink-0" />
                <span className="text-slate-300">{g.name}</span>
                <span className="text-cyber-cyan/60 ml-auto">{g.gateway_gbps}Gbps{g.laser_link ? ' ⚡' : ''}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ASNs */}
      {ibxAsns.length > 0 && (
        <div>
          <div className="font-mono text-[9px] text-slate-500 tracking-widest mb-1">
            BGP PEERS · RPKI {rpkiValid}/{ibxAsns.length} VALID
          </div>
          <div className="flex flex-wrap gap-1">
            {ibxAsns.slice(0, 8).map(a => (
              <span key={a.asn}
                className={`font-mono text-[9px] px-1.5 py-0.5 rounded border ${
                  a.rpki_status === 'valid' ? 'border-cyber-green/30 text-cyber-green/70' : 'border-cyber-red/30 text-cyber-red/70'
                }`}
              >AS{a.asn}</span>
            ))}
            {ibxAsns.length > 8 && <span className="font-mono text-[9px] text-slate-600">+{ibxAsns.length - 8}</span>}
          </div>
        </div>
      )}
    </div>
  )
}

export default function InfraTopology() {
  const { data: ibxData } = useAPI<{ facilities: IBXFacility[]; total: number; summary: any }>('/api/ibx', 0)
  const { data: cableData } = useAPI<{ cables: SubmarineCable[]; total: number; total_capacity_tbps: number; total_length_km: number }>('/api/cables', 0)
  const { data: asnData } = useAPI<{ records: ASNRecord[] }>('/api/asn', 0)
  const { data: leoData } = useAPI<{ ground_stations: LEOStation[]; summary: any }>('/api/leo', 0)
  const { data: rpkiData } = useAPI<{ coverage_pct: string; valid: number; total_asns: number }>('/api/rpki/summary', 30000)
  const { data: connectorData } = useAPI<{ connectors: CloudConnector[]; total: number }>('/api/connectors', 0)

  const [selectedIBX, setSelectedIBX] = useState<string | null>(null)
  const [regionFilter, setRegionFilter] = useState<string>('ALL')

  const facilities = ibxData?.facilities ?? []
  const cables = cableData?.cables ?? []
  const asns = asnData?.records ?? []
  const leoStations = leoData?.ground_stations ?? []
  const connectors = connectorData?.connectors ?? []

  const regions = useMemo(() => {
    const r = new Set(facilities.map(f => f.region))
    return ['ALL', ...Array.from(r).sort()]
  }, [facilities])

  const filteredFacilities = useMemo(() =>
    regionFilter === 'ALL' ? facilities : facilities.filter(f => f.region === regionFilter),
  [facilities, regionFilter])

  const byRegion = useMemo(() => {
    const map: Record<string, IBXFacility[]> = {}
    filteredFacilities.forEach(f => {
      if (!map[f.region]) map[f.region] = []
      map[f.region].push(f)
    })
    return map
  }, [filteredFacilities])

  const getCablesForRegion = (region: string) => {
    const regionFacilities = byRegion[region] ?? []
    return cables.filter(c =>
      c.landing_points.some(lp =>
        regionFacilities.some(f => Math.sqrt((lp.lat - f.lat) ** 2 + (lp.lng - f.lng) ** 2) < 5)
      )
    )
  }

  const loading = !ibxData || !cableData || !asnData || !leoData || !connectorData

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full gap-3 font-mono text-cyber-cyan/50">
        <Activity size={16} className="animate-pulse" />
        <span className="text-sm tracking-widest">LOADING TOPOLOGY DATA...</span>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full overflow-hidden bg-[#020208]">
      {/* Header strip */}
      <div className="shrink-0 border-b border-cyber-border bg-cyber-card/80 px-4 py-3 flex items-center gap-3 flex-wrap">
        <Globe size={14} className="text-cyber-cyan" />
        <span className="font-mono text-xs text-cyber-cyan tracking-widest">GLOBAL INFRA TOPOLOGY</span>
        <div className="h-4 w-px bg-cyber-border" />

        {/* Key metrics */}
        <div className="flex items-center gap-2">
          <Building2 size={11} className="text-cyber-orange" />
          <span className="font-mono text-[10px] text-cyber-orange">{facilities.length}</span>
          <span className="font-mono text-[10px] text-slate-500">IBX</span>
        </div>
        <div className="flex items-center gap-2">
          <Cable size={11} className="text-cyber-magenta" />
          <span className="font-mono text-[10px] text-cyber-magenta">{cables.length}</span>
          <span className="font-mono text-[10px] text-slate-500">cables</span>
        </div>
        <div className="flex items-center gap-2">
          <TrendingUp size={11} className="text-cyber-cyan" />
          <span className="font-mono text-[10px] text-cyber-cyan">{(cableData?.total_capacity_tbps ?? 0).toFixed(0)}</span>
          <span className="font-mono text-[10px] text-slate-500">Tbps</span>
        </div>
        <div className="flex items-center gap-2">
          <Shield size={11} className="text-cyber-green" />
          <span className="font-mono text-[10px] text-cyber-green">{rpkiData?.coverage_pct ?? '—'}%</span>
          <span className="font-mono text-[10px] text-slate-500">RPKI</span>
        </div>
        <div className="flex items-center gap-2">
          <Satellite size={11} className="text-cyber-cyan" />
          <span className="font-mono text-[10px] text-cyber-cyan">{leoStations.length}</span>
          <span className="font-mono text-[10px] text-slate-500">LEO GS</span>
        </div>
        <div className="flex items-center gap-2">
          <GitBranch size={11} className="text-cyber-magenta" />
          <span className="font-mono text-[10px] text-cyber-magenta">{connectors.length}</span>
          <span className="font-mono text-[10px] text-slate-500">SDN</span>
        </div>

        {/* Region filter */}
        <div className="flex items-center gap-1 ml-auto flex-wrap">
          {regions.map(r => (
            <button
              key={r}
              onClick={() => setRegionFilter(r)}
              className={`font-mono text-[9px] px-2 py-0.5 rounded border transition-all ${
                regionFilter === r
                  ? 'border-cyber-cyan/60 bg-cyber-cyan/10 text-cyber-cyan'
                  : 'border-cyber-border text-slate-500 hover:text-cyber-cyan/60'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Stack: breadcrumb path */}
      <div className="shrink-0 px-4 py-1.5 flex items-center gap-1.5 font-mono text-[10px] text-slate-500 border-b border-cyber-border/40">
        <Server size={9} />
        <span>HPC CLUSTER</span>
        <ChevronRight size={9} />
        <Building2 size={9} />
        <span>IBX FACILITY</span>
        <ChevronRight size={9} />
        <Cable size={9} />
        <span>SUBMARINE CABLE</span>
        <ChevronRight size={9} />
        <Building2 size={9} />
        <span>REMOTE IBX</span>
        <ChevronRight size={9} />
        <GitBranch size={9} />
        <span>SDN CONNECTOR</span>
        <ChevronRight size={9} />
        <Satellite size={9} />
        <span>LEO GATEWAY</span>
      </div>

      {/* Main content */}
      <div className="flex flex-1 min-h-0 gap-0">
        {/* Left: region blocks */}
        <div className="flex-1 min-w-0 overflow-y-auto p-4 space-y-4">
          {/* Cable capacity matrix */}
          <CableFlowBar cables={cables} total={cableData?.total_capacity_tbps ?? 0} />

          {/* Region blocks grid */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {Object.entries(byRegion).sort((a, b) => b[1].length - a[1].length).map(([region, facs]) => (
              <RegionBlock
                key={region}
                region={region}
                facilities={facs}
                cables={getCablesForRegion(region)}
                leoStations={leoStations}
                connectors={connectors}
                selected={selectedIBX}
                onSelect={setSelectedIBX}
              />
            ))}
          </div>
        </div>

        {/* Right: detail panel */}
        <div className="w-80 shrink-0 border-l border-cyber-border overflow-y-auto p-4 space-y-4">
          {selectedIBX ? (
            <>
              <div className="font-mono text-[10px] text-cyber-cyan tracking-widest flex items-center gap-2">
                <Activity size={11} />
                IBX FACILITY DETAIL
              </div>
              <IBXDetailPanel
                id={selectedIBX}
                facilities={facilities}
                cables={cables}
                asns={asns}
                leoStations={leoStations}
                connectors={connectors}
              />
              <button
                className="w-full cyber-btn text-xs py-1.5"
                onClick={() => setSelectedIBX(null)}
              >
                CLEAR SELECTION
              </button>
            </>
          ) : (
            <div className="space-y-3">
              <div className="font-mono text-[10px] text-slate-500 tracking-widest">GLOBAL SUMMARY</div>

              <div className="cyber-card rounded-lg p-3 space-y-2">
                <div className="font-mono text-[9px] text-cyber-orange tracking-widest flex items-center gap-1">
                  <Building2 size={9} /> IBX FACILITIES
                </div>
                {Object.entries(ibxData?.summary?.by_region ?? {}).map(([r, n]) => (
                  <div key={r} className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: REGION_COLORS[r] || '#888' }} />
                    <span className="font-mono text-[10px] text-slate-400 flex-1">{r}</span>
                    <span className="font-mono text-[10px] tabular-nums" style={{ color: REGION_COLORS[r] || '#888' }}>{String(n)}</span>
                    <div className="w-12 h-1.5 bg-cyber-border rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{
                        width: `${((n as number) / facilities.length) * 100}%`,
                        background: REGION_COLORS[r] || '#888',
                      }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="cyber-card rounded-lg p-3 space-y-2">
                <div className="font-mono text-[9px] text-cyber-magenta tracking-widest flex items-center gap-1">
                  <Cable size={9} /> TOP CABLES BY CAPACITY
                </div>
                {cables.slice(0, 6).sort((a, b) => b.capacity_tbps - a.capacity_tbps).map((c, i) => (
                  <div key={c.id} className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: CABLE_COLORS[i % CABLE_COLORS.length] }} />
                    <span className="font-mono text-[10px] text-slate-400 flex-1 truncate">{c.name}</span>
                    <span className="font-mono text-[10px] tabular-nums text-cyber-magenta">{c.capacity_tbps}T</span>
                  </div>
                ))}
              </div>

              <div className="cyber-card rounded-lg p-3 space-y-2">
                <div className="font-mono text-[9px] text-cyber-green tracking-widest flex items-center gap-1">
                  <Shield size={9} /> RPKI / BGP SECURITY
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-cyber-border rounded-full overflow-hidden">
                    <div className="h-full bg-cyber-green rounded-full" style={{
                      width: `${rpkiData?.coverage_pct ?? 0}%`,
                      boxShadow: '0 0 6px #00ff41',
                    }} />
                  </div>
                  <span className="font-mono text-[10px] text-cyber-green">{rpkiData?.coverage_pct}%</span>
                </div>
                <div className="font-mono text-[9px] text-slate-500">
                  {rpkiData?.valid}/{rpkiData?.total_asns} ASNs RPKI VALID
                </div>
              </div>

              <div className="cyber-card rounded-lg p-3 space-y-2">
                <div className="font-mono text-[9px] text-cyber-magenta tracking-widest flex items-center gap-1">
                  <GitBranch size={9} /> SDN CONNECTORS BY PROVIDER
                </div>
                {Object.entries(
                  connectors.reduce((acc, c) => {
                    acc[c.cloud_provider] = (acc[c.cloud_provider] || 0) + 1
                    return acc
                  }, {} as Record<string, number>)
                ).sort((a, b) => b[1] - a[1]).map(([p, n]) => (
                  <div key={p} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: PROV_COLORS[p] || '#888', boxShadow: `0 0 4px ${PROV_COLORS[p] || '#888'}` }} />
                    <span className="font-mono text-[10px] text-slate-400 flex-1">{p}</span>
                    <span className="font-mono text-[10px] text-cyber-magenta tabular-nums">{n}</span>
                  </div>
                ))}
              </div>

              <div className="cyber-card rounded-lg p-3 space-y-2">
                <div className="font-mono text-[9px] text-cyber-cyan tracking-widest flex items-center gap-1">
                  <Satellite size={9} /> LEO CONSTELLATIONS
                </div>
                {leoData?.summary?.by_constellation && Object.entries(leoData.summary.by_constellation).map(([k, v]: [string, any]) => (
                  <div key={k} className="flex items-center gap-2">
                    <div className="font-mono text-[9px] text-slate-400 flex-1 truncate">{v.name}</div>
                    <span className="font-mono text-[9px] text-cyber-cyan tabular-nums">{v.active.toLocaleString()}</span>
                    <span className="font-mono text-[8px] text-slate-600">sats</span>
                  </div>
                ))}
              </div>

              <div className="font-mono text-[9px] text-slate-600 text-center">
                ↑ click an IBX to inspect
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
