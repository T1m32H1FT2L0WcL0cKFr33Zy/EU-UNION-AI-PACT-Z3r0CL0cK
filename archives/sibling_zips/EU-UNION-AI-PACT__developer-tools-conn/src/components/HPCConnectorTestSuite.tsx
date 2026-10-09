import React, { useState, useCallback, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Server,
  Lightning,
  CircuitBoard,
  Activity,
  Zap,
  CheckCircle,
  AlertCircle,
  Warning,
  Clock,
  Spinner,
  TestTube,
  Play,
  Pause,
  RotateCcw,
  Eye,
  EyeSlash,
  Terminal,
  Database,
  Cloud,
  Wifi,
  Cpu,
  MemoryStick,
  HardDrive,
  Gauge,
  TrendUp,
  Shield,
  Key,
  Lock
} from '@phosphor-icons/react';

interface HPCTestConfig {
  endpoint: string;
  username: string;
  authMethod: 'ssh_key' | 'password' | 'api_key' | 'oauth';
  credentials: {
    password?: string;
    privateKey?: string;
    apiKey?: string;
    oauthToken?: string;
  };
  testSuite: string[];
  timeout: number;
  parallel: boolean;
}

interface HPCTestResult {
  id: string;
  testName: string;
  category: 'connectivity' | 'authentication' | 'performance' | 'resources' | 'scheduler' | 'storage';
  status: 'pending' | 'running' | 'passed' | 'failed' | 'warning' | 'skipped';
  duration: number;
  startTime: string;
  endTime?: string;
  message: string;
  details?: {
    metrics?: Record<string, any>;
    logs?: string[];
    error?: string;
    recommendations?: string[];
  };
  severity: 'low' | 'medium' | 'high' | 'critical';
}

interface HPCPerformanceMetrics {
  latency: number;
  throughput: number;
  cpuCores: number;
  memory: number;
  gpuCount: number;
  storageIOPS: number;
  networkBandwidth: number;
  powerEfficiency: number;
  schedulerResponsiveness: number;
}

const HPC_TEST_CATEGORIES = {
  connectivity: {
    name: 'Network Connectivity',
    icon: Wifi,
    color: 'text-blue-600',
    tests: [
      'ping_test',
      'port_scan',
      'ssh_connection',
      'firewall_check',
      'bandwidth_test'
    ]
  },
  authentication: {
    name: 'Authentication & Security',
    icon: Shield,
    color: 'text-green-600',
    tests: [
      'ssh_key_auth',
      'password_auth',
      'mfa_validation',
      'privilege_escalation',
      'security_scan'
    ]
  },
  performance: {
    name: 'Performance Benchmarks',
    icon: TrendUp,
    color: 'text-purple-600',
    tests: [
      'cpu_benchmark',
      'memory_bandwidth',
      'gpu_performance',
      'mpi_latency',
      'infiniband_test'
    ]
  },
  resources: {
    name: 'Resource Discovery',
    icon: Server,
    color: 'text-orange-600',
    tests: [
      'node_inventory',
      'cpu_topology',
      'memory_configuration',
      'gpu_detection',
      'storage_mapping'
    ]
  },
  scheduler: {
    name: 'Job Scheduler',
    icon: Activity,
    color: 'text-indigo-600',
    tests: [
      'slurm_status',
      'job_submission',
      'queue_analysis',
      'resource_allocation',
      'scheduler_performance'
    ]
  },
  storage: {
    name: 'Storage Systems',
    icon: HardDrive,
    color: 'text-cyan-600',
    tests: [
      'filesystem_check',
      'io_performance',
      'parallel_fs_test',
      'backup_systems',
      'data_integrity'
    ]
  }
};

const SAMPLE_HPC_CONFIGS = {
  slurm_cluster: {
    name: 'Slurm HPC Cluster',
    endpoint: 'cluster.university.edu',
    port: 22,
    authMethod: 'ssh_key' as const,
    testSuite: ['connectivity', 'authentication', 'scheduler', 'resources']
  },
  nvidia_dgx: {
    name: 'NVIDIA DGX System',
    endpoint: 'dgx-01.lab.nvidia.com',
    port: 443,
    authMethod: 'api_key' as const,
    testSuite: ['connectivity', 'authentication', 'performance', 'resources']
  },
  azure_hpc: {
    name: 'Azure HPC Pack',
    endpoint: 'hpc.westus2.cloudapp.azure.com',
    port: 443,
    authMethod: 'oauth' as const,
    testSuite: ['connectivity', 'authentication', 'resources', 'storage']
  }
};

export function HPCConnectorTestSuite() {
  const [testConfig, setTestConfig] = useState<HPCTestConfig>({
    endpoint: '',
    username: '',
    authMethod: 'ssh_key',
    credentials: {},
    testSuite: Object.keys(HPC_TEST_CATEGORIES),
    timeout: 30000,
    parallel: true
  });

  const [testResults, setTestResults] = useState<HPCTestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [currentTest, setCurrentTest] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showCredentials, setShowCredentials] = useState(false);
  const [performanceMetrics, setPerformanceMetrics] = useState<HPCPerformanceMetrics | null>(null);
  const [testLogs, setTestLogs] = useState<string[]>([]);

  // Simulated test execution with realistic HPC testing patterns
  const executeHPCTest = useCallback(async (testName: string, category: string): Promise<HPCTestResult> => {
    const startTime = new Date().toISOString();
    const testId = `${category}_${testName}_${Date.now()}`;

    // Simulate realistic test durations based on test type
    const testDurations = {
      connectivity: () => 1000 + Math.random() * 3000,
      authentication: () => 2000 + Math.random() * 4000,
      performance: () => 5000 + Math.random() * 15000,
      resources: () => 3000 + Math.random() * 7000,
      scheduler: () => 2000 + Math.random() * 8000,
      storage: () => 4000 + Math.random() * 12000
    };

    const duration = testDurations[category as keyof typeof testDurations]();
    
    // Add to logs
    setTestLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] Starting ${testName} test...`]);

    await new Promise(resolve => setTimeout(resolve, duration));

    // Simulate different outcomes based on test complexity
    const successRate = {
      connectivity: 0.95,
      authentication: 0.85,
      performance: 0.80,
      resources: 0.90,
      scheduler: 0.75,
      storage: 0.85
    };

    const isSuccess = Math.random() < successRate[category as keyof typeof successRate];
    const hasWarning = !isSuccess && Math.random() < 0.3;

    const result: HPCTestResult = {
      id: testId,
      testName,
      category: category as any,
      status: isSuccess ? 'passed' : hasWarning ? 'warning' : 'failed',
      duration,
      startTime,
      endTime: new Date().toISOString(),
      message: generateTestMessage(testName, category, isSuccess, hasWarning),
      details: generateTestDetails(testName, category, isSuccess),
      severity: isSuccess ? 'low' : hasWarning ? 'medium' : Math.random() > 0.7 ? 'critical' : 'high'
    };

    setTestLogs(prev => [...prev, 
      `[${new Date().toLocaleTimeString()}] ${testName}: ${result.status.toUpperCase()} (${duration}ms)`
    ]);

    return result;
  }, []);

  const generateTestMessage = (testName: string, category: string, success: boolean, warning: boolean): string => {
    const messages = {
      connectivity: {
        ping_test: success ? 'Network connectivity verified' : 'Network timeout or unreachable',
        port_scan: success ? 'Required ports are accessible' : 'Some ports are blocked or filtered',
        ssh_connection: success ? 'SSH connection established successfully' : 'SSH connection failed',
        firewall_check: success ? 'Firewall configuration is optimal' : 'Firewall may be blocking connections',
        bandwidth_test: success ? 'Network bandwidth meets requirements' : 'Low network bandwidth detected'
      },
      authentication: {
        ssh_key_auth: success ? 'SSH key authentication successful' : 'SSH key authentication failed',
        password_auth: success ? 'Password authentication verified' : 'Invalid credentials or auth failure',
        mfa_validation: success ? 'Multi-factor authentication passed' : 'MFA validation failed',
        privilege_escalation: success ? 'Sudo privileges confirmed' : 'Insufficient privileges',
        security_scan: success ? 'Security scan passed' : 'Security vulnerabilities detected'
      },
      performance: {
        cpu_benchmark: success ? 'CPU performance within expected range' : 'CPU performance below expectations',
        memory_bandwidth: success ? 'Memory bandwidth optimal' : 'Memory bandwidth bottleneck detected',
        gpu_performance: success ? 'GPU acceleration functioning properly' : 'GPU performance issues detected',
        mpi_latency: success ? 'MPI communication latency acceptable' : 'High MPI latency detected',
        infiniband_test: success ? 'InfiniBand network performing optimally' : 'InfiniBand performance degraded'
      },
      scheduler: {
        slurm_status: success ? 'Slurm scheduler is operational' : 'Slurm scheduler issues detected',
        job_submission: success ? 'Job submission successful' : 'Job submission failed',
        queue_analysis: success ? 'Job queues are functioning normally' : 'Queue bottlenecks detected',
        resource_allocation: success ? 'Resource allocation working properly' : 'Resource allocation issues',
        scheduler_performance: success ? 'Scheduler responding within limits' : 'Scheduler performance degraded'
      }
    };

    const categoryMessages = messages[category as keyof typeof messages] || {};
    const message = categoryMessages[testName as keyof typeof categoryMessages];
    
    if (warning) {
      return `${message} (with warnings)`;
    }
    
    return message || (success ? `${testName} completed successfully` : `${testName} failed`);
  };

  const generateTestDetails = (testName: string, category: string, success: boolean) => {
    const baseMetrics = {
      connectivity: {
        latency: Math.random() * 50 + 5,
        packetLoss: Math.random() * 2,
        bandwidth: Math.random() * 10000 + 1000
      },
      performance: {
        cpuScore: Math.random() * 100000 + 50000,
        memoryBandwidth: Math.random() * 50000 + 25000,
        gpuThroughput: Math.random() * 20000 + 10000
      }
    };

    return {
      metrics: baseMetrics[category as keyof typeof baseMetrics] || {},
      logs: [
        `Test execution started at ${new Date().toLocaleTimeString()}`,
        `Endpoint: ${testConfig.endpoint}`,
        `Authentication method: ${testConfig.authMethod}`,
        success ? 'Test completed successfully' : 'Test encountered errors'
      ],
      error: success ? undefined : 'Simulated test failure for demonstration',
      recommendations: success ? [] : [
        'Check network connectivity',
        'Verify authentication credentials',
        'Review system configuration',
        'Contact system administrator if issues persist'
      ]
    };
  };

  const runTestSuite = useCallback(async () => {
    if (!testConfig.endpoint || !testConfig.username) {
      toast.error('Please provide endpoint and username');
      return;
    }

    setIsRunning(true);
    setTestResults([]);
    setProgress(0);
    setTestLogs([`[${new Date().toLocaleTimeString()}] Starting HPC connector test suite...`]);

    try {
      const allTests: Array<{testName: string, category: string}> = [];
      
      // Collect all tests from selected categories
      testConfig.testSuite.forEach(category => {
        const categoryTests = HPC_TEST_CATEGORIES[category as keyof typeof HPC_TEST_CATEGORIES]?.tests || [];
        categoryTests.forEach(testName => {
          allTests.push({ testName, category });
        });
      });

      const totalTests = allTests.length;
      let completedTests = 0;

      if (testConfig.parallel) {
        // Run tests in parallel within each category
        for (const category of testConfig.testSuite) {
          const categoryTests = HPC_TEST_CATEGORIES[category as keyof typeof HPC_TEST_CATEGORIES]?.tests || [];
          
          setCurrentTest(`Running ${category} tests...`);
          
          const categoryPromises = categoryTests.map(testName => 
            executeHPCTest(testName, category).then(result => {
              setTestResults(prev => [...prev, result]);
              completedTests++;
              setProgress((completedTests / totalTests) * 100);
              return result;
            })
          );
          
          await Promise.all(categoryPromises);
        }
      } else {
        // Run tests sequentially
        for (const { testName, category } of allTests) {
          setCurrentTest(`${category}: ${testName}`);
          const result = await executeHPCTest(testName, category);
          setTestResults(prev => [...prev, result]);
          completedTests++;
          setProgress((completedTests / totalTests) * 100);
        }
      }

      // Generate performance metrics summary
      const metrics: HPCPerformanceMetrics = {
        latency: Math.random() * 10 + 2,
        throughput: Math.random() * 1000 + 500,
        cpuCores: Math.floor(Math.random() * 1000) + 100,
        memory: Math.floor(Math.random() * 1000) + 256,
        gpuCount: Math.floor(Math.random() * 16) + 4,
        storageIOPS: Math.floor(Math.random() * 100000) + 50000,
        networkBandwidth: Math.random() * 100 + 10,
        powerEfficiency: Math.random() * 30 + 70,
        schedulerResponsiveness: Math.random() * 5 + 1
      };

      setPerformanceMetrics(metrics);
      setCurrentTest(null);
      
      toast.success('HPC test suite completed', {
        description: `${completedTests} tests executed successfully`
      });

    } catch (error) {
      console.error('Test suite failed:', error);
      toast.error('Test suite execution failed');
    } finally {
      setIsRunning(false);
      setProgress(100);
    }
  }, [testConfig, executeHPCTest]);

  const resetTests = useCallback(() => {
    setTestResults([]);
    setProgress(0);
    setCurrentTest(null);
    setPerformanceMetrics(null);
    setTestLogs([]);
  }, []);

  const loadSampleConfig = (configKey: string) => {
    const config = SAMPLE_HPC_CONFIGS[configKey as keyof typeof SAMPLE_HPC_CONFIGS];
    if (config) {
      setTestConfig(prev => ({
        ...prev,
        endpoint: config.endpoint,
        authMethod: config.authMethod,
        testSuite: config.testSuite
      }));
      toast.success(`Loaded ${config.name} configuration`);
    }
  };

  const passedTests = testResults.filter(r => r.status === 'passed').length;
  const failedTests = testResults.filter(r => r.status === 'failed').length;
  const warningTests = testResults.filter(r => r.status === 'warning').length;
  const passRate = testResults.length > 0 ? (passedTests / testResults.length) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Configuration Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <TestTube className="w-6 h-6" />
            HPC System Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Sample Configs */}
          <div>
            <Label className="text-sm font-medium">Quick Load:</Label>
            <div className="flex gap-2 mt-2">
              {Object.entries(SAMPLE_HPC_CONFIGS).map(([key, config]) => (
                <Button
                  key={key}
                  variant="outline"
                  size="sm"
                  onClick={() => loadSampleConfig(key)}
                >
                  {config.name}
                </Button>
              ))}
            </div>
          </div>

          <Separator />

          {/* Connection Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="endpoint">HPC Endpoint</Label>
              <Input
                id="endpoint"
                value={testConfig.endpoint}
                onChange={(e) => setTestConfig(prev => ({ ...prev, endpoint: e.target.value }))}
                placeholder="cluster.university.edu"
              />
            </div>
            <div>
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={testConfig.username}
                onChange={(e) => setTestConfig(prev => ({ ...prev, username: e.target.value }))}
                placeholder="your-username"
              />
            </div>
          </div>

          {/* Authentication Method */}
          <div>
            <Label>Authentication Method</Label>
            <div className="flex gap-2 mt-2">
              {(['ssh_key', 'password', 'api_key', 'oauth'] as const).map(method => (
                <Button
                  key={method}
                  variant={testConfig.authMethod === method ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTestConfig(prev => ({ ...prev, authMethod: method }))}
                >
                  {method.replace('_', ' ').toUpperCase()}
                </Button>
              ))}
            </div>
          </div>

          {/* Credentials */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Label>Credentials</Label>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowCredentials(!showCredentials)}
              >
                {showCredentials ? <EyeSlash className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
            </div>
            
            {testConfig.authMethod === 'password' && (
              <Input
                type={showCredentials ? "text" : "password"}
                placeholder="Password"
                value={testConfig.credentials.password || ''}
                onChange={(e) => setTestConfig(prev => ({
                  ...prev,
                  credentials: { ...prev.credentials, password: e.target.value }
                }))}
              />
            )}
            
            {testConfig.authMethod === 'ssh_key' && (
              <div className="space-y-2">
                <Input
                  placeholder="SSH Private Key Path or Content"
                  value={testConfig.credentials.privateKey || ''}
                  onChange={(e) => setTestConfig(prev => ({
                    ...prev,
                    credentials: { ...prev.credentials, privateKey: e.target.value }
                  }))}
                />
              </div>
            )}
            
            {testConfig.authMethod === 'api_key' && (
              <Input
                type={showCredentials ? "text" : "password"}
                placeholder="API Key"
                value={testConfig.credentials.apiKey || ''}
                onChange={(e) => setTestConfig(prev => ({
                  ...prev,
                  credentials: { ...prev.credentials, apiKey: e.target.value }
                }))}
              />
            )}
          </div>

          {/* Test Suite Selection */}
          <div>
            <Label>Test Categories</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
              {Object.entries(HPC_TEST_CATEGORIES).map(([key, category]) => {
                const isSelected = testConfig.testSuite.includes(key);
                const Icon = category.icon;
                return (
                  <Button
                    key={key}
                    variant={isSelected ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      setTestConfig(prev => ({
                        ...prev,
                        testSuite: isSelected 
                          ? prev.testSuite.filter(t => t !== key)
                          : [...prev.testSuite, key]
                      }));
                    }}
                    className="justify-start"
                  >
                    <Icon className={`w-4 h-4 mr-2 ${category.color}`} />
                    {category.name}
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Test Options */}
          <div className="flex items-center gap-4">
            <Button
              variant={testConfig.parallel ? "default" : "outline"}
              size="sm"
              onClick={() => setTestConfig(prev => ({ ...prev, parallel: !prev.parallel }))}
            >
              {testConfig.parallel ? "Parallel Execution" : "Sequential Execution"}
            </Button>
            <div className="flex items-center gap-2">
              <Label htmlFor="timeout" className="text-sm">Timeout (s):</Label>
              <Input
                id="timeout"
                type="number"
                value={testConfig.timeout / 1000}
                onChange={(e) => setTestConfig(prev => ({ 
                  ...prev, 
                  timeout: parseInt(e.target.value) * 1000 
                }))}
                className="w-20"
                min="5"
                max="300"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4 border-t">
            <Button
              onClick={runTestSuite}
              disabled={isRunning || !testConfig.endpoint || !testConfig.username}
              className="flex-1"
            >
              {isRunning ? (
                <>
                  <Spinner className="w-4 h-4 mr-2 animate-spin" />
                  Running Tests...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2" />
                  Start Test Suite
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={resetTests}
              disabled={isRunning}
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
          </div>

          {/* Progress */}
          {(isRunning || testResults.length > 0) && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{currentTest || 'Test suite completed'}</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Test Results Summary */}
      {testResults.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Passed</p>
                  <p className="text-2xl font-bold text-green-600">{passedTests}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
                  <Warning className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Warnings</p>
                  <p className="text-2xl font-bold text-yellow-600">{warningTests}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 dark:bg-red-900/20 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Failed</p>
                  <p className="text-2xl font-bold text-red-600">{failedTests}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                  <Gauge className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pass Rate</p>
                  <p className="text-2xl font-bold text-blue-600">{passRate.toFixed(1)}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Performance Metrics */}
      {performanceMetrics && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <TrendUp className="w-6 h-6" />
              Performance Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold">{performanceMetrics.latency.toFixed(1)}ms</p>
                <p className="text-sm text-muted-foreground">Latency</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{performanceMetrics.cpuCores}</p>
                <p className="text-sm text-muted-foreground">CPU Cores</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{performanceMetrics.memory}GB</p>
                <p className="text-sm text-muted-foreground">Memory</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{performanceMetrics.gpuCount}</p>
                <p className="text-sm text-muted-foreground">GPUs</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Detailed Results */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Terminal className="w-6 h-6" />
              Test Results
            </div>
            <div className="flex gap-2">
              {Object.entries(HPC_TEST_CATEGORIES).map(([key, category]) => {
                const Icon = category.icon;
                const categoryResults = testResults.filter(r => r.category === key);
                const hasResults = categoryResults.length > 0;
                
                return (
                  <Button
                    key={key}
                    variant={selectedCategory === key ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(selectedCategory === key ? null : key)}
                    disabled={!hasResults}
                  >
                    <Icon className={`w-4 h-4 mr-2 ${category.color}`} />
                    {category.name}
                    {hasResults && (
                      <Badge variant="secondary" className="ml-2">
                        {categoryResults.length}
                      </Badge>
                    )}
                  </Button>
                );
              })}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <AnimatePresence>
              {testResults
                .filter(result => !selectedCategory || result.category === selectedCategory)
                .map((result) => (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {result.status === 'passed' && <CheckCircle className="w-5 h-5 text-green-500" />}
                        {result.status === 'warning' && <Warning className="w-5 h-5 text-yellow-500" />}
                        {result.status === 'failed' && <AlertCircle className="w-5 h-5 text-red-500" />}
                        {result.status === 'running' && <Spinner className="w-5 h-5 animate-spin" />}
                        
                        <div>
                          <h4 className="font-semibold capitalize">
                            {result.testName.replace(/_/g, ' ')}
                          </h4>
                          <p className="text-sm text-muted-foreground">{result.message}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm">
                        <Badge 
                          variant="outline"
                          className={
                            result.severity === 'critical' ? 'border-red-500 text-red-600' :
                            result.severity === 'high' ? 'border-orange-500 text-orange-600' :
                            result.severity === 'medium' ? 'border-yellow-500 text-yellow-600' :
                            'border-green-500 text-green-600'
                          }
                        >
                          {result.severity}
                        </Badge>
                        <span className="text-muted-foreground">
                          {result.duration}ms
                        </span>
                      </div>
                    </div>
                    
                    {result.details && (
                      <div className="mt-3 pt-3 border-t text-sm">
                        {result.details.metrics && Object.keys(result.details.metrics).length > 0 && (
                          <div className="mb-2">
                            <strong>Metrics:</strong>
                            <div className="ml-4 space-y-1">
                              {Object.entries(result.details.metrics).map(([key, value]) => (
                                <div key={key} className="flex justify-between">
                                  <span>{key}:</span>
                                  <span>{typeof value === 'number' ? value.toFixed(2) : value}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {result.details.recommendations && result.details.recommendations.length > 0 && (
                          <div>
                            <strong>Recommendations:</strong>
                            <ul className="ml-4 list-disc list-inside">
                              {result.details.recommendations.map((rec, index) => (
                                <li key={index} className="text-muted-foreground">{rec}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </CardContent>
      </Card>

      {/* Test Logs */}
      {testLogs.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Terminal className="w-6 h-6" />
              Test Execution Logs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-muted/30 rounded-lg p-4 font-mono text-sm max-h-64 overflow-y-auto">
              {testLogs.map((log, index) => (
                <div key={index} className="text-muted-foreground">
                  {log}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}