import { Scene } from '@/components/Scene';
import { Button } from '@/components/ui/button';
import { ControlPanel } from '@/components/ControlPanel';
import { CityInfoCard } from '@/components/CityInfoCard';
import { StatsDashboard } from '@/components/StatsDashboard';
import { TimelineControl } from '@/components/TimelineControl';
import { ThemeSelector, Theme } from '@/components/ThemeSelector';
import { useState } from 'react';
import { themeConfigs } from '@/lib/themes';
import { BarChart3 } from 'lucide-react';

const Index = () => {
  const [starDensity, setStarDensity] = useState(3000);
  const [connectionFrequency, setConnectionFrequency] = useState(100);
  const [rotationSpeed, setRotationSpeed] = useState(0.5);
  const [cameraDistance, setCameraDistance] = useState(20);
  const [selectedCity, setSelectedCity] = useState<{
    name: string;
    lat: number;
    lon: number;
    connections: number;
    dataFlow: string;
    status: 'active' | 'inactive';
  } | null>(null);
  const [showDashboard, setShowDashboard] = useState(false);
  const [timelineValue, setTimelineValue] = useState(50);
  const [currentTheme, setCurrentTheme] = useState<Theme>('deep-space');

  const activeTheme = themeConfigs[currentTheme];

  return (
    <div className="relative min-h-screen overflow-hidden" style={{ backgroundColor: activeTheme.background }}>
      <Scene 
        starDensity={starDensity}
        connectionFrequency={connectionFrequency}
        rotationSpeed={rotationSpeed}
        cameraDistance={cameraDistance}
        onCityClick={setSelectedCity}
        theme={activeTheme}
      />
      
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
        <div className="text-center space-y-6 max-w-4xl mx-auto animate-fade-in">
          <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-primary via-network to-primary bg-clip-text text-transparent animate-pulse-glow">
            Global Network
          </h1>
          <p className="text-xl md:text-2xl text-foreground/80 max-w-2xl mx-auto">
            Real-time geospatial visualization connecting the world
          </p>
          
          <div className="flex gap-4 justify-center pt-8">
            <Button 
              size="lg"
              onClick={() => setShowDashboard(true)}
              style={{ 
                backgroundColor: activeTheme.primary,
                color: activeTheme.background
              }}
              className="font-semibold shadow-lg transition-all hover:scale-105"
            >
              <BarChart3 className="w-5 h-5 mr-2" />
              View Dashboard
            </Button>
            <Button 
              size="lg"
              variant="outline"
              style={{ 
                borderColor: activeTheme.primary,
                color: activeTheme.primary
              }}
              className="font-semibold transition-all hover:scale-105 hover:bg-white/5"
            >
              Learn More
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-16 max-w-3xl mx-auto">
            <div className="bg-card/50 backdrop-blur-sm p-6 rounded-lg border border-border/50 hover:border-primary/50 transition-all hover:scale-105">
              <div className="text-3xl font-bold text-primary mb-2">5000+</div>
              <div className="text-sm text-muted-foreground">Connected Nodes</div>
            </div>
            <div className="bg-card/50 backdrop-blur-sm p-6 rounded-lg border border-border/50 hover:border-primary/50 transition-all hover:scale-105">
              <div className="text-3xl font-bold text-primary mb-2">150+</div>
              <div className="text-sm text-muted-foreground">Countries Linked</div>
            </div>
            <div className="bg-card/50 backdrop-blur-sm p-6 rounded-lg border border-border/50 hover:border-primary/50 transition-all hover:scale-105">
              <div className="text-3xl font-bold text-primary mb-2">Real-time</div>
              <div className="text-sm text-muted-foreground">Data Streaming</div>
            </div>
          </div>
        </div>
      </div>

      {/* Gradient overlays */}
      <div className="fixed inset-0 bg-gradient-to-t from-background via-transparent to-transparent pointer-events-none" />
      <div className="fixed inset-0 bg-gradient-to-b from-background/50 via-transparent to-transparent pointer-events-none" />

      {/* Control Panel */}
      <ControlPanel
        starDensity={starDensity}
        onStarDensityChange={setStarDensity}
        connectionFrequency={connectionFrequency}
        onConnectionFrequencyChange={setConnectionFrequency}
        rotationSpeed={rotationSpeed}
        onRotationSpeedChange={setRotationSpeed}
        cameraDistance={cameraDistance}
        onCameraDistanceChange={setCameraDistance}
      />

      {/* City Info Card */}
      {selectedCity && (
        <CityInfoCard
          city={selectedCity}
          onClose={() => setSelectedCity(null)}
        />
      )}

      {/* Stats Dashboard */}
      {showDashboard && (
        <StatsDashboard 
          onClose={() => setShowDashboard(false)} 
          timelineValue={timelineValue}
        />
      )}

      {/* Timeline Control */}
      {!showDashboard && (
        <TimelineControl 
          value={timelineValue}
          onChange={setTimelineValue}
        />
      )}

      {/* Theme Selector */}
      {!showDashboard && (
        <ThemeSelector 
          currentTheme={currentTheme}
          onThemeChange={setCurrentTheme}
        />
      )}
    </div>
  );
};

export default Index;
