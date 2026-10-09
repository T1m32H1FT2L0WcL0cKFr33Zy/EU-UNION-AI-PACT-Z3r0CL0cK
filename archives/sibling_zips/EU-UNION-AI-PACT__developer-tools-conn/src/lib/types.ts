export interface ServiceConnector {
  id: string;
  name: string;
  description: string;
  category: ServiceCategory;
  icon: string;
  authType: AuthType;
  baseUrl?: string;
  requiredScopes?: string[];
  isConnected: boolean;
  status: ConnectionStatus;
  lastConnected?: Date;
  config?: Record<string, any>;
}

export type ServiceCategory = 
  | 'development' 
  | 'ai' 
  | 'cloud' 
  | 'communication' 
  | 'design' 
  | 'productivity' 
  | 'database'
  | 'other';

export type AuthType = 
  | 'oauth2' 
  | 'api_key' 
  | 'basic_auth' 
  | 'bearer_token'
  | 'custom';

export type ConnectionStatus = 
  | 'connected' 
  | 'connecting' 
  | 'disconnected' 
  | 'error' 
  | 'expired';

export interface ConnectionResult {
  success: boolean;
  message: string;
  data?: any;
  error?: string;
}

export interface ServiceTemplate {
  service: ServiceConnector;
  authInstructions: string;
  setupSteps: string[];
  testEndpoint?: string;
}