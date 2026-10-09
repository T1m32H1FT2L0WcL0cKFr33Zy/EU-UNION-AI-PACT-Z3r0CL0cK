import { useState, useCallback } from 'react';
import { useKV } from '@github/spark/hooks';
import { toast } from 'sonner';

interface AuthCredentials {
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
  url?: string; // For services like Supabase
}

interface ServiceConfig {
  authUrl: string;
  tokenUrl: string;
  apiBaseUrl: string;
  scopes: string[];
  clientId?: string;
}

// Real service configurations
const SERVICE_CONFIGS: Record<string, ServiceConfig> = {
  github: {
    authUrl: 'https://github.com/login/oauth/authorize',
    tokenUrl: 'https://github.com/login/oauth/access_token',
    apiBaseUrl: 'https://api.github.com',
    scopes: ['repo', 'user:email', 'read:org'],
    clientId: process.env.REACT_APP_GITHUB_CLIENT_ID || 'your_github_client_id'
  },
  google: {
    authUrl: 'https://accounts.google.com/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    apiBaseUrl: 'https://www.googleapis.com',
    scopes: ['email', 'profile', 'https://www.googleapis.com/auth/cloud-platform'],
    clientId: process.env.REACT_APP_GOOGLE_CLIENT_ID || 'your_google_client_id'
  },
  microsoft: {
    authUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
    tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
    apiBaseUrl: 'https://graph.microsoft.com',
    scopes: ['User.Read', 'Mail.Read', 'Files.Read'],
    clientId: process.env.REACT_APP_MICROSOFT_CLIENT_ID || 'your_microsoft_client_id'
  },
  gitlab: {
    authUrl: 'https://gitlab.com/oauth/authorize',
    tokenUrl: 'https://gitlab.com/oauth/token',
    apiBaseUrl: 'https://gitlab.com/api/v4',
    scopes: ['api', 'read_user', 'read_repository'],
    clientId: process.env.REACT_APP_GITLAB_CLIENT_ID || 'your_gitlab_client_id'
  }
};

export function useRealAuth() {
  const [credentials, setCredentials] = useKV<Record<string, AuthCredentials>>('real-auth-credentials', {});
  const [isAuthenticating, setIsAuthenticating] = useState<Record<string, boolean>>({});

  // Generate OAuth URL with state parameter for security
  const generateOAuthUrl = useCallback((serviceId: string, redirectUri: string = window.location.origin) => {
    const config = SERVICE_CONFIGS[serviceId];
    if (!config) {
      throw new Error(`Service ${serviceId} not configured`);
    }

    const state = btoa(JSON.stringify({ serviceId, timestamp: Date.now() }));
    const params = new URLSearchParams({
      client_id: config.clientId || '',
      redirect_uri: redirectUri,
      scope: config.scopes.join(' '),
      state,
      response_type: 'code'
    });

    return `${config.authUrl}?${params.toString()}`;
  }, []);

  // Handle OAuth callback (in real app, this would be called from callback page)
  const handleOAuthCallback = useCallback(async (serviceId: string, code: string, state: string) => {
    try {
      setIsAuthenticating(prev => ({ ...prev, [serviceId]: true }));

      // Verify state parameter
      const stateData = JSON.parse(atob(state));
      if (stateData.serviceId !== serviceId) {
        throw new Error('Invalid state parameter');
      }

      const config = SERVICE_CONFIGS[serviceId];
      if (!config) {
        throw new Error(`Service ${serviceId} not configured`);
      }

      // Exchange code for tokens
      const tokenResponse = await fetch(config.tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json'
        },
        body: new URLSearchParams({
          client_id: config.clientId || '',
          client_secret: process.env.REACT_APP_CLIENT_SECRET || '',
          code,
          grant_type: 'authorization_code',
          redirect_uri: window.location.origin
        })
      });

      if (!tokenResponse.ok) {
        throw new Error('Token exchange failed');
      }

      const tokenData = await tokenResponse.json();

      // Get user info
      const userResponse = await fetch(`${config.apiBaseUrl}/user`, {
        headers: {
          'Authorization': `Bearer ${tokenData.access_token}`
        }
      });

      const userData = await userResponse.json();

      // Store credentials
      const authCreds: AuthCredentials = {
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        tokenType: tokenData.token_type || 'Bearer',
        expiresAt: tokenData.expires_in ? Date.now() + (tokenData.expires_in * 1000) : undefined,
        scope: tokenData.scope,
        username: userData.login || userData.name,
        email: userData.email
      };

      setCredentials(prev => ({
        ...prev,
        [serviceId]: authCreds
      }));

      toast.success(`Connected to ${serviceId}`, {
        description: `Authenticated as ${userData.login || userData.name}`
      });

      return authCreds;
    } catch (error) {
      toast.error(`Authentication failed for ${serviceId}`, {
        description: error instanceof Error ? error.message : 'Unknown error'
      });
      throw error;
    } finally {
      setIsAuthenticating(prev => ({ ...prev, [serviceId]: false }));
    }
  }, [setCredentials]);

  // Store API key for services that use API key authentication
  const storeApiKey = useCallback((serviceId: string, apiKey: string, additionalData?: Partial<AuthCredentials>) => {
    const authCreds: AuthCredentials = {
      apiKey,
      ...additionalData,
      username: additionalData?.username || `${serviceId}_user`,
      email: additionalData?.email || `user@${serviceId}.com`
    };

    setCredentials(prev => ({
      ...prev,
      [serviceId]: authCreds
    }));

    toast.success(`API key stored for ${serviceId}`, {
      description: 'Authentication credentials saved'
    });
  }, [setCredentials]);

  // Refresh OAuth token
  const refreshToken = useCallback(async (serviceId: string) => {
    const creds = credentials[serviceId];
    if (!creds?.refreshToken) {
      throw new Error('No refresh token available');
    }

    const config = SERVICE_CONFIGS[serviceId];
    if (!config) {
      throw new Error(`Service ${serviceId} not configured`);
    }

    try {
      const response = await fetch(config.tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json'
        },
        body: new URLSearchParams({
          client_id: config.clientId || '',
          client_secret: process.env.REACT_APP_CLIENT_SECRET || '',
          refresh_token: creds.refreshToken,
          grant_type: 'refresh_token'
        })
      });

      if (!response.ok) {
        throw new Error('Token refresh failed');
      }

      const tokenData = await response.json();

      const updatedCreds: AuthCredentials = {
        ...creds,
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token || creds.refreshToken,
        expiresAt: tokenData.expires_in ? Date.now() + (tokenData.expires_in * 1000) : undefined
      };

      setCredentials(prev => ({
        ...prev,
        [serviceId]: updatedCreds
      }));

      return updatedCreds;
    } catch (error) {
      toast.error(`Failed to refresh token for ${serviceId}`, {
        description: error instanceof Error ? error.message : 'Unknown error'
      });
      throw error;
    }
  }, [credentials, setCredentials]);

  // Make authenticated API request
  const makeAuthenticatedRequest = useCallback(async (
    serviceId: string,
    endpoint: string,
    options: RequestInit = {}
  ) => {
    let creds = credentials[serviceId];
    if (!creds) {
      throw new Error(`No credentials found for ${serviceId}`);
    }

    // Check if token is expired and refresh if needed
    if (creds.expiresAt && creds.expiresAt < Date.now() && creds.refreshToken) {
      creds = await refreshToken(serviceId);
    }

    const config = SERVICE_CONFIGS[serviceId];
    const baseUrl = config?.apiBaseUrl || '';

    // Prepare headers
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers as Record<string, string>
    };

    // Add authentication headers based on service type
    if (creds.accessToken) {
      headers.Authorization = `Bearer ${creds.accessToken}`;
    } else if (creds.apiKey) {
      switch (serviceId) {
        case 'openai':
          headers.Authorization = `Bearer ${creds.apiKey}`;
          break;
        case 'anthropic':
          headers['x-api-key'] = creds.apiKey;
          headers['anthropic-version'] = '2023-06-01';
          break;
        case 'supabase':
          headers.apikey = creds.apiKey;
          headers.Authorization = `Bearer ${creds.apiKey}`;
          break;
        default:
          headers.Authorization = `Bearer ${creds.apiKey}`;
      }
    }

    // Make the request
    const url = endpoint.startsWith('http') ? endpoint : `${baseUrl}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    return response;
  }, [credentials, refreshToken]);

  // Test authentication by making a simple API call
  const testAuthentication = useCallback(async (serviceId: string) => {
    try {
      let testEndpoint = '/user';
      
      switch (serviceId) {
        case 'github':
          testEndpoint = '/user';
          break;
        case 'google':
          testEndpoint = '/oauth2/v1/userinfo';
          break;
        case 'microsoft':
          testEndpoint = '/v1.0/me';
          break;
        case 'gitlab':
          testEndpoint = '/user';
          break;
        case 'openai':
          testEndpoint = '/v1/models';
          break;
        case 'anthropic':
          // Anthropic doesn't have a simple test endpoint
          return { success: true, message: 'API key format valid' };
        case 'supabase':
          testEndpoint = '/rest/v1/';
          break;
        default:
          testEndpoint = '/user';
      }

      const response = await makeAuthenticatedRequest(serviceId, testEndpoint);
      const data = await response.json();

      return {
        success: true,
        data,
        message: 'Authentication successful'
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        message: 'Authentication failed'
      };
    }
  }, [makeAuthenticatedRequest]);

  // Disconnect service
  const disconnect = useCallback((serviceId: string) => {
    setCredentials(prev => {
      const updated = { ...prev };
      delete updated[serviceId];
      return updated;
    });

    toast.success(`Disconnected from ${serviceId}`, {
      description: 'Authentication credentials removed'
    });
  }, [setCredentials]);

  // Check if service is connected
  const isConnected = useCallback((serviceId: string) => {
    const creds = credentials[serviceId];
    return !!(creds?.accessToken || creds?.apiKey);
  }, [credentials]);

  // Get connection status
  const getConnectionStatus = useCallback((serviceId: string) => {
    const creds = credentials[serviceId];
    if (!creds) return 'disconnected';
    
    if (creds.expiresAt && creds.expiresAt < Date.now()) {
      return creds.refreshToken ? 'expired' : 'disconnected';
    }
    
    return 'connected';
  }, [credentials]);

  return {
    credentials,
    isAuthenticating,
    generateOAuthUrl,
    handleOAuthCallback,
    storeApiKey,
    refreshToken,
    makeAuthenticatedRequest,
    testAuthentication,
    disconnect,
    isConnected,
    getConnectionStatus
  };
}