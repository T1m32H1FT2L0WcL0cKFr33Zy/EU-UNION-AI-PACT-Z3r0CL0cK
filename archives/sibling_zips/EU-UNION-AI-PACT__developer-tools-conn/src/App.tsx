import { RealAuthServices } from './components/RealAuthServices';
import { ServiceIntegrations } from './components/ServiceIntegrations';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Toaster } from 'sonner';

function App() {
  return (
    <>
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold">Real Authentication Service Connector</h1>
            <p className="text-muted-foreground">
              Connect and test real authentication with external services and APIs
            </p>
          </div>

          <Tabs defaultValue="connections" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="connections">Service Connections</TabsTrigger>
              <TabsTrigger value="integrations">API Integrations</TabsTrigger>
            </TabsList>

            <TabsContent value="connections">
              <RealAuthServices />
            </TabsContent>

            <TabsContent value="integrations">
              <ServiceIntegrations />
            </TabsContent>
          </Tabs>
        </div>
      </div>
      <Toaster position="top-right" />
    </>
  );
}

export default App;