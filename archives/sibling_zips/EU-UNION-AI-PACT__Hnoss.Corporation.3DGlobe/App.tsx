import React, { useState, useRef, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { HologramScene, LocationData } from './components/HologramScene';
import { UIOverlay } from './components/UIOverlay';
import { ChatAssistant } from './components/ChatAssistant';
import { TribunalSigil } from './components/TribunalSigil';
import { CodeAgentPanel } from './components/CodeAgentPanel';
import * as THREE from 'three';

const App: React.FC = () => {
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(null);
  const [phoenixMode, setPhoenixMode] = useState(false);
  
  // --- CINEMATIC STATE ---
  const [isAIProcessing, setIsAIProcessing] = useState(false);
  const [cameraFocus, setCameraFocus] = useState<THREE.Vector3 | null>(null);
  const [systemEvent, setSystemEvent] = useState<string | null>(null);

  // --- LIGHTNING SYSTEM ---
  const flashRef = useRef<HTMLDivElement>(null);

  const triggerFlash = useCallback((type: 'single' | 'double' | 'soft') => {
    const el = flashRef.current;
    if (!el) return;

    // Reset
    el.style.transition = 'none';
    el.style.opacity = '0';
    
    // Force Reflow
    void el.offsetWidth;

    if (type === 'double') {
        // Impact 1
        el.style.transition = 'opacity 50ms ease-out';
        el.style.opacity = '0.8'; // Bright
        setTimeout(() => {
            el.style.opacity = '0';
            // Impact 2 (delayed)
            setTimeout(() => {
               el.style.opacity = '1'; // Max Brightness
               setTimeout(() => {
                   el.style.transition = 'opacity 300ms ease-out';
                   el.style.opacity = '0';
               }, 100);
            }, 120);
        }, 80);
    } else if (type === 'single') {
        el.style.transition = 'opacity 50ms ease-out';
        el.style.opacity = '0.6';
        setTimeout(() => {
            el.style.transition = 'opacity 250ms ease-out';
            el.style.opacity = '0';
        }, 100);
    } else if (type === 'soft') {
        el.style.transition = 'opacity 500ms ease-in-out';
        el.style.opacity = '0.15';
        setTimeout(() => {
            el.style.opacity = '0';
        }, 600);
    }
  }, []);

  const handleInitTools = useCallback(() => {
      // Create unique event ID to trigger effect
      setSystemEvent(`init-tools-${Date.now()}`);
      triggerFlash('single');
  }, [triggerFlash]);

  return (
    <div className="relative w-full h-screen bg-[#050005] overflow-hidden">
      
      {/* --- LIGHTNING OVERLAY (Cinematic Flash) --- */}
      <div 
        ref={flashRef}
        id="lightning"
        className="fixed inset-0 bg-white z-[9999] pointer-events-none opacity-0 mix-blend-screen"
      ></div>

      {/* --- CINEMA VIGNETTE (Depth & Focus) - BRIGHTER VERSION --- */}
      <div 
        className="absolute inset-0 pointer-events-none z-[90]"
        style={{
          // Reduced intensity to allow more brightness, especially at edges
          background: 'radial-gradient(circle at center, transparent 40%, rgba(0,0,0,0.2) 85%, rgba(0,0,0,0.5) 100%)'
        }}
      ></div>

      {/* --- COLOR GRADING OVERLAY --- */}
      <div className="absolute inset-0 pointer-events-none z-[5] mix-blend-overlay opacity-30"
           style={{
             background: 'radial-gradient(circle at center, rgba(0, 180, 255, 0.1) 0%, rgba(0, 0, 0, 0.6) 90%)'
           }}
      ></div>
      
      {/* Background Ambience Shift */}
      <div className={`absolute inset-0 transition-colors duration-1000 pointer-events-none z-0 ${phoenixMode ? 'bg-red-950/20' : 'bg-transparent'}`}></div>

      <UIOverlay 
        selectedLocation={selectedLocation} 
        onSelectLocation={(loc) => {
            setSelectedLocation(loc);
            setCameraFocus(null); 
        }}
        phoenixMode={phoenixMode}
        setPhoenixMode={(active) => {
            setPhoenixMode(active);
            // TRIGGER DOUBLE FLASH ON MODE CHANGE
            triggerFlash('double');
        }}
        onFlash={triggerFlash}
        onInitTools={handleInitTools}
      />
      
      <ChatAssistant 
        onAIStateChange={setIsAIProcessing}
        setCameraFocus={setCameraFocus}
        onFlash={triggerFlash}
        systemEvent={systemEvent}
      />

      <CodeAgentPanel />
      
      <TribunalSigil isActive={isAIProcessing} />
      
      <Canvas
        camera={{ position: [0, 0, 18], fov: 60 }}
        gl={{ antialias: true }}
        dpr={window.devicePixelRatio}
      >
        <HologramScene 
          onSelect={setSelectedLocation} 
          selectedLocation={selectedLocation} 
          phoenixMode={phoenixMode}
          externalCameraFocus={cameraFocus}
        />
      </Canvas>
    </div>
  );
};

export default App;