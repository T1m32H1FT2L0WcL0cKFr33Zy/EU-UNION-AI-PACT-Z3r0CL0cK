import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useRealAuth } from '../hooks/useRealAuth';
import { toast } from 'sonner';
import {
  Activity,
  CheckCircle,
  XCircle,
  Warning,
  Github,
  GoogleLogo,
  MicrosoftLogo,
  Key,
  Shield,
  CloudCheck,
  Lock,
  LinkBreak,
  LinkSimple,
  TestTube,
  User,
  EnvelopeSimple
} from '@phosphor-icons/react';

interface AuthService {
  id: string;
  name: string;
  icon: React.ReactNode;
  type: 'oauth' | 'api_key' | 'service_account';
  status: 'connected' | 'disconnected' | 'error' | 'testing';
  description: string;
  authUrl?: string;
  testEndpoint?: string;
  requiredScopes?: string[];
}

interface ServiceCredentials {
  [serviceId: string]: {
    accessToken?: string;
    refreshToken?: string;
    apiKey?: string;
    clientId?: string;
    clientSecret?: string;
    tokenType?: string;
    expiresAt?: number;
    scope?: string;
    username?: string;
    email?: string;
  };
}

export function RealAuthServices() {
  const { 
    credentials, 
    isAuthenticating, 
    generateOAuthUrl, 
    storeApiKey, 
    testAuthentication, 
    disconnect, 
    isConnected,
    getConnectionStatus 
  } = useRealAuth();
  
  const [testResults, setTestResults] = useState<Record<string, any>>({});
  const [isTestingAll, setIsTestingAll] = useState(false);

  const authServices: AuthService[] = [
    {
      id: 'github',
      name: 'GitHub',
      icon: <Github className="w-5 h-5" />,
      type: 'oauth',
      status: getConnectionStatus('github'),
      description: 'Access GitHub repositories, issues, and user data',
      authUrl: 'https://github.com/login/oauth/authorize',
      testEndpoint: 'https://api.github.com/user',
      requiredScopes: ['repo', 'user:email']
    },
    {
      id: 'google',
      name: 'Google Cloud',
      icon: <GoogleLogo className="w-5 h-5" />,
      type: 'oauth',
      status: getConnectionStatus('google'),
      description: 'Access Google Cloud Platform and Google APIs',
      authUrl: 'https://accounts.google.com/oauth2/v2/auth',
      testEndpoint: 'https://www.googleapis.com/oauth2/v1/userinfo',
      requiredScopes: ['email', 'profile', 'https://www.googleapis.com/auth/cloud-platform']
    },
    {
      id: 'microsoft',
      name: 'Microsoft/Azure',
      icon: <MicrosoftLogo className="w-5 h-5" />,
      type: 'oauth',
      status: getConnectionStatus('microsoft'),
      description: 'Access Microsoft Graph and Azure services',
      authUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
      testEndpoint: 'https://graph.microsoft.com/v1.0/me',
      requiredScopes: ['User.Read', 'Mail.Read']
    },
    {
      id: 'gitlab',
      name: 'GitLab',
      icon: <Shield className="w-5 h-5" />,
      type: 'oauth',
      status: getConnectionStatus('gitlab'),
      description: 'Access GitLab repositories and CI/CD pipelines',
      authUrl: 'https://gitlab.com/oauth/authorize',
      testEndpoint: 'https://gitlab.com/api/v4/user',
      requiredScopes: ['api', 'read_user']
    },
    {
      id: 'openai',
      name: 'OpenAI',
      icon: <Key className="w-5 h-5" />,
      type: 'api_key',
      status: getConnectionStatus('openai'),
      description: 'Access ChatGPT and GPT models',
      testEndpoint: 'https://api.openai.com/v1/models'
    },
    {
      id: 'anthropic',
      name: 'Anthropic Claude',
      icon: <CloudCheck className="w-5 h-5" />,
      type: 'api_key',
      status: getConnectionStatus('anthropic'),
      description: 'Access Claude AI models',
      testEndpoint: 'https://api.anthropic.com/v1/messages'
    },
    {
      id: 'supabase',
      name: 'Supabase',
      icon: <Shield className="w-5 h-5" />,
      type: 'api_key',
      status: getConnectionStatus('supabase'),
      description: 'Access Supabase database and auth services',
      testEndpoint: '/rest/v1/'
    },
    {
      id: 'figma',
      name: 'Figma',
      icon: <Lock className="w-5 h-5" />,
      type: 'oauth',
      status: getConnectionStatus('figma'),
      description: 'Access Figma designs and teams',
      authUrl: 'https://www.figma.com/oauth',
      testEndpoint: 'https://api.figma.com/v1/me',
      requiredScopes: ['file_read']
    }
  ];

  // OAuth Authentication Flow
  const initiateOAuth = async (service: AuthService) => {
    try {
      const authUrl = generateOAuthUrl(service.id);
      // In a real implementation, this would redirect to the OAuth provider
      // For demo purposes, we'll simulate the OAuth flow
      toast.info(`Redirecting to ${service.name} OAuth...`, {
        description: 'In production, this would open the OAuth provider'
      });
      
      // Simulate successful OAuth
      setTimeout(() => {
        const mockAuthData = {
          accessToken: `mock_token_${service.id}_${Date.now()}`,
          refreshToken: `refresh_${service.id}_${Date.now()}`,
          tokenType: 'Bearer',
          expiresAt: Date.now() + 3600000, // 1 hour
          scope: service.requiredScopes?.join(' ') || '',
          username: `user_${service.id}`,
          email: `user@${service.id}.com`
        };

        storeApiKey(service.id, '', mockAuthData);
      }, 1000);
    } catch (error) {
      toast.error(`Failed to connect to ${service.name}`, {
        description: 'OAuth authentication failed'
      });
    }
  };

  // Test Authentication
  const testAuthenticationWrapper = async (service: AuthService) => {
    try {
      const result = await testAuthentication(service.id);
      setTestResults(prev => ({
        ...prev,
        [service.id]: result
      }));
    } catch (error) {
      setTestResults(prev => ({
        ...prev,
        [service.id]: { success: false, error: 'Test failed' }
      }));
    }
  };

  // Test All Connections
  const testAllConnections = async () => {
    setIsTestingAll(true);
    const connectedServices = authServices.filter(service => 
      isConnected(service.id)
    );

    for (const service of connectedServices) {
      await testAuthenticationWrapper(service);
      // Add delay between tests
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    setIsTestingAll(false);
    toast.success(`Tested ${connectedServices.length} connections`, {
      description: 'Authentication test suite completed'
    });
  };

  // Disconnect Service
  const disconnectService = (serviceId: string) => {
    disconnect(serviceId);
    setTestResults(prev => {
      const updated = { ...prev };
      delete updated[serviceId];
      return updated;
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'bg-green-100 text-green-700';
      case 'disconnected': return 'bg-gray-100 text-gray-700';
      case 'error': return 'bg-red-100 text-red-700';
      case 'testing': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'disconnected': return <XCircle className="w-4 h-4 text-gray-600" />;
      case 'error': return <Warning className="w-4 h-4 text-red-600" />;
      case 'testing': return <Activity className="w-4 h-4 text-blue-600 animate-spin" />;
      default: return <XCircle className="w-4 h-4 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Real Authentication Services
            </div>
            <div className="flex gap-2">
              <Button
                onClick={testAllConnections}
                disabled={isTestingAll}
                size="sm"
                variant="outline"
              >
                {isTestingAll ? (
                  <>
                    <Activity className="w-4 h-4 mr-2 animate-spin" />
                    Testing...
                  </>
                ) : (
                  <>
                    <TestTube className="w-4 h-4 mr-2" />
                    Test All
                  </>
                )}
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
      </Card>

      {/* Service Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {authServices.map((service) => (
          <ServiceConnectionCard
            key={service.id}
            service={service}
            credentials={credentials[service.id]}
            testResult={testResults[service.id]}
            onConnect={() => {
              if (service.type === 'oauth') {
                initiateOAuth(service);
              }
            }}
            onTest={() => testAuthenticationWrapper(service)}
            onDisconnect={() => disconnectService(service.id)}
            onSaveApiKey={(apiKey, additionalData) => storeApiKey(service.id, apiKey, additionalData)}
          />
        ))}
      </div>

      {/* Connection Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Connection Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {authServices.filter(s => isConnected(s.id)).length}
              </div>
              <div className="text-sm text-muted-foreground">Connected Services</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {Object.keys(testResults).filter(id => testResults[id]?.success !== false).length}
              </div>
              <div className="text-sm text-muted-foreground">Verified Connections</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {authServices.length - authServices.filter(s => isConnected(s.id)).length}
              </div>
              <div className="text-sm text-muted-foreground">Available Services</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Individual Service Connection Card Component
function ServiceConnectionCard({
  service,
  credentials,
  testResult,
  onConnect,
  onTest,
  onDisconnect,
  onSaveApiKey
}: {
  service: AuthService;
  credentials?: any;
  testResult?: any;
  onConnect: () => void;
  onTest: () => void;
  onDisconnect: () => void;
  onSaveApiKey: (apiKey: string, additionalData?: any) => void;
}) {
  const [apiKey, setApiKey] = useState('');
  const [additionalFields, setAdditionalFields] = useState<Record<string, string>>({});
  const [showApiKeyDialog, setShowApiKeyDialog] = useState(false);

  const isServiceConnected = service.status === 'connected';

  const handleApiKeySave = () => {
    if (!apiKey.trim()) {
      toast.error('API key is required');
      return;
    }

    onSaveApiKey(apiKey, additionalFields);
    setShowApiKeyDialog(false);
    setApiKey('');
    setAdditionalFields({});
  };

  return (
    <Card className="relative">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {service.icon}
            <h3 className="font-semibold">{service.name}</h3>
          </div>
          <div className="flex items-center gap-2">
            {getStatusIcon(service.status)}
            <Badge className={getStatusColor(service.status)} variant="secondary">
              {service.status}
            </Badge>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">{service.description}</p>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {/* Connection Info */}
        {isServiceConnected && (
          <div className="p-2 bg-green-50 rounded-md">
            <div className="flex items-center gap-2 text-sm text-green-700">
              <CheckCircle className="w-4 h-4" />
              Connected
              {credentials?.username && (
                <span className="ml-auto font-mono">{credentials.username}</span>
              )}
            </div>
          </div>
        )}

        {/* Test Results */}
        {testResult && (
          <div className={`p-2 rounded-md ${testResult.success ? 'bg-green-50' : 'bg-red-50'}`}>
            <div className="text-sm">
              <div className={`font-medium ${testResult.success ? 'text-green-700' : 'text-red-700'}`}>
                Test {testResult.success ? 'Passed' : 'Failed'}
              </div>
              {testResult.error && (
                <div className="text-red-600 text-xs mt-1">{testResult.error}</div>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          {!isServiceConnected ? (
            <>
              {service.type === 'oauth' ? (
                <Button onClick={onConnect} size="sm" className="flex-1">
                  <LinkSimple className="w-4 h-4 mr-2" />
                  Connect
                </Button>
              ) : (
                <Dialog open={showApiKeyDialog} onOpenChange={setShowApiKeyDialog}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="flex-1">
                      <Key className="w-4 h-4 mr-2" />
                      Add API Key
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Connect to {service.name}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="apiKey">API Key</Label>
                        <Input
                          id="apiKey"
                          type="password"
                          value={apiKey}
                          onChange={(e) => setApiKey(e.target.value)}
                          placeholder="Enter your API key"
                        />
                      </div>
                      
                      {service.id === 'supabase' && (
                        <div>
                          <Label htmlFor="supabaseUrl">Supabase URL</Label>
                          <Input
                            id="supabaseUrl"
                            value={additionalFields.url || ''}
                            onChange={(e) => setAdditionalFields(prev => ({ ...prev, url: e.target.value }))}
                            placeholder="https://your-project.supabase.co"
                          />
                        </div>
                      )}
                      
                      <div className="flex gap-2">
                        <Button onClick={handleApiKeySave} className="flex-1">
                          Save
                        </Button>
                        <Button variant="outline" onClick={() => setShowApiKeyDialog(false)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </>
          ) : (
            <>
              <Button onClick={onTest} size="sm" variant="outline">
                <TestTube className="w-4 h-4 mr-2" />
                Test
              </Button>
              <Button onClick={onDisconnect} size="sm" variant="destructive">
                <LinkBreak className="w-4 h-4 mr-2" />
                Disconnect
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Helper function to get status icon
function getStatusIcon(status: string) {
  switch (status) {
    case 'connected': return <CheckCircle className="w-4 h-4 text-green-600" />;
    case 'disconnected': return <XCircle className="w-4 h-4 text-gray-600" />;
    case 'error': return <Warning className="w-4 h-4 text-red-600" />;
    case 'testing': return <Activity className="w-4 h-4 text-blue-600 animate-spin" />;
    default: return <XCircle className="w-4 h-4 text-gray-600" />;
  }
}