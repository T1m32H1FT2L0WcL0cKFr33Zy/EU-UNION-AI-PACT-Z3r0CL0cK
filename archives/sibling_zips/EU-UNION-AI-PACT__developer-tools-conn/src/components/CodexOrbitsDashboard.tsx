/**
 * Codex-Orbits-Ethic Dashboard Component
 * Main UI for managing AI agent licensing and policy compliance
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  Shield, 
  Users, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Clock,
  FileText,
  Settings,
  Download
} from 'lucide-react';

import { orbitEngine, type License, type CodexCore, type AuditEntry } from '@/lib/codex/orbit-engine';
import { codexValidator, type ComplianceReport } from '@/lib/codex/codex-validator';

interface DashboardData {
  summary: {
    totalAgents: number;
    compliantAgents: number;
    violationsToday: number;
    pendingAudits: number;
  };
  orbitDistribution: Record<string, number>;
  recentViolations: AuditEntry[];
  complianceScore: number;
}

export const CodexOrbitsDashboard: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<string>('');
  const [complianceReport, setComplianceReport] = useState<ComplianceReport | null>(null);
  const [codexCore, setCodexCore] = useState<CodexCore | null>(null);
  const [licenses, setLicenses] = useState<License[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Load dashboard data
      const dashboard = codexValidator.generateComplianceDashboard();
      setDashboardData(dashboard);

      // Load codex core
      const core = orbitEngine.getCodexCore();
      setCodexCore(core);

      // Load licenses
      const allLicenses = orbitEngine.getAllLicenses();
      setLicenses(allLicenses);

    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAgentSelect = async (agentId: string) => {
    setSelectedAgent(agentId);
    try {
      const report = await codexValidator.performComplianceAudit(agentId);
      setComplianceReport(report);
    } catch (error) {
      console.error('Failed to load compliance report:', error);
    }
  };

  const exportReport = async (format: 'json' | 'csv' | 'xml') => {
    try {
      const report = await codexValidator.exportComplianceReport([], format);
      const blob = new Blob([report], { 
        type: format === 'json' ? 'application/json' : 
             format === 'csv' ? 'text/csv' : 'application/xml' 
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `codex-compliance-report.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Shield className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-lg">Loading Codex-Orbits-Ethic System...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Codex-Orbits-Ethic System
            </h1>
            <p className="text-muted-foreground">
              EU-UNION-AI-PACT Licensing & Policy Management Dashboard
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => exportReport('json')} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export JSON
            </Button>
            <Button onClick={() => exportReport('csv')} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        {dashboardData && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Agents</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboardData.summary.totalAgents}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Compliant Agents</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {dashboardData.summary.compliantAgents}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Violations Today</CardTitle>
                <XCircle className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">
                  {dashboardData.summary.violationsToday}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
                <Shield className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">
                  {dashboardData.complianceScore}%
                </div>
                <Progress value={dashboardData.complianceScore} className="mt-2" />
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="licenses">Licenses</TabsTrigger>
            <TabsTrigger value="agents">Agents</TabsTrigger>
            <TabsTrigger value="audits">Audits</TabsTrigger>
            <TabsTrigger value="codex">Codex Config</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Orbit Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Orbit Distribution</CardTitle>
                  <CardDescription>Distribution of agents across orbit levels</CardDescription>
                </CardHeader>
                <CardContent>
                  {dashboardData && (
                    <div className="space-y-3">
                      {Object.entries(dashboardData.orbitDistribution).map(([orbit, count]) => (
                        <div key={orbit} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{orbit}</Badge>
                          </div>
                          <div className="text-sm font-medium">{count} agents</div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recent Violations */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Violations</CardTitle>
                  <CardDescription>Latest compliance violations</CardDescription>
                </CardHeader>
                <CardContent>
                  {dashboardData?.recentViolations.length === 0 ? (
                    <div className="text-center py-4 text-muted-foreground">
                      <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-600" />
                      No violations today
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {dashboardData?.recentViolations.slice(0, 5).map((violation, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
                          <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5" />
                          <div className="flex-1">
                            <div className="text-sm font-medium">{violation.agentId}</div>
                            <div className="text-sm text-muted-foreground">{violation.details}</div>
                            <div className="text-xs text-muted-foreground mt-1">
                              {new Date(violation.timestamp).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Licenses Tab */}
          <TabsContent value="licenses" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Active Licenses</CardTitle>
                <CardDescription>All registered AI agent licenses</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {licenses.map((license) => (
                    <div key={license.licenseId} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-medium">{license.licenseId}</div>
                        <Badge variant={
                          new Date(license.validUntil) > new Date() ? "default" : "destructive"
                        }>
                          {license.grantedOrbit}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                        <div>
                          <strong>Agent:</strong> {license.issuedTo.agentId}
                        </div>
                        <div>
                          <strong>Organization:</strong> {license.issuedTo.organization}
                        </div>
                        <div>
                          <strong>Valid Until:</strong> {
                            new Date(license.validUntil).getFullYear() === 9999 ? 
                            'Eternal' : 
                            new Date(license.validUntil).toLocaleDateString()
                          }
                        </div>
                        <div>
                          <strong>Type:</strong> {license.type}
                        </div>
                      </div>
                      <div className="mt-3">
                        <div className="text-sm">
                          <strong>Permissions:</strong> {license.permissions.join(', ')}
                        </div>
                        <div className="text-sm mt-1">
                          <strong>Restrictions:</strong> {license.restrictions.join(', ')}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Agents Tab */}
          <TabsContent value="agents" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Agent List</CardTitle>
                  <CardDescription>Select an agent to view compliance details</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {licenses.map((license) => (
                      <Button
                        key={license.issuedTo.agentId}
                        variant={selectedAgent === license.issuedTo.agentId ? "default" : "outline"}
                        className="w-full justify-start"
                        onClick={() => handleAgentSelect(license.issuedTo.agentId)}
                      >
                        <Users className="w-4 h-4 mr-2" />
                        {license.issuedTo.agentId}
                        <Badge className="ml-auto" variant="outline">
                          {license.grantedOrbit}
                        </Badge>
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Agent Compliance Details */}
              {complianceReport && (
                <Card>
                  <CardHeader>
                    <CardTitle>Compliance Report: {complianceReport.agentId}</CardTitle>
                    <CardDescription>
                      Generated on {new Date(complianceReport.timestamp).toLocaleString()}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-2">
                      {complianceReport.overallCompliance ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600" />
                      )}
                      <span className={complianceReport.overallCompliance ? 
                        "text-green-600 font-medium" : "text-red-600 font-medium"}>
                        {complianceReport.overallCompliance ? 'Compliant' : 'Non-Compliant'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <strong>Orbit Level:</strong> {complianceReport.orbitLevel}
                      </div>
                      <div>
                        <strong>Total Actions:</strong> {complianceReport.auditSummary.totalActions}
                      </div>
                      <div>
                        <strong>Violations:</strong> {complianceReport.auditSummary.violations}
                      </div>
                      <div>
                        <strong>Warnings:</strong> {complianceReport.auditSummary.warnings}
                      </div>
                    </div>

                    {complianceReport.criticalIssues.length > 0 && (
                      <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>Critical Issues</AlertTitle>
                        <AlertDescription>
                          <ul className="list-disc list-inside">
                            {complianceReport.criticalIssues.map((issue, index) => (
                              <li key={index}>{issue}</li>
                            ))}
                          </ul>
                        </AlertDescription>
                      </Alert>
                    )}

                    {complianceReport.recommendations.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-2">Recommendations:</h4>
                        <ul className="list-disc list-inside text-sm space-y-1">
                          {complianceReport.recommendations.map((rec, index) => (
                            <li key={index}>{rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Audits Tab */}
          <TabsContent value="audits" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Audit Trail</CardTitle>
                <CardDescription>Recent system activities and compliance checks</CardDescription>
              </CardHeader>
              <CardContent>
                {selectedAgent ? (
                  <div className="space-y-3">
                    {orbitEngine.getAuditTrail(selectedAgent, 20).map((entry, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
                        <div className="mt-0.5">
                          {entry.result === 'success' && <CheckCircle className="w-4 h-4 text-green-600" />}
                          {entry.result === 'warning' && <AlertTriangle className="w-4 h-4 text-yellow-600" />}
                          {entry.result === 'violation' && <XCircle className="w-4 h-4 text-red-600" />}
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium">{entry.action}</div>
                          <div className="text-sm text-muted-foreground">{entry.details}</div>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1">
                            <span>{new Date(entry.timestamp).toLocaleString()}</span>
                            <span>Orbit: {entry.orbitLevel}</span>
                            {entry.humanOversight && <span>Human Oversight ✓</span>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    Select an agent to view audit trail
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Codex Configuration Tab */}
          <TabsContent value="codex" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Codex Core Configuration</CardTitle>
                <CardDescription>Current ethical orbit definitions and legal framework</CardDescription>
              </CardHeader>
              <CardContent>
                {codexCore && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-medium mb-2">System Information</h3>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div><strong>Codex ID:</strong> {codexCore.codexId}</div>
                        <div><strong>Version:</strong> {codexCore.version}</div>
                        <div><strong>Last Updated:</strong> {new Date(codexCore.lastUpdated).toLocaleDateString()}</div>
                        <div><strong>Jurisdiction:</strong> {codexCore.legalFramework.jurisdiction}</div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-medium mb-3">Orbit Levels</h3>
                      <div className="space-y-4">
                        {codexCore.orbits.map((orbit, index) => (
                          <div key={index} className="border rounded-lg p-4">
                            <h4 className="font-medium mb-2">{orbit.level}</h4>
                            <p className="text-sm text-muted-foreground mb-3">{orbit.description}</p>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {orbit.permissions.length > 0 && (
                                <div>
                                  <h5 className="text-sm font-medium text-green-700 mb-1">Permissions</h5>
                                  <ul className="text-sm space-y-1">
                                    {orbit.permissions.map((perm, i) => (
                                      <li key={i} className="flex items-center gap-2">
                                        <CheckCircle className="w-3 h-3 text-green-600" />
                                        {perm}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              
                              {orbit.restrictions.length > 0 && (
                                <div>
                                  <h5 className="text-sm font-medium text-red-700 mb-1">Restrictions</h5>
                                  <ul className="text-sm space-y-1">
                                    {orbit.restrictions.map((rest, i) => (
                                      <li key={i} className="flex items-center gap-2">
                                        <XCircle className="w-3 h-3 text-red-600" />
                                        {rest}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-medium mb-3">Legal Framework</h3>
                      <div className="border rounded-lg p-4">
                        <div className="mb-3">
                          <h4 className="text-sm font-medium mb-2">Applicable Laws</h4>
                          <div className="flex flex-wrap gap-2">
                            {codexCore.legalFramework.applicableLaws.map((law, index) => (
                              <Badge key={index} variant="outline">{law}</Badge>
                            ))}
                          </div>
                        </div>
                        
                        <div>
                          <h4 className="text-sm font-medium mb-2">Compliance Levels</h4>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {Object.entries(codexCore.legalFramework.complianceLevels).map(([risk, orbit]) => (
                              <div key={risk} className="text-sm">
                                <Badge variant="secondary" className="mr-2">{risk.replace('_', ' ')}</Badge>
                                → {orbit}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};