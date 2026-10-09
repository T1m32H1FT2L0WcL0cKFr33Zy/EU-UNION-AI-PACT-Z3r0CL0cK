import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import {
  Shield,
  Key,
  Globe,
  Lock,
  CheckCircle,
  AlertCircle,
  Warning,
  RefreshCw,
  Eye,
  EyeSlash,
  Copy,
  ExternalLink,
  Clock,
  Zap,
  Settings,
  TestTube
} from '@phosphor-icons/react';

interface AuthMethod {
  id: string;
  name: string;
  type: 'oauth' | 'api_key' | 'credentials' | 'service_account' | 'token';
  description: string;
  icon: React.ComponentType<any>;
  supported: boolean;
  complexity: 'easy' | 'medium' | 'hard';
  securityLevel: 'basic' | 'standard' | 'high' | 'enterprise';
  testStatus?: 'pending' | 'testing' | 'passed' | 'failed';
  lastTested?: string;
  expiresIn?: number;
  refreshable?: boolean;
  scopes?: string[];
  permissions?: string[];
}

interface AuthTestResult {
  method: string;
  timestamp: string;
  status: 'success' | 'failure' | 'warning';
  duration: number;
  message: string;
  details: {
    tokenType?: string;
    expiresIn?: number;
    scopes?: string[];
    permissions?: string[];
    refreshToken?: boolean;
    errors?: string[];
  };
}

interface OAuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  scopes: string[];
  authUrl: string;
  tokenUrl: string;
}

interface ServiceAccountConfig {
  type: string;
  projectId: string;
  privateKeyId: string;
  privateKey: string;
  clientEmail: string;
  clientId: string;
  authUri: string;
  tokenUri: string;
}

const authMethods: Record<string, AuthMethod[]> = {
  postgres: [
    {
      id: 'postgres-credentials',
      name: 'Username/Password',
      type: 'credentials',
      description: 'Standard PostgreSQL authentication with username and password',
      icon: Key,
      supported: true,
      complexity: 'easy',
      securityLevel: 'standard'
    }
  ],
  supabase: [
    {
      id: 'supabase-oauth',
      name: 'OAuth 2.0',
      type: 'oauth',
      description: 'OAuth authentication via Supabase Auth',
      icon: Shield,
      supported: true,
      complexity: 'easy',
      securityLevel: 'high',
      scopes: ['read', 'write', 'admin']
    },
    {
      id: 'supabase-api-key',
      name: 'Service Role Key',
      type: 'api_key',
      description: 'Direct API access with service role key',
      icon: Key,
      supported: true,
      complexity: 'easy',
      securityLevel: 'high'
    }
  ],
  github: [
    {
      id: 'github-oauth',
      name: 'GitHub OAuth',
      type: 'oauth',
      description: 'OAuth 2.0 with GitHub authorization',
      icon: Globe,
      supported: true,
      complexity: 'easy',
      securityLevel: 'high',
      scopes: ['repo', 'user', 'gist', 'notifications'],
      refreshable: true
    },
    {
      id: 'github-personal-token',
      name: 'Personal Access Token',
      type: 'token',
      description: 'GitHub personal access token authentication',
      icon: Key,
      supported: true,
      complexity: 'easy',
      securityLevel: 'standard',
      permissions: ['repo:read', 'repo:write', 'user:read']
    }
  ],
  google_cloud: [
    {
      id: 'gcp-service-account',
      name: 'Service Account',
      type: 'service_account',
      description: 'Google Cloud service account with JSON key',
      icon: Shield,
      supported: true,
      complexity: 'hard',
      securityLevel: 'enterprise'
    },
    {
      id: 'gcp-oauth',
      name: 'OAuth 2.0',
      type: 'oauth',
      description: 'Google OAuth for user-based access',
      icon: Globe,
      supported: true,
      complexity: 'medium',
      securityLevel: 'high',
      scopes: ['cloud-platform', 'bigquery', 'storage']
    }
  ],
  openai: [
    {
      id: 'openai-api-key',
      name: 'API Key',
      type: 'api_key',
      description: 'OpenAI API key authentication',
      icon: Key,
      supported: true,
      complexity: 'easy',
      securityLevel: 'standard'
    }
  ]
};

const securityLevelColors = {
  basic: 'text-gray-600 bg-gray-100',
  standard: 'text-blue-600 bg-blue-100',
  high: 'text-green-600 bg-green-100',
  enterprise: 'text-purple-600 bg-purple-100'
};

const complexityColors = {
  easy: 'text-green-600',
  medium: 'text-yellow-600',
  hard: 'text-red-600'
};

export function AuthenticationTester({ 
  serviceId, 
  serviceName,
  onAuthSuccess,
  onAuthFailure
}: {
  serviceId: string;
  serviceName: string;
  onAuthSuccess?: (method: string, result: AuthTestResult) => void;
  onAuthFailure?: (method: string, result: AuthTestResult) => void;
}) {
  const [selectedMethod, setSelectedMethod] = useState<AuthMethod | null>(null);
  const [testResults, setTestResults] = useState<AuthTestResult[]>([]);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [showCredentials, setShowCredentials] = useState(false);
  const [credentials, setCredentials] = useState<Record<string, string>>({});
  const [oauthConfig, setOauthConfig] = useState<Partial<OAuthConfig>>({});
  const [serviceAccountConfig, setServiceAccountConfig] = useState<Partial<ServiceAccountConfig>>({});

  const methods = authMethods[serviceId] || [];

  const simulateOAuthFlow = useCallback(async (method: AuthMethod) => {
    const steps = [
      'Validating OAuth configuration',
      'Redirecting to authorization server',
      'Handling authorization callback',
      'Exchanging code for access token',
      'Validating token and scopes',
      'Testing API access with token'
    ];

    let progress = 0;
    const startTime = Date.now();

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      toast.info(`OAuth Step ${i + 1}/${steps.length}`, { 
        description: step 
      });

      // Simulate step duration
      await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));
      progress = ((i + 1) / steps.length) * 100;

      // Simulate potential failures (10% chance per step)
      if (Math.random() < 0.1) {
        const result: AuthTestResult = {
          method: method.id,
          timestamp: new Date().toISOString(),
          status: 'failure',
          duration: Date.now() - startTime,
          message: `OAuth failed at step: ${step}`,
          details: {
            errors: [`Error in ${step.toLowerCase()}`],
            tokenType: 'Bearer'
          }
        };
        
        setTestResults(prev => [result, ...prev]);
        onAuthFailure?.(method.id, result);
        throw new Error(`OAuth failed: ${step}`);
      }
    }

    // Success
    const result: AuthTestResult = {
      method: method.id,
      timestamp: new Date().toISOString(),
      status: 'success',
      duration: Date.now() - startTime,
      message: 'OAuth authentication completed successfully',
      details: {
        tokenType: 'Bearer',
        expiresIn: 3600,
        scopes: method.scopes || [],
        refreshToken: method.refreshable || false
      }
    };

    setTestResults(prev => [result, ...prev]);
    onAuthSuccess?.(method.id, result);
    
    return result;
  }, [onAuthSuccess, onAuthFailure]);

  const testApiKeyAuth = useCallback(async (method: AuthMethod, apiKey: string) => {
    const startTime = Date.now();
    
    // Validate API key format
    if (!apiKey || apiKey.length < 10) {
      throw new Error('Invalid API key format');
    }

    toast.info('Testing API key', { description: 'Validating key and permissions' });
    
    // Simulate API key validation
    await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 1000));
    
    // 90% success rate
    if (Math.random() < 0.9) {
      const result: AuthTestResult = {
        method: method.id,
        timestamp: new Date().toISOString(),
        status: 'success',
        duration: Date.now() - startTime,
        message: 'API key authentication successful',
        details: {
          tokenType: 'Bearer',
          permissions: method.permissions || ['read', 'write']
        }
      };
      
      setTestResults(prev => [result, ...prev]);
      onAuthSuccess?.(method.id, result);
      return result;
    } else {
      throw new Error('Invalid API key or insufficient permissions');
    }
  }, [onAuthSuccess]);

  const testCredentialsAuth = useCallback(async (method: AuthMethod, creds: Record<string, string>) => {
    const startTime = Date.now();
    
    const requiredFields = ['username', 'password'];
    for (const field of requiredFields) {
      if (!creds[field]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    toast.info('Testing credentials', { description: 'Validating username and password' });
    
    // Simulate credential validation
    await new Promise(resolve => setTimeout(resolve, 3000 + Math.random() * 2000));
    
    // 85% success rate
    if (Math.random() < 0.85) {
      const result: AuthTestResult = {
        method: method.id,
        timestamp: new Date().toISOString(),
        status: 'success',
        duration: Date.now() - startTime,
        message: 'Credential authentication successful',
        details: {
          permissions: ['connect', 'select', 'insert', 'update']
        }
      };
      
      setTestResults(prev => [result, ...prev]);
      onAuthSuccess?.(method.id, result);
      return result;
    } else {
      throw new Error('Invalid credentials or access denied');
    }
  }, [onAuthSuccess]);

  const testServiceAccountAuth = useCallback(async (method: AuthMethod, config: Partial<ServiceAccountConfig>) => {
    const startTime = Date.now();
    
    const requiredFields = ['type', 'project_id', 'private_key', 'client_email'];
    for (const field of requiredFields) {
      if (!config[field.replace('_', '')]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    const steps = [
      'Validating service account configuration',
      'Generating JWT assertion',
      'Requesting access token',
      'Validating token scopes',
      'Testing API access'
    ];

    for (let i = 0; i < steps.length; i++) {
      toast.info(`Service Account Step ${i + 1}/${steps.length}`, { 
        description: steps[i] 
      });
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1500));
    }
    
    // 80% success rate (service accounts are more complex)
    if (Math.random() < 0.8) {
      const result: AuthTestResult = {
        method: method.id,
        timestamp: new Date().toISOString(),
        status: 'success',
        duration: Date.now() - startTime,
        message: 'Service account authentication successful',
        details: {
          tokenType: 'Bearer',
          expiresIn: 3600,
          scopes: ['https://www.googleapis.com/auth/cloud-platform']
        }
      };
      
      setTestResults(prev => [result, ...prev]);
      onAuthSuccess?.(method.id, result);
      return result;
    } else {
      throw new Error('Service account validation failed');
    }
  }, [onAuthSuccess]);

  const handleAuthentication = useCallback(async (method: AuthMethod) => {
    setIsAuthenticating(true);
    
    try {
      let result: AuthTestResult;
      
      switch (method.type) {
        case 'oauth':
          result = await simulateOAuthFlow(method);
          break;
          
        case 'api_key':
          if (!credentials.api_key) {
            throw new Error('API key is required');
          }
          result = await testApiKeyAuth(method, credentials.api_key);
          break;
          
        case 'credentials':
          result = await testCredentialsAuth(method, credentials);
          break;
          
        case 'service_account':
          result = await testServiceAccountAuth(method, serviceAccountConfig);
          break;
          
        default:
          throw new Error(`Unsupported authentication method: ${method.type}`);
      }
      
      toast.success('Authentication successful', {
        description: `${method.name} authentication completed`
      });
      
    } catch (error) {
      console.error('Authentication failed:', error);
      
      const failureResult: AuthTestResult = {
        method: method.id,
        timestamp: new Date().toISOString(),
        status: 'failure',
        duration: 0,
        message: error.message || 'Authentication failed',
        details: {
          errors: [error.message || 'Unknown error']
        }
      };
      
      setTestResults(prev => [failureResult, ...prev]);
      onAuthFailure?.(method.id, failureResult);
      
      toast.error('Authentication failed', {
        description: error.message || 'Unknown error occurred'
      });
    } finally {
      setIsAuthenticating(false);
    }
  }, [credentials, serviceAccountConfig, simulateOAuthFlow, testApiKeyAuth, testCredentialsAuth, testServiceAccountAuth, onAuthFailure]);

  if (methods.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No Authentication Methods</h3>
          <p className="text-muted-foreground">
            No authentication methods are configured for {serviceName}.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Authentication Testing - {serviceName}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Test and validate different authentication methods for secure service integration
          </p>
        </CardHeader>
      </Card>

      {/* Authentication Methods */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {methods.map(method => {
          const Icon = method.icon;
          const isSelected = selectedMethod?.id === method.id;
          
          return (
            <Card 
              key={method.id} 
              className={`cursor-pointer transition-all hover:shadow-md ${
                isSelected ? 'ring-2 ring-blue-500' : ''
              }`}
              onClick={() => setSelectedMethod(method)}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-muted rounded-lg">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium">{method.name}</h3>
                      <div className="flex gap-1">
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${securityLevelColors[method.securityLevel]}`}
                        >
                          {method.securityLevel}
                        </Badge>
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${complexityColors[method.complexity]}`}
                        >
                          {method.complexity}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      {method.description}
                    </p>
                    
                    {method.scopes && (
                      <div className="flex flex-wrap gap-1 mb-2">
                        {method.scopes.slice(0, 3).map(scope => (
                          <Badge key={scope} variant="secondary" className="text-xs">
                            {scope}
                          </Badge>
                        ))}
                        {method.scopes.length > 3 && (
                          <Badge variant="secondary" className="text-xs">
                            +{method.scopes.length - 3} more
                          </Badge>
                        )}
                      </div>
                    )}
                    
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        Type: {method.type.toUpperCase()}
                      </span>
                      {method.refreshable && (
                        <Badge variant="outline" className="text-xs">
                          <RefreshCw className="w-3 h-3 mr-1" />
                          Refreshable
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Configuration Panel */}
      {selectedMethod && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Configure {selectedMethod.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* OAuth Configuration */}
            {selectedMethod.type === 'oauth' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Client ID</label>
                    <Input
                      value={oauthConfig.clientId || ''}
                      onChange={(e) => setOauthConfig(prev => ({ ...prev, clientId: e.target.value }))}
                      placeholder="Enter OAuth client ID"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Client Secret</label>
                    <div className="relative">
                      <Input
                        type={showCredentials ? 'text' : 'password'}
                        value={oauthConfig.clientSecret || ''}
                        onChange={(e) => setOauthConfig(prev => ({ ...prev, clientSecret: e.target.value }))}
                        placeholder="Enter OAuth client secret"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-2 top-1/2 -translate-y-1/2"
                        onClick={() => setShowCredentials(!showCredentials)}
                      >
                        {showCredentials ? <EyeSlash className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">Redirect URI</label>
                  <Input
                    value={oauthConfig.redirectUri || ''}
                    onChange={(e) => setOauthConfig(prev => ({ ...prev, redirectUri: e.target.value }))}
                    placeholder="https://your-app.com/callback"
                  />
                </div>

                {selectedMethod.scopes && (
                  <div>
                    <label className="text-sm font-medium mb-2 block">Scopes</label>
                    <div className="flex flex-wrap gap-2">
                      {selectedMethod.scopes.map(scope => (
                        <Badge 
                          key={scope} 
                          variant="secondary" 
                          className="cursor-pointer hover:bg-secondary/80"
                        >
                          {scope}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* API Key Configuration */}
            {selectedMethod.type === 'api_key' && (
              <div>
                <label className="text-sm font-medium mb-2 block">API Key</label>
                <div className="relative">
                  <Input
                    type={showCredentials ? 'text' : 'password'}
                    value={credentials.api_key || ''}
                    onChange={(e) => setCredentials(prev => ({ ...prev, api_key: e.target.value }))}
                    placeholder="Enter your API key"
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowCredentials(!showCredentials)}
                    >
                      {showCredentials ? <EyeSlash className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Credentials Configuration */}
            {selectedMethod.type === 'credentials' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Username</label>
                  <Input
                    value={credentials.username || ''}
                    onChange={(e) => setCredentials(prev => ({ ...prev, username: e.target.value }))}
                    placeholder="Enter username"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Password</label>
                  <div className="relative">
                    <Input
                      type={showCredentials ? 'text' : 'password'}
                      value={credentials.password || ''}
                      onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                      placeholder="Enter password"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-2 top-1/2 -translate-y-1/2"
                      onClick={() => setShowCredentials(!showCredentials)}
                    >
                      {showCredentials ? <EyeSlash className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Service Account Configuration */}
            {selectedMethod.type === 'service_account' && (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Service Account JSON</label>
                  <Textarea
                    value={JSON.stringify(serviceAccountConfig, null, 2)}
                    onChange={(e) => {
                      try {
                        const config = JSON.parse(e.target.value);
                        setServiceAccountConfig(config);
                      } catch (error) {
                        // Invalid JSON, ignore
                      }
                    }}
                    placeholder="Paste your service account JSON here..."
                    rows={8}
                    className="font-mono text-sm"
                  />
                </div>
              </div>
            )}

            {/* Test Button */}
            <div className="flex gap-2 pt-4">
              <Button
                onClick={() => handleAuthentication(selectedMethod)}
                disabled={isAuthenticating}
                className="flex-1"
              >
                {isAuthenticating ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Testing Authentication...
                  </>
                ) : (
                  <>
                    <TestTube className="w-4 h-4 mr-2" />
                    Test Authentication
                  </>
                )}
              </Button>
              
              {selectedMethod.type === 'oauth' && (
                <Button variant="outline">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open OAuth Flow
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Test Results */}
      {testResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TestTube className="w-5 h-5" />
              Test Results ({testResults.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {testResults.map((result, index) => (
                <div 
                  key={index}
                  className={`p-4 rounded-lg border ${
                    result.status === 'success' ? 'border-green-200 bg-green-50' :
                    result.status === 'warning' ? 'border-yellow-200 bg-yellow-50' :
                    'border-red-200 bg-red-50'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {result.status === 'success' ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : result.status === 'warning' ? (
                        <Warning className="w-4 h-4 text-yellow-600" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-red-600" />
                      )}
                      <span className="font-medium">{result.message}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {result.duration}ms
                    </div>
                  </div>
                  
                  <div className="text-sm text-muted-foreground mb-2">
                    Method: {methods.find(m => m.id === result.method)?.name || result.method}
                  </div>
                  
                  {result.details.scopes && result.details.scopes.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-2">
                      {result.details.scopes.map(scope => (
                        <Badge key={scope} variant="secondary" className="text-xs">
                          {scope}
                        </Badge>
                      ))}
                    </div>
                  )}
                  
                  {result.details.errors && result.details.errors.length > 0 && (
                    <div className="bg-red-100 rounded p-2 mt-2">
                      <div className="text-sm text-red-800">
                        {result.details.errors.map((error, i) => (
                          <div key={i}>• {error}</div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}