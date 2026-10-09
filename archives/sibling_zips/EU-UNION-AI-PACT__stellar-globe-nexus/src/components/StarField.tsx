import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ThemeConfig } from '@/lib/themes';

interface StarFieldProps {
  count?: number;
  connectionCount?: number;
  theme: ThemeConfig;
}

export function StarField({ count = 5000, connectionCount = 100, theme }: StarFieldProps) {
  const points = useRef<THREE.Points>(null);

  const [positions, connections] = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const connections: number[][] = [];

    // Generate random star positions
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const radius = 50 + Math.random() * 100;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = radius * Math.cos(phi);
    }

    // Create connections between nearby stars
    for (let i = 0; i < Math.min(count, connectionCount); i++) {
      const nearbyStars: number[] = [];
      const i3 = i * 3;
      const pos1 = new THREE.Vector3(positions[i3], positions[i3 + 1], positions[i3 + 2]);

      for (let j = i + 1; j < count; j++) {
        const j3 = j * 3;
        const pos2 = new THREE.Vector3(positions[j3], positions[j3 + 1], positions[j3 + 2]);
        const distance = pos1.distanceTo(pos2);

        if (distance < 15 && nearbyStars.length < 3) {
          nearbyStars.push(j);
        }
      }

      if (nearbyStars.length > 0) {
        connections.push([i, ...nearbyStars]);
      }
    }

    return [positions, connections];
  }, [count, connectionCount]);

  useFrame((state) => {
    if (points.current) {
      points.current.rotation.y = state.clock.getElapsedTime() * 0.01;
    }
  });

  return (
    <>
      <points ref={points}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={count}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.5}
          color={theme.particleColor}
          transparent
          opacity={0.8}
          sizeAttenuation
        />
      </points>

      {/* Constellation lines */}
      {connections.map((connection, idx) => {
        const points: THREE.Vector3[] = connection.map((i) => {
          const i3 = i * 3;
          return new THREE.Vector3(positions[i3], positions[i3 + 1], positions[i3 + 2]);
        });

        const geometry = new THREE.BufferGeometry().setFromPoints(points);

        return (
          <primitive key={idx} object={new THREE.Line(geometry, new THREE.LineBasicMaterial({ 
            color: theme.network, 
            transparent: true, 
            opacity: 0.2 
          }))} />
        );
      })}
    </>
  );
}
