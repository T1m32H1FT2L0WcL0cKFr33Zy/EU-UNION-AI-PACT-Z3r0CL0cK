import { Theme } from '@/components/ThemeSelector';

export interface ThemeConfig {
  background: string;
  primary: string;
  glow: string;
  star: string;
  network: string;
  particleColor: string;
  globeColor: string;
  globeEmissive: string;
}

export const themeConfigs: Record<Theme, ThemeConfig> = {
  'deep-space': {
    background: '#0a1929',
    primary: '#4dd4f7',
    glow: '#4dd4f7',
    star: '#e0f7ff',
    network: '#4dd4f7',
    particleColor: '#e0f7ff',
    globeColor: '#0a1929',
    globeEmissive: '#1a3a52',
  },
  'nebula': {
    background: '#2d1b4e',
    primary: '#b794f6',
    glow: '#ec4899',
    star: '#fbbf24',
    network: '#ec4899',
    particleColor: '#f0abfc',
    globeColor: '#2d1b4e',
    globeEmissive: '#6b21a8',
  },
  'aurora': {
    background: '#0f2a1f',
    primary: '#10b981',
    glow: '#10b981',
    star: '#bfdbfe',
    network: '#3b82f6',
    particleColor: '#86efac',
    globeColor: '#0f2a1f',
    globeEmissive: '#065f46',
  },
  'matrix': {
    background: '#000000',
    primary: '#00ff41',
    glow: '#00ff41',
    star: '#00ff41',
    network: '#00ff41',
    particleColor: '#00ff41',
    globeColor: '#000000',
    globeEmissive: '#003b00',
  },
};
