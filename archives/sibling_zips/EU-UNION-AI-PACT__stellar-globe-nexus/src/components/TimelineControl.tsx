import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { useState, useEffect } from 'react';

interface TimelineControlProps {
  value: number;
  onChange: (value: number) => void;
}

export function TimelineControl({ value, onChange }: TimelineControlProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (isPlaying) {
      const interval = setInterval(() => {
        if (value >= 100) {
          setIsPlaying(false);
          onChange(100);
        } else {
          onChange(value + 1);
        }
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isPlaying, onChange, value]);

  const timeLabels = [
    '00:00', '03:00', '06:00', '09:00', '12:00', 
    '15:00', '18:00', '21:00', '24:00'
  ];

  const getCurrentTime = () => {
    const hour = Math.floor((value / 100) * 24);
    const minute = Math.floor(((value / 100) * 24 - hour) * 60);
    return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  };

  const handleReset = () => {
    setIsPlaying(false);
    onChange(0);
  };

  return (
    <Card className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[600px] max-w-[90vw] bg-card/95 backdrop-blur-sm border-primary/30 shadow-lg shadow-glow/20">
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Timeline</h3>
            <p className="text-sm text-muted-foreground">Historical Network Traffic</p>
          </div>
          <div className="text-2xl font-bold text-primary">{getCurrentTime()}</div>
        </div>

        <div className="space-y-2">
          <Slider
            value={[value]}
            onValueChange={(val) => onChange(val[0])}
            min={0}
            max={100}
            step={1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            {timeLabels.map((label, idx) => (
              <span key={idx}>{label}</span>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsPlaying(!isPlaying)}
            className="border-primary/50 hover:bg-primary/10"
          >
            {isPlaying ? (
              <><Pause className="w-4 h-4 mr-2" /> Pause</>
            ) : (
              <><Play className="w-4 h-4 mr-2" /> Play</>
            )}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleReset}
            className="border-primary/50 hover:bg-primary/10"
          >
            <RotateCcw className="w-4 h-4 mr-2" /> Reset
          </Button>
        </div>
      </div>
    </Card>
  );
}
