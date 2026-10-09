import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Settings } from 'lucide-react';

interface ControlPanelProps {
  starDensity: number;
  onStarDensityChange: (value: number) => void;
  connectionFrequency: number;
  onConnectionFrequencyChange: (value: number) => void;
  rotationSpeed: number;
  onRotationSpeedChange: (value: number) => void;
  cameraDistance: number;
  onCameraDistanceChange: (value: number) => void;
}

export function ControlPanel({
  starDensity,
  onStarDensityChange,
  connectionFrequency,
  onConnectionFrequencyChange,
  rotationSpeed,
  onRotationSpeedChange,
  cameraDistance,
  onCameraDistanceChange,
}: ControlPanelProps) {
  return (
    <Card className="fixed bottom-6 left-6 z-50 w-80 bg-card/95 backdrop-blur-sm border-primary/30 shadow-lg shadow-glow/20">
      <div className="p-6 space-y-6">
        <div className="flex items-center gap-2 mb-4">
          <Settings className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold text-foreground">Controls</h3>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="star-density" className="text-sm text-foreground/80">
                Star Density
              </Label>
              <span className="text-xs text-primary font-medium">{starDensity}</span>
            </div>
            <Slider
              id="star-density"
              min={1000}
              max={8000}
              step={500}
              value={[starDensity]}
              onValueChange={(value) => onStarDensityChange(value[0])}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="connections" className="text-sm text-foreground/80">
                Connection Lines
              </Label>
              <span className="text-xs text-primary font-medium">{connectionFrequency}</span>
            </div>
            <Slider
              id="connections"
              min={50}
              max={200}
              step={10}
              value={[connectionFrequency]}
              onValueChange={(value) => onConnectionFrequencyChange(value[0])}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="rotation" className="text-sm text-foreground/80">
                Rotation Speed
              </Label>
              <span className="text-xs text-primary font-medium">{rotationSpeed.toFixed(1)}x</span>
            </div>
            <Slider
              id="rotation"
              min={0}
              max={2}
              step={0.1}
              value={[rotationSpeed]}
              onValueChange={(value) => onRotationSpeedChange(value[0])}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="camera" className="text-sm text-foreground/80">
                Camera Distance
              </Label>
              <span className="text-xs text-primary font-medium">{cameraDistance}</span>
            </div>
            <Slider
              id="camera"
              min={10}
              max={50}
              step={1}
              value={[cameraDistance]}
              onValueChange={(value) => onCameraDistanceChange(value[0])}
              className="w-full"
            />
          </div>
        </div>
      </div>
    </Card>
  );
}
