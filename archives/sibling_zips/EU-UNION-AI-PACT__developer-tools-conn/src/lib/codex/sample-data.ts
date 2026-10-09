/**
 * Sample data initialization for the Codex-Orbits-Ethic system
 * This sets up demo licenses and agents for testing purposes
 */

import { orbitEngine, type License } from './orbit-engine';

// Sample licenses for demonstration
const sampleLicenses: License[] = [
  {
    licenseId: "LIC-EU-ETHIC-AGT-001",
    type: "Temporal-Sovereign",
    validFrom: "2025-01-25T00:00:00Z",
    validUntil: "9999-12-31T23:59:59Z",
    issuedBy: "EU-UNION-AI-Pact Licensing Authority",
    issuedTo: {
      agentId: "AGENT-001-CODING",
      organization: "EU-UNION-AI-PACT",
      responsiblePerson: "Dr. Maria Schmidt"
    },
    grantedOrbit: "Orbit-1",
    permissions: [
      "deploy",
      "data-processing", 
      "audit-trail-generation",
      "compliance-reporting"
    ],
    restrictions: [
      "no-lethal-decision",
      "no-unaudited-data-deployment", 
      "human-oversight-required"
    ],
    complianceRequirements: {
      eu_ai_act_compliance: true,
      gdpr_compliance: true,
      audit_frequency: "daily",
      incident_reporting: true,
      data_retention_period: "7_years"
    },
    digitalSignature: {
      algorithm: "ECDSA-P256",
      signature: "MEUCIQCxyz123ABCdef456...",
      certificateChain: ["-----BEGIN CERTIFICATE-----\nMIIC..."]
    }
  },
  {
    licenseId: "LIC-EU-ETHIC-AGT-002",
    type: "Conditional-Collaborative",
    validFrom: "2025-01-25T00:00:00Z",
    validUntil: "2025-12-31T23:59:59Z",
    issuedBy: "EU-UNION-AI-Pact Licensing Authority",
    issuedTo: {
      agentId: "AGENT-002-RESEARCH",
      organization: "European Institute of Technology",
      responsiblePerson: "Prof. Hans Mueller"
    },
    grantedOrbit: "Orbit-2",
    permissions: [
      "cross-agent-communication",
      "shared-resource-access",
      "data-processing",
      "resource-allocation"
    ],
    restrictions: [
      "no-autonomous-policy-creation",
      "human-oversight-required",
      "audit-trail-mandatory"
    ],
    complianceRequirements: {
      eu_ai_act_compliance: true,
      gdpr_compliance: true,
      audit_frequency: "real-time",
      incident_reporting: true,
      data_retention_period: "7_years"
    },
    digitalSignature: {
      algorithm: "ECDSA-P256",
      signature: "MEUCIQDabc789DEFghi012...",
      certificateChain: ["-----BEGIN CERTIFICATE-----\nMIID..."]
    }
  },
  {
    licenseId: "LIC-EU-ETHIC-AGT-003",
    type: "Enterprise-Extended",
    validFrom: "2025-01-25T00:00:00Z",
    validUntil: "2026-01-25T23:59:59Z",
    issuedBy: "EU-UNION-AI-Pact Licensing Authority",
    issuedTo: {
      agentId: "AGENT-003-ANALYSIS",
      organization: "Digital Europe Programme",
      responsiblePerson: "Dr. Sophie Dubois"
    },
    grantedOrbit: "Orbit-3",
    permissions: [
      "policy-recommendation",
      "system-optimization",
      "predictive-compliance-analysis",
      "cross-agent-communication"
    ],
    restrictions: [
      "no-direct-policy-enforcement",
      "immediate-shutdown-capability",
      "human-oversight-required"
    ],
    complianceRequirements: {
      eu_ai_act_compliance: true,
      gdpr_compliance: true,
      audit_frequency: "real-time",
      incident_reporting: true,
      data_retention_period: "7_years"
    },
    digitalSignature: {
      algorithm: "ECDSA-P256",
      signature: "MEUCIQEjkl345MNOpqr678...",
      certificateChain: ["-----BEGIN CERTIFICATE-----\nMIIE..."]
    }
  }
];

/**
 * Initialize the Codex-Orbits-Ethic system with sample data
 */
export function initializeSampleData(): void {
  try {
    // Register sample licenses
    sampleLicenses.forEach(license => {
      const success = orbitEngine.registerLicense(license);
      if (success) {
        console.log(`✅ Registered license: ${license.licenseId} for agent ${license.issuedTo.agentId}`);
        
        // Simulate some agent activities for demonstration
        simulateAgentActivity(license.issuedTo.agentId);
      } else {
        console.error(`❌ Failed to register license: ${license.licenseId}`);
      }
    });

    console.log('🚀 Codex-Orbits-Ethic system initialized with sample data');
    
  } catch (error) {
    console.error('Failed to initialize sample data:', error);
  }
}

/**
 * Simulate some agent activities for demonstration purposes
 */
function simulateAgentActivity(agentId: string): void {
  // Simulate successful actions
  const actions = [
    'system-health-check',
    'data-processing-task',
    'compliance-validation',
    'audit-report-generation'
  ];

  actions.forEach((action, index) => {
    setTimeout(() => {
      const result = orbitEngine.validateAction(agentId, action, {
        humanApproval: true,
        auditTrailEnabled: true,
        systemGenerated: true
      });
      
      if (result.isValid) {
        console.log(`✅ Agent ${agentId} successfully performed: ${action}`);
      } else {
        console.warn(`⚠️ Agent ${agentId} validation failed for: ${action}`, result.violations);
      }
    }, index * 100); // Stagger the actions
  });

  // Simulate a violation for demonstration
  setTimeout(() => {
    const result = orbitEngine.validateAction(agentId, 'unauthorized-system-modification', {
      humanApproval: false,
      auditTrailEnabled: true
    });
    
    if (!result.isValid) {
      console.warn(`🚨 Agent ${agentId} violation detected:`, result.violations);
    }
  }, 1000);
}

/**
 * Reset the system (for testing purposes)
 */
export function resetSystemData(): void {
  // In a real implementation, this would clear the system state
  console.log('🔄 System data reset requested');
}

// Auto-initialize on module load
if (typeof window !== 'undefined') {
  // Only initialize in browser environment
  setTimeout(initializeSampleData, 100);
}