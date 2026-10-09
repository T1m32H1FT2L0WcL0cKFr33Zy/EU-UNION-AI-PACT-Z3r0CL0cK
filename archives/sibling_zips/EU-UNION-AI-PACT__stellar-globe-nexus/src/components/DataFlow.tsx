import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface DataFlowProps {
  start: THREE.Vector3;
  end: THREE.Vector3;
  color?: string;
}

export function DataFlow({ start, end, color = "#4dd4f7" }: DataFlowProps) {
  const particlesRef = useRef<THREE.Points>(null);
  const progressRef = useRef(0);

  const curve = useMemo(() => {
    return new THREE.QuadraticBezierCurve3(
      start,
      start.clone().lerp(end, 0.5).multiplyScalar(1.3),
      end
    );
  }, [start, end]);

  const { positions, count } = useMemo(() => {
    const count = 20;
    const positions = new Float32Array(count * 3);
    
    for (let i = 0; i < count; i++) {
      const point = curve.getPoint(i / count);
      positions[i * 3] = point.x;
      positions[i * 3 + 1] = point.y;
      positions[i * 3 + 2] = point.z;
    }
    
    return { positions, count };
  }, [curve]);

  useFrame((state, delta) => {
    if (particlesRef.current) {
      progressRef.current += delta * 0.3;
      
      if (progressRef.current > 1) {
        progressRef.current = 0;
      }

      const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
      
      for (let i = 0; i < count; i++) {
        const t = (progressRef.current + i / count) % 1;
        const point = curve.getPoint(t);
        positions[i * 3] = point.x;
        positions[i * 3 + 1] = point.y;
        positions[i * 3 + 2] = point.z;
      }
      
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.15}
        color={color}
        transparent
        opacity={0.8}
        sizeAttenuation
      />
    </points>
  );
}
