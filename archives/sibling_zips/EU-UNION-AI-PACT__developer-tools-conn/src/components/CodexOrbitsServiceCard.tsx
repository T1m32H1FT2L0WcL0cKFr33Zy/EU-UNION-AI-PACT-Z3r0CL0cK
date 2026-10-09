/**
 * Codex-Orbits-Ethic Service Card
 * Integration component for the service connector dashboard
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Shield, 
  Users, 
  AlertTriangle, 
  CheckCircle, 
  Settings, 
  Activity,
  FileText,
  ExternalLink
} from 'lucide-react';

import { CodexOrbitsDashboard } from './CodexOrbitsDashboard';
import { codexValidator } from '@/lib/codex/codex-validator';
import { orbitEngine } from '@/lib/codex/orbit-engine';

interface CodexServiceStatus {
  isActive: boolean;
  totalAgents: number;
  complianceScore: number;
  recentViolations: number;
  lastUpdate: string;
}

export const CodexOrbitsServiceCard: React.FC = () => {
  const [status, setStatus] = useState<CodexServiceStatus>({
    isActive: false,
    totalAgents: 0,
    complianceScore: 0,
    recentViolations: 0,
    lastUpdate: new Date().toISOString()
  });
  const [showDashboard, setShowDashboard] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadServiceStatus();
    
    // Set up periodic status updates
    const interval = setInterval(loadServiceStatus, 30000); // Update every 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  const loadServiceStatus = async () => {
    try {
      const dashboard = codexValidator.generateComplianceDashboard();
      const licenses = orbitEngine.getAllLicenses();
      
      setStatus({
        isActive: true,
        totalAgents: dashboard.summary.totalAgents,
        complianceScore: dashboard.complianceScore,
        recentViolations: dashboard.summary.violationsToday,
        lastUpdate: new Date().toISOString()
      });
    } catch (error) {
      console.error('Failed to load Codex service status:', error);
      setStatus(prev => ({ ...prev, isActive: false }));
    } finally {
      setLoading(false);
    }
  };

  const getComplianceColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getComplianceBadgeVariant = (score: number) => {
    if (score >= 90) return 'default';
    if (score >= 70) return 'secondary';
    return 'destructive';
  };

  return (
    <>
      <Card className="w-full hover:shadow-lg transition-shadow duration-200">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                <Shield className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <CardTitle className="text-lg">Codex-Orbits-Ethic</CardTitle>
                <CardDescription className="text-sm">
                  AI Agent Licensing & Policy System
                </CardDescription>
              </div>
            </div>
            <Badge 
              variant={status.isActive ? "default" : "secondary"}
              className="flex items-center gap-1"
            >
              <div className={`w-2 h-2 rounded-full ${
                status.isActive ? 'bg-green-500' : 'bg-gray-400'
              }`} />
              {status.isActive ? 'Active' : 'Inactive'}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Service Description */}
          <p className="text-sm text-muted-foreground">
            Multi-layered ethical rule system for AI agents with EU-compliance, orbital permissions, 
            and real-time policy enforcement according to the EU-UNION-AI-PACT framework.
          </p>

          {/* Status Indicators */}
          {!loading && status.isActive && (
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-muted-foreground" />
                <div>
                  <div className="text-sm font-medium">{status.totalAgents}</div>
                  <div className="text-xs text-muted-foreground">Registered Agents</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-muted-foreground" />
                <div>
                  <div className={`text-sm font-medium ${getComplianceColor(status.complianceScore)}`}>
                    {status.complianceScore}%
                  </div>
                  <div className="text-xs text-muted-foreground">Compliance Score</div>
                </div>
              </div>

              {status.recentViolations > 0 && (
                <div className="col-span-2 flex items-center gap-2 p-2 bg-red-50 dark:bg-red-900/20 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                  <div className="text-sm">
                    <span className="font-medium text-red-600">{status.recentViolations}</span>
                    <span className="text-muted-foreground"> violation(s) today</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-6">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          )}

          {/* Key Features */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Key Features</h4>
            <div className="grid grid-cols-1 gap-2 text-xs">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-3 h-3 text-green-600" />
                <span>Multi-orbit permission system (Orbit-1, Orbit-2, Orbit-3)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-3 h-3 text-green-600" />
                <span>EU AI Act & GDPR compliance validation</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-3 h-3 text-green-600" />
                <span>Real-time policy enforcement & audit trails</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-3 h-3 text-green-600" />
                <span>Dynamic licensing with temporal constraints</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            <Dialog open={showDashboard} onOpenChange={setShowDashboard}>
              <DialogTrigger asChild>
                <Button className="flex-1" size="sm">
                  <Activity className="w-4 h-4 mr-2" />
                  Open Dashboard
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-7xl max-h-[90vh] overflow-hidden p-0">
                <DialogHeader className="px-6 py-4 border-b">
                  <DialogTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Codex-Orbits-Ethic System
                  </DialogTitle>
                  <DialogDescription>
                    EU-UNION-AI-PACT Licensing & Policy Management Dashboard
                  </DialogDescription>
                </DialogHeader>
                <div className="overflow-auto max-h-[calc(90vh-120px)]">
                  <CodexOrbitsDashboard />
                </div>
              </DialogContent>
            </Dialog>

            <Button variant="outline" size="sm" onClick={loadServiceStatus}>
              <Settings className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>

          {/* Configuration Info */}
          <div className="border-t pt-3 space-y-2">
            <h4 className="text-sm font-medium">Configuration</h4>
            <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
              <div>Schema Version: 1.0.0</div>
              <div>Codex ID: EU-AI-PACT-CODEX-001</div>
              <div>Validation: Real-time</div>
              <div>Audit Retention: 7 years</div>
            </div>
          </div>

          {/* Last Update */}
          <div className="text-xs text-muted-foreground text-center pt-2 border-t">
            Last updated: {new Date(status.lastUpdate).toLocaleString()}
          </div>
        </CardContent>
      </Card>
    </>
  );
};