import { useKV } from '@github/spark/hooks';
import { ServiceConnector, ConnectionResult, AuthType } from '../lib/types';
import { toast } from 'sonner';

export const useConnector = () => {
  const [connections, setConnections] = useKV<ServiceConnector[]>('service-connections', []);
  const [credentials, setCredentials] = useKV<Record<string, any>>('service-credentials', {});

  const updateConnectionStatus = (serviceId: string, status: ServiceConnector['status']) => {
    setConnections(current => 
      current.map(conn => 
        conn.id === serviceId 
          ? { ...conn, status, lastConnected: status === 'connected' ? new Date() : conn.lastConnected }
          : conn
      )
    );
  };

  const addConnection = (service: ServiceConnector) => {
    setConnections(current => {
      const existing = current.find(c => c.id === service.id);
      if (existing) {
        return current.map(c => c.id === service.id ? service : c);
      }
      return [...current, service];
    });
  };

  const removeConnection = (serviceId: string) => {
    setConnections(current => current.filter(c => c.id !== serviceId));
    setCredentials(current => {
      const updated = { ...current };
      delete updated[serviceId];
      return updated;
    });
  };

  const storeCredentials = (serviceId: string, creds: any) => {
    setCredentials(current => ({
      ...current,
      [serviceId]: creds
    }));
  };

  const getCredentials = (serviceId: string) => {
    return credentials[serviceId];
  };

  const testConnection = async (serviceId: string): Promise<ConnectionResult> => {
    const connection = connections.find(c => c.id === serviceId);
    if (!connection) {
      return { success: false, message: 'Connection not found' };
    }

    updateConnectionStatus(serviceId, 'connecting');

    try {
      const creds = getCredentials(serviceId);
      if (!creds) {
        throw new Error('No credentials found');
      }

      // Simulate API test based on auth type
      const result = await performTestRequest(connection, creds);
      
      if (result.success) {
        updateConnectionStatus(serviceId, 'connected');
        toast.success(`Connected to ${connection.name}`);
      } else {
        updateConnectionStatus(serviceId, 'error');
        toast.error(`Failed to connect to ${connection.name}: ${result.message}`);
      }

      return result;
    } catch (error) {
      updateConnectionStatus(serviceId, 'error');
      const message = error instanceof Error ? error.message : 'Unknown error';
      toast.error(`Connection failed: ${message}`);
      return { success: false, message, error: message };
    }
  };

  const performTestRequest = async (connection: ServiceConnector, creds: any): Promise<ConnectionResult> => {
    // This is a mock implementation - in a real app, you'd make actual API calls
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
    
    // Simulate success/failure based on service type
    const shouldSucceed = Math.random() > 0.2; // 80% success rate for demo
    
    if (shouldSucceed) {
      return {
        success: true,
        message: `Successfully connected to ${connection.name}`,
        data: { status: 'active', user: 'demo-user' }
      };
    } else {
      return {
        success: false,
        message: 'Invalid credentials or service unavailable'
      };
    }
  };

  const authenticateService = async (serviceId: string, authData: any): Promise<ConnectionResult> => {
    const connection = connections.find(c => c.id === serviceId);
    if (!connection) {
      return { success: false, message: 'Service not found' };
    }

    updateConnectionStatus(serviceId, 'connecting');

    try {
      // Store credentials securely
      storeCredentials(serviceId, authData);
      
      // Test the connection
      const testResult = await testConnection(serviceId);
      return testResult;
    } catch (error) {
      updateConnectionStatus(serviceId, 'error');
      const message = error instanceof Error ? error.message : 'Authentication failed';
      return { success: false, message };
    }
  };

  const initiateOAuth = (service: ServiceConnector) => {
    // This would typically redirect to the OAuth provider
    // For demo purposes, we'll simulate the flow
    toast.info(`Redirecting to ${service.name} for authentication...`);
    
    // Simulate OAuth flow
    setTimeout(() => {
      const mockAuthData = {
        access_token: `mock_token_${service.id}_${Date.now()}`,
        refresh_token: `mock_refresh_${service.id}`,
        expires_at: Date.now() + 3600000 // 1 hour
      };
      
      authenticateService(service.id, mockAuthData);
    }, 2000);
  };

  const makeRequest = async (serviceId: string, endpoint: string, options: RequestInit = {}): Promise<any> => {
    const connection = connections.find(c => c.id === serviceId);
    const creds = getCredentials(serviceId);
    
    if (!connection || !creds) {
      throw new Error('Service not connected');
    }

    if (connection.status !== 'connected') {
      throw new Error('Service not available');
    }

    // Build the full URL
    const url = connection.baseUrl ? `${connection.baseUrl}${endpoint}` : endpoint;
    
    // Add authentication headers based on auth type
    const headers = { ...options.headers };
    
    switch (connection.authType) {
      case 'api_key':
        headers['Authorization'] = `Bearer ${creds.api_key || creds.access_token}`;
        break;
      case 'bearer_token':
        headers['Authorization'] = `Bearer ${creds.token}`;
        break;
      case 'oauth2':
        headers['Authorization'] = `Bearer ${creds.access_token}`;
        break;
      case 'basic_auth':
        const encoded = btoa(`${creds.username}:${creds.password}`);
        headers['Authorization'] = `Basic ${encoded}`;
        break;
    }

    // Make the request (simulated for demo)
    console.log(`Making request to ${url} with auth type ${connection.authType}`);
    
    // Return mock data for demo
    return {
      success: true,
      data: { message: `Mock response from ${connection.name}`, endpoint, timestamp: new Date() }
    };
  };

  return {
    connections,
    addConnection,
    removeConnection,
    testConnection,
    authenticateService,
    initiateOAuth,
    makeRequest,
    updateConnectionStatus
  };
};