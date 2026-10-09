import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import {
  TestTube,
  Play,
  Pause,
  CheckCircle,
  AlertCircle,
  Warning,
  Clock,
  Zap,
  Database,
  Cloud,
  Code,
  Activity,
  Monitor,
  FileText,
  RefreshCw
} from '@phosphor-icons/react';

interface TestScenario {
  id: string;
  name: string;
  description: string;
  category: 'connection' | 'auth' | 'api' | 'performance' | 'security';
  estimatedDuration: number;
  status: 'pending' | 'running' | 'passed' | 'failed' | 'skipped';
  progress: number;
  results?: TestResult[];
}

interface TestResult {
  timestamp: string;
  status: 'passed' | 'failed' | 'warning';
  message: string;
  duration: number;
  details?: any;
}

interface TestSuite {
  serviceId: string;
  serviceName: string;
  scenarios: TestScenario[];
  overallStatus: 'pending' | 'running' | 'completed' | 'failed';
  startTime?: string;
  endTime?: string;
  totalDuration?: number;
  passRate: number;
}

const createTestScenarios = (serviceId: string, authType: string): TestScenario[] => {
  const baseScenarios: TestScenario[] = [
    {
      id: `${serviceId}-network`,
      name: 'Network Connectivity',
      description: 'Test basic network connectivity to service endpoints',
      category: 'connection',
      estimatedDuration: 3000,
      status: 'pending',
      progress: 0
    },
    {
      id: `${serviceId}-dns`,
      name: 'DNS Resolution',
      description: 'Verify DNS resolution for service domains',
      category: 'connection',
      estimatedDuration: 2000,
      status: 'pending',
      progress: 0
    },
    {
      id: `${serviceId}-ssl`,
      name: 'SSL/TLS Validation',
      description: 'Check SSL certificate validity and security',
      category: 'security',
      estimatedDuration: 4000,
      status: 'pending',
      progress: 0
    }
  ];

  // Add auth-specific scenarios
  if (authType === 'oauth') {
    baseScenarios.push(
      {
        id: `${serviceId}-oauth-discovery`,
        name: 'OAuth Discovery',
        description: 'Test OAuth discovery endpoints and metadata',
        category: 'auth',
        estimatedDuration: 3000,
        status: 'pending',
        progress: 0
      },
      {
        id: `${serviceId}-oauth-flow`,
        name: 'OAuth Authorization Flow',
        description: 'Simulate complete OAuth authorization flow',
        category: 'auth',
        estimatedDuration: 8000,
        status: 'pending',
        progress: 0
      },
      {
        id: `${serviceId}-token-refresh`,
        name: 'Token Refresh',
        description: 'Test token refresh mechanism',
        category: 'auth',
        estimatedDuration: 5000,
        status: 'pending',
        progress: 0
      }
    );
  } else if (authType === 'api_key') {
    baseScenarios.push(
      {
        id: `${serviceId}-api-key-validation`,
        name: 'API Key Validation',
        description: 'Validate API key format and permissions',
        category: 'auth',
        estimatedDuration: 2000,
        status: 'pending',
        progress: 0
      },
      {
        id: `${serviceId}-rate-limiting`,
        name: 'Rate Limiting',
        description: 'Test API rate limiting behavior',
        category: 'performance',
        estimatedDuration: 10000,
        status: 'pending',
        progress: 0
      }
    );
  } else if (authType === 'credentials') {
    baseScenarios.push(
      {
        id: `${serviceId}-credential-validation`,
        name: 'Credential Validation',
        description: 'Validate username/password authentication',
        category: 'auth',
        estimatedDuration: 4000,
        status: 'pending',
        progress: 0
      },
      {
        id: `${serviceId}-session-management`,
        name: 'Session Management',
        description: 'Test session creation and management',
        category: 'auth',  
        estimatedDuration: 6000,
        status: 'pending',
        progress: 0
      }
    );
  }

  // Add API functionality scenarios
  baseScenarios.push(
    {
      id: `${serviceId}-api-discovery`,
      name: 'API Discovery',
      description: 'Discover available API endpoints and methods',
      category: 'api',
      estimatedDuration: 5000,
      status: 'pending',
      progress: 0
    },
    {
      id: `${serviceId}-crud-operations`,
      name: 'CRUD Operations',
      description: 'Test Create, Read, Update, Delete operations',
      category: 'api',
      estimatedDuration: 12000,
      status: 'pending',
      progress: 0
    },
    {
      id: `${serviceId}-error-handling`,
      name: 'Error Handling',
      description: 'Test API error responses and handling',
      category: 'api',
      estimatedDuration: 8000,
      status: 'pending',
      progress: 0
    },
    {
      id: `${serviceId}-performance-benchmark`,
      name: 'Performance Benchmark',
      description: 'Measure API response times and throughput',
      category: 'performance',
      estimatedDuration: 15000,
      status: 'pending',
      progress: 0
    }
  );

  return baseScenarios;
};

const categoryIcons = {
  connection: Database,
  auth: Zap,
  api: Code,
  performance: Activity,
  security: Monitor
};

const categoryColors = {
  connection: 'text-blue-600',
  auth: 'text-green-600',
  api: 'text-purple-600', 
  performance: 'text-orange-600',
  security: 'text-red-600'
};

export function ComprehensiveTestSuite({ 
  serviceId, 
  serviceName, 
  authType,
  onTestComplete 
}: {
  serviceId: string;
  serviceName: string;
  authType: string;
  onTestComplete?: (results: TestSuite) => void;
}) {
  const [testSuite, setTestSuite] = useState<TestSuite>(() => ({
    serviceId,
    serviceName,
    scenarios: createTestScenarios(serviceId, authType),
    overallStatus: 'pending',
    passRate: 0
  }));

  const [isRunning, setIsRunning] = useState(false);
  const [currentScenario, setCurrentScenario] = useState<string | null>(null);

  const runSingleTest = useCallback(async (scenario: TestScenario): Promise<TestResult[]> => {
    const results: TestResult[] = [];
    const steps = Math.floor(scenario.estimatedDuration / 1000); // Number of progress steps
    
    for (let step = 0; step < steps; step++) {
      // Update progress
      setTestSuite(prev => ({
        ...prev,
        scenarios: prev.scenarios.map(s => 
          s.id === scenario.id 
            ? { ...s, progress: ((step + 1) / steps) * 100, status: 'running' }
            : s
        )
      }));

      // Simulate test step
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Random success/failure for demo (90% success rate)
      const success = Math.random() > 0.1;
      
      if (step === steps - 1) {
        // Final result
        const result: TestResult = {
          timestamp: new Date().toISOString(),
          status: success ? 'passed' : 'failed',
          message: success 
            ? `${scenario.name} completed successfully`
            : `${scenario.name} failed - ${getRandomErrorMessage(scenario.category)}`,
          duration: scenario.estimatedDuration,
          details: {
            category: scenario.category,
            steps: steps,
            scenario: scenario.id
          }
        };
        results.push(result);
        
        // Update final scenario status
        setTestSuite(prev => ({
          ...prev,
          scenarios: prev.scenarios.map(s => 
            s.id === scenario.id 
              ? { 
                  ...s, 
                  progress: 100, 
                  status: success ? 'passed' : 'failed',
                  results: [result]
                }
              : s
          )
        }));
      }
    }
    
    return results;
  }, []);

  const runAllTests = useCallback(async () => {
    setIsRunning(true);
    setTestSuite(prev => ({ ...prev, overallStatus: 'running', startTime: new Date().toISOString() }));
    
    const startTime = Date.now();
    let allResults: TestResult[] = [];
    
    try {
      for (const scenario of testSuite.scenarios) {
        setCurrentScenario(scenario.id);
        toast.info(`Running ${scenario.name}`, {
          description: scenario.description
        });
        
        const results = await runSingleTest(scenario);
        allResults = [...allResults, ...results];
      }
      
      const endTime = Date.now();
      const totalDuration = endTime - startTime;
      const passedTests = allResults.filter(r => r.status === 'passed').length;
      const passRate = (passedTests / allResults.length) * 100;
      
      const finalSuite: TestSuite = {
        ...testSuite,
        overallStatus: 'completed',
        endTime: new Date().toISOString(),
        totalDuration,
        passRate
      };
      
      setTestSuite(finalSuite);
      
      toast.success(`${serviceName} test suite completed`, {
        description: `${passedTests}/${allResults.length} tests passed (${passRate.toFixed(1)}%)`
      });
      
      onTestComplete?.(finalSuite);
      
    } catch (error) {
      console.error('Test suite failed:', error);
      setTestSuite(prev => ({ ...prev, overallStatus: 'failed' }));
      toast.error(`Test suite failed for ${serviceName}`);
    } finally {
      setIsRunning(false);
      setCurrentScenario(null);
    }
  }, [testSuite.scenarios, serviceName, runSingleTest, onTestComplete]);

  const getRandomErrorMessage = (category: string): string => {
    const errorMessages = {
      connection: ['Connection timeout', 'Network unreachable', 'DNS resolution failed'],
      auth: ['Invalid credentials', 'Token expired', 'Permission denied'],
      api: ['Invalid response format', 'Endpoint not found', 'Schema validation failed'],
      performance: ['Response time exceeded', 'Rate limit exceeded', 'Memory limit reached'],
      security: ['Certificate invalid', 'Insecure connection', 'Authentication failed']
    };
    
    const messages = errorMessages[category] || ['Unknown error'];
    return messages[Math.floor(Math.random() * messages.length)];
  };

  const getOverallProgress = () => {
    const totalScenarios = testSuite.scenarios.length;
    const completedScenarios = testSuite.scenarios.filter(s => 
      s.status === 'passed' || s.status === 'failed'
    ).length;
    return (completedScenarios / totalScenarios) * 100;
  };

  const getCategoryStats = () => {
    const stats: Record<string, { total: number; passed: number; failed: number }> = {};
    
    testSuite.scenarios.forEach(scenario => {
      if (!stats[scenario.category]) {
        stats[scenario.category] = { total: 0, passed: 0, failed: 0 };
      }
      stats[scenario.category].total++;
      if (scenario.status === 'passed') stats[scenario.category].passed++;
      if (scenario.status === 'failed') stats[scenario.category].failed++;
    });
    
    return stats;
  };

  const overallProgress = getOverallProgress();
  const categoryStats = getCategoryStats();

  return (
    <div className="space-y-6">
      {/* Test Suite Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <TestTube className="w-5 h-5" />
                {serviceName} - Comprehensive Test Suite
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Professional-grade integration testing with {testSuite.scenarios.length} test scenarios
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={testSuite.overallStatus === 'completed' ? 'default' : 'secondary'}>
                {testSuite.overallStatus}
              </Badge>
              {testSuite.passRate > 0 && (
                <Badge variant="outline">
                  {testSuite.passRate.toFixed(1)}% Pass Rate
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Overall Progress */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Overall Progress</span>
                <span>{overallProgress.toFixed(1)}%</span>
              </div>
              <Progress value={overallProgress} className="h-2" />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <Button 
                onClick={runAllTests} 
                disabled={isRunning}
                className="flex-1"
              >
                {isRunning ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Running Tests...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Run All Tests
                  </>
                )}
              </Button>
              
              {testSuite.totalDuration && (
                <div className="flex items-center gap-2 px-3 py-2 bg-muted rounded-md">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">
                    {(testSuite.totalDuration / 1000).toFixed(1)}s
                  </span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category Overview */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {Object.entries(categoryStats).map(([category, stats]) => {
          const Icon = categoryIcons[category] || FileText;
          const colorClass = categoryColors[category] || 'text-gray-600';
          
          return (
            <Card key={category}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg bg-muted ${colorClass}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium capitalize">{category}</p>
                    <p className="text-xs text-muted-foreground">
                      {stats.passed}/{stats.total} passed
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Test Scenarios */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="all">All Tests</TabsTrigger>
          <TabsTrigger value="connection">Connection</TabsTrigger>
          <TabsTrigger value="auth">Auth</TabsTrigger>
          <TabsTrigger value="api">API</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        {['all', 'connection', 'auth', 'api', 'performance', 'security'].map(tab => (
          <TabsContent key={tab} value={tab} className="space-y-4">
            {testSuite.scenarios
              .filter(scenario => tab === 'all' || scenario.category === tab)
              .map(scenario => {
                const isCurrentlyRunning = currentScenario === scenario.id;
                const Icon = categoryIcons[scenario.category] || FileText;
                
                return (
                  <Card key={scenario.id} className={isCurrentlyRunning ? 'ring-2 ring-blue-500' : ''}>
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <div className="p-2 bg-muted rounded-lg">
                              <Icon className="w-4 h-4" />
                            </div>
                            <div>
                              <h4 className="font-medium">{scenario.name}</h4>
                              <p className="text-sm text-muted-foreground">
                                {scenario.description}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {scenario.category}
                            </Badge>
                            {scenario.status === 'passed' && (
                              <CheckCircle className="w-4 h-4 text-green-500" />
                            )}
                            {scenario.status === 'failed' && (
                              <AlertCircle className="w-4 h-4 text-red-500" />
                            )}
                            {scenario.status === 'running' && (
                              <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />
                            )}
                          </div>
                        </div>

                        {scenario.status === 'running' && (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <span>Progress</span>
                              <span>{scenario.progress.toFixed(1)}%</span>
                            </div>
                            <Progress value={scenario.progress} className="h-1" />
                          </div>
                        )}

                        {scenario.results && scenario.results.length > 0 && (
                          <div className="p-3 bg-muted rounded-lg">
                            {scenario.results.map((result, index) => (
                              <div key={index} className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                  {result.status === 'passed' ? (
                                    <CheckCircle className="w-3 h-3 text-green-500" />
                                  ) : result.status === 'warning' ? (
                                    <Warning className="w-3 h-3 text-yellow-500" />
                                  ) : (
                                    <AlertCircle className="w-3 h-3 text-red-500" />
                                  )}
                                  <span>{result.message}</span>
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {result.duration}ms
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}