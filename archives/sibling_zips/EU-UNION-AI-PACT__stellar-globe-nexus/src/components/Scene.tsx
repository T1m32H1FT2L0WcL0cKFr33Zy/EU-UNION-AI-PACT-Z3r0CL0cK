import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { Globe } from './Globe';
import { StarField } from './StarField';
import { useEffect, useRef } from 'react';
import { ThemeConfig } from '@/lib/themes';

interface SceneProps {
  starDensity?: number;
  connectionFrequency?: number;
  rotationSpeed?: number;
  cameraDistance?: number;
  onCityClick?: (city: { name: string; lat: number; lon: number; connections: number; dataFlow: string; status: 'active' | 'inactive' }) => void;
  theme: ThemeConfig;
}

function CameraController({ distance }: { distance: number }) {
  const { camera } = useThree();
  
  useEffect(() => {
    camera.position.setLength(distance);
  }, [distance, camera]);
  
  return null;
}

export function Scene({ 
  starDensity = 3000, 
  connectionFrequency = 100,
  rotationSpeed = 0.1,
  cameraDistance = 20,
  onCityClick,
  theme
}: SceneProps) {
  const controlsRef = useRef<any>(null);

  return (
    <div className="fixed inset-0 w-full h-full">
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 0, cameraDistance]} />
        <CameraController distance={cameraDistance} />
        <OrbitControls
          ref={controlsRef}
          enableZoom={true}
          enablePan={false}
          minDistance={10}
          maxDistance={50}
          autoRotate
          autoRotateSpeed={rotationSpeed}
        />
        
        {/* Lighting */}
        <ambientLight intensity={0.3} />
        <pointLight position={[10, 10, 10]} intensity={1} color={theme.glow} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color={theme.glow} />

        {/* Main elements */}
        <StarField count={starDensity} connectionCount={connectionFrequency} theme={theme} />
        <Globe rotationSpeed={rotationSpeed} onCityClick={onCityClick} theme={theme} />
      </Canvas>
    </div>
  );
}
