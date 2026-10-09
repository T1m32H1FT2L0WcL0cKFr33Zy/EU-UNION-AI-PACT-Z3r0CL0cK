/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface LegalCredential {
  id: string;
  name: string;
  value: string;
  authority: string;
}

export interface DeploymentFactor {
  id: string;
  name: string;
  budgetEUR: number;
  objective: string;
  deliverable: string;
  colorClass: string;
}

export interface LayerSpec {
  layer: number;
  name: string;
  function: string;
  status: 'Deployed' | 'Ready' | 'In Progress';
  techHighlight: string;
  accent: 'gold' | 'blue' | 'pink' | 'silver' | 'bronze';
  bullets: string[];
}

export interface SponsorTier {
  id: string;
  name: string;
  price: string;
  accent: 'gold' | 'blue' | 'pink' | 'silver' | 'bronze';
  description: string;
  perks: string[];
  capacityUnitShare: string;
  highlight: boolean;
}

export interface IntegrationPartner {
  id: string;
  name: string;
  lei: string;
  type: string;
  status: 'Target' | 'Ready' | 'Active';
}

export interface MarketSegment {
  segment: string;
  aum: string;
  application: string;
}

// Concrete Whitepaper Dataset
export const LEGAL_CREDENTIALS: LegalCredential[] = [
  { id: 'lei', name: 'Global LEI System Identifier', value: '894500GBJSIW8L6ET310', authority: 'GLEIF Registered' },
  { id: 'duns', name: 'Dun & Bradstreet Number (D-U-N-S)', value: '315676980', authority: 'Corporate Registry' },
  { id: 'vat', name: 'EU Value Added Tax ID (VAT)', value: 'DE441892129', authority: 'EU Registered' },
  { id: 'euipo', name: 'EUIPO Expert Identity ID', value: 'EX2025D1218310', authority: 'Gov. Intellectual Property IP' },
  { id: 'ungm', name: 'UN Global Marketplace (UNGM)', value: '1172700', authority: 'United Nations Registry' },
  { id: 'swiss', name: 'Swiss National Identity System', value: '756.6199.0539.28', authority: 'Swiss Authorities' }
];

export const STRATEGIC_PARTNERS = [
  { name: 'NATO Strategic Defense Model', badge: 'Strategic Defense' },
  { name: 'European Union Regulatory Layer', badge: 'Governance Layer' },
  { name: 'Pentagon Operational Support', badge: 'Operational Defense' },
  { name: 'United Nations Global Coordination', badge: 'Coordination' }
];

export const COUNTRIES = [
  { code: 'DE', name: 'Germany' },
  { code: 'USA', name: 'United States' },
  { code: 'ES', name: 'Spain' },
  { code: 'FR', name: 'France' },
  { code: 'PT', name: 'Portugal' },
  { code: 'IT', name: 'Italy' },
  { code: 'GR', name: 'Greece' },
  { code: 'SE', name: 'Sweden' },
  { code: 'NO', name: 'Norway' },
  { code: 'IE', name: 'Ireland' },
  { code: 'CH', name: 'Switzerland' },
  { code: 'AU', name: 'Australia' },
  { code: 'CA', name: 'Canada' }
];

export const CONTRACT_LAYERS: LayerSpec[] = [
  {
    layer: 1,
    name: 'StarLightAsset Sovereign (ERC-20)',
    function: 'Base token backed by dense sovereign anchor and reserve value',
    status: 'Deployed',
    techHighlight: 'Floor Price: $6,900 USD | Initial Supply: 20,646 | Max: 21,000,000',
    accent: 'gold',
    bullets: [
      'Deployed on Base Sepolia for validation.',
      '10% sovereign reserve anchor protection.',
      'Symmetric collateralization algorithm for floor stability.'
    ]
  },
  {
    layer: 2,
    name: 'ZeptionOmniMatrix777 (ERC-1155)',
    function: 'Highly scalable computational matrix for mapping multi-derivatives',
    status: 'Ready',
    techHighlight: 'Structure Matrix: 777M × 777M computational addresses',
    accent: 'blue',
    bullets: [
      'Theoretical limits support 603 × 10¹⁵ total units without gas overflow.',
      'Native REST and FIX protocol enterprise support guides.',
      'Pre-compiled structures ready for Base Mainnet migration.'
    ]
  },
  {
    layer: 3,
    name: 'ZeptionQuantumWrapper (ERC-20)',
    function: 'Seamless standard wrapper enabling DEX liquidity with absolute backing',
    status: 'Ready',
    techHighlight: 'Sovereign backing via structure #777 target allocation',
    accent: 'pink',
    bullets: [
      'Encapsulates ERC-1155 tokens to standard ERC-20 instances with no fee loss.',
      'Primary pools targeted: WZOM/USDC and WZOM/WETH on Base DEXs.',
      'Auto-rebalancing algorithm secures standard oracle price parity.'
    ]
  },
  {
    layer: 4,
    name: 'ZeptionCrossValuationMatrix (ERC-1155)',
    function: 'Advanced three-mode cold-and-hot contract state storage engine',
    status: 'Ready',
    techHighlight: 'Supports Account Abstraction via ERC-4337 Smart Accounts',
    accent: 'silver',
    bullets: [
      'VaultLocked mode (10% sovereign reserve locked state).',
      'Transition state mode for high-liquidity institutional onboarding.',
      'Public high-scale circulation enabled with strict VetoShield safeguards.'
    ]
  },
  {
    layer: 5,
    name: 'ZeptionEnterpriseConnector',
    function: 'Enterprise-grade integration layer for sovereign financial routing',
    status: 'Ready',
    accent: 'bronze',
    techHighlight: 'Full compatibility with FIX protocol and custodial networks',
    bullets: [
      'Onboard connections seamlessly to Deutsche Börse Group (LEI: 529900HNOG8HS79G7F41).',
      'Integrates safely with regulated global trust networks.',
      'Built-in SEC/CFTC compliant transaction metadata fields.'
    ]
  }
];

export const DEPLOYMENT_BUDGET: DeploymentFactor[] = [
  {
    id: 'b1',
    name: 'Core Software Engineering',
    budgetEUR: 3000000,
    objective: 'Implement 5-Layer Stack architecture',
    deliverable: 'Production SDKs, smart contracts & developer APIs',
    colorClass: 'from-[#cd7f32] to-[#e2b755]'
  },
  {
    id: 'b2',
    name: 'Tier-1 Crypto Security',
    budgetEUR: 2000000,
    objective: 'Formal verification & mathematical proofs auditing',
    deliverable: 'Audits by OpenZeppelin / Trail of Bits',
    colorClass: 'from-[#cbd5e1] to-white'
  },
  {
    id: 'b3',
    name: 'Institutional Liquidity',
    budgetEUR: 2500000,
    objective: 'Protect markets against high-slippage capital flow',
    deliverable: 'Market maker allocations and liquidity contracts',
    colorClass: 'from-[#e2b755] to-[#3b82f6]'
  },
  {
    id: 'b4',
    name: 'Regulatory & Licensing',
    budgetEUR: 1500000,
    objective: 'Secure full regulatory compliance across global zones',
    deliverable: 'MiCA Licensing & Sovereign trust legal frameworks',
    colorClass: 'from-[#3b82f6] to-[#ec4899]'
  },
  {
    id: 'b5',
    name: 'High-Scale Infrastructure',
    budgetEUR: 1000000,
    objective: 'Minimize latency and protect router paths from trace monitoring',
    deliverable: 'Dedicated HPC or DePIN high-speed validation nodes',
    colorClass: 'from-[#ec4899] to-[#cd7f32]'
  }
];

export const INTEGRATION_TARGETS: IntegrationPartner[] = [
  { id: 'it1', name: 'Deutsche Börse Group', lei: '529900HNOG8HS79G7F41', type: 'FIX Protocol & Clearing', status: 'Target' },
  { id: 'it2', name: 'Regulated Custodians', lei: 'Multi-Network Validation', type: 'Asset Safekeeping Trust', status: 'Ready' },
  { id: 'it3', name: 'Kraken Exchange Portal', lei: '894500BX48931419L966', type: 'Liquidity Gateway API', status: 'Ready' },
  { id: 'it4', name: 'Base L2 Mainnet Ecosystem', lei: 'Core Decentralized Host', type: 'Primary Layer-2 Deploy Engine', status: 'Active' }
];

export const MARKET_SEGMENTS: MarketSegment[] = [
  { segment: 'Sovereign Wealth Funds', aum: '$11.5 Trillion', application: 'Structure allocation & cross-valuation security matrix' },
  { segment: 'Central Bank Reserves', aum: '$15.2 Trillion', application: 'Stable settlement layers and reserve assets backing support' },
  { segment: 'Pension & Trust Funds', aum: '$55.4 Trillion', application: 'High-security long-term multi-derivatives custody mapping' },
  { segment: 'Insurance Company Reserves', aum: '$18.7 Trillion', application: 'Parametric risk modeling utilizing real-time mathematical validation' }
];

export const SPONSOR_TIERS: SponsorTier[] = [
  {
    id: 'st-bronze',
    name: 'Bronze Contributor',
    price: '€10,000',
    accent: 'bronze',
    description: 'Perfect for Web3 developer groups and decentralized micro-teams seeking early technology integration benefits.',
    capacityUnitShare: '10 Billion units',
    perks: [
      'Access to core Rust & TypeScript Enterprise SDKs',
      'Name listed in the 2026 Institutional White Paper credits',
      'Access to Developer Support Channel on secure servers'
    ],
    highlight: false
  },
  {
    id: 'st-silver',
    name: 'Silver Partner',
    price: '€50,000',
    accent: 'silver',
    description: 'Designed for early fintech companies, digital asset managers, and specialized liquidity pools seeking advanced performance paths.',
    capacityUnitShare: '75 Billion units',
    perks: [
      'Comprehensive priority onboarding package for Layer 3 (WZOM) Wrapper pools',
      'Monthly technical briefing direct from Daniel Pohl (HolyThreeKings)',
      '1x Dedicated testing node validator allocation on test networks',
      'All Bronze level perks included'
    ],
    highlight: false
  },
  {
    id: 'st-gold',
    name: 'Gold Sponsor',
    price: '€250,000',
    accent: 'gold',
    description: 'Perfect for sovereign hedge funds, professional venture networks, and high-frequency digital entities aiming to shape infrastructure parameters.',
    capacityUnitShare: '500 Billion units',
    perks: [
      'Direct custom integration guide tailored for the company routing systems',
      'Invitation to the annual HNOSS Technocratic Global Summit in Berlin',
      'Primary branding placement as a Lead Sponsor on corporate materials',
      'All Silver level benefits included'
    ],
    highlight: true
  },
  {
    id: 'st-blue',
    name: 'Sovereign Blue Alliance',
    price: '€1,000,000',
    accent: 'blue',
    description: 'Tailored for heavy banking groups and global custodian structures needing tailored regulatory compliance and FIX mapping structures.',
    capacityUnitShare: '2.5 Trillion units',
    perks: [
      'Custom smart contract compliance parameters built to specific legal requirements',
      'Direct node support utilizing continuous zero-latency VPN channels',
      'Quarterly in-person regulatory engineering workshops',
      'Priority access to Layer 5 (ZeptionEnterpriseConnector) custom modules'
    ],
    highlight: false
  },
  {
    id: 'st-pink',
    name: 'Prism Omni-Genesis',
    price: '€2,500,000',
    accent: 'pink',
    description: 'Absolute highest executive alliance tier for major Web3 foundations, nation-state wealth reserves, and infrastructure pioneers.',
    capacityUnitShare: '10 Trillion units',
    perks: [
      'Governance steering position for the multi-derivatives consensus protocol',
      'Exclusive dual joint-venture framework integration on Base Sepolia & Base Mainnet',
      'Bespoke visual branding crystal elements within future web dApp iterations',
      'Unrestricted permanent custom validator software license key'
    ],
    highlight: false
  }
];
