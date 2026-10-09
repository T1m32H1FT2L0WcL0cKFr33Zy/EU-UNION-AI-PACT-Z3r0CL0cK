export type MetallicGlowTheme = 'gold' | 'silver' | 'platinum' | 'bronze' | 'copper' | 'brass';

export type CelestialMode = 'sun' | 'moon' | 'stars';

export type ActiveTab = 'presentation' | 'gedankengut' | 'faden' | 'architecture' | 'audit' | 'swot' | 'metrics' | 'specifications';

export interface PillarItem {
  id: string;
  name: string;
  subTitle: string;
  tagline: string;
  metaphor: string;
  accentColor: string;
  glowColor: string;
  iconName: string;
  description: string;
  functions: string[];
}

export interface SectionPaper {
  id: number;
  title: string;
  category: 'Executive' | 'Architecture' | 'System & Audit' | 'Strategic' | 'Technology' | 'Governance & Legal';
  pillar: 'Warehouse' | 'Think Tank' | 'Eureka' | 'Trusted Orbits' | 'Global';
  content: string;
  highlights?: string[];
  metadata?: {
    author?: string;
    copyright?: string;
    license?: string;
  };
}

export interface SwotItem {
  type: 'Strengths' | 'Weaknesses' | 'Opportunities' | 'Threats';
  title: string;
  description: string;
  freezyImpact: string;
  color: string;
}

export interface AuditLogEvent {
  id: string;
  timestamp: string; // ISO / Freezy time timestamp
  sequenceOrder: number;
  waveFrequency: string; // e.g., "7.83 Hz (Schumann Wave)", "14.1 Hz (Alpha Wave)"
  domain: 'Warehouse' | 'Think Tank' | 'Eureka' | 'Trusted Orbits';
  action: string;
  provenanceSource: string;
  verificationState: 'VERIFIED' | 'INSTITUTIONAL' | 'ARCHIVED' | 'PROPOSED' | 'EXPERIMENTAL';
  details: string;
}

export interface KnowledgeNode {
  id: string;
  label: string;
  pillar: 'Warehouse' | 'Think Tank' | 'Eureka' | 'Trusted Orbits';
  x: number;
  y: number;
  z: number;
  radius: number;
  color: string;
  description: string;
  connections: string[];
}

export interface CaseStudy {
  id: string;
  caseNumber: string;
  title: string;
  subTitle: string;
  category: string;
  sector: string;
  problemStatement: string;
  solutionArchitecture: string;
  freezyTimeImpact: string;
  outcomes: string[];
  diagramData: {
    labels: string[];
    values: number[];
  };
}

export interface InfrastructureMetric {
  id: string;
  category: 'HPC Compute' | 'Cloud Storage' | 'Digital Asset' | 'Financial Settlement' | 'Heritage Twin';
  name: string;
  providerOrLocation: string;
  status: 'Operational' | 'Active Federation' | 'Validated Sandbox' | 'Research Track';
  capacityValue: string;
  provenance: string;
  freezyTimestamp: string;
}
