/**
 * Enhanced Service Dashboard with Codex-Orbits-Ethic Integration
 * Main application component that includes the new licensing system
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Shield, 
  Network, 
  Settings, 
  Activity,
  ArrowRight,
  ExternalLink
} from 'lucide-react';

import { AuthAnalyzer } from './AuthAnalyzer';
import { CodexOrbitsServiceCard } from './CodexOrbitsServiceCard';
import { initializeSampleData } from '@/lib/codex/sample-data';

export const EnhancedServiceConnectorDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    // Initialize sample data when component mounts
    initializeSampleData();
  }, []);

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-foreground">
            EU-UNION-AI-PACT Developer Tools
          </h1>
          <p className="text-xl text-muted-foreground">
            Universal Service Connector System with AI Ethics Framework
          </p>
          <div className="flex items-center justify-center gap-2 mt-4">
            <Badge variant="outline" className="flex items-center gap-1">
              <Shield className="w-3 h-3" />
              EU-Compliant
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <Network className="w-3 h-3" />
              Multi-Service
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <Settings className="w-3 h-3" />
              Configurable
            </Badge>
          </div>
        </div>

        {/* Main Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Service Overview</TabsTrigger>
            <TabsTrigger value="codex">Codex-Orbits-Ethic</TabsTrigger>
            <TabsTrigger value="auth">Auth & Security</TabsTrigger>
            <TabsTrigger value="connectors">API Connectors</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Welcome Card */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    Welcome to EU-UNION-AI-PACT Developer Tools
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">
                    This comprehensive platform provides secure, standardized integration with multiple 
                    external services and APIs while maintaining the highest standards of EU compliance, 
                    ethical AI governance, and user privacy protection.
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-center gap-3 p-3 border rounded-lg">
                      <Shield className="w-8 h-8 text-blue-600" />
                      <div>
                        <h3 className="font-medium">AI Ethics Framework</h3>
                        <p className="text-sm text-muted-foreground">
                          Codex-Orbits-Ethic system for agent licensing
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 p-3 border rounded-lg">
                      <Network className="w-8 h-8 text-green-600" />
                      <div>
                        <h3 className="font-medium">Service Connectors</h3>
                        <p className="text-sm text-muted-foreground">
                          Unified API integration platform
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 p-3 border rounded-lg">
                      <Settings className="w-8 h-8 text-purple-600" />
                      <div>
                        <h3 className="font-medium">Security Testing</h3>
                        <p className="text-sm text-muted-foreground">
                          Authentication and authorization tools
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-4">
                    <Button onClick={() => setActiveTab('codex')}>
                      <Shield className="w-4 h-4 mr-2" />
                      Explore AI Ethics
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                    <Button variant="outline" onClick={() => setActiveTab('auth')}>
                      <Settings className="w-4 h-4 mr-2" />
                      Test Authentication
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Stats */}
              <Card>
                <CardHeader>
                  <CardTitle>System Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Codex-Orbits System</span>
                    <Badge variant="default" className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      Active
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Auth Services</span>
                    <Badge variant="default" className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      Ready
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">API Connectors</span>
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-yellow-500" />
                      Configurable
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500" />
                      <span>Codex-Orbits system initialized</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      <span>EU AI Act compliance schema loaded</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-purple-500" />
                      <span>Service connector dashboard ready</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Codex-Orbits-Ethic Tab */}
          <TabsContent value="codex" className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold mb-2">Codex-Orbits-Ethic System</h2>
              <p className="text-muted-foreground">
                AI Agent Licensing & Policy Management for EU-UNION-AI-PACT Framework
              </p>
            </div>
            
            <div className="max-w-4xl mx-auto">
              <CodexOrbitsServiceCard />
            </div>

            {/* Additional Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
              <Card>
                <CardHeader>
                  <CardTitle>System Architecture</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-blue-600" />
                    <span><strong>codex-core.yaml</strong> - Core ethical definitions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Settings className="w-4 h-4 text-green-600" />
                    <span><strong>orbit-engine.ts</strong> - Behavior logic module</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Network className="w-4 h-4 text-purple-600" />
                    <span><strong>license-schema.json</strong> - Dynamic licensing model</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-orange-600" />
                    <span><strong>codex-validator.ts</strong> - Compliance checking</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Compliance Features</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">EU AI Act</Badge>
                    <span>Full compliance validation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">GDPR</Badge>
                    <span>Data protection enforcement</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">Real-time</Badge>
                    <span>Continuous monitoring</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">Audit Trail</Badge>
                    <span>7-year retention policy</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Auth & Security Tab */}
          <TabsContent value="auth" className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold mb-2">Authentication & Security Testing</h2>
              <p className="text-muted-foreground">
                Comprehensive authentication analysis and security validation tools
              </p>
            </div>
            
            <AuthAnalyzer />
          </TabsContent>

          {/* API Connectors Tab */}
          <TabsContent value="connectors" className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold mb-2">API Service Connectors</h2>
              <p className="text-muted-foreground">
                Unified interface for connecting to external services and APIs
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Available Connectors</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Network className="w-5 h-5 text-blue-600" />
                      <h3 className="font-medium">GitHub API</h3>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      Repository management and code analysis
                    </p>
                    <Badge variant="secondary">Available</Badge>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Network className="w-5 h-5 text-green-600" />
                      <h3 className="font-medium">OpenAI API</h3>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      AI model integration and processing
                    </p>
                    <Badge variant="secondary">Available</Badge>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Network className="w-5 h-5 text-purple-600" />
                      <h3 className="font-medium">Azure Services</h3>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      Cloud infrastructure and AI services
                    </p>
                    <Badge variant="secondary">Available</Badge>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Network className="w-5 h-5 text-orange-600" />
                      <h3 className="font-medium">AWS Services</h3>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      Amazon Web Services integration
                    </p>
                    <Badge variant="outline">Coming Soon</Badge>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Network className="w-5 h-5 text-red-600" />
                      <h3 className="font-medium">Google Cloud</h3>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      Google Cloud Platform services
                    </p>
                    <Badge variant="outline">Coming Soon</Badge>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Shield className="w-5 h-5 text-blue-600" />
                      <h3 className="font-medium">Custom Connector</h3>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      Build your own service connector
                    </p>
                    <Badge variant="outline">Template</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground pt-8 border-t">
          <p>
            EU-UNION-AI-PACT Developer Tools v0.1-alpha | 
            Built with ethical AI principles and EU compliance standards
          </p>
        </div>
      </div>
    </div>
  );
};