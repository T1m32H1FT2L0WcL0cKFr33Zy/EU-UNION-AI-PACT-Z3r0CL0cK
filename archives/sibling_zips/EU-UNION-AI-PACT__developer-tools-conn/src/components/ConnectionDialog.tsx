import { useState } from 'react';
import { ServiceTemplate, AuthType } from '@/lib/types';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Key, Globe, Lock, User } from '@phosphor-icons/react';

interface ConnectionDialogProps {
  service: ServiceTemplate | null;
  open: boolean;
  onClose: () => void;
  onConnect: (authData: any) => void;
}

export function ConnectionDialog({ service, open, onClose, onConnect }: ConnectionDialogProps) {
  const [authData, setAuthData] = useState<Record<string, string>>({});
  const [isConnecting, setIsConnecting] = useState(false);

  if (!service) return null;

  const handleConnect = async () => {
    setIsConnecting(true);
    await onConnect(authData);
    setIsConnecting(false);
    onClose();
    setAuthData({});
  };

  const renderAuthForm = () => {
    switch (service.service.authType) {
      case 'api_key':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="api_key">API Key</Label>
              <Input
                id="api_key"
                type="password"
                value={authData.api_key || ''}
                onChange={(e) => setAuthData({ ...authData, api_key: e.target.value })}
                placeholder="Enter your API key"
              />
            </div>
          </div>
        );

      case 'basic_auth':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={authData.username || ''}
                onChange={(e) => setAuthData({ ...authData, username: e.target.value })}
                placeholder="Enter username"
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={authData.password || ''}
                onChange={(e) => setAuthData({ ...authData, password: e.target.value })}
                placeholder="Enter password"
              />
            </div>
          </div>
        );

      case 'bearer_token':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="token">Bearer Token</Label>
              <Input
                id="token"
                type="password"
                value={authData.token || ''}
                onChange={(e) => setAuthData({ ...authData, token: e.target.value })}
                placeholder="Enter bearer token"
              />
            </div>
          </div>
        );

      case 'oauth2':
        return (
          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">
                OAuth2 authentication will redirect you to {service.service.name} to authorize access.
              </p>
            </div>
            {service.service.requiredScopes && (
              <div>
                <Label>Required Scopes:</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {service.service.requiredScopes.map(scope => (
                    <Badge key={scope} variant="outline" className="text-xs">
                      {scope}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 'custom':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="custom_config">Configuration</Label>
              <Textarea
                id="custom_config"
                value={authData.custom_config || ''}
                onChange={(e) => setAuthData({ ...authData, custom_config: e.target.value })}
                placeholder="Enter custom configuration (JSON format)"
                rows={4}
              />
            </div>
          </div>
        );

      default:
        return (
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              This service uses a custom authentication method. Please refer to the documentation.
            </p>
          </div>
        );
    }
  };

  const getAuthIcon = (authType: AuthType) => {
    switch (authType) {
      case 'api_key': return Key;
      case 'oauth2': return Globe;
      case 'basic_auth': return User;
      case 'bearer_token': return Lock;
      default: return Key;
    }
  };

  const AuthIcon = getAuthIcon(service.service.authType);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="text-xl">{service.service.icon}</span>
            Connect to {service.service.name}
          </DialogTitle>
          <DialogDescription>
            {service.service.description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <AuthIcon size={16} className="text-muted-foreground" />
            <span className="text-sm font-medium">
              Authentication Type: {service.service.authType.replace('_', ' ').toUpperCase()}
            </span>
          </div>

          <Separator />

          <div>
            <h4 className="text-sm font-medium mb-2">Setup Instructions</h4>
            <p className="text-sm text-muted-foreground mb-3">
              {service.authInstructions}
            </p>
            <ol className="text-sm text-muted-foreground space-y-1">
              {service.setupSteps.map((step, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="font-medium text-primary">{index + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <Separator />

          <div>
            <h4 className="text-sm font-medium mb-3">Authentication Details</h4>
            {renderAuthForm()}
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleConnect}
              disabled={isConnecting || (service.service.authType !== 'oauth2' && !Object.values(authData).some(v => v))}
            >
              {isConnecting ? 'Connecting...' : 'Connect'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}