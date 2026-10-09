import React, { useState, useCallback, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { motion, AnimatePresence } from 'framer-motion';
import { ComprehensiveTestSuite } from './ComprehensiveTestSuite';
import { AuthenticationTester } from './AuthenticationTester';
import { HPCResourceMonitor } from './HPCResourceMonitor';
import { HPCConnectorTestSuite } from './HPCConnectorTestSuite';
import {
  Database,
  Cloud,
  FileSpreadsheet,
  Smartphone,
  Code,
  Monitor,
  Server,
  Lock,
  CheckCircle,
  AlertCircle,
  Settings,
  Zap,
  Globe,
  Shield,
  Activity,
  Users,
  TestTube,
  Play,
  Pause,
  Warning,
  Info,
  Lightning,
  CircuitBoard,
  CloudCheck,
  X,
  Gear,
  CaretDown,
  CaretRight,
  Clock,
  Spinner,
  ArrowRight,
  Eye,
  ChartBar
} from '@phosphor-icons/react';
import { useKV } from '@github/spark/hooks';

// Types
interface Service {
  id: string;
  name: string;
  category: 'databases' | 'cloud' | 'productivity' | 'development' | 'communication' | 'ai' | 'hpc';
  icon: React.ComponentType<any>;
  color: string;
  description: string;
  authType: 'oauth' | 'api_key' | 'credentials' | 'token';
  status?: 'connected' | 'disconnected' | 'error';
  features: string[];
  requiresCredentials?: string[];
  documentation?: string;
  endpoint?: string;
  testEndpoint?: string;
  connectionSteps?: string[];
}

interface ConnectionTest {
  serviceId: string;
  isRunning: boolean;
  progress: number;
  currentStep: string;
  results: TestResult[];
}

interface TestResult {
  step: string;
  status: 'success' | 'error' | 'warning';
  message: string;
  timestamp: string;
  details?: any;
}

interface Connection {
  status: 'connected' | 'disconnected' | 'error';
  authType: string;
  connectedAt: string;
  credentials?: any;
  lastTested?: string;
  testResults?: TestResult[];
}

// Service definitions
const services: Service[] = [
  // Database Services
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    category: 'databases',
    icon: Database,
    color: 'text-blue-600',
    description: 'Open-source relational database',
    authType: 'credentials',
    features: ['ACID compliance', 'JSON support', 'Full-text search', 'Extensible'],
    requiresCredentials: ['host', 'port', 'database', 'username', 'password'],
    documentation: 'https://www.postgresql.org/docs/',
    endpoint: 'postgresql://localhost:5432',
    testEndpoint: '/api/test/postgresql',
    connectionSteps: ['Connect to database server', 'Authenticate user', 'Test query execution', 'Verify permissions']
  },
  {
    id: 'mongodb',
    name: 'MongoDB',
    category: 'databases',
    icon: Database,
    color: 'text-green-600',
    description: 'NoSQL document database',
    authType: 'credentials',
    features: ['Document storage', 'Horizontal scaling', 'Rich queries', 'GridFS'],
    requiresCredentials: ['connection_string', 'database', 'username', 'password'],
    documentation: 'https://docs.mongodb.com/',
    endpoint: 'mongodb://localhost:27017',
    testEndpoint: '/api/test/mongodb'
  },
  {
    id: 'redis',
    name: 'Redis',
    category: 'databases',
    icon: Database,
    color: 'text-red-600',
    description: 'In-memory data structure store',
    authType: 'credentials',
    features: ['Key-value store', 'Pub/Sub', 'Caching', 'Real-time analytics'],
    requiresCredentials: ['host', 'port', 'password'],
    documentation: 'https://redis.io/documentation',
    endpoint: 'redis://localhost:6379'
  },
  {
    id: 'mysql',
    name: 'MySQL',
    category: 'databases',
    icon: Database,
    color: 'text-orange-600',
    description: 'Popular relational database',
    authType: 'credentials',
    features: ['ACID compliance', 'Replication', 'Partitioning', 'Full-text indexing'],
    requiresCredentials: ['host', 'port', 'database', 'username', 'password'],
    documentation: 'https://dev.mysql.com/doc/'
  },
  {
    id: 'supabase',
    name: 'Supabase',
    category: 'databases',
    icon: Database,
    color: 'text-emerald-600',
    description: 'Open source Firebase alternative',
    authType: 'api_key',
    features: ['PostgreSQL database', 'Real-time subscriptions', 'Authentication', 'Storage'],
    requiresCredentials: ['project_url', 'anon_key', 'service_role_key'],
    documentation: 'https://supabase.com/docs'
  },

  // Cloud Services
  {
    id: 'aws',
    name: 'AWS',
    category: 'cloud',
    icon: Cloud,
    color: 'text-orange-500',
    description: 'Amazon Web Services cloud platform',
    authType: 'credentials',
    features: ['EC2', 'S3', 'Lambda', 'RDS', 'VPC', 'CloudFormation'],
    requiresCredentials: ['access_key_id', 'secret_access_key', 'region'],
    documentation: 'https://docs.aws.amazon.com/'
  },
  {
    id: 'gcp',
    name: 'Google Cloud',
    category: 'cloud',
    icon: Cloud,
    color: 'text-blue-500',
    description: 'Google Cloud Platform services',
    authType: 'credentials',
    features: ['Compute Engine', 'Cloud Storage', 'BigQuery', 'Kubernetes Engine'],
    requiresCredentials: ['project_id', 'service_account_key'],
    documentation: 'https://cloud.google.com/docs'
  },
  {
    id: 'azure',
    name: 'Microsoft Azure',
    category: 'cloud',
    icon: Cloud,
    color: 'text-blue-600',
    description: 'Microsoft cloud computing platform',
    authType: 'credentials',
    features: ['Virtual Machines', 'App Service', 'SQL Database', 'Active Directory'],
    requiresCredentials: ['tenant_id', 'client_id', 'client_secret', 'subscription_id'],
    documentation: 'https://docs.microsoft.com/azure/'
  },
  {
    id: 'digitalocean',
    name: 'DigitalOcean',
    category: 'cloud',
    icon: Cloud,
    color: 'text-blue-400',
    description: 'Developer-friendly cloud platform',
    authType: 'api_key',
    features: ['Droplets', 'Kubernetes', 'App Platform', 'Spaces'],
    requiresCredentials: ['api_token'],
    documentation: 'https://docs.digitalocean.com/'
  },

  // Productivity Services
  {
    id: 'notion',
    name: 'Notion',
    category: 'productivity',
    icon: FileSpreadsheet,
    color: 'text-gray-800',
    description: 'All-in-one workspace',
    authType: 'oauth',
    features: ['Notes', 'Databases', 'Wiki', 'Project management'],
    documentation: 'https://developers.notion.com/'
  },
  {
    id: 'airtable',
    name: 'Airtable',
    category: 'productivity',
    icon: FileSpreadsheet,
    color: 'text-yellow-600',
    description: 'Spreadsheet-database hybrid',
    authType: 'api_key',
    features: ['Flexible database', 'Rich field types', 'Automation', 'API access'],
    requiresCredentials: ['api_key', 'base_id'],
    documentation: 'https://airtable.com/developers/web/api'
  },
  {
    id: 'trello',
    name: 'Trello',
    category: 'productivity',
    icon: Monitor,
    color: 'text-blue-500',
    description: 'Visual project management',
    authType: 'oauth',
    features: ['Kanban boards', 'Cards', 'Checklists', 'Power-Ups'],
    documentation: 'https://developer.atlassian.com/cloud/trello/'
  },
  {
    id: 'asana',
    name: 'Asana',
    category: 'productivity',
    icon: Users,
    color: 'text-pink-500',
    description: 'Team collaboration and project management',
    authType: 'oauth',
    features: ['Tasks', 'Projects', 'Teams', 'Goals'],
    documentation: 'https://developers.asana.com/docs'
  },
  {
    id: 'outlook',
    name: 'Microsoft Outlook',
    category: 'productivity',
    icon: FileSpreadsheet,
    color: 'text-blue-600',
    description: 'Email and calendar service',
    authType: 'oauth',
    features: ['Email management', 'Calendar', 'Contacts', 'Tasks'],
    documentation: 'https://docs.microsoft.com/en-us/graph/api/resources/mail-api-overview'
  },
  {
    id: 'proton',
    name: 'Proton Mail',
    category: 'productivity',
    icon: Shield,
    color: 'text-purple-600',
    description: 'Secure email service',
    authType: 'credentials',
    features: ['End-to-end encryption', 'Zero-access architecture', 'Anonymous email'],
    requiresCredentials: ['username', 'password', 'bridge_password'],
    documentation: 'https://protonmail.com/bridge'
  },

  // Development Services
  {
    id: 'github',
    name: 'GitHub',
    category: 'development',
    icon: Code,
    color: 'text-gray-800',
    description: 'Git repository hosting service',
    authType: 'oauth',
    features: ['Git hosting', 'Issue tracking', 'Pull requests', 'Actions'],
    documentation: 'https://docs.github.com/en/rest'
  },
  {
    id: 'gitlab',
    name: 'GitLab',
    category: 'development',
    icon: Code,
    color: 'text-orange-500',
    description: 'DevOps platform with Git repository management',
    authType: 'oauth',
    features: ['Git hosting', 'CI/CD', 'Issue tracking', 'Container registry'],
    documentation: 'https://docs.gitlab.com/ee/api/'
  },
  {
    id: 'docker',
    name: 'Docker Hub',
    category: 'development',
    icon: Server,
    color: 'text-blue-500',
    description: 'Container image registry',
    authType: 'credentials',
    features: ['Container images', 'Automated builds', 'Webhooks', 'Teams'],
    requiresCredentials: ['username', 'password'],
    documentation: 'https://docs.docker.com/docker-hub/api/latest/'
  },
  {
    id: 'vercel',
    name: 'Vercel',
    category: 'development',
    icon: Lightning,
    color: 'text-black',
    description: 'Frontend deployment platform',
    authType: 'api_key',
    features: ['Static site hosting', 'Serverless functions', 'Edge network', 'Analytics'],
    requiresCredentials: ['api_token'],
    documentation: 'https://vercel.com/docs/rest-api'
  },
  {
    id: 'netlify',
    name: 'Netlify',
    category: 'development',
    icon: Globe,
    color: 'text-teal-500',
    description: 'Web development platform',
    authType: 'oauth',
    features: ['Static hosting', 'Serverless functions', 'Form handling', 'Identity'],
    documentation: 'https://docs.netlify.com/api/get-started/'
  },
  {
    id: 'heroku',
    name: 'Heroku',
    category: 'development',
    icon: CloudCheck,
    color: 'text-purple-600',
    description: 'Cloud application platform',
    authType: 'api_key',
    features: ['App hosting', 'Add-ons', 'Pipelines', 'Metrics'],
    requiresCredentials: ['api_key'],
    documentation: 'https://devcenter.heroku.com/articles/platform-api-reference'
  },
  {
    id: 'figma',
    name: 'Figma',
    category: 'development',
    icon: Monitor,
    color: 'text-pink-500',
    description: 'Collaborative design tool',
    authType: 'oauth',
    features: ['Design collaboration', 'Prototyping', 'Developer handoff', 'Design systems'],
    documentation: 'https://www.figma.com/developers/api'
  },
  {
    id: 'builderio',
    name: 'Builder.io',
    category: 'development',
    icon: Monitor,
    color: 'text-blue-600',
    description: 'Visual development platform',
    authType: 'api_key',
    features: ['Visual editing', 'A/B testing', 'Personalization', 'CMS'],
    requiresCredentials: ['api_key', 'space_id'],
    documentation: 'https://www.builder.io/c/docs/developers'
  },

  // Communication Services
  {
    id: 'slack',
    name: 'Slack',
    category: 'communication',
    icon: Users,
    color: 'text-purple-600',
    description: 'Team communication platform',
    authType: 'oauth',
    features: ['Channels', 'Direct messaging', 'Apps', 'Workflows'],
    documentation: 'https://api.slack.com/'
  },
  {
    id: 'discord',
    name: 'Discord',
    category: 'communication',
    icon: Users,
    color: 'text-indigo-600',
    description: 'Voice, video and text communication',
    authType: 'oauth',
    features: ['Voice channels', 'Text chat', 'Screen sharing', 'Bots'],
    documentation: 'https://discord.com/developers/docs'
  },
  {
    id: 'telegram',
    name: 'Telegram',
    category: 'communication',
    icon: Smartphone,
    color: 'text-blue-500',
    description: 'Cloud-based messaging app',
    authType: 'api_key',
    features: ['Bots API', 'Channels', 'Groups', 'File sharing'],
    requiresCredentials: ['bot_token'],
    documentation: 'https://core.telegram.org/bots/api'
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Business',
    category: 'communication',
    icon: Smartphone,
    color: 'text-green-500',
    description: 'Business messaging platform',
    authType: 'api_key',
    features: ['Business messaging', 'Templates', 'Media messages', 'Webhooks'],
    requiresCredentials: ['phone_number_id', 'access_token'],
    documentation: 'https://developers.facebook.com/docs/whatsapp'
  },

  // AI Services
  {
    id: 'openai',
    name: 'OpenAI',
    category: 'ai',
    icon: Lightning,
    color: 'text-green-600',
    description: 'GPT and AI models API',
    authType: 'api_key',
    features: ['GPT models', 'DALL-E', 'Whisper', 'Embeddings'],
    requiresCredentials: ['api_key'],
    documentation: 'https://platform.openai.com/docs'
  },
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    category: 'ai',
    icon: Lightning,
    color: 'text-orange-500',
    description: 'Claude AI assistant API',
    authType: 'api_key',
    features: ['Constitutional AI', 'Long context', 'Code generation', 'Analysis'],
    requiresCredentials: ['api_key'],
    documentation: 'https://docs.anthropic.com/'
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    category: 'ai',
    icon: Lightning,
    color: 'text-blue-500',
    description: 'Google\'s AI model API',
    authType: 'api_key',
    features: ['Multimodal AI', 'Code generation', 'Reasoning', 'Creative tasks'],
    requiresCredentials: ['api_key'],
    documentation: 'https://ai.google.dev/docs'
  },
  {
    id: 'huggingface',
    name: 'Hugging Face',
    category: 'ai',
    icon: Lightning,
    color: 'text-yellow-500',
    description: 'ML model hub and API',
    authType: 'api_key',
    features: ['Model hosting', 'Inference API', 'Datasets', 'Spaces'],
    requiresCredentials: ['api_token'],
    documentation: 'https://huggingface.co/docs/api-inference/index'
  },
  {
    id: 'replicate',
    name: 'Replicate',
    category: 'ai',
    icon: Lightning,
    color: 'text-purple-500',
    description: 'Run AI models in the cloud',
    authType: 'api_key',
    features: ['Model execution', 'Custom models', 'Scaling', 'Version control'],
    requiresCredentials: ['api_token'],
    documentation: 'https://replicate.com/docs'
  },
  {
    id: 'lovable',
    name: 'Lovable',
    category: 'ai',
    icon: Lightning,
    color: 'text-pink-500',
    description: 'AI-powered development platform',
    authType: 'api_key',
    features: ['Code generation', 'UI creation', 'Full-stack development', 'Deployment'],
    requiresCredentials: ['api_key'],
    documentation: 'https://lovable.dev/docs'
  },

  // HPC Services
  {
    id: 'slurm',
    name: 'SLURM',
    category: 'hpc',
    icon: CircuitBoard,
    color: 'text-red-600',
    description: 'Workload manager for HPC clusters',
    authType: 'credentials',
    features: ['Job scheduling', 'Resource allocation', 'Accounting', 'Node management'],
    requiresCredentials: ['host', 'username', 'private_key'],
    documentation: 'https://slurm.schedmd.com/documentation.html'
  },
  {
    id: 'pbs',
    name: 'PBS Professional',
    category: 'hpc',
    icon: CircuitBoard,
    color: 'text-blue-600',
    description: 'Professional workload manager',
    authType: 'credentials',
    features: ['Advanced scheduling', 'Resource management', 'Reporting', 'High availability'],
    requiresCredentials: ['host', 'username', 'private_key'],
    documentation: 'https://www.altair.com/pbs-professional/'
  },
  {
    id: 'lsf',
    name: 'IBM LSF',
    category: 'hpc',
    icon: CircuitBoard,
    color: 'text-blue-800',
    description: 'Load sharing facility for HPC',
    authType: 'credentials',
    features: ['Intelligent scheduling', 'Multi-cluster', 'Application integration', 'Analytics'],
    requiresCredentials: ['host', 'username', 'private_key'],
    documentation: 'https://www.ibm.com/docs/en/spectrum-lsf'
  },
  {
    id: 'kubernetes',
    name: 'Kubernetes',
    category: 'hpc',
    icon: Server,
    color: 'text-blue-500',
    description: 'Container orchestration platform',
    authType: 'credentials',
    features: ['Container orchestration', 'Auto-scaling', 'Service discovery', 'Storage orchestration'],
    requiresCredentials: ['kubeconfig', 'cluster_endpoint', 'token'],
    documentation: 'https://kubernetes.io/docs/'
  },
  {
    id: 'singularity',
    name: 'Singularity',
    category: 'hpc',
    icon: Server,
    color: 'text-green-600',
    description: 'Container platform for HPC',
    authType: 'credentials',
    features: ['HPC containers', 'GPU support', 'MPI integration', 'Reproducibility'],
    requiresCredentials: ['host', 'username', 'private_key'],
    documentation: 'https://sylabs.io/docs/'
  }
];

const categoryIcons = {
  databases: Database,
  cloud: Cloud,
  productivity: FileSpreadsheet,
  development: Code,
  communication: Users,
  ai: Lightning,
  hpc: CircuitBoard
};

const categoryNames = {
  databases: 'Databases',
  cloud: 'Cloud Platforms',
  productivity: 'Productivity',
  development: 'Development',
  communication: 'Communication',
  ai: 'AI Services',
  hpc: 'HPC & Compute'
};

export function EnhancedServiceDashboard() {
  const [connections, setConnections] = useKV('service-connections', {});
  const [testResults, setTestResults] = useKV('test-results', {});
  const [activeTests, setActiveTests] = useState<Record<string, ConnectionTest>>({});
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('databases');
  const [searchQuery, setSearchQuery] = useState('');
  const [showConnectedOnly, setShowConnectedOnly] = useState(false);
  const [expandedServices, setExpandedServices] = useState<Set<string>>(new Set());
  const [showTestSuite, setShowTestSuite] = useState<string | null>(null);
  const [showAuthTester, setShowAuthTester] = useState<string | null>(null);
  const [showHPCMonitor, setShowHPCMonitor] = useState(false);
  const [showHPCTestSuite, setShowHPCTestSuite] = useState(false);
  const [dashboardView, setDashboardView] = useState<'overview' | 'detailed'>('overview');

  // Test a service connection with comprehensive validation
  const testServiceConnection = useCallback(async (service: Service) => {
    const testId = `${service.id}-${Date.now()}`;
    const connectionTest: ConnectionTest = {
      serviceId: service.id,
      isRunning: true,
      progress: 0,
      currentStep: 'Initializing connection test...',
      results: []
    };

    setActiveTests(prev => ({ ...prev, [service.id]: connectionTest }));

    try {
      const steps = [
        { name: 'Network Connectivity', weight: 20 },
        { name: 'Authentication', weight: 30 },
        { name: 'API Validation', weight: 25 },
        { name: 'Permission Check', weight: 25 }
      ];

      let totalProgress = 0;

      for (const step of steps) {
        setActiveTests(prev => ({
          ...prev,
          [service.id]: {
            ...prev[service.id],
            currentStep: `Testing ${step.name}...`,
            progress: totalProgress
          }
        }));

        // Simulate step execution
        await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1500));

        const isSuccess = Math.random() > 0.2; // 80% success rate
        const result: TestResult = {
          step: step.name,
          status: isSuccess ? 'success' : 'error',
          message: isSuccess 
            ? `${step.name} completed successfully`
            : `${step.name} failed - please check configuration`,
          timestamp: new Date().toISOString(),
          details: {
            endpoint: service.endpoint,
            responseTime: Math.round(Math.random() * 500 + 100) + 'ms'
          }
        };

        totalProgress += step.weight;

        setActiveTests(prev => ({
          ...prev,
          [service.id]: {
            ...prev[service.id],
            progress: totalProgress,
            results: [...prev[service.id].results, result]
          }
        }));

        if (!isSuccess && Math.random() > 0.5) {
          // Sometimes stop on first error
          break;
        }
      }

      const finalResults = activeTests[service.id]?.results || [];
      const hasErrors = finalResults.some(r => r.status === 'error');

      setActiveTests(prev => ({
        ...prev,
        [service.id]: {
          ...prev[service.id],
          isRunning: false,
          progress: 100,
          currentStep: hasErrors ? 'Test completed with errors' : 'All tests passed successfully'
        }
      }));

      // Store results for history
      setTestResults(prev => ({
        ...prev,
        [service.id]: {
          timestamp: new Date().toISOString(),
          results: finalResults,
          success: !hasErrors
        }
      }));

      if (hasErrors) {
        toast.error(`${service.name} connection test failed`);
      } else {
        toast.success(`${service.name} connection test passed`);
      }

    } catch (error) {
      setActiveTests(prev => ({
        ...prev,
        [service.id]: {
          ...prev[service.id],
          isRunning: false,
          currentStep: 'Test failed due to error',
          results: [...prev[service.id].results, {
            step: 'Error',
            status: 'error',
            message: error instanceof Error ? error.message : 'Unknown error occurred',
            timestamp: new Date().toISOString()
          }]
        }
      }));
      toast.error(`${service.name} test failed`);
    }
  }, [activeTests, setTestResults]);

  // Filter services based on search and category
  const filteredServices = services.filter(service => {
    const matchesSearch = service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         service.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'all' || service.category === activeCategory;
    const matchesConnection = !showConnectedOnly || connections[service.id]?.status === 'connected';
    
    return matchesSearch && matchesCategory && matchesConnection;
  });

  // Get connection status for a service
  const getConnectionStatus = (serviceId: string): Connection | null => {
    return connections[serviceId] || null;
  };

  // Get status color
  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'connected': return 'text-green-600';
      case 'error': return 'text-red-600';
      default: return 'text-gray-400';
    }
  };

  // Get status badge variant
  const getStatusBadgeVariant = (status?: string) => {
    switch (status) {
      case 'connected': return 'default';
      case 'error': return 'destructive';
      default: return 'secondary';
    }
  };

  // Toggle service expansion
  const toggleServiceExpansion = (serviceId: string) => {
    setExpandedServices(prev => {
      const newExpanded = new Set(prev);
      if (newExpanded.has(serviceId)) {
        newExpanded.delete(serviceId);
      } else {
        newExpanded.add(serviceId);
      }
      return newExpanded;
    });
  };

  // Get categories with counts
  const categories = Object.keys(categoryNames).map(key => ({
    key,
    name: categoryNames[key as keyof typeof categoryNames],
    icon: categoryIcons[key as keyof typeof categoryIcons],
    count: services.filter(s => s.category === key).length,
    connectedCount: services.filter(s => s.category === key && connections[s.id]?.status === 'connected').length
  }));

  const totalServices = services.length;
  const connectedServices = Object.values(connections).filter(c => c.status === 'connected').length;
  const connectionPercentage = Math.round((connectedServices / totalServices) * 100);

  if (showTestSuite) {
    const service = services.find(s => s.id === showTestSuite);
    if (service) {
      return (
        <ComprehensiveTestSuite 
          service={service}
          onClose={() => setShowTestSuite(null)}
        />
      );
    }
  }

  if (showAuthTester) {
    const service = services.find(s => s.id === showAuthTester);
    if (service) {
      return (
        <AuthenticationTester 
          service={service}
          onClose={() => setShowAuthTester(null)}
        />
      );
    }
  }

  if (showHPCMonitor) {
    return <HPCResourceMonitor onClose={() => setShowHPCMonitor(false)} />;
  }

  if (showHPCTestSuite) {
    return <HPCConnectorTestSuite onClose={() => setShowHPCTestSuite(false)} />;
  }

  return (
    <div className="min-h-screen bg-background p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Universal Service Connector
            </h1>
            <p className="text-muted-foreground">
              Connect and manage integrations with databases, cloud services, productivity tools, and HPC systems
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setShowHPCMonitor(true)}
              variant="outline"
              className="gap-2"
            >
              <Activity className="w-4 h-4" />
              HPC Monitor
            </Button>
            <Button
              onClick={() => setShowHPCTestSuite(true)}
              variant="outline"
              className="gap-2"
            >
              <TestTube className="w-4 h-4" />
              HPC Tests
            </Button>
            <Button
              onClick={() => setDashboardView(dashboardView === 'overview' ? 'detailed' : 'overview')}
              variant="outline"
              className="gap-2"
            >
              <Eye className="w-4 h-4" />
              {dashboardView === 'overview' ? 'Detailed View' : 'Overview'}
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Services</p>
                  <p className="text-2xl font-bold">{totalServices}</p>
                </div>
                <Server className="w-8 h-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Connected</p>
                  <p className="text-2xl font-bold text-green-600">{connectedServices}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Connection Rate</p>
                  <p className="text-2xl font-bold">{connectionPercentage}%</p>
                </div>
                <ChartBar className="w-8 h-8 text-muted-foreground" />
              </div>
              <Progress value={connectionPercentage} className="mt-2" />
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Tests</p>
                  <p className="text-2xl font-bold">{Object.keys(activeTests).length}</p>
                </div>
                <Activity className="w-8 h-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1">
            <Input
              placeholder="Search services..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant={showConnectedOnly ? "default" : "outline"}
              onClick={() => setShowConnectedOnly(!showConnectedOnly)}
              className="gap-2"
            >
              <CheckCircle className="w-4 h-4" />
              Connected Only
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <Tabs value={activeCategory} onValueChange={setActiveCategory}>
        <TabsList className="grid w-full grid-cols-8 mb-6">
          <TabsTrigger value="all" className="gap-2">
            <Server className="w-4 h-4" />
            All ({totalServices})
          </TabsTrigger>
          {categories.map(category => {
            const Icon = category.icon;
            return (
              <TabsTrigger key={category.key} value={category.key} className="gap-2">
                <Icon className="w-4 h-4" />
                {category.name} ({category.count})
              </TabsTrigger>
            );
          })}
        </TabsList>

        {/* Services Grid */}
        <TabsContent value={activeCategory} className="space-y-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredServices.map((service) => {
                const connection = getConnectionStatus(service.id);
                const activeTest = activeTests[service.id];
                const Icon = service.icon;
                const isExpanded = expandedServices.has(service.id);

                return (
                  <motion.div
                    key={service.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card className="h-full hover:shadow-lg transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg bg-muted ${service.color}`}>
                              <Icon className="w-5 h-5" />
                            </div>
                            <div>
                              <CardTitle className="text-lg">{service.name}</CardTitle>
                              <p className="text-sm text-muted-foreground">{service.category}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={getStatusBadgeVariant(connection?.status)}>
                              {connection?.status || 'disconnected'}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleServiceExpansion(service.id)}
                            >
                              {isExpanded ? (
                                <CaretDown className="w-4 h-4" />
                              ) : (
                                <CaretRight className="w-4 h-4" />
                              )}
                            </Button>
                          </div>
                        </div>
                      </CardHeader>

                      <CardContent>
                        <p className="text-sm text-muted-foreground mb-4">
                          {service.description}
                        </p>

                        {/* Connection Test Progress */}
                        {activeTest && (
                          <div className="mb-4 p-3 bg-muted rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium">Testing Connection</span>
                              <span className="text-sm text-muted-foreground">
                                {activeTest.progress}%
                              </span>
                            </div>
                            <Progress value={activeTest.progress} className="mb-2" />
                            <div className="flex items-center gap-2">
                              {activeTest.isRunning && (
                                <Spinner className="w-3 h-3 animate-spin" />
                              )}
                              <span className="text-xs text-muted-foreground">
                                {activeTest.currentStep}
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Expanded Content */}
                        {isExpanded && (
                          <div className="space-y-4">
                            {/* Features */}
                            <div>
                              <h4 className="text-sm font-medium mb-2">Key Features</h4>
                              <div className="flex flex-wrap gap-1">
                                {service.features.map((feature, index) => (
                                  <Badge key={index} variant="secondary" className="text-xs">
                                    {feature}
                                  </Badge>
                                ))}
                              </div>
                            </div>

                            {/* Connection Info */}
                            {connection && (
                              <div>
                                <h4 className="text-sm font-medium mb-2">Connection Details</h4>
                                <div className="text-xs text-muted-foreground space-y-1">
                                  <div>Auth Type: {connection.authType}</div>
                                  <div>Connected: {new Date(connection.connectedAt).toLocaleDateString()}</div>
                                  {connection.lastTested && (
                                    <div>Last Tested: {new Date(connection.lastTested).toLocaleDateString()}</div>
                                  )}
                                </div>
                              </div>
                            )}

                            {/* Test Results */}
                            {activeTest && activeTest.results.length > 0 && (
                              <div>
                                <h4 className="text-sm font-medium mb-2">Test Results</h4>
                                <div className="space-y-1">
                                  {activeTest.results.map((result, index) => (
                                    <div key={index} className="flex items-center gap-2 text-xs">
                                      {result.status === 'success' ? (
                                        <CheckCircle className="w-3 h-3 text-green-600" />
                                      ) : result.status === 'error' ? (
                                        <AlertCircle className="w-3 h-3 text-red-600" />
                                      ) : (
                                        <Warning className="w-3 h-3 text-yellow-600" />
                                      )}
                                      <span className="flex-1">{result.step}</span>
                                      <span className="text-muted-foreground">
                                        {result.details?.responseTime}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex gap-2 mt-4">
                          {connection?.status === 'connected' ? (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setConnections(prev => {
                                    const newConnections = { ...prev };
                                    delete newConnections[service.id];
                                    return newConnections;
                                  });
                                  toast.success(`${service.name} disconnected`);
                                }}
                                className="flex-1"
                              >
                                <X className="w-3 h-3 mr-2" />
                                Disconnect
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => testServiceConnection(service)}
                                disabled={activeTest?.isRunning}
                              >
                                <TestTube className="w-3 h-3" />
                              </Button>
                            </>
                          ) : (
                            <>
                              {service.authType === 'oauth' ? (
                                <Button
                                  onClick={() => {
                                    toast.info(`Initiating ${service.name} OAuth flow...`);
                                    // Simulate OAuth connection
                                    setTimeout(() => {
                                      setConnections(prev => ({
                                        ...prev,
                                        [service.id]: {
                                          status: 'connected',
                                          authType: service.authType,
                                          connectedAt: new Date().toISOString()
                                        }
                                      }));
                                      toast.success(`${service.name} connected successfully`);
                                    }, 2000);
                                  }}
                                  className="flex-1"
                                  size="sm"
                                >
                                  <Lock className="w-3 h-3 mr-2" />
                                  Connect with OAuth
                                </Button>
                              ) : (
                                <Button
                                  onClick={() => setSelectedService(service)}
                                  className="flex-1"
                                  size="sm"
                                >
                                  <Settings className="w-3 h-3 mr-2" />
                                  Configure
                                </Button>
                              )}
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => testServiceConnection(service)}
                                disabled={activeTest?.isRunning}
                              >
                                <TestTube className="w-3 h-3" />
                              </Button>
                            </>
                          )}
                        </div>

                        {/* Enhanced Action Buttons for Detailed View */}
                        {dashboardView === 'detailed' && (
                          <div className="mt-3 pt-3 border-t space-y-2">
                            <div className="flex gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setShowTestSuite(service.id)}
                                className="flex-1"
                              >
                                <TestTube className="w-3 h-3 mr-2" />
                                Full Test Suite
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setShowAuthTester(service.id)}
                                className="flex-1"
                              >
                                <Shield className="w-3 h-3 mr-2" />
                                Auth Testing
                              </Button>
                            </div>
                            
                            {service.documentation && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="w-full"
                                onClick={() => window.open(service.documentation, '_blank')}
                              >
                                <Globe className="w-3 h-3 mr-2" />
                                View Documentation
                              </Button>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </TabsContent>

        {/* Other category tabs */}
        {categories.map(category => (
          <TabsContent key={category.key} value={category.key} className="space-y-0">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              <AnimatePresence>
                {filteredServices.map((service) => {
                  const connection = getConnectionStatus(service.id);
                  const activeTest = activeTests[service.id];
                  const Icon = service.icon;
                  const isExpanded = expandedServices.has(service.id);

                  return (
                    <motion.div
                      key={service.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Card className="h-full hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-lg bg-muted ${service.color}`}>
                                <Icon className="w-5 h-5" />
                              </div>
                              <div>
                                <CardTitle className="text-lg">{service.name}</CardTitle>
                                <p className="text-sm text-muted-foreground">{service.category}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant={getStatusBadgeVariant(connection?.status)}>
                                {connection?.status || 'disconnected'}
                              </Badge>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => toggleServiceExpansion(service.id)}
                              >
                                {isExpanded ? (
                                  <CaretDown className="w-4 h-4" />
                                ) : (
                                  <CaretRight className="w-4 h-4" />
                                )}
                              </Button>
                            </div>
                          </div>
                        </CardHeader>

                        <CardContent>
                          <p className="text-sm text-muted-foreground mb-4">
                            {service.description}
                          </p>

                          {/* Connection Test Progress */}
                          {activeTest && (
                            <div className="mb-4 p-3 bg-muted rounded-lg">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium">Testing Connection</span>
                                <span className="text-sm text-muted-foreground">
                                  {activeTest.progress}%
                                </span>
                              </div>
                              <Progress value={activeTest.progress} className="mb-2" />
                              <div className="flex items-center gap-2">
                                {activeTest.isRunning && (
                                  <Spinner className="w-3 h-3 animate-spin" />
                                )}
                                <span className="text-xs text-muted-foreground">
                                  {activeTest.currentStep}
                                </span>
                              </div>
                            </div>
                          )}

                          {/* Expanded Content */}
                          {isExpanded && (
                            <div className="space-y-4">
                              {/* Features */}
                              <div>
                                <h4 className="text-sm font-medium mb-2">Key Features</h4>
                                <div className="flex flex-wrap gap-1">
                                  {service.features.map((feature, index) => (
                                    <Badge key={index} variant="secondary" className="text-xs">
                                      {feature}
                                    </Badge>
                                  ))}
                                </div>
                              </div>

                              {/* Connection Info */}
                              {connection && (
                                <div>
                                  <h4 className="text-sm font-medium mb-2">Connection Details</h4>
                                  <div className="text-xs text-muted-foreground space-y-1">
                                    <div>Auth Type: {connection.authType}</div>
                                    <div>Connected: {new Date(connection.connectedAt).toLocaleDateString()}</div>
                                    {connection.lastTested && (
                                      <div>Last Tested: {new Date(connection.lastTested).toLocaleDateString()}</div>
                                    )}
                                  </div>
                                </div>
                              )}

                              {/* Test Results */}
                              {activeTest && activeTest.results.length > 0 && (
                                <div>
                                  <h4 className="text-sm font-medium mb-2">Test Results</h4>
                                  <div className="space-y-1">
                                    {activeTest.results.map((result, index) => (
                                      <div key={index} className="flex items-center gap-2 text-xs">
                                        {result.status === 'success' ? (
                                          <CheckCircle className="w-3 h-3 text-green-600" />
                                        ) : result.status === 'error' ? (
                                          <AlertCircle className="w-3 h-3 text-red-600" />
                                        ) : (
                                          <Warning className="w-3 h-3 text-yellow-600" />
                                        )}
                                        <span className="flex-1">{result.step}</span>
                                        <span className="text-muted-foreground">
                                          {result.details?.responseTime}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Action Buttons */}
                          <div className="flex gap-2 mt-4">
                            {connection?.status === 'connected' ? (
                              <>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setConnections(prev => {
                                      const newConnections = { ...prev };
                                      delete newConnections[service.id];
                                      return newConnections;
                                    });
                                    toast.success(`${service.name} disconnected`);
                                  }}
                                  className="flex-1"
                                >
                                  <X className="w-3 h-3 mr-2" />
                                  Disconnect
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => testServiceConnection(service)}
                                  disabled={activeTest?.isRunning}
                                >
                                  <TestTube className="w-3 h-3" />
                                </Button>
                              </>
                            ) : (
                              <>
                                {service.authType === 'oauth' ? (
                                  <Button
                                    onClick={() => {
                                      toast.info(`Initiating ${service.name} OAuth flow...`);
                                      // Simulate OAuth connection
                                      setTimeout(() => {
                                        setConnections(prev => ({
                                          ...prev,
                                          [service.id]: {
                                            status: 'connected',
                                            authType: service.authType,
                                            connectedAt: new Date().toISOString()
                                          }
                                        }));
                                        toast.success(`${service.name} connected successfully`);
                                      }, 2000);
                                    }}
                                    className="flex-1"
                                    size="sm"
                                  >
                                    <Lock className="w-3 h-3 mr-2" />
                                    Connect with OAuth
                                  </Button>
                                ) : (
                                  <Button
                                    onClick={() => setSelectedService(service)}
                                    className="flex-1"
                                    size="sm"
                                  >
                                    <Settings className="w-3 h-3 mr-2" />
                                    Configure
                                  </Button>
                                )}
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => testServiceConnection(service)}
                                  disabled={activeTest?.isRunning}
                                >
                                  <TestTube className="w-3 h-3" />
                                </Button>
                              </>
                            )}
                          </div>

                          {/* Enhanced Action Buttons for Detailed View */}
                          {dashboardView === 'detailed' && (
                            <div className="mt-3 pt-3 border-t space-y-2">
                              <div className="flex gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setShowTestSuite(service.id)}
                                  className="flex-1"
                                >
                                  <TestTube className="w-3 h-3 mr-2" />
                                  Full Test Suite
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setShowAuthTester(service.id)}
                                  className="flex-1"
                                >
                                  <Shield className="w-3 h-3 mr-2" />
                                  Auth Testing
                                </Button>
                              </div>
                              
                              {service.documentation && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="w-full"
                                  onClick={() => window.open(service.documentation, '_blank')}
                                >
                                  <Globe className="w-3 h-3 mr-2" />
                                  View Documentation
                                </Button>
                              )}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {/* Configuration Dialog */}
      {selectedService && (
        <ServiceConfigDialog
          service={selectedService}
          onClose={() => setSelectedService(null)}
          onConnect={(credentials) => {
            setConnections(prev => ({
              ...prev,
              [selectedService.id]: {
                status: 'connected',
                authType: selectedService.authType,
                connectedAt: new Date().toISOString(),
                credentials: credentials
              }
            }));
            setSelectedService(null);
            toast.success(`${selectedService.name} connected successfully`);
          }}
        />
      )}
    </div>
  );
}

// Service Configuration Dialog Component
function ServiceConfigDialog({ 
  service, 
  onClose, 
  onConnect 
}: { 
  service: Service; 
  onClose: () => void;
  onConnect: (credentials: any) => void;
}) {
  const [credentials, setCredentials] = useState<Record<string, string>>({});
  const [isConnecting, setIsConnecting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsConnecting(true);
    
    // Simulate connection attempt
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    onConnect(credentials);
    setIsConnecting(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Configure {service.name}</CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {service.requiresCredentials?.map((field) => (
              <div key={field}>
                <label className="text-sm font-medium mb-2 block capitalize">
                  {field.replace('_', ' ')}
                </label>
                <Input
                  type={field.includes('password') || field.includes('secret') ? 'password' : 'text'}
                  value={credentials[field] || ''}
                  onChange={(e) => setCredentials(prev => ({
                    ...prev,
                    [field]: e.target.value
                  }))}
                  placeholder={`Enter ${field.replace('_', ' ')}`}
                  required
                />
              </div>
            ))}
            
            <div className="flex gap-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" disabled={isConnecting} className="flex-1">
                {isConnecting ? (
                  <>
                    <Spinner className="w-3 h-3 mr-2 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  'Connect'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}