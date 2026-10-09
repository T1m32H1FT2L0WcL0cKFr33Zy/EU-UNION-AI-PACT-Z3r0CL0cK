import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, Palette } from 'lucide-react';

export type Theme = 'deep-space' | 'nebula' | 'aurora' | 'matrix';

interface ThemeSelectorProps {
  currentTheme: Theme;
  onThemeChange: (theme: Theme) => void;
}

const themes: Array<{ id: Theme; name: string; colors: string[] }> = [
  { 
    id: 'deep-space', 
    name: 'Deep Space', 
    colors: ['#0a1929', '#4dd4f7', '#1a3a52'] 
  },
  { 
    id: 'nebula', 
    name: 'Nebula', 
    colors: ['#2d1b4e', '#b794f6', '#ec4899'] 
  },
  { 
    id: 'aurora', 
    name: 'Aurora', 
    colors: ['#0f2a1f', '#10b981', '#3b82f6'] 
  },
  { 
    id: 'matrix', 
    name: 'Matrix', 
    colors: ['#000000', '#00ff41', '#003b00'] 
  },
];

export function ThemeSelector({ currentTheme, onThemeChange }: ThemeSelectorProps) {
  return (
    <Card className="fixed top-6 right-6 z-50 w-64 bg-card/95 backdrop-blur-sm border-primary/30 shadow-lg shadow-glow/20">
      <div className="p-6 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Palette className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold text-foreground">Themes</h3>
        </div>

        <div className="space-y-2">
          {themes.map((theme) => (
            <Button
              key={theme.id}
              variant={currentTheme === theme.id ? "default" : "outline"}
              className={`w-full justify-start gap-3 ${
                currentTheme === theme.id 
                  ? 'bg-primary text-primary-foreground' 
                  : 'border-border hover:bg-muted'
              }`}
              onClick={() => onThemeChange(theme.id)}
            >
              <div className="flex gap-1">
                {theme.colors.map((color, idx) => (
                  <div
                    key={idx}
                    className="w-4 h-4 rounded-full border border-white/20"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <span>{theme.name}</span>
              {currentTheme === theme.id && <Sparkles className="w-4 h-4 ml-auto" />}
            </Button>
          ))}
        </div>
      </div>
    </Card>
  );
}
