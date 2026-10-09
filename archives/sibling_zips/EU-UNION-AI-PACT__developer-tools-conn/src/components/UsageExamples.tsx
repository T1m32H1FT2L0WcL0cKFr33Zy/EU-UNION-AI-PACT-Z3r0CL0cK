import { useState } from 'react';
import { useConnector } from '@/hooks/use-connector';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Code, Copy, CheckCircle } from '@phosphor-icons/react';
import { toast } from 'sonner';

const codeExamples = {
  basic: `// Basic usage example
import { useConnector } from '@/hooks/use-connector';

function MyComponent() {
  const { makeRequest } = useConnector();
  
  const fetchGitHubUser = async () => {
    try {
      const response = await makeRequest('github', '/user');
      console.log('User data:', response);
    } catch (error) {
      console.error('Failed to fetch user:', error);
    }
  };
  
  return (
    <button onClick={fetchGitHubUser}>
      Get GitHub User
    </button>
  );
}`,
  
  advanced: `// Advanced usage with error handling
import { useConnector } from '@/hooks/use-connector';
import { useState, useEffect } from 'react';

function GitHubRepos() {
  const { connections, makeRequest } = useConnector();
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const isGitHubConnected = connections.find(
    c => c.id === 'github' && c.status === 'connected'
  );
  
  const fetchRepos = async () => {
    if (!isGitHubConnected) return;
    
    setLoading(true);
    try {
      const response = await makeRequest('github', '/user/repos');
      setRepos(response.data);
    } catch (error) {
      console.error('Failed to fetch repos:', error);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    if (isGitHubConnected) {
      fetchRepos();
    }
  }, [isGitHubConnected]);
  
  if (!isGitHubConnected) {
    return <div>Please connect to GitHub first</div>;
  }
  
  return (
    <div>
      {loading ? (
        <div>Loading repositories...</div>
      ) : (
        <ul>
          {repos.map(repo => (
            <li key={repo.id}>{repo.name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}`,

  multiService: `// Using multiple services
import { useConnector } from '@/hooks/use-connector';

function MultiServiceExample() {
  const { connections, makeRequest } = useConnector();
  
  const syncData = async () => {
    const connectedServices = connections.filter(
      c => c.status === 'connected'
    );
    
    for (const service of connectedServices) {
      try {
        switch (service.id) {
          case 'github':
            await makeRequest('github', '/user/repos');
            break;
          case 'figma':
            await makeRequest('figma', '/v1/me');
            break;
          case 'openai':
            await makeRequest('openai', '/models');
            break;
        }
      } catch (error) {
        console.error(\`Failed to sync \${service.name}:\`, error);
      }
    }
  };
  
  return (
    <button onClick={syncData}>
      Sync All Connected Services
    </button>
  );
}`
};

export function UsageExamples() {
  const { connections } = useConnector();
  const [copiedExample, setCopiedExample] = useState<string | null>(null);

  const connectedCount = connections.filter(c => c.status === 'connected').length;

  const copyToClipboard = (code: string, exampleKey: string) => {
    navigator.clipboard.writeText(code);
    setCopiedExample(exampleKey);
    toast.success('Code copied to clipboard!');
    setTimeout(() => setCopiedExample(null), 2000);
  };

  return (
    <div className="mt-8 space-y-6">
      <div className="flex items-center gap-2">
        <Code size={24} className="text-primary" />
        <h2 className="text-2xl font-bold">Usage Examples</h2>
        <Badge variant="outline">
          {connectedCount} services ready
        </Badge>
      </div>

      <div className="grid gap-6">
        {/* Basic Example */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Basic Usage</CardTitle>
            <CardDescription>
              Simple example of making API requests to connected services
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
                <code>{codeExamples.basic}</code>
              </pre>
              <Button
                size="sm"
                variant="outline"
                className="absolute top-2 right-2"
                onClick={() => copyToClipboard(codeExamples.basic, 'basic')}
              >
                {copiedExample === 'basic' ? (
                  <CheckCircle size={16} className="text-success" />
                ) : (
                  <Copy size={16} />
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Advanced Example */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Advanced Usage</CardTitle>
            <CardDescription>
              Example with error handling, loading states, and connection checking
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
                <code>{codeExamples.advanced}</code>
              </pre>
              <Button
                size="sm"
                variant="outline"
                className="absolute top-2 right-2"
                onClick={() => copyToClipboard(codeExamples.advanced, 'advanced')}
              >
                {copiedExample === 'advanced' ? (
                  <CheckCircle size={16} className="text-success" />
                ) : (
                  <Copy size={16} />
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Multi-Service Example */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Multi-Service Integration</CardTitle>
            <CardDescription>
              Working with multiple connected services simultaneously
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
                <code>{codeExamples.multiService}</code>
              </pre>
              <Button
                size="sm"
                variant="outline"
                className="absolute top-2 right-2"
                onClick={() => copyToClipboard(codeExamples.multiService, 'multiService')}
              >
                {copiedExample === 'multiService' ? (
                  <CheckCircle size={16} className="text-success" />
                ) : (
                  <Copy size={16} />
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Separator />

      <div className="text-sm text-muted-foreground">
        <h3 className="font-medium mb-2">Key Features:</h3>
        <ul className="space-y-1 list-disc list-inside">
          <li>Automatic authentication handling for different auth types</li>
          <li>Persistent connection state using useKV</li>
          <li>Built-in error handling and retry logic</li>
          <li>Connection status monitoring</li>
          <li>Secure credential storage (never exposed in client code)</li>
        </ul>
      </div>
    </div>
  );
}