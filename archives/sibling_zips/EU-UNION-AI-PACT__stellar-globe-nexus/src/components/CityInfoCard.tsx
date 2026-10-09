import { Card } from '@/components/ui/card';
import { X, MapPin, Link2, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CityInfo {
  name: string;
  lat: number;
  lon: number;
  connections: number;
  dataFlow: string;
  status: 'active' | 'inactive';
}

interface CityInfoCardProps {
  city: CityInfo;
  onClose: () => void;
}

export function CityInfoCard({ city, onClose }: CityInfoCardProps) {
  return (
    <Card className="fixed top-20 right-6 z-50 w-80 bg-card/95 backdrop-blur-sm border-primary/30 shadow-lg shadow-glow/20 animate-scale-in">
      <div className="p-6 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-2xl font-bold text-primary">{city.name}</h3>
            <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
              <MapPin className="w-3 h-3" />
              {city.lat.toFixed(2)}°, {city.lon.toFixed(2)}°
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="hover:bg-primary/10"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-background/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Link2 className="w-4 h-4 text-network" />
              <span className="text-sm text-foreground/80">Connections</span>
            </div>
            <span className="text-lg font-semibold text-primary">{city.connections}</span>
          </div>

          <div className="flex items-center justify-between p-3 bg-background/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-network" />
              <span className="text-sm text-foreground/80">Data Flow</span>
            </div>
            <span className="text-lg font-semibold text-primary">{city.dataFlow}</span>
          </div>

          <div className="flex items-center justify-between p-3 bg-background/50 rounded-lg">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${city.status === 'active' ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
              <span className="text-sm text-foreground/80">Status</span>
            </div>
            <span className="text-lg font-semibold capitalize text-primary">{city.status}</span>
          </div>
        </div>

        <div className="pt-2">
          <p className="text-xs text-muted-foreground">
            Real-time geospatial data updated every second
          </p>
        </div>
      </div>
    </Card>
  );
}
