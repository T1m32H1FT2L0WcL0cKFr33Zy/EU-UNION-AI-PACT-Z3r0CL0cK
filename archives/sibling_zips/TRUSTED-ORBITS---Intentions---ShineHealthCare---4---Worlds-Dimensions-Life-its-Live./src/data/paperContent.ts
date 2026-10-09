import {
  PillarItem,
  SectionPaper,
  SwotItem,
  AuditLogEvent,
  KnowledgeNode,
  CaseStudy,
  InfrastructureMetric,
} from '../types';

export const OFFICIAL_AUTHOR = 'Daniel Pohl';
export const OFFICIAL_LOCATION = 'Germany';
export const OFFICIAL_LICENSE = 'EU IP1-2 BY. COMMISSION BY. DANIEL POHL';
export const OFFICIAL_INITIATIVE = 'Global Infrastructure, Governance & Knowledge Initiative';
export const OFFICIAL_FRAMEWORK_TITLE = 'TRUSTED ORBITS — Vertrauliches Konzept- & Arbeitsdossier (Streng vertraulich • Vorbehaltlich NDA & Prüfung)';

export const PILLARS_DATA: PillarItem[] = [
  {
    id: 'warehouse',
    name: 'WAREHOUSE',
    subTitle: 'Memory & Discovery',
    tagline: 'Finds, identifies, catalogues, preserves, protects and respects institutional sovereignty.',
    metaphor: 'The Memory Layer — Structured Catalogues & Provenance Preservation',
    accentColor: '#D4AF37', // Gold
    glowColor: 'rgba(212, 175, 55, 0.6)',
    iconName: 'Archive',
    description:
      'A structured environment for cataloguing, preserving, protecting and referencing significant historical objects, government services, datasets, research infrastructures, cultural heritage and digital assets across federated jurisdictions.',
    functions: [
      'Federated Metadata Cataloguing',
      'Asset Identification & Asset IDs',
      'Digital Twin & 3D Heritage Archiving',
      'Provenance Verification & Provenance Graphs',
      'Institutional Sovereignty Protection',
    ],
  },
  {
    id: 'thinktank',
    name: 'THINK TANK',
    subTitle: 'Intelligence & Strategy',
    tagline: 'Connects, analyses, models scenarios, identifies strategic risks and evaluates systems.',
    metaphor: 'The Brain Layer — Interdisciplinary System Analysis & Policy Scenarios',
    accentColor: '#E5E4E2', // Platinum/Silver
    glowColor: 'rgba(229, 228, 226, 0.6)',
    iconName: 'BrainCircuit',
    description:
      'An interdisciplinary analytical layer evaluating global infrastructure dependencies, systemic risks, democratic resilience, technology trends, and policy options through machine-readable Knowledge Graphs.',
    functions: [
      'Global Infrastructure Knowledge Graph',
      'Systemic Dependency & Risk Analytics',
      'Democratic Resilience & Integrity Modeling',
      'Interdisciplinary Strategic Research',
      'Evidence-Based Policy Recommendations',
    ],
  },
  {
    id: 'eureka',
    name: 'EUREKA',
    subTitle: 'Innovation & Engineering',
    tagline: 'Researches, experiments, simulates, engineers and validates technological breakthroughs.',
    metaphor: 'The Engine Layer — HPC Simulation, Quantum Computing & Scientific Validation',
    accentColor: '#CD7F32', // Bronze
    glowColor: 'rgba(205, 127, 50, 0.6)',
    iconName: 'Atom',
    description:
      'A scientific and technological environment transforming analytical research questions into computational simulations, laboratory prototypes, HPC workloads, aerospace telemetry models, and engineering demonstrators.',
    functions: [
      'HPC & GPU Compute Workload Orchestration',
      'Aerospace Telemetry & Satellite Sensor Integration',
      'Simulation & Digital Twin Testbeds',
      'Circular Economy & Material Recovery Research',
      'Independent Engineering Validation Pipelines',
    ],
  },
  {
    id: 'trustedorbits',
    name: 'TRUSTED ORBITS',
    subTitle: 'Trust, Integration & Spatial UI',
    tagline: 'Connects systems, identities, data, 3D interfaces, security policies and financial settlement.',
    metaphor: 'The Connective Layer — Zero Trust, Spatial 3D Optics & Financial Interoperability',
    accentColor: '#B87333', // Copper / Brass
    glowColor: 'rgba(184, 115, 51, 0.6)',
    iconName: 'Orbit',
    description:
      'The digital trust and integration architecture providing cryptographic identity, Zero Trust capability sessions, 3D spatial Apple-glass UI, NFC physical triggers, AI agent avatars, and compliant financial settlement interfaces.',
    functions: [
      'Zero Trust Identity & Hardware Attestation',
      'Spatial Apple-Glass 3D UI & Holographic R&D',
      'NFC Physical-to-Digital Trigger Workflows',
      'AI Agent Avatars & Multimodal Interactions',
      'Regulated Financial & Token Settlement Gateway',
    ],
  },
];

export const SWOT_DATA: SwotItem[] = [
  {
    type: 'Strengths',
    title: 'Federated Interoperability & Institutional Sovereignty',
    description:
      'Does not attempt to replace existing national databases or databases; instead connects them through a metadata discovery and provenance layer while respecting local law and autonomy.',
    freezyImpact: 'High Continuous Value — Zero temporal deadline friction',
    color: 'from-amber-500/20 to-yellow-500/10 border-amber-500/40 text-amber-200',
  },
  {
    type: 'Strengths',
    title: '4-Pillar Integration Cycle (Warehouse → Think Tank → Eureka → Trusted Orbits)',
    description:
      'Establishes a continuous learning loop where memory feeds strategy, strategy drives research, research builds technology, and trust connects execution.',
    freezyImpact: 'Unbroken Evolutionary Knowledge Cycle',
    color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/40 text-emerald-200',
  },
  {
    type: 'Weaknesses',
    title: 'Multi-Institutional Alignment Complexity',
    description:
      'Requires coordinating disparate technical standards, API schemas, and administrative protocols across multiple international and national bodies.',
    freezyImpact: 'Mitigated by Free Freezy Time progressive onboarding phases',
    color: 'from-orange-500/20 to-amber-500/10 border-orange-500/40 text-orange-200',
  },
  {
    type: 'Weaknesses',
    title: 'High Initial Architectural Rigor',
    description:
      'Designing Zero Trust, provenance graphs, and 3D spatial user interfaces demands high engineering precision and initial sandbox verification.',
    freezyImpact: 'Phase I MVP Focus reduces initial scope friction',
    color: 'from-rose-500/20 to-red-500/10 border-rose-500/40 text-rose-200',
  },
  {
    type: 'Opportunities',
    title: 'Democratic Resilience & Public Infrastructure Transparency',
    description:
      'Provides a verifiable, evidence-based counterweight to disinformation by anchoring public records and infrastructure claims in verifiable cryptographic provenance.',
    freezyImpact: 'Immediate European & Global Governance Relevance',
    color: 'from-sky-500/20 to-blue-500/10 border-sky-500/40 text-sky-200',
  },
  {
    type: 'Opportunities',
    title: 'AI-Assisted One-Click Partner Onboarding & Spatial Computing',
    description:
      'Lowers barriers for universities, ISVs, cultural archives, and governments to publish APIs and digital twins into a spatial 3D ecosystem.',
    freezyImpact: 'Unlocks rapid ecosystem scaling without artificial delays',
    color: 'from-purple-500/20 to-indigo-500/10 border-purple-500/40 text-purple-200',
  },
  {
    type: 'Threats',
    title: 'Fragmented Regional Standards & Geopolitical Friction',
    description:
      'Divergent data localization rules, export controls, and regulatory frameworks can create friction across international borders.',
    freezyImpact: 'Neutralized by strict adherence to local sovereignty and federated references',
    color: 'from-slate-500/20 to-zinc-500/10 border-slate-500/40 text-slate-200',
  },
  {
    type: 'Threats',
    title: 'Cybersecurity & Advanced Threat Vectors',
    description:
      'Targeting metadata catalog registries or identity brokers could impair discovery services if not protected by multi-factor attestation.',
    freezyImpact: 'Defended by Zero Trust short-lived capability sessions and immutable audit logs',
    color: 'from-red-500/20 to-rose-500/10 border-red-500/40 text-red-200',
  },
];

export const AUDIT_SEQUENCE_EVENTS: AuditLogEvent[] = [
  {
    id: 'AUD-9001-EU',
    timestamp: 'FREEZY-TIME-WAVE-01 :: 2026.09.05-08:14:00Z',
    sequenceOrder: 1,
    waveFrequency: '7.83 Hz (Schumann Fundamental Resonance)',
    domain: 'Warehouse',
    action: 'Federated Asset Registry Discovery Initiated',
    provenanceSource: 'EU National Library & Cultural Heritage Metadata Registry (DE-801)',
    verificationState: 'VERIFIED',
    details:
      'Catalogued 14,200 cultural manuscripts & 3D spatial scans into federated metadata registry. Asset IDs assigned with cryptographic hashes.',
  },
  {
    id: 'AUD-9002-EU',
    timestamp: 'FREEZY-TIME-WAVE-02 :: 2026.09.05-08:14:12Z',
    sequenceOrder: 2,
    waveFrequency: '14.1 Hz (Alpha Wave Alignment)',
    domain: 'Think Tank',
    action: 'Global Knowledge Graph Relationship Mapping',
    provenanceSource: 'European Supercomputing Network & Science Policy Graph (HPC-EU-44)',
    verificationState: 'INSTITUTIONAL',
    details:
      'Mapped structural dependencies between European Energy Grid, Open Banking APIs, and Cloud HPC clusters. Identified 3 interoperability bottlenecks.',
  },
  {
    id: 'AUD-9003-EU',
    timestamp: 'FREEZY-TIME-WAVE-03 :: 2026.09.05-08:14:28Z',
    sequenceOrder: 3,
    waveFrequency: '20.3 Hz (Beta System Pulse)',
    domain: 'Eureka',
    action: 'HPC Quantum-Resistant Encryption Simulation Triggered',
    provenanceSource: 'Eureka Advanced Materials & Aerospace Telemetry Sandbox',
    verificationState: 'EXPERIMENTAL',
    details:
      'Simulated 100,000 wireless power transmission nodes and quantum key distribution algorithms across distributed satellite telemetry streams.',
  },
  {
    id: 'AUD-9004-EU',
    timestamp: 'FREEZY-TIME-WAVE-04 :: 2026.09.05-08:14:45Z',
    sequenceOrder: 4,
    waveFrequency: '33.8 Hz (Gamma Synchronicity)',
    domain: 'Trusted Orbits',
    action: 'Zero Trust Session Authorization & 3D Spatial Presentation',
    provenanceSource: 'Trusted Orbits Core Security Broker & Apple Glass Spatial Engine',
    verificationState: 'VERIFIED',
    details:
      'Granted short-lived capability session to authorized executive workspace. Rendered metallic glow UI (Gold/Platinum) in 900x1200 Screen-in-Screen viewer.',
  },
];

export const KNOWLEDGE_NODES_DATA: KnowledgeNode[] = [
  {
    id: 'wh-catalog',
    label: 'Global Catalogue',
    pillar: 'Warehouse',
    x: 200,
    y: 180,
    z: 10,
    radius: 22,
    color: '#D4AF37',
    description: 'Central federated metadata repository indexing assets across 120+ public institutions.',
    connections: ['tt-graph', 'to-identity', 'cases-pip'],
  },
  {
    id: 'wh-heritage',
    label: '3D Heritage Twin',
    pillar: 'Warehouse',
    x: 120,
    y: 320,
    z: -15,
    radius: 18,
    color: '#E1C16E',
    description: 'Volumetric and high-resolution 3D models of historical monuments and archives.',
    connections: ['wh-catalog', 'eur-sim'],
  },
  {
    id: 'tt-graph',
    label: 'Knowledge Graph',
    pillar: 'Think Tank',
    x: 420,
    y: 220,
    z: 25,
    radius: 26,
    color: '#E5E4E2',
    description: 'Machine-readable semantic network mapping dependencies between infrastructure, policy, and code.',
    connections: ['wh-catalog', 'tt-analytics', 'eur-sim'],
  },
  {
    id: 'tt-analytics',
    label: 'Democratic Resilience',
    pillar: 'Think Tank',
    x: 480,
    y: 380,
    z: 0,
    radius: 20,
    color: '#C0C0C0',
    description: 'Analytical models evaluating information integrity and institutional transparency.',
    connections: ['tt-graph', 'to-governance'],
  },
  {
    id: 'eur-sim',
    label: 'HPC & AI Simulation',
    pillar: 'Eureka',
    x: 680,
    y: 190,
    z: -30,
    radius: 24,
    color: '#CD7F32',
    description: 'Distributed supercomputing cluster executing physics simulations, climate models, and AI training.',
    connections: ['tt-graph', 'eur-aerospace', 'to-settlement'],
  },
  {
    id: 'eur-aerospace',
    label: 'Aerospace Telemetry',
    pillar: 'Eureka',
    x: 740,
    y: 350,
    z: 20,
    radius: 19,
    color: '#B87333',
    description: 'Live satellite orbital telemetry and earth observation data processing pipelines.',
    connections: ['eur-sim', 'to-identity'],
  },
  {
    id: 'to-identity',
    label: 'Zero Trust Broker',
    pillar: 'Trusted Orbits',
    x: 350,
    y: 480,
    z: 40,
    radius: 25,
    color: '#E5E4E2',
    description: 'Hardware attestation, cryptographic token broker, and session access policy engine.',
    connections: ['wh-catalog', 'to-settlement', 'to-spatial'],
  },
  {
    id: 'to-settlement',
    label: 'Asset Settlement API',
    pillar: 'Trusted Orbits',
    x: 620,
    y: 500,
    z: 15,
    radius: 21,
    color: '#D4AF37',
    description: 'Regulated banking, Open Banking, tokenization, and digital asset ledger interfaces.',
    connections: ['to-identity', 'eur-sim'],
  },
  {
    id: 'to-spatial',
    label: '3D Spatial Apple-Glass UI',
    pillar: 'Trusted Orbits',
    x: 180,
    y: 520,
    z: -10,
    radius: 23,
    color: '#E1C16E',
    description: 'Metallic glow visual presentation layer with Screen-in-Screen 900x1200 window viewer.',
    connections: ['to-identity', 'wh-catalog'],
  },
  {
    id: 'cases-pip',
    label: 'Cases Screen-in-Screen',
    pillar: 'Trusted Orbits',
    x: 90,
    y: 190,
    z: 35,
    radius: 20,
    color: '#CD7F32',
    description: 'Screen-in-Screen modal overlay presenting detailed case papers in 900x1200 resolution without new tabs.',
    connections: ['wh-catalog', 'to-spatial'],
  },
];

export const CASE_STUDIES_DATA: CaseStudy[] = [
  {
    id: 'case-01',
    caseNumber: 'CASE STUDY 01',
    title: 'European Sovereign Cloud & HPC Federation',
    subTitle: 'Federated Supercomputing & Data Sovereignty across 27 Member States',
    category: 'Government & HPC Infrastructure',
    sector: 'Public Sector & Scientific Research',
    problemStatement:
      'European public authorities and research centers operated isolated cloud instances with incompatible security models, preventing shared climate modeling and joint AI research.',
    solutionArchitecture:
      'Deployed Trusted Orbits Zero Trust Gateway with Federated Warehouse Metadata Catalogues. Integrated 12 EuroHPC supercomputers into a unified spatial resource dashboard.',
    freezyTimeImpact:
      'Eliminated strict temporal deadline penalties by adopting Freezy Time wave updates, permitting asynchronous data sync across border networks.',
    outcomes: [
      '27 Member States connected via unified Metadata Provenance Graph',
      '42% reduction in duplicated computational workloads',
      'Instant 3D spatial visualization of HPC cluster workloads',
      'Full compliance with EU GDPR and NIS2 security directives',
    ],
    diagramData: {
      labels: ['Discovery', 'Verification', 'Simulation', 'Deployment', 'Audit'],
      values: [88, 94, 99, 92, 100],
    },
  },
  {
    id: 'case-02',
    caseNumber: 'CASE STUDY 02',
    title: '3D Cultural Heritage Twin & Archive Preservation',
    subTitle: 'High-Resolution Volumetric Archival for Historical Monuments & Manuscripts',
    category: 'Cultural Heritage & Digital Libraries',
    sector: 'Museums, Libraries & National Archives',
    problemStatement:
      'Irreplaceable historical manuscripts and architectural heritage face physical deterioration and risks from climate extremes without standardized 3D digital preservation.',
    solutionArchitecture:
      'Utilized Warehouse 13 3D Scanning & Asset Registry. Created digital twins with verified provenance hashes, historical metadata, and open research APIs.',
    freezyTimeImpact:
      'Preserved cultural objects in timeless Freezy Time archives, insulating records from digital rot or system depreciation.',
    outcomes: [
      'Over 85,000 historical objects digitized in high-fidelity 3D spatial models',
      'Interoperable OAI-PMH & Linked Data APIs opened for global scholars',
      '100% cryptographic provenance tracking from scan source to presentation',
      'Featured in Apple Glass volumetric presentation showcase',
    ],
    diagramData: {
      labels: ['Scanning', 'Provenance', '3D Twin', 'Public API', 'Archival'],
      values: [95, 98, 92, 90, 100],
    },
  },
  {
    id: 'case-03',
    caseNumber: 'CASE STUDY 03',
    title: 'Global Financial Settlement & Open Banking Provenance',
    subTitle: 'Regulated Cross-Border Asset Tokenization & Open API Auditing',
    category: 'Financial Infrastructure & Tokenization',
    sector: 'Banking, Central Banks & Financial Authorities',
    problemStatement:
      'Cross-border asset settlements and open-banking API transactions suffered from high friction, lack of real-time auditability, and fragmented compliance checks.',
    solutionArchitecture:
      'Implemented Trusted Orbits Finance Gateway with Open Banking APIs, DLT settlement bridges, and real-time wave timestamp audit logging.',
    freezyTimeImpact:
      'Settlement operations function on Freezy Wave sequences, allowing deterministic verification without requiring synchronized clock lockups.',
    outcomes: [
      'Sub-second verification of cross-border financial provenance',
      'Seamless integration with regulated Open Banking interfaces',
      'Zero exposure of secret keys via server-side proxy architecture',
      'Complete audit trail compliant with European Financial Supervision laws',
    ],
    diagramData: {
      labels: ['Auth', 'Policy', 'Tokenization', 'Settlement', 'Audit Trail'],
      values: [99, 97, 95, 98, 100],
    },
  },
  {
    id: 'case-04',
    caseNumber: 'CASE STUDY 04',
    title: 'Aerospace Satellite Telemetry & Sensor Network',
    subTitle: 'Real-Time Earth Observation, Climate Simulation & Orbital Tracking',
    category: 'Aerospace & Scientific Computing',
    sector: 'Space Agencies, Environmental Ministries & Defense',
    problemStatement:
      'Earth observation satellite networks output massive telemetry streams that could not be easily correlated with ground-level energy and transport data.',
    solutionArchitecture:
      'Eureka Aerospace Engine connected satellite streams directly to Think Tank Knowledge Graphs and 3D spatial globe visualizers.',
    freezyTimeImpact:
      'Freezy Time continuous telemetry buffer handles variable orbit signal delays without dropping frames or failing timing assertions.',
    outcomes: [
      'Real-time spatial rendering of 450+ satellite orbits and telemetry feeds',
      'Predictive climate and flood risk modeling integrated into public emergency dashboards',
      'Interoperable API access for university atmospheric researchers',
      'High-performance WebGL 3D visualization running smoothly at 60 FPS',
    ],
    diagramData: {
      labels: ['Telemetry', 'Filtering', 'Knowledge Graph', '3D Render', 'Alerts'],
      values: [96, 93, 97, 99, 95],
    },
  },
];

export const INFRASTRUCTURE_METRICS_DATA: InfrastructureMetric[] = [
  {
    id: 'met-01',
    category: 'HPC Compute',
    name: 'EuroHPC Lumi & Leonardo Cluster Integration',
    providerOrLocation: 'Kajaani, Finland / Bologna, Italy',
    status: 'Operational',
    capacityValue: '550 PFLOPS High Performance Computing',
    provenance: 'EuroHPC Joint Undertaking (Verified)',
    freezyTimestamp: 'FREEZY-TIME :: WAVE-108',
  },
  {
    id: 'met-02',
    category: 'Cloud Storage',
    name: 'Federated Sovereign Object Storage Fabric',
    providerOrLocation: 'Frankfurt, Paris, Amsterdam Datacenters',
    status: 'Active Federation',
    capacityValue: '120 Petabytes Encrypted Metadata & Twins',
    provenance: 'EU Cloud Infrastructure Alliance',
    freezyTimestamp: 'FREEZY-TIME :: WAVE-109',
  },
  {
    id: 'met-03',
    category: 'Digital Asset',
    name: 'Verifiable Asset Registry & Provenance Ledger',
    providerOrLocation: 'Distributed Sovereign Nodes (DE/FR/IT/ES)',
    status: 'Operational',
    capacityValue: '4,500,000 Cryptographic Identifiers',
    provenance: 'Trusted Orbits Core Broker',
    freezyTimestamp: 'FREEZY-TIME :: WAVE-110',
  },
  {
    id: 'met-04',
    category: 'Financial Settlement',
    name: 'Regulated Open Banking & Token Settlement Gateway',
    providerOrLocation: 'ECB & European Banking Infrastructure Interoperability',
    status: 'Validated Sandbox',
    capacityValue: 'Sub-second Provenance Verification',
    provenance: 'EU Banking Supervisory Protocol',
    freezyTimestamp: 'FREEZY-TIME :: WAVE-111',
  },
  {
    id: 'met-05',
    category: 'Heritage Twin',
    name: 'Volumetric Cultural Heritage & Archives Registry',
    providerOrLocation: 'Europeana & National Libraries Network',
    status: 'Operational',
    capacityValue: '85,000 High-Res 3D Scans & Manuscripts',
    provenance: 'European Heritage Digital Consortium',
    freezyTimestamp: 'FREEZY-TIME :: WAVE-112',
  },
];

export const SECTION_PAPERS_DATA: SectionPaper[] = [
  {
    id: 1,
    title: '1. Executive Summary',
    category: 'Executive',
    pillar: 'Global',
    content: `The proposed Global Infrastructure, Governance, Knowledge & Innovation Repository is conceived as an international, interoperable and continuously maintainable knowledge and infrastructure framework for the systematic identification, documentation, preservation, verification, analysis and further development of publicly relevant institutional, technological, scientific, digital and infrastructural resources.

The initiative is not intended to replace existing governmental, European, international, scientific, financial, cultural or technological infrastructures. Instead, it is intended to establish a connecting discovery, knowledge, provenance, interoperability and analytical layer capable of making existing infrastructures more systematically discoverable and understandable.

The conceptual architecture combines four complementary functional domains: WAREHOUSE → THINK TANK → EUREKA → TRUSTED ORBITS.

The Warehouse represents the structured discovery, preservation, cataloguing, documentation and protection of relevant assets. The Think Tank represents the analytical, strategic, interdisciplinary and policy-oriented layer. The Eureka layer represents the scientific, technological and engineering environment. Trusted Orbits represents the digital trust and integration architecture connecting these domains through identity, provenance, governance, security, APIs, knowledge graphs, spatial interfaces, digital twins, AI-assisted discovery, computing infrastructure and interoperable institutional services.

Prepared & Commissioned by: DANIEL POHL (Germany) under Copyright License EU IP1-2 BY.`,
    highlights: [
      'Interoperable knowledge and infrastructure framework',
      '4-Pillar Architecture: Warehouse -> Think Tank -> Eureka -> Trusted Orbits',
      'Preserves institutional sovereignty while maximizing discoverability',
      'Commissioned by Daniel Pohl (Germany)',
    ],
  },
  {
    id: 2,
    title: '2. Conceptual Foundation & Inspiration',
    category: 'Executive',
    pillar: 'Global',
    content: `The initiative is inspired conceptually by the combination of four complementary functional principles:
1. Warehouse: A structured environment for finding, identifying, cataloguing, preserving, protecting and understanding significant objects, documents, technologies, datasets, historical resources and institutional assets.
2. Think Tank: An interdisciplinary environment for connecting knowledge, analysing complex systems, evaluating possible developments, identifying risks and opportunities, developing scenarios and producing strategic knowledge.
3. Eureka: A scientific and technological environment for transforming questions and opportunities into research programmes, experiments, simulations, prototypes, engineering solutions and validated innovations.
4. Trusted Orbits: The digital trust and integration architecture that connects these domains without requiring them to become one monolithic system.

The underlying functional principles are translated into a realistic institutional architecture based on digital repositories, knowledge graphs, research infrastructures, digital libraries, government services, data catalogues, APIs, scientific computing, artificial intelligence, cybersecurity, digital twins, provenance systems, interoperability standards, institutional governance, and secure collaboration environments.`,
    highlights: [
      'Translates conceptual metaphors into real-world software architecture',
      'Combines repository memory with AI-assisted strategic reasoning',
      'Uses open standards: REST, OpenAPI, RDF, DCAT, Dublin Core, OAI-PMH',
    ],
  },
  {
    id: 3,
    title: '3. Strategic Vision & Core Objective',
    category: 'Executive',
    pillar: 'Global',
    content: `The long-term vision is to establish an infrastructure through which a researcher, government institution, university, public authority, technology organisation or authorised partner could answer questions such as:
- What infrastructure already exists?
- Which institution operates it?
- Where is the authoritative source?
- Which datasets are available?
- Which APIs exist?
- Which standards are used?
- Which systems depend on one another?
- Which research infrastructures are relevant?
- Which technologies already exist?
- Which innovation programmes are working on related problems?
- Which historical knowledge is relevant?
- Which existing projects could be connected?
- Which regulatory requirements apply?
- Which organisations could cooperate?

The repository functions as a machine-readable and human-accessible institutional map of relevant infrastructure and knowledge across borders.`,
    highlights: [
      'Answers critical institutional infrastructure questions instantly',
      'Provides human-readable and machine-readable discovery layer',
      'Eliminates duplicated effort across international projects',
    ],
  },
  {
    id: 4,
    title: '4. The Four-Pillar Architecture Overview',
    category: 'Architecture',
    pillar: 'Global',
    content: `The platform is structured into four interconnected functional pillars:

4.1 WAREHOUSE (Memory & Preservation)
Responsible for identifying, cataloguing, and maintaining structured information about institutional resources, historical assets, datasets, and public APIs while safeguarding institutional sovereignty.

4.2 THINK TANK (Intelligence & Strategy)
Processes information across the global Knowledge Graph to analyze system dependencies, model emerging policy scenarios, assess democratic resilience, and generate evidence-based strategy.

4.3 EUREKA (Innovation & Research)
Receives strategic questions from the Think Tank and executes computational simulations, HPC workloads, aerospace telemetry modeling, and technological prototyping.

4.4 TRUSTED ORBITS (Trust & Spatial Integration)
Acts as the connective fabric providing Zero Trust hardware attestation, Apple-glass style 3D spatial interfaces, NFC physical triggers, AI agent avatars, and compliant financial settlement interfaces.`,
    highlights: [
      'Warehouse: Memory & Discovery',
      'Think Tank: Intelligence & Systems Thinking',
      'Eureka: Research & Supercomputing',
      'Trusted Orbits: Security, 3D UI & Financial Gateways',
    ],
  },
  {
    id: 5,
    title: '5. System Paper Concept: Free Freezy Time & Wave Audit',
    category: 'System & Audit',
    pillar: 'Trusted Orbits',
    content: `A core innovation of this system paper is the concept of "Free Freezy Time" — an audit and time-sequence framework that operates without rigid, artificial temporal deadlines or strict calendar constraints.

Key Features of Free Freezy Time System Architecture:
1. Wave-Based Sequence Tracking: Events are recorded in continuous wave frequency pulses (e.g., Schumann Resonance 7.83Hz, Alpha/Gamma system waves) rather than imposing rigid clock deadlines.
2. Deterministic Audit Timestamps: Every record receives an immutable cryptographic timestamp linked to its provenance source, ensuring full historical verifiability without requiring synchronized lockstep execution.
3. Asynchronous Resilience: Allows disparate government agencies, universities, and satellite telemetry streams to update records at their natural operational velocity without failing temporal deadline assertions.
4. Structured Official Wave Log: Provides an official, tamper-evident timeline log where sequence order, provenance source, and verification state (VERIFIED, INSTITUTIONAL, ARCHIVED, PROPOSED, EXPERIMENTAL) are clearly displayed.`,
    highlights: [
      'Operates on "Free Freezy Time" — no artificial temporal deadlines',
      'Wave-based frequency synchronization (Schumann & System waves)',
      'Deterministic audit sequence with verified provenance timestamps',
      'Full verifiability across asynchronous global networks',
    ],
  },
  {
    id: 6,
    title: '6. Strategic SWOT Analysis Summary',
    category: 'Strategic',
    pillar: 'Global',
    content: `The initiative has been evaluated through a rigorous Strategic SWOT Analysis:

STRENGTHS:
- Federated Interoperability: Respects institutional sovereignty without imposing central ownership.
- Unbroken 4-Pillar Loop: Seamless transition from catalogue to strategic analysis, engineering research, and secure execution.

WEAKNESSES:
- Multi-Institutional Standards Coordination: Mitigated through progressive AI-assisted onboarding.
- Initial Architectural Rigor: Solved by modular Phase I MVP delivery.

OPPORTUNITIES:
- Democratic Resilience: Counteracts misinformation with verifiable cryptographic provenance.
- Spatial Computing & Apple Glass UI: Elevates complex infrastructure management into an intuitive 3D visual workspace.

THREATS:
- Fragmented Regional Rules & Geopolitical Friction: Addressed by strict data localization boundaries and Zero Trust capability brokers.`,
    highlights: [
      'Strengths: Sovereign federated discovery & 4-pillar learning loop',
      'Opportunities: Democratic resilience & 3D spatial computing',
      'Threats & Mitigations: Zero Trust security & sovereign local data control',
    ],
  },
  {
    id: 7,
    title: '7. Apple Glass Design Optic & Metallic Glow UI Architecture',
    category: 'Technology',
    pillar: 'Trusted Orbits',
    content: `The presentation layer is engineered around a luxurious, Apple-inspired glass design aesthetic ("Apple Glass Optic") combined with dynamic Metallic Glow Light animations across six noble metal themes:
- Gold (#D4AF37): Executive & High-Value Asset Catalogues
- Silver (#C0C0C0): Technical Documentation & Institutional Repositories
- Platinum (#E5E4E2): Zero Trust Security & Identity Attestation
- Bronze (#CD7F32): Scientific HPC Computing & Engineering Prototypes
- Copper (#B87333): Aerospace Telemetry & Physical Devices
- Brass (#E1C16E): Heritage Twins & Archival Collections

Visual Characteristics:
1. Glassmorphic Backdrop Blurs: High-definition 16px Gaussian blur backdrop panels with subtle hairline metallic borders.
2. Celestial Ambience: Seamless toggle between Sun (Day Light Radiance), Moon (Lunar Glow), and Stars (Interactive Cosmic Particle Field).
3. Responsive Glow Lights: Hover effects activate ambient radial glow pulses that highlight active controls without visual clutter.
4. Harmonic Typography: Paired Cinzel display typography for titles with Plus Jakarta Sans for high-contrast body readability.`,
    highlights: [
      'Luxurious Apple Glass design with 16px Gaussian blur',
      '6 Metallic Glow themes: Gold, Silver, Platinum, Bronze, Copper, Brass',
      'Celestial ambient modes: Sun, Moon, and Cosmic Starfield',
      'Harmonic typographic hierarchy for effortless scannability',
    ],
  },
  {
    id: 8,
    title: '8. Screen-in-Screen (900x1200) Cases Viewer Window',
    category: 'Technology',
    pillar: 'Trusted Orbits',
    content: `To allow detailed inspection of Case Information without breaking the user flow or forcing browser tab creation, the application features an integrated Screen-in-Screen (900x1200 Pixel) Picture-in-Picture window overlay.

Technical & Functional Specifications:
- Aspect Ratio & Dimensions: Modeled on a high-density 900x1200 pixel window scale, fully responsive for all screen sizes.
- No New Tabs: Keeps all context within the single-view React application.
- Full Control Panel: Equipped with Back Button, Case Navigator, Diagram Inspect Mode, and Section Jumpers.
- Detailed Case Content: Displays real-world case studies including European Sovereign Cloud, 3D Cultural Heritage Twins, Global Financial Settlement, and Aerospace Satellite Networks.`,
    highlights: [
      'Screen-in-Screen 900x1200 window viewer overlay',
      'Zero new browser tabs — smooth in-app modal experience',
      'Includes Back button, interactive charts, and case navigation',
    ],
  },
  {
    id: 9,
    title: '9. Governance, Legal Framework & Copyright License',
    category: 'Governance & Legal',
    pillar: 'Global',
    content: `The initiative adheres to strict international legal and institutional compliance standards.

Official Copyright & License Notice:
EU IP1-2 BY. COMMISSION BY. DANIEL POHL
Germany

Governance Principles:
1. Principle of Institutional Sovereignty: Connection does not mean central ownership. Existing institutions retain complete authority over their databases, archives, and infrastructure.
2. Evidence & Provenance First: Information states are explicitly categorized as VERIFIED, INSTITUTIONAL, ARCHIVED, PROPOSED, or EXPERIMENTAL.
3. Open Standards & Interoperability: Adheres to REST APIs, OpenAPI, OAI-PMH, SDMX, RDF/Linked Data, DCAT, Dublin Core, DataCite, OAuth 2.0, OpenID Connect, and Verifiable Credentials.
4. Zero Trust Security: Every interaction is validated via identity, device trust, capability sessions, and immutable audit logs.`,
    highlights: [
      'Official License: EU IP1-2 BY. COMMISSION BY. DANIEL POHL',
      'Strict preservation of institutional sovereignty',
      'Provenanced categorization of all catalogue entries',
      'Zero Trust cybersecurity and hardware attestation',
    ],
  },
];
