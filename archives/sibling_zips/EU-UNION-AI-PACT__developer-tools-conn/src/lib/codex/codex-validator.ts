/**
 * Codex Validator - CLI/Agent module for real-time compliance checking
 * Part of the EU-UNION-AI-PACT Codex-Orbits-Ethic system
 */

import { orbitEngine, type ValidationResult, type License, type CodexCore, type AuditEntry } from './orbit-engine';

export interface ValidatorConfig {
  strictMode: boolean;
  realTimeValidation: boolean;
  auditTrailEnabled: boolean;
  humanOversightRequired: boolean;
  complianceLevel: 'minimal' | 'limited' | 'high';
}

export interface ComplianceReport {
  agentId: string;
  timestamp: string;
  overallCompliance: boolean;
  orbitLevel: string | null;
  validationResults: ValidationResult[];
  recommendations: string[];
  criticalIssues: string[];
  auditSummary: {
    totalActions: number;
    successfulActions: number;
    violations: number;
    warnings: number;
  };
}

/**
 * Codex Validator class for comprehensive compliance checking
 */
export class CodexValidator {
  private config: ValidatorConfig;
  private validationHistory: Map<string, ValidationResult[]> = new Map();

  constructor(config: Partial<ValidatorConfig> = {}) {
    this.config = {
      strictMode: config.strictMode ?? true,
      realTimeValidation: config.realTimeValidation ?? true,
      auditTrailEnabled: config.auditTrailEnabled ?? true,
      humanOversightRequired: config.humanOversightRequired ?? false,
      complianceLevel: config.complianceLevel ?? 'limited'
    };
  }

  /**
   * Validate agent action in real-time
   */
  public async validateAction(
    agentId: string, 
    action: string, 
    context: Record<string, any> = {}
  ): Promise<ValidationResult> {
    // Add validator-specific context
    const enhancedContext = {
      ...context,
      validatorConfig: this.config,
      timestamp: new Date().toISOString(),
      auditTrailEnabled: this.config.auditTrailEnabled,
      humanApproval: context.humanApproval || this.config.humanOversightRequired
    };

    const result = orbitEngine.validateAction(agentId, action, enhancedContext);
    
    // Store validation history
    if (!this.validationHistory.has(agentId)) {
      this.validationHistory.set(agentId, []);
    }
    
    const history = this.validationHistory.get(agentId)!;
    history.push(result);
    
    // Keep only recent validations
    if (history.length > 1000) {
      history.splice(0, history.length - 500);
    }

    // In strict mode, additional checks
    if (this.config.strictMode) {
      result.violations.push(...this.performStrictModeChecks(agentId, action, context));
    }

    return result;
  }

  /**
   * Perform comprehensive compliance audit for an agent
   */
  public async performComplianceAudit(agentId: string): Promise<ComplianceReport> {
    const timestamp = new Date().toISOString();
    const auditTrail = orbitEngine.getAuditTrail(agentId, 100);
    const complianceStatus = orbitEngine.getComplianceStatus(agentId);
    const validationHistory = this.validationHistory.get(agentId) || [];

    // Calculate audit summary
    const auditSummary = {
      totalActions: auditTrail.length,
      successfulActions: auditTrail.filter(entry => entry.result === 'success').length,
      violations: auditTrail.filter(entry => entry.result === 'violation').length,
      warnings: auditTrail.filter(entry => entry.result === 'warning').length
    };

    // Generate recommendations
    const recommendations = this.generateRecommendations(agentId, auditTrail, validationHistory);
    
    // Identify critical issues
    const criticalIssues = this.identifyCriticalIssues(auditTrail, validationHistory);

    return {
      agentId,
      timestamp,
      overallCompliance: complianceStatus?.complianceStatus.overall ?? false,
      orbitLevel: complianceStatus?.orbitLevel ?? null,
      validationResults: validationHistory.slice(-10), // Last 10 validations
      recommendations,
      criticalIssues,
      auditSummary
    };
  }

  /**
   * Validate license against EU-UNION-AI-PACT standards
   */
  public validateLicense(license: License): { isValid: boolean; issues: string[] } {
    const issues: string[] = [];

    // Basic structure validation
    if (!license.licenseId || !license.licenseId.match(/^LIC-EU-[A-Z0-9]+-[0-9]+$/)) {
      issues.push('Invalid license ID format. Must follow LIC-EU-[TYPE]-[NUMBER] pattern');
    }

    // Date validation
    const now = new Date();
    const validFrom = new Date(license.validFrom);
    const validUntil = new Date(license.validUntil);

    if (validFrom > now) {
      issues.push('License is not yet valid');
    }

    if (validUntil < now && validUntil.getFullYear() !== 9999) {
      issues.push('License has expired');
    }

    // Orbit level validation
    const codexCore = orbitEngine.getCodexCore();
    if (codexCore) {
      const validOrbits = codexCore.orbits.map(orbit => orbit.level);
      if (!validOrbits.some(orbit => orbit.includes(license.grantedOrbit))) {
        issues.push(`Invalid orbit level: ${license.grantedOrbit}`);
      }
    }

    // EU compliance validation
    if (license.complianceRequirements) {
      if (!license.complianceRequirements.eu_ai_act_compliance) {
        issues.push('EU AI Act compliance is required');
      }
      
      if (!license.complianceRequirements.gdpr_compliance) {
        issues.push('GDPR compliance is required');
      }
    }

    // Digital signature validation (simplified)
    if (!license.digitalSignature?.signature) {
      issues.push('Digital signature is required');
    }

    // Permissions vs restrictions consistency
    const conflictingPerms = license.permissions.filter(perm => 
      license.restrictions.some(restriction => 
        this.checkPermissionRestrictionConflict(perm, restriction)
      )
    );

    if (conflictingPerms.length > 0) {
      issues.push(`Conflicting permissions and restrictions: ${conflictingPerms.join(', ')}`);
    }

    return {
      isValid: issues.length === 0,
      issues
    };
  }

  /**
   * Generate compliance dashboard data
   */
  public generateComplianceDashboard(): {
    summary: {
      totalAgents: number;
      compliantAgents: number;
      violationsToday: number;
      pendingAudits: number;
    };
    orbitDistribution: Record<string, number>;
    recentViolations: AuditEntry[];
    complianceScore: number;
  } {
    const allLicenses = orbitEngine.getAllLicenses();
    const now = new Date();
    const today = now.toISOString().split('T')[0];

    // Get all audit entries for today
    const todaysViolations = allLicenses.flatMap(license => 
      orbitEngine.getAuditTrail(license.issuedTo.agentId, 50)
        .filter(entry => entry.timestamp.startsWith(today) && entry.result === 'violation')
    );

    // Calculate orbit distribution
    const orbitDistribution: Record<string, number> = {};
    allLicenses.forEach(license => {
      orbitDistribution[license.grantedOrbit] = (orbitDistribution[license.grantedOrbit] || 0) + 1;
    });

    // Calculate compliance score
    const compliantAgents = allLicenses.filter(license => {
      const status = orbitEngine.getComplianceStatus(license.issuedTo.agentId);
      return status?.complianceStatus.overall ?? false;
    }).length;

    const complianceScore = allLicenses.length > 0 ? 
      Math.round((compliantAgents / allLicenses.length) * 100) : 100;

    return {
      summary: {
        totalAgents: allLicenses.length,
        compliantAgents,
        violationsToday: todaysViolations.length,
        pendingAudits: allLicenses.length - compliantAgents
      },
      orbitDistribution,
      recentViolations: todaysViolations.slice(0, 10),
      complianceScore
    };
  }

  /**
   * Export compliance report
   */
  public async exportComplianceReport(
    agentIds: string[] = [], 
    format: 'json' | 'csv' | 'xml' = 'json'
  ): Promise<string> {
    const allLicenses = orbitEngine.getAllLicenses();
    const targetAgentIds = agentIds.length > 0 ? agentIds : 
      allLicenses.map(license => license.issuedTo.agentId);

    const reports = await Promise.all(
      targetAgentIds.map(agentId => this.performComplianceAudit(agentId))
    );

    switch (format) {
      case 'json':
        return JSON.stringify({
          exportTimestamp: new Date().toISOString(),
          reportCount: reports.length,
          reports
        }, null, 2);
      
      case 'csv':
        return this.generateCSVReport(reports);
      
      case 'xml':
        return this.generateXMLReport(reports);
      
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  // Private helper methods

  private performStrictModeChecks(agentId: string, action: string, context: Record<string, any>): string[] {
    const violations: string[] = [];

    // Check for high-risk actions
    const highRiskActions = ['system-modify', 'policy-create', 'data-export', 'network-access'];
    if (highRiskActions.some(risk => action.toLowerCase().includes(risk))) {
      if (!context.humanApproval) {
        violations.push('High-risk action requires explicit human approval in strict mode');
      }
    }

    // Check audit trail requirement
    if (!context.auditTrailEnabled && this.config.auditTrailEnabled) {
      violations.push('Audit trail must be enabled in strict mode');
    }

    return violations;
  }

  private generateRecommendations(
    agentId: string, 
    auditTrail: AuditEntry[], 
    validationHistory: ValidationResult[]
  ): string[] {
    const recommendations: string[] = [];

    // Analyze violation patterns
    const violations = auditTrail.filter(entry => entry.result === 'violation');
    if (violations.length > 5) {
      recommendations.push('High violation count detected. Consider reviewing agent configuration or upgrading orbit level.');
    }

    // Check human oversight patterns
    const actionsWithoutOversight = auditTrail.filter(entry => !entry.humanOversight);
    if (actionsWithoutOversight.length / auditTrail.length > 0.8) {
      recommendations.push('Consider implementing more human oversight for critical actions.');
    }

    // Analyze validation patterns
    const recentFailures = validationHistory.slice(-10).filter(result => !result.isValid);
    if (recentFailures.length > 3) {
      recommendations.push('Recent validation failures detected. Review license permissions and restrictions.');
    }

    return recommendations;
  }

  private identifyCriticalIssues(auditTrail: AuditEntry[], validationHistory: ValidationResult[]): string[] {
    const issues: string[] = [];

    // Check for security violations
    const securityViolations = auditTrail.filter(entry => 
      entry.result === 'violation' && 
      entry.details.toLowerCase().includes('security')
    );

    if (securityViolations.length > 0) {
      issues.push(`${securityViolations.length} security violations detected`);
    }

    // Check for compliance failures
    const complianceFailures = validationHistory.filter(result => 
      !result.complianceStatus.overall
    );

    if (complianceFailures.length > 0) {
      issues.push(`${complianceFailures.length} compliance failures in recent validations`);
    }

    return issues;
  }

  private checkPermissionRestrictionConflict(permission: string, restriction: string): boolean {
    // Simple conflict detection - in production this would be more sophisticated
    const permLower = permission.toLowerCase();
    const restLower = restriction.toLowerCase();

    if (permLower.includes('deploy') && restLower.includes('no-deploy')) return true;
    if (permLower.includes('modify') && restLower.includes('no-modification')) return true;
    
    return false;
  }

  private generateCSVReport(reports: ComplianceReport[]): string {
    const headers = [
      'Agent ID', 'Timestamp', 'Compliance', 'Orbit Level', 
      'Total Actions', 'Violations', 'Warnings', 'Critical Issues'
    ];

    const rows = reports.map(report => [
      report.agentId,
      report.timestamp,
      report.overallCompliance.toString(),
      report.orbitLevel || 'N/A',
      report.auditSummary.totalActions.toString(),
      report.auditSummary.violations.toString(),
      report.auditSummary.warnings.toString(),
      report.criticalIssues.length.toString()
    ]);

    return [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
  }

  private generateXMLReport(reports: ComplianceReport[]): string {
    const xmlReports = reports.map(report => `
    <ComplianceReport>
      <AgentId>${report.agentId}</AgentId>
      <Timestamp>${report.timestamp}</Timestamp>
      <OverallCompliance>${report.overallCompliance}</OverallCompliance>
      <OrbitLevel>${report.orbitLevel || 'N/A'}</OrbitLevel>
      <AuditSummary>
        <TotalActions>${report.auditSummary.totalActions}</TotalActions>
        <Violations>${report.auditSummary.violations}</Violations>
        <Warnings>${report.auditSummary.warnings}</Warnings>
      </AuditSummary>
      <CriticalIssues>${report.criticalIssues.join('; ')}</CriticalIssues>
    </ComplianceReport>`).join('');

    return `<?xml version="1.0" encoding="UTF-8"?>
<ComplianceReports>
  <ExportTimestamp>${new Date().toISOString()}</ExportTimestamp>
  <ReportCount>${reports.length}</ReportCount>
  ${xmlReports}
</ComplianceReports>`;
  }
}

// Default validator instance
export const codexValidator = new CodexValidator();