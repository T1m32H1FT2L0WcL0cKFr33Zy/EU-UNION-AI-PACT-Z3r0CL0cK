/**
 * Orbit Engine - Core logic module for AI agent behavior and compliance
 * Part of the EU-UNION-AI-PACT Codex-Orbits-Ethic system
 */

export interface CodexPrinciple {
  name: string;
  description?: string;
  binding: boolean;
  euCompliance?: string[];
}

export interface OrbitLevel {
  level: string;
  description: string;
  permissions: string[];
  restrictions: string[];
  conditions?: Record<string, any>;
  complianceRequirements?: Record<string, any>;
}

export interface CodexCore {
  codexId: string;
  title: string;
  version: string;
  lastUpdated: string;
  description: string;
  orbits: OrbitLevel[];
  legalFramework: {
    jurisdiction: string;
    applicableLaws: string[];
    complianceLevels: Record<string, string>;
  };
  enforcement: {
    validationFrequency: string;
    auditRetention: string;
    incidentReporting: string;
    complianceDashboard: string;
  };
}

export interface License {
  licenseId: string;
  type: string;
  validFrom: string;
  validUntil: string;
  issuedBy: string;
  issuedTo: {
    agentId: string;
    organization: string;
    responsiblePerson: string;
  };
  grantedOrbit: string;
  permissions: string[];
  restrictions: string[];
  complianceRequirements?: Record<string, any>;
  digitalSignature: {
    algorithm: string;
    signature: string;
    certificateChain?: string[];
  };
}

export interface ValidationResult {
  isValid: boolean;
  orbitLevel: string | null;
  violations: string[];
  warnings: string[];
  complianceStatus: {
    euAiAct: boolean;
    gdpr: boolean;
    overall: boolean;
  };
  auditTrail: AuditEntry[];
}

export interface AuditEntry {
  timestamp: string;
  action: string;
  agentId: string;
  orbitLevel: string;
  result: 'success' | 'warning' | 'violation';
  details: string;
  humanOversight?: boolean;
}

/**
 * Core Orbit Engine class responsible for policy enforcement and compliance validation
 */
export class OrbitEngine {
  private codexCore: CodexCore | null = null;
  private licenses: Map<string, License> = new Map();
  private auditLog: AuditEntry[] = [];

  constructor() {
    this.loadCodexCore();
  }

  /**
   * Load the core codex configuration
   */
  private async loadCodexCore(): Promise<void> {
    try {
      // In a real implementation, this would load from the YAML file
      // For now, we'll use a minimal structure
      this.codexCore = {
        codexId: "EU-AI-PACT-CODEX-001",
        title: "Orbit-Level Codex für Agenten-Ethik",
        version: "0.1-alpha",
        lastUpdated: new Date().toISOString(),
        description: "Multi-layered ethical rule system for AI agents",
        orbits: [
          {
            level: "Core-Ethic",
            description: "Fundamental ethical principles",
            permissions: [],
            restrictions: ["no-violation-of-human-rights", "no-discrimination"],
            conditions: { binding: true }
          },
          {
            level: "Orbit-1",
            description: "Basic operational permissions",
            permissions: ["basic-task-execution", "data-processing-within-scope"],
            restrictions: ["no-critical-system-modifications", "human-approval-required"],
            complianceRequirements: { auditTrail: true, humanOversight: "required" }
          },
          {
            level: "Orbit-2",
            description: "Enhanced collaborative permissions",
            permissions: ["cross-agent-communication", "shared-resource-access"],
            restrictions: ["auditable-decisions-only", "no-autonomous-policy-creation"],
            conditions: { requiresHumanAgreement: true }
          },
          {
            level: "Orbit-3",
            description: "Advanced autonomous operations",
            permissions: ["policy-recommendation", "system-optimization"],
            restrictions: ["no-direct-policy-enforcement", "immediate-shutdown-capability"],
            conditions: { certificationRequired: true, continuousMonitoring: true }
          }
        ],
        legalFramework: {
          jurisdiction: "European Union",
          applicableLaws: ["EU AI Act", "GDPR", "Digital Services Act"],
          complianceLevels: {
            "minimal_risk": "Orbit-1",
            "limited_risk": "Orbit-2",
            "high_risk": "Orbit-3"
          }
        },
        enforcement: {
          validationFrequency: "real-time",
          auditRetention: "7_years",
          incidentReporting: "mandatory",
          complianceDashboard: "enabled"
        }
      };
    } catch (error) {
      console.error('Failed to load codex core:', error);
      throw new Error('Codex core configuration could not be loaded');
    }
  }

  /**
   * Register a new license for an AI agent
   */
  public registerLicense(license: License): boolean {
    try {
      // Validate license signature and structure
      if (!this.validateLicenseStructure(license)) {
        return false;
      }

      // Check if license is still valid
      const now = new Date();
      const validUntil = new Date(license.validUntil);
      
      if (validUntil < now) {
        this.addAuditEntry({
          timestamp: now.toISOString(),
          action: 'license_registration_failed',
          agentId: license.issuedTo.agentId,
          orbitLevel: license.grantedOrbit,
          result: 'violation',
          details: 'License has expired',
          humanOversight: false
        });
        return false;
      }

      this.licenses.set(license.issuedTo.agentId, license);
      
      this.addAuditEntry({
        timestamp: now.toISOString(),
        action: 'license_registered',
        agentId: license.issuedTo.agentId,
        orbitLevel: license.grantedOrbit,
        result: 'success',
        details: `License ${license.licenseId} registered successfully`,
        humanOversight: true
      });

      return true;
    } catch (error) {
      console.error('License registration failed:', error);
      return false;
    }
  }

  /**
   * Validate an action against the agent's licensed orbit and codex rules
   */
  public validateAction(agentId: string, action: string, context: Record<string, any> = {}): ValidationResult {
    const license = this.licenses.get(agentId);
    const now = new Date();
    
    if (!license) {
      return {
        isValid: false,
        orbitLevel: null,
        violations: ['No valid license found for agent'],
        warnings: [],
        complianceStatus: { euAiAct: false, gdpr: false, overall: false },
        auditTrail: []
      };
    }

    const violations: string[] = [];
    const warnings: string[] = [];
    
    // Check license validity
    if (new Date(license.validUntil) < now) {
      violations.push('License has expired');
    }

    // Check permissions
    const hasPermission = license.permissions.some(perm => 
      this.actionMatchesPermission(action, perm)
    );

    if (!hasPermission) {
      violations.push(`Action '${action}' is not permitted under current license`);
    }

    // Check restrictions
    const violatesRestriction = license.restrictions.some(restriction =>
      this.actionViolatesRestriction(action, restriction, context)
    );

    if (violatesRestriction) {
      violations.push(`Action '${action}' violates license restrictions`);
    }

    // Check orbit-specific rules
    const orbitLevel = this.codexCore?.orbits.find(orbit => 
      orbit.level === license.grantedOrbit || orbit.level.includes(license.grantedOrbit)
    );

    if (orbitLevel) {
      // Additional orbit-specific validation
      if (orbitLevel.conditions?.requiresHumanAgreement && !context.humanApproval) {
        violations.push('Human approval required for this orbit level');
      }

      if (orbitLevel.complianceRequirements?.auditTrail && !context.auditTrailEnabled) {
        warnings.push('Audit trail should be enabled for this action');
      }
    }

    const isValid = violations.length === 0;
    const complianceStatus = {
      euAiAct: isValid && license.complianceRequirements?.eu_ai_act_compliance !== false,
      gdpr: isValid && license.complianceRequirements?.gdpr_compliance !== false,
      overall: isValid
    };

    // Log the validation attempt
    this.addAuditEntry({
      timestamp: now.toISOString(),
      action: `validate_action:${action}`,
      agentId,
      orbitLevel: license.grantedOrbit,
      result: isValid ? 'success' : 'violation',
      details: violations.length > 0 ? violations.join('; ') : 'Action validated successfully',
      humanOversight: context.humanApproval || false
    });

    return {
      isValid,
      orbitLevel: license.grantedOrbit,
      violations,
      warnings,
      complianceStatus,
      auditTrail: this.getRecentAuditEntries(agentId, 10)
    };
  }

  /**
   * Get compliance status for an agent
   */
  public getComplianceStatus(agentId: string): ValidationResult | null {
    const license = this.licenses.get(agentId);
    if (!license) return null;

    return this.validateAction(agentId, 'compliance_check', { 
      systemGenerated: true,
      auditTrailEnabled: true 
    });
  }

  /**
   * Get audit trail for an agent
   */
  public getAuditTrail(agentId: string, limit: number = 100): AuditEntry[] {
    return this.auditLog
      .filter(entry => entry.agentId === agentId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);
  }

  /**
   * Revoke a license
   */
  public revokeLicense(agentId: string, reason: string, revokedBy: string): boolean {
    const license = this.licenses.get(agentId);
    if (!license) return false;

    this.licenses.delete(agentId);
    
    this.addAuditEntry({
      timestamp: new Date().toISOString(),
      action: 'license_revoked',
      agentId,
      orbitLevel: license.grantedOrbit,
      result: 'warning',
      details: `License revoked by ${revokedBy}. Reason: ${reason}`,
      humanOversight: true
    });

    return true;
  }

  // Private helper methods

  private validateLicenseStructure(license: License): boolean {
    return !!(license.licenseId && 
             license.issuedTo?.agentId && 
             license.grantedOrbit && 
             license.permissions && 
             license.restrictions &&
             license.digitalSignature?.signature);
  }

  private actionMatchesPermission(action: string, permission: string): boolean {
    // Simple matching logic - in production this would be more sophisticated
    return action.toLowerCase().includes(permission.toLowerCase().replace(/-/g, '')) ||
           permission.toLowerCase().includes(action.toLowerCase());
  }

  private actionViolatesRestriction(action: string, restriction: string, context: Record<string, any>): boolean {
    // Check specific restrictions
    if (restriction === 'human-oversight-required' && !context.humanApproval) {
      return true;
    }
    
    if (restriction === 'no-critical-system-modifications' && 
        action.toLowerCase().includes('system') && 
        action.toLowerCase().includes('modify')) {
      return true;
    }

    return false;
  }

  private addAuditEntry(entry: AuditEntry): void {
    this.auditLog.push(entry);
    
    // Keep only recent entries to prevent memory issues
    if (this.auditLog.length > 10000) {
      this.auditLog = this.auditLog.slice(-5000);
    }
  }

  private getRecentAuditEntries(agentId: string, limit: number): AuditEntry[] {
    return this.auditLog
      .filter(entry => entry.agentId === agentId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);
  }

  /**
   * Get all registered licenses (for admin purposes)
   */
  public getAllLicenses(): License[] {
    return Array.from(this.licenses.values());
  }

  /**
   * Get codex core configuration
   */
  public getCodexCore(): CodexCore | null {
    return this.codexCore;
  }
}

// Singleton instance for global use
export const orbitEngine = new OrbitEngine();