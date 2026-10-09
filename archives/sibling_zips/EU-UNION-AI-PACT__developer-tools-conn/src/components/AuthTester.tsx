import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import {
  TestTube,
  Play,
  CheckCircle,
  AlertCircle,
  Warning,
  Shield,
  Key,
  Globe,
  Database,
  Cloud,
  Code,
  Settings,
  RefreshCw,
  Eye,
  EyeSlash,
  Copy,
  ExternalLink
} from '@phosphor-icons/react';
import { useKV } from '@github/spark/hooks';

interface AuthTestConfig {
  serviceId: string;
  serviceName: string;
  authType: 'oauth2' | 'api_key' | 'basic_auth' | 'bearer_token';
  endpoint: string;
  credentials: Record<string, string>;
}

interface TestResult {
  timestamp: string;
  serviceId: string;
  authType: string;
  status: 'success' | 'failure' | 'warning';
  duration: number;
  message: string;
  details: any;
}

const testServices = [
  {
    id: 'github',
    name: 'GitHub',
    icon: Code,
    authType: 'oauth2' as const,
    endpoint: 'https://api.github.com',
    color: 'bg-gray-900',
    description: 'GitHub API integration with OAuth'
  },
  {
    id: 'openai',
    name: 'OpenAI',
    icon: Shield,
    authType: 'api_key' as const,
    endpoint: 'https://api.openai.com',
    color: 'bg-green-600',
    description: 'OpenAI API with API key authentication'
  },
  {
    id: 'google_cloud',
    name: 'Google Cloud',
    icon: Cloud,
    authType: 'oauth2' as const,
    endpoint: 'https://cloud.google.com',
    color: 'bg-blue-500',
    description: 'Google Cloud Platform integration'
  },
  {
    id: 'supabase',
    name: 'Supabase',
    icon: Database,
    authType: 'api_key' as const,
    endpoint: 'https://your-project.supabase.co',
    color: 'bg-green-500',
    description: 'Supabase backend integration'
  }
];

export function AuthTester() {
  const [testResults, setTestResults] = useKV<TestResult[]>('auth-test-results', []);
  const [activeTests, setActiveTests] = useState<Set<string>>(new Set());
  const [selectedService, setSelectedService] = useState<string>('');
  const [testConfigs, setTestConfigs] = useKV<Record<string, AuthTestConfig>>('auth-test-configs', {});
  const [showCredentials, setShowCredentials] = useState<Record<string, boolean>>({});

  const updateTestConfig = useCallback((serviceId: string, updates: Partial<AuthTestConfig>) => {
    setTestConfigs(current => ({
      ...current,
      [serviceId]: {
        ...current[serviceId],
        ...updates
      }
    }));
  }, [setTestConfigs]);

  const simulateOAuthFlow = useCallback(async (config: AuthTestConfig): Promise<TestResult> => {
    const startTime = Date.now();
    const steps = [
      'Validating OAuth configuration',
      'Redirecting to authorization server',
      'Handling authorization callback',
      'Exchanging code for access token',
      'Validating token and scopes'
    ];

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      toast.info(`OAuth Step ${i + 1}/${steps.length}`, { 
        description: step 
      });
      
      await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 400));
      
      // 10% chance of failure per step for realistic testing
      if (Math.random() < 0.1) {
        throw new Error(`OAuth failed at step: ${step}`);
      }
    }

    return {
      timestamp: new Date().toISOString(),
      serviceId: config.serviceId,
      authType: config.authType,
      status: 'success',
      duration: Date.now() - startTime,
      message: 'OAuth authentication flow completed successfully',
      details: {
        tokenType: 'Bearer',
        expiresIn: 3600,
        scopes: ['read', 'write'],
        refreshToken: true
      }
    };
  }, []);

  const testApiKeyAuth = useCallback(async (config: AuthTestConfig): Promise<TestResult> => {
    const startTime = Date.now();
    
    if (!config.credentials.api_key || config.credentials.api_key.length < 10) {
      throw new Error('Invalid API key format - must be at least 10 characters');
    }

    toast.info('Testing API key', { description: 'Validating key and permissions' });
    
    // Simulate API key validation
    await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));
    
    // Simulate different outcomes based on key pattern
    const key = config.credentials.api_key;
    let success = true;
    let message = 'API key authentication successful';
    let status: 'success' | 'failure' | 'warning' = 'success';

    if (key.startsWith('test_')) {
      status = 'warning';
      message = 'Using test API key - limited functionality';
    } else if (key.startsWith('invalid')) {
      success = false;
      status = 'failure';
      message = 'Invalid API key or insufficient permissions';
    }

    if (!success) {
      throw new Error(message);
    }

    return {
      timestamp: new Date().toISOString(),
      serviceId: config.serviceId,
      authType: config.authType,
      status,
      duration: Date.now() - startTime,
      message,
      details: {
        tokenType: 'Bearer',
        permissions: ['read', 'write'],
        keyType: key.startsWith('test_') ? 'test' : 'production'
      }
    };
  }, []);

  const testBasicAuth = useCallback(async (config: AuthTestConfig): Promise<TestResult> => {
    const startTime = Date.now();
    
    const { username, password } = config.credentials;
    if (!username || !password) {
      throw new Error('Username and password are required for basic auth');
    }

    toast.info('Testing credentials', { description: 'Validating username and password' });
    
    await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 1500));
    
    // Simulate credential validation
    if (username.includes('demo') && password === 'demo123') {
      return {
        timestamp: new Date().toISOString(),
        serviceId: config.serviceId,
        authType: config.authType,
        status: 'success',
        duration: Date.now() - startTime,
        message: 'Basic authentication successful',
        details: {
          username,
          permissions: ['connect', 'read']
        }
      };
    } else {
      throw new Error('Invalid username or password');
    }
  }, []);

  const testBearerToken = useCallback(async (config: AuthTestConfig): Promise<TestResult> => {
    const startTime = Date.now();
    
    const { token } = config.credentials;
    if (!token || token.length < 20) {
      throw new Error('Invalid bearer token format');
    }

    toast.info('Testing bearer token', { description: 'Validating token' });
    
    await new Promise(resolve => setTimeout(resolve, 1200 + Math.random() * 800));
    
    return {
      timestamp: new Date().toISOString(),
      serviceId: config.serviceId,
      authType: config.authType,
      status: 'success',
      duration: Date.now() - startTime,
      message: 'Bearer token authentication successful',
      details: {
        tokenType: 'Bearer',
        validated: true
      }
    };
  }, []);

  const runAuthTest = useCallback(async (serviceId: string) => {
    const config = testConfigs[serviceId];
    if (!config) {
      toast.error('No configuration found for service');
      return;
    }

    setActiveTests(current => new Set([...current, serviceId]));

    try {
      let result: TestResult;

      switch (config.authType) {
        case 'oauth2':
          result = await simulateOAuthFlow(config);
          break;
        case 'api_key':
          result = await testApiKeyAuth(config);
          break;
        case 'basic_auth':
          result = await testBasicAuth(config);
          break;
        case 'bearer_token':
          result = await testBearerToken(config);
          break;
        default:
          throw new Error(`Unsupported auth type: ${config.authType}`);
      }

      setTestResults(current => [result, ...current.slice(0, 49)]); // Keep last 50 results
      
      toast.success('Authentication test completed', {
        description: `${config.serviceName}: ${result.message}`
      });

    } catch (error) {
      const failureResult: TestResult = {
        timestamp: new Date().toISOString(),
        serviceId: config.serviceId,
        authType: config.authType,
        status: 'failure',
        duration: 0,
        message: error instanceof Error ? error.message : 'Authentication failed',
        details: {
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      };

      setTestResults(current => [failureResult, ...current.slice(0, 49)]);
      
      toast.error('Authentication test failed', {
        description: failureResult.message
      });
    } finally {
      setActiveTests(current => {
        const updated = new Set(current);
        updated.delete(serviceId);
        return updated;
      });
    }
  }, [testConfigs, simulateOAuthFlow, testApiKeyAuth, testBasicAuth, testBearerToken, setTestResults]);

  const toggleCredentialVisibility = (serviceId: string) => {
    setShowCredentials(current => ({
      ...current,
      [serviceId]: !current[serviceId]
    }));
  };

  const copyCredentials = (credentials: Record<string, string>) => {
    const credStr = Object.entries(credentials)
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n');
    
    navigator.clipboard.writeText(credStr);
    toast.success('Credentials copied to clipboard');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TestTube className="w-5 h-5" />
            Authentication Connection Tester
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Test and validate authentication connections to various services
          </p>
        </CardHeader>
      </Card>

      <Tabs defaultValue="config" className="space-y-6">
        <TabsList>
          <TabsTrigger value="config">Configuration</TabsTrigger>
          <TabsTrigger value="results">Test Results</TabsTrigger>
        </TabsList>

        <TabsContent value="config" className="space-y-6">
          {/* Service Configuration */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {testServices.map(service => {
              const Icon = service.icon;
              const config = testConfigs[service.id];
              const isActive = activeTests.has(service.id);
              
              return (
                <Card key={service.id} className="relative">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${service.color} text-white`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-medium">{service.name}</h3>
                        <p className="text-sm text-muted-foreground font-normal">
                          {service.description}
                        </p>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    {/* Auth Type */}
                    <div>
                      <label className="text-sm font-medium mb-2 block">
                        Authentication Type
                      </label>
                      <Badge variant="outline" className="capitalize">
                        {service.authType.replace('_', ' ')}
                      </Badge>
                    </div>

                    {/* Endpoint */}
                    <div>
                      <label className="text-sm font-medium mb-2 block">Endpoint</label>
                      <Input
                        value={config?.endpoint || service.endpoint}
                        onChange={(e) => updateTestConfig(service.id, {
                          serviceId: service.id,
                          serviceName: service.name,
                          authType: service.authType,
                          endpoint: e.target.value,
                          credentials: config?.credentials || {}
                        })}
                        placeholder="API endpoint URL"
                      />
                    </div>

                    {/* Credentials based on auth type */}
                    <div className="space-y-3">
                      <label className="text-sm font-medium">Credentials</label>
                      
                      {service.authType === 'oauth2' && (
                        <div className="grid grid-cols-1 gap-3">
                          <Input
                            placeholder="Client ID"
                            value={config?.credentials?.client_id || ''}
                            onChange={(e) => updateTestConfig(service.id, {
                              serviceId: service.id,
                              serviceName: service.name, 
                              authType: service.authType,
                              endpoint: config?.endpoint || service.endpoint,
                              credentials: {
                                ...config?.credentials,
                                client_id: e.target.value
                              }
                            })}
                          />
                          <div className="relative">
                            <Input
                              type={showCredentials[service.id] ? 'text' : 'password'}
                              placeholder="Client Secret"
                              value={config?.credentials?.client_secret || ''}
                              onChange={(e) => updateTestConfig(service.id, {
                                serviceId: service.id,
                                serviceName: service.name,
                                authType: service.authType,
                                endpoint: config?.endpoint || service.endpoint,
                                credentials: {
                                  ...config?.credentials,
                                  client_secret: e.target.value
                                }
                              })}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="absolute right-2 top-1/2 -translate-y-1/2"
                              onClick={() => toggleCredentialVisibility(service.id)}
                            >
                              {showCredentials[service.id] ? 
                                <EyeSlash className="w-4 h-4" /> : 
                                <Eye className="w-4 h-4" />
                              }
                            </Button>
                          </div>
                        </div>
                      )}

                      {service.authType === 'api_key' && (
                        <div className="relative">
                          <Input
                            type={showCredentials[service.id] ? 'text' : 'password'}
                            placeholder="API Key"
                            value={config?.credentials?.api_key || ''}
                            onChange={(e) => updateTestConfig(service.id, {
                              serviceId: service.id,
                              serviceName: service.name,
                              authType: service.authType,
                              endpoint: config?.endpoint || service.endpoint,
                              credentials: {
                                ...config?.credentials,
                                api_key: e.target.value
                              }
                            })}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-2 top-1/2 -translate-y-1/2"
                            onClick={() => toggleCredentialVisibility(service.id)}
                          >
                            {showCredentials[service.id] ? 
                              <EyeSlash className="w-4 h-4" /> : 
                              <Eye className="w-4 h-4" />
                            }
                          </Button>
                        </div>
                      )}

                      {service.authType === 'basic_auth' && (
                        <div className="grid grid-cols-1 gap-3">
                          <Input
                            placeholder="Username"
                            value={config?.credentials?.username || ''}
                            onChange={(e) => updateTestConfig(service.id, {
                              serviceId: service.id,
                              serviceName: service.name,
                              authType: service.authType,
                              endpoint: config?.endpoint || service.endpoint,
                              credentials: {
                                ...config?.credentials,
                                username: e.target.value
                              }
                            })}
                          />
                          <div className="relative">
                            <Input
                              type={showCredentials[service.id] ? 'text' : 'password'}
                              placeholder="Password"
                              value={config?.credentials?.password || ''}
                              onChange={(e) => updateTestConfig(service.id, {
                                serviceId: service.id,
                                serviceName: service.name,
                                authType: service.authType,
                                endpoint: config?.endpoint || service.endpoint,
                                credentials: {
                                  ...config?.credentials,
                                  password: e.target.value
                                }
                              })}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="absolute right-2 top-1/2 -translate-y-1/2"
                              onClick={() => toggleCredentialVisibility(service.id)}
                            >
                              {showCredentials[service.id] ? 
                                <EyeSlash className="w-4 h-4" /> : 
                                <Eye className="w-4 h-4" />
                              }
                            </Button>
                          </div>
                        </div>
                      )}

                      {service.authType === 'bearer_token' && (
                        <div className="relative">
                          <Input
                            type={showCredentials[service.id] ? 'text' : 'password'}
                            placeholder="Bearer Token"
                            value={config?.credentials?.token || ''}
                            onChange={(e) => updateTestConfig(service.id, {
                              serviceId: service.id,
                              serviceName: service.name,
                              authType: service.authType,
                              endpoint: config?.endpoint || service.endpoint,
                              credentials: {
                                ...config?.credentials,
                                token: e.target.value
                              }
                            })}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-2 top-1/2 -translate-y-1/2"
                            onClick={() => toggleCredentialVisibility(service.id)}
                          >
                            {showCredentials[service.id] ? 
                              <EyeSlash className="w-4 h-4" /> : 
                              <Eye className="w-4 h-4" />
                            }
                          </Button>
                        </div>
                      )}
                    </div>

                    {/* Test Button */}
                    <div className="flex gap-2 pt-4">
                      <Button
                        onClick={() => runAuthTest(service.id)}
                        disabled={isActive || !config?.credentials}
                        className="flex-1"
                      >
                        {isActive ? (
                          <>
                            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                            Testing...
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4 mr-2" />
                            Test Connection
                          </>
                        )}
                      </Button>
                      
                      {config?.credentials && Object.keys(config.credentials).length > 0 && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyCredentials(config.credentials)}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="results" className="space-y-6">
          {/* Test Results */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  Test Results ({testResults.length})
                </div>
                {testResults.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setTestResults([])}
                  >
                    Clear Results
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            
            {testResults.length > 0 ? (
              <CardContent>
                <div className="space-y-3">
                  {testResults.map((result, index) => {
                    const service = testServices.find(s => s.id === result.serviceId);
                    const StatusIcon = result.status === 'success' ? CheckCircle :
                                     result.status === 'warning' ? Warning : AlertCircle;
                    
                    return (
                      <div 
                        key={index}
                        className={`p-4 rounded-lg border ${
                          result.status === 'success' ? 'border-green-200 bg-green-50' :
                          result.status === 'warning' ? 'border-yellow-200 bg-yellow-50' :
                          'border-red-200 bg-red-50'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <StatusIcon 
                              className={`w-5 h-5 ${
                                result.status === 'success' ? 'text-green-600' :
                                result.status === 'warning' ? 'text-yellow-600' :
                                'text-red-600'
                              }`} 
                            />
                            <div>
                              <h3 className="font-medium">
                                {service?.name || result.serviceId} - {result.authType}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                {result.message}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge 
                              className={
                                result.status === 'success' ? 'bg-green-100 text-green-800' :
                                result.status === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }
                            >
                              {result.status.toUpperCase()}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1">
                              {result.duration}ms
                            </p>
                          </div>
                        </div>
                        
                        <div className="text-xs text-muted-foreground mb-2">
                          {new Date(result.timestamp).toLocaleString()}
                        </div>

                        {result.details && Object.keys(result.details).length > 0 && (
                          <details className="mt-3">
                            <summary className="text-sm font-medium cursor-pointer">
                              Details
                            </summary>
                            <pre className="mt-2 text-xs bg-white/50 p-2 rounded overflow-x-auto">
                              {JSON.stringify(result.details, null, 2)}
                            </pre>
                          </details>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            ) : (
              <CardContent>
                <div className="text-center py-8">
                  <TestTube className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No Test Results</h3>
                  <p className="text-muted-foreground">
                    Run authentication tests to see results here
                  </p>
                </div>
              </CardContent>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}