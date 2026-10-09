import { ServiceConnector } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { PlugConnected, PlugDisconnected, Loader2, AlertCircle, CheckCircle } from '@phosphor-icons/react';
import { motion } from 'framer-motion';

interface ServiceCardProps {
  service: ServiceConnector;
  onConnect: () => void;
  onDisconnect: () => void;
  onTest: () => void;
}

const statusConfig = {
  connected: {
    icon: CheckCircle,
    color: 'bg-success text-success-foreground',
    text: 'Connected'
  },
  connecting: {
    icon: Loader2,
    color: 'bg-warning text-warning-foreground',
    text: 'Connecting...'
  },
  disconnected: {
    icon: PlugDisconnected,
    color: 'bg-muted text-muted-foreground',
    text: 'Disconnected'
  },
  error: {
    icon: AlertCircle,
    color: 'bg-destructive text-destructive-foreground',
    text: 'Error'
  },
  expired: {
    icon: AlertCircle,
    color: 'bg-warning text-warning-foreground',
    text: 'Expired'
  }
};

export function ServiceCard({ service, onConnect, onDisconnect, onTest }: ServiceCardProps) {
  const statusInfo = statusConfig[service.status];
  const StatusIcon = statusInfo.icon;

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="relative group hover:shadow-lg transition-all duration-300 border-2 hover:border-accent/50">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="text-2xl">{service.icon}</div>
              <div>
                <CardTitle className="text-lg">{service.name}</CardTitle>
                <CardDescription className="text-sm mt-1">
                  {service.description}
                </CardDescription>
              </div>
            </div>
            <Badge className={`${statusInfo.color} flex items-center gap-1.5 px-2 py-1`}>
              <StatusIcon 
                size={12} 
                className={service.status === 'connecting' ? 'animate-spin' : ''} 
              />
              <span className="text-xs font-medium">{statusInfo.text}</span>
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="pt-0">
          <div className="space-y-3">
            {service.lastConnected && (
              <div className="text-xs text-muted-foreground">
                Last connected: {service.lastConnected.toLocaleDateString()} at{' '}
                {service.lastConnected.toLocaleTimeString()}
              </div>
            )}

            <Separator />

            <div className="flex items-center gap-2">
              {service.status === 'disconnected' || service.status === 'error' || service.status === 'expired' ? (
                <Button 
                  onClick={onConnect}
                  className="flex-1"
                  disabled={service.status === 'connecting'}
                >
                  <PlugConnected size={16} className="mr-2" />
                  Connect
                </Button>
              ) : (
                <div className="flex gap-2 flex-1">
                  <Button 
                    onClick={onTest}
                    variant="outline"
                    size="sm"
                    disabled={service.status === 'connecting'}
                  >
                    Test
                  </Button>
                  <Button 
                    onClick={onDisconnect}
                    variant="destructive"
                    size="sm"
                    disabled={service.status === 'connecting'}
                  >
                    <PlugDisconnected size={16} className="mr-1" />
                    Disconnect
                  </Button>
                </div>
              )}
            </div>

            {service.authType && (
              <div className="text-xs text-muted-foreground">
                Auth type: <span className="font-medium">{service.authType.replace('_', ' ')}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}