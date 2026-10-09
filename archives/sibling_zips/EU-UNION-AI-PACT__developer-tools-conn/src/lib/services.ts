import { ServiceConnector, ServiceTemplate, ServiceCategory } from './types';

export const SERVICE_TEMPLATES: ServiceTemplate[] = [
  // Development Tools
  {
    service: {
      id: 'github',
      name: 'GitHub',
      description: 'Connect to GitHub repositories and manage code',
      category: 'development',
      icon: '🐙',
      authType: 'oauth2',
      baseUrl: 'https://api.github.com',
      requiredScopes: ['repo', 'user'],
      isConnected: false,
      status: 'disconnected'
    },
    authInstructions: 'GitHub uses OAuth2. You\'ll be redirected to GitHub to authorize access.',
    setupSteps: [
      'Click Connect to GitHub',
      'Authorize the application on GitHub',
      'You\'ll be redirected back with access'
    ],
    testEndpoint: '/user'
  },
  {
    service: {
      id: 'gitlab',
      name: 'GitLab',
      description: 'Connect to GitLab projects and CI/CD pipelines',
      category: 'development',
      icon: '🦊',
      authType: 'oauth2',
      baseUrl: 'https://gitlab.com/api/v4',
      requiredScopes: ['api', 'read_user'],
      isConnected: false,
      status: 'disconnected'
    },
    authInstructions: 'GitLab uses OAuth2 or personal access tokens.',
    setupSteps: [
      'Choose OAuth2 or Personal Access Token',
      'If OAuth2, authorize on GitLab',
      'If token, create one in GitLab settings'
    ],
    testEndpoint: '/user'
  },
  {
    service: {
      id: 'docker',
      name: 'Docker Hub',
      description: 'Manage Docker images and repositories',
      category: 'development',
      icon: '🐳',
      authType: 'basic_auth',
      baseUrl: 'https://hub.docker.com/v2',
      isConnected: false,
      status: 'disconnected'
    },
    authInstructions: 'Use your Docker Hub username and password or access token.',
    setupSteps: [
      'Enter Docker Hub credentials',
      'Or create an access token',
      'Test connection'
    ]
  },

  // AI Services
  {
    service: {
      id: 'openai',
      name: 'OpenAI ChatGPT',
      description: 'Connect to OpenAI GPT models for AI capabilities',
      category: 'ai',
      icon: '🤖',
      authType: 'api_key',
      baseUrl: 'https://api.openai.com/v1',
      isConnected: false,
      status: 'disconnected'
    },
    authInstructions: 'Requires an OpenAI API key from your account dashboard.',
    setupSteps: [
      'Get API key from OpenAI dashboard',
      'Enter the key in the connector',
      'Test with a simple API call'
    ],
    testEndpoint: '/models'
  },
  {
    service: {
      id: 'anthropic',
      name: 'Anthropic Claude',
      description: 'Connect to Claude AI for advanced reasoning',
      category: 'ai',
      icon: '🧠',
      authType: 'api_key',
      baseUrl: 'https://api.anthropic.com',
      isConnected: false,
      status: 'disconnected'
    },
    authInstructions: 'Requires an Anthropic API key.',
    setupSteps: [
      'Get API key from Anthropic console',
      'Configure authentication',
      'Test connection'
    ]
  },
  {
    service: {
      id: 'gemini',
      name: 'Google Gemini',
      description: 'Connect to Google\'s Gemini AI models',
      category: 'ai',
      icon: '✨',
      authType: 'api_key',
      baseUrl: 'https://generativelanguage.googleapis.com/v1',
      isConnected: false,
      status: 'disconnected'
    },
    authInstructions: 'Uses Google Cloud API key or OAuth2.',
    setupSteps: [
      'Enable Gemini API in Google Cloud',
      'Create API key or OAuth credentials',
      'Test connection'
    ]
  },

  // Cloud Services
  {
    service: {
      id: 'gcp',
      name: 'Google Cloud',
      description: 'Connect to Google Cloud Platform services',
      category: 'cloud',
      icon: '☁️',
      authType: 'oauth2',
      baseUrl: 'https://cloud.google.com/api',
      isConnected: false,
      status: 'disconnected'
    },
    authInstructions: 'Uses service account keys or OAuth2.',
    setupSteps: [
      'Create service account in GCP',
      'Download service account key',
      'Or use OAuth2 flow'
    ]
  },

  // Communication
  {
    service: {
      id: 'outlook',
      name: 'Microsoft Outlook',
      description: 'Connect to Outlook email and calendar',
      category: 'communication',
      icon: '📧',
      authType: 'oauth2',
      baseUrl: 'https://graph.microsoft.com/v1.0',
      requiredScopes: ['Mail.Read', 'Calendar.Read'],
      isConnected: false,
      status: 'disconnected'
    },
    authInstructions: 'Uses Microsoft OAuth2 authentication.',
    setupSteps: [
      'Register app in Azure AD',
      'Configure OAuth2 settings',
      'Authorize access'
    ]
  },
  {
    service: {
      id: 'proton',
      name: 'ProtonMail',
      description: 'Connect to ProtonMail secure email',
      category: 'communication',
      icon: '🔒',
      authType: 'custom',
      baseUrl: 'https://mail.proton.me/api',
      isConnected: false,
      status: 'disconnected'
    },
    authInstructions: 'Uses ProtonMail Bridge or API access.',
    setupSteps: [
      'Set up ProtonMail Bridge',
      'Configure IMAP/SMTP settings',
      'Test connection'
    ]
  },

  // Design Tools
  {
    service: {
      id: 'figma',
      name: 'Figma',
      description: 'Connect to Figma for design collaboration',
      category: 'design',
      icon: '🎨',
      authType: 'api_key',
      baseUrl: 'https://api.figma.com/v1',
      isConnected: false,
      status: 'disconnected'
    },
    authInstructions: 'Requires a Figma personal access token.',
    setupSteps: [
      'Generate token in Figma settings',
      'Enter token in connector',
      'Test with file access'
    ],
    testEndpoint: '/me'
  },

  // Development Platforms
  {
    service: {
      id: 'lovable',
      name: 'Lovable',
      description: 'Connect to Lovable development platform',
      category: 'development',
      icon: '💖',
      authType: 'api_key',
      isConnected: false,
      status: 'disconnected'
    },
    authInstructions: 'Uses Lovable API key authentication.',
    setupSteps: [
      'Get API key from Lovable dashboard',
      'Configure authentication',
      'Test connection'
    ]
  },
  {
    service: {
      id: 'builder',
      name: 'Builder.io',
      description: 'Connect to Builder.io visual development',
      category: 'development',
      icon: '🏗️',
      authType: 'api_key',
      baseUrl: 'https://builder.io/api/v1',
      isConnected: false,
      status: 'disconnected'
    },
    authInstructions: 'Requires Builder.io private API key.',
    setupSteps: [
      'Get private key from Builder.io',
      'Configure space settings',
      'Test with content API'
    ]
  },

  // Database
  {
    service: {
      id: 'supabase',
      name: 'Supabase',
      description: 'Connect to Supabase backend services',
      category: 'database',
      icon: '⚡',
      authType: 'api_key',
      isConnected: false,
      status: 'disconnected'
    },
    authInstructions: 'Uses Supabase project URL and anon/service key.',
    setupSteps: [
      'Get project URL and keys from Supabase',
      'Configure authentication',
      'Test database connection'
    ]
  }
];

export const getServicesByCategory = (category: ServiceCategory): ServiceTemplate[] => {
  return SERVICE_TEMPLATES.filter(template => template.service.category === category);
};

export const getServiceById = (id: string): ServiceTemplate | undefined => {
  return SERVICE_TEMPLATES.find(template => template.service.id === id);
};

export const getAllCategories = (): ServiceCategory[] => {
  return Array.from(new Set(SERVICE_TEMPLATES.map(t => t.service.category)));
};