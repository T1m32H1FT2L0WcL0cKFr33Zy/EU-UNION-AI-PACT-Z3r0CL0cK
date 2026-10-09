import { useRef, useMemo } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { DataFlow } from './DataFlow';
import { ThemeConfig } from '@/lib/themes';

// Generate random geolocation points
const generateGeoPoints = (count: number) => {
  const points: Array<{ lat: number; lon: number; name: string }> = [];
  const cities = ['New York', 'London', 'Tokyo', 'Sydney', 'Mumbai', 'Dubai', 'São Paulo', 'Singapore'];
  
  for (let i = 0; i < count; i++) {
    points.push({
      lat: (Math.random() - 0.5) * 180,
      lon: (Math.random() - 0.5) * 360,
      name: cities[i % cities.length],
    });
  }
  return points;
};

// Convert lat/lon to 3D coordinates
const latLonToVector3 = (lat: number, lon: number, radius: number) => {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  
  return new THREE.Vector3(
    -(radius * Math.sin(phi) * Math.cos(theta)),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
};

interface GlobeProps {
  rotationSpeed?: number;
  onCityClick?: (city: { name: string; lat: number; lon: number; connections: number; dataFlow: string; status: 'active' | 'inactive' }) => void;
  theme: ThemeConfig;
}

export function Globe({ rotationSpeed = 0.1, onCityClick, theme }: GlobeProps) {
  const globeRef = useRef<THREE.Group>(null);
  const geoPoints = useMemo(() => generateGeoPoints(8), []);

  useFrame((state) => {
    if (globeRef.current) {
      globeRef.current.rotation.y = state.clock.getElapsedTime() * rotationSpeed;
    }
  });

  const handleCityClick = (e: ThreeEvent<MouseEvent>, point: { lat: number; lon: number; name: string }) => {
    e.stopPropagation();
    if (onCityClick) {
      onCityClick({
        name: point.name,
        lat: point.lat,
        lon: point.lon,
        connections: Math.floor(Math.random() * 50) + 10,
        dataFlow: `${(Math.random() * 1000).toFixed(1)} Mbps`,
        status: Math.random() > 0.3 ? 'active' : 'inactive',
      });
    }
  };

  // Create connection arcs between points
  const connections = useMemo(() => {
    const arcs: Array<{ start: THREE.Vector3; end: THREE.Vector3 }> = [];
    
    for (let i = 0; i < geoPoints.length - 1; i++) {
      const start = latLonToVector3(geoPoints[i].lat, geoPoints[i].lon, 5.1);
      const end = latLonToVector3(geoPoints[i + 1].lat, geoPoints[i + 1].lon, 5.1);
      arcs.push({ start, end });
    }
    
    return arcs;
  }, [geoPoints]);

  return (
    <group ref={globeRef}>
      {/* Earth Sphere */}
      <mesh>
        <sphereGeometry args={[5, 64, 64]} />
        <meshPhongMaterial
          color={theme.globeColor}
          emissive={theme.globeEmissive}
          emissiveIntensity={0.3}
          wireframe
          transparent
          opacity={0.4}
        />
      </mesh>

      {/* Inner glow sphere */}
      <mesh>
        <sphereGeometry args={[4.95, 32, 32]} />
        <meshBasicMaterial
          color={theme.primary}
          transparent
          opacity={0.1}
        />
      </mesh>

      {/* Geolocation points */}
      {geoPoints.map((point, idx) => {
        const pos = latLonToVector3(point.lat, point.lon, 5.1);
        return (
          <mesh 
            key={idx} 
            position={pos}
            onClick={(e) => handleCityClick(e, point)}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'default';
            }}
          >
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshBasicMaterial color={theme.primary} />
            <pointLight color={theme.glow} intensity={2} distance={2} />
          </mesh>
        );
      })}

      {/* Connection arcs */}
      {connections.map((arc, idx) => {
        const curve = new THREE.QuadraticBezierCurve3(
          arc.start,
          arc.start.clone().lerp(arc.end, 0.5).multiplyScalar(1.3),
          arc.end
        );
        const points = curve.getPoints(50);

        return (
          <group key={idx}>
            <mesh>
              <tubeGeometry args={[curve, 50, 0.02, 8, false]} />
              <meshBasicMaterial color={theme.primary} transparent opacity={0.4} />
            </mesh>
            <DataFlow start={arc.start} end={arc.end} color={theme.primary} />
          </group>
        );
      })}

      {/* Atmosphere ring */}
      <mesh>
        <ringGeometry args={[5.2, 5.4, 64]} />
        <meshBasicMaterial
          color={theme.primary}
          transparent
          opacity={0.3}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
