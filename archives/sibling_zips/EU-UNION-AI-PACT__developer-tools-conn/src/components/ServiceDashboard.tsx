import { useState } from 'react';
import { ServiceTemplate, ServiceCategory } from '@/lib/types';
import { SERVICE_TEMPLATES, getAllCategories } from '@/lib/services';
import { useConnector } from '@/hooks/use-connector';
import { ServiceCard } from './ServiceCard';
import { ConnectionDialog } from './ConnectionDialog';
import { APITester } from './APITester';
import { UsageExamples } from './UsageExamples';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Plus, MagnifyingGlass, Plugs } from '@phosphor-icons/react';
import { motion } from 'framer-motion';

const categoryLabels: Record<ServiceCategory, string> = {
  development: 'Development',
  ai: 'AI Services',
  cloud: 'Cloud Platform',
  communication: 'Communication',
  design: 'Design Tools',
  productivity: 'Productivity',
  database: 'Database',
  other: 'Other'
};

const categoryIcons: Record<ServiceCategory, string> = {
  development: '👨‍💻',
  ai: '🤖',
  cloud: '☁️',
  communication: '💬',
  design: '🎨',
  productivity: '⚡',
  database: '🗄️',
  other: '🔧'
};

export function ServiceDashboard() {
  const { connections, addConnection, removeConnection, testConnection, authenticateService, initiateOAuth } = useConnector();
  const [selectedService, setSelectedService] = useState<ServiceTemplate | null>(null);
  const [connectionDialogOpen, setConnectionDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('development');

  const categories = getAllCategories();
  const connectedCount = connections.filter(c => c.status === 'connected').length;

  const filteredServices = SERVICE_TEMPLATES.filter(template => {
    const matchesSearch = template.service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.service.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'other' ? !categories.includes(template.service.category) : template.service.category === activeCategory;
    return matchesSearch && (searchQuery || matchesCategory);
  });

  const handleConnect = (service: ServiceTemplate) => {
    setSelectedService(service);
    
    // Add service to connections if not already there
    const existingConnection = connections.find(c => c.id === service.service.id);
    if (!existingConnection) {
      addConnection(service.service);
    }

    if (service.service.authType === 'oauth2') {
      initiateOAuth(service.service);
    } else {
      setConnectionDialogOpen(true);
    }
  };

  const handleDisconnect = (serviceId: string) => {
    removeConnection(serviceId);
  };

  const handleTest = (serviceId: string) => {
    testConnection(serviceId);
  };

  const handleAuthSubmit = async (authData: any) => {
    if (selectedService) {
      await authenticateService(selectedService.service.id, authData);
    }
  };

  const getServiceWithConnection = (template: ServiceTemplate) => {
    const connection = connections.find(c => c.id === template.service.id);
    return connection || template.service;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-3">
                <Plugs size={32} className="text-primary" />
                Universal Service Connector
              </h1>
              <p className="text-muted-foreground mt-2">
                Connect and manage integrations with your favorite tools and services
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="px-3 py-1">
                {connectedCount} Connected
              </Badge>
              <Badge variant="outline" className="px-3 py-1">
                {SERVICE_TEMPLATES.length} Available
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        {/* Search and Filters */}
        <div className="mb-8">
          <div className="relative mb-6">
            <MagnifyingGlass size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search services..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 max-w-md"
            />
          </div>

          {!searchQuery && (
            <Tabs value={activeCategory} onValueChange={(value) => setActiveCategory(value as ServiceCategory)}>
              <TabsList className="grid grid-cols-4 lg:grid-cols-8 w-full">
                {categories.map(category => (
                  <TabsTrigger key={category} value={category} className="flex items-center gap-2">
                    <span>{categoryIcons[category]}</span>
                    <span className="hidden sm:inline">{categoryLabels[category]}</span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          )}
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((template, index) => {
            const service = getServiceWithConnection(template);
            
            return (
              <motion.div
                key={template.service.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <ServiceCard
                  service={service}
                  onConnect={() => handleConnect(template)}
                  onDisconnect={() => handleDisconnect(service.id)}
                  onTest={() => handleTest(service.id)}
                />
              </motion.div>
            );
          })}
        </div>

        {filteredServices.length === 0 && (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold mb-2">No services found</h3>
            <p className="text-muted-foreground">
              {searchQuery 
                ? `No services match "${searchQuery}". Try a different search term.`
                : 'No services available in this category.'
              }
            </p>
          </div>
        )}

        {/* Connected Services Summary */}
        {connectedCount > 0 && (
          <div className="mt-12 p-6 bg-muted/50 rounded-lg border">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span className="text-success">●</span>
              Connected Services ({connectedCount})
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {connections
                .filter(c => c.status === 'connected')
                .map(connection => (
                  <div key={connection.id} className="flex items-center gap-2 p-2 bg-background rounded border">
                    <span>{connection.icon}</span>
                    <span className="text-sm font-medium">{connection.name}</span>
                  </div>
                ))
              }
            </div>
          </div>
        )}

        {/* Usage Examples */}
        <UsageExamples />
      </div>

      {/* Connection Dialog */}
      <ConnectionDialog
        service={selectedService}
        open={connectionDialogOpen}
        onClose={() => setConnectionDialogOpen(false)}
        onConnect={handleAuthSubmit}
      />

      {/* API Tester */}
      <APITester />
    </div>
  );
}