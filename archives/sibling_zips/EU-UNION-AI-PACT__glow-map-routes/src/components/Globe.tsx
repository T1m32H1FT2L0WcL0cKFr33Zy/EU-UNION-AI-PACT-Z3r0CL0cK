import { useRef } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { OrbitControls, Sphere, Stars } from "@react-three/drei";
import * as THREE from "three";
import earthTexture from "@/assets/earth-texture.png";

const Earth = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const texture = useLoader(THREE.TextureLoader, earthTexture);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.0008;
    }
  });

  return (
    <>
      {/* Main Earth sphere with realistic texture */}
      <Sphere ref={meshRef} args={[2, 128, 128]}>
        <meshPhongMaterial
          map={texture}
          emissive="#004455"
          emissiveIntensity={0.25}
          shininess={60}
          specular="#66ddff"
          specularMap={texture}
        />
      </Sphere>

      {/* Inner cyan glow - very close to surface */}
      <Sphere args={[2.04, 64, 64]}>
        <meshBasicMaterial
          color="#00ffff"
          transparent
          opacity={0.35}
          side={THREE.BackSide}
        />
      </Sphere>

      {/* Middle cyan glow layer */}
      <Sphere args={[2.10, 64, 64]}>
        <meshBasicMaterial
          color="#00ddee"
          transparent
          opacity={0.28}
          side={THREE.BackSide}
        />
      </Sphere>

      {/* Outer cyan glow layer */}
      <Sphere args={[2.18, 64, 64]}>
        <meshBasicMaterial
          color="#00ccdd"
          transparent
          opacity={0.18}
          side={THREE.BackSide}
        />
      </Sphere>

      {/* Far outer atmospheric glow */}
      <Sphere args={[2.30, 64, 64]}>
        <meshBasicMaterial
          color="#00bbcc"
          transparent
          opacity={0.08}
          side={THREE.BackSide}
        />
      </Sphere>
    </>
  );
};

export const Globe = () => {
  return (
    <div className="relative w-full h-screen bg-[#000510]">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
      >
        {/* Cosmos with realistic stars */}
        <Stars 
          radius={150} 
          depth={80} 
          count={8000} 
          factor={5} 
          saturation={0} 
          fade 
          speed={0.3}
        />
        
        {/* Main directional light - simulating sun from front-right */}
        <directionalLight position={[8, 4, 6]} intensity={2.0} color="#ffffff" />
        
        {/* Ambient light for base illumination */}
        <ambientLight intensity={0.25} />
        
        {/* Cyan rim lights for atmospheric glow effect */}
        <pointLight position={[-6, 0, -4]} intensity={0.8} color="#00ffff" />
        <pointLight position={[0, 6, 0]} intensity={0.5} color="#00ddff" />
        <pointLight position={[0, -4, 2]} intensity={0.4} color="#00ccee" />
        
        <Earth />
        
        <OrbitControls
          enablePan={false}
          enableZoom={true}
          minDistance={4}
          maxDistance={10}
          autoRotate={true}
          autoRotateSpeed={0.5}
        />
      </Canvas>
    </div>
  );
};
