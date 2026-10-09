export type NodeStatus = 'online' | 'warning' | 'offline' | 'glitching'
export type NodeType = 'hpc_cluster' | 'ibx_facility' | 'ixp_node' | 'subsea_landing' | 'edge_node'
export type JobStatus = 'pending' | 'queued' | 'running' | 'completed' | 'failed'
export type JobType = 'ai_training' | 'etl' | 'rendering' | 'simulation' | 'analytics' | 'inference'
export type Priority = 'low' | 'normal' | 'high' | 'critical'

export interface NodeMetrics {
  id: string
  status: NodeStatus
  cpu_load: number
  gpu_load: number
  ram_used_gb: number
  network_in_gbps: number
  network_out_gbps: number
  jobs_running: number
  temp_celsius: number
  uptime_hours: number
}

export interface HCOSNode {
  id: string
  name: string
  city: string
  country: string
  region: string
  lat: number
  lng: number
  type: NodeType
  cpu_cores: number
  gpu_count: number
  gpu_model: string
  ram_gb: number
  storage_tb: number
  network_gbps: number
  asn?: number
  facility_code?: string
  metrics?: NodeMetrics
}

export interface Job {
  id: string
  name: string
  type: JobType
  status: JobStatus
  node_id: string
  region: string
  cpu_cores: number
  gpu_count: number
  ram_gb: number
  progress: number
  submitted_at: string
  started_at?: string
  completed_at?: string
  owner: string
  priority: Priority
}

export interface ResourceSummary {
  nodes: { total: number; online: number; offline: number }
  cpu: { total: number; used: number; percent: number }
  gpu: { total: number; used: number; percent: number }
  ram: { total_gb: number; used_gb: number; percent: number }
  storage: { total_tb: number }
  network: { total_gbps: number }
  jobs: { running: number; queued: number; total: number }
}

export interface WsMessage {
  type: 'init' | 'metrics_update'
  data: {
    nodes?: HCOSNode[]
    metrics?: NodeMetrics[]
    jobs_running?: number
    timestamp: string
  }
}
