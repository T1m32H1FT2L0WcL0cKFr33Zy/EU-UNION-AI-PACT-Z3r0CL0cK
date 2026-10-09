"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { OrbitControls, Environment, PerspectiveCamera, Html } from "@react-three/drei"
import type * as THREE from "three"
import { StarCube } from "./star-cube"
import { WaveInfinity } from "./wave-infinity"
import { MatrixRain } from "./matrix-rain"
import { ConfettiParticles } from "./confetti-particles"
import { LaserLights } from "./laser-lights"
import { LightningFlash } from "./lightning-flash"
import { LayeredScenes } from "./layered-scenes"
import { CoordinateSystem } from "./coordinate-system"

export function HarmonyScene() {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null)
  const groupRef = useRef<THREE.Group>(null)

  // Camera animation - circular movement
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 0.15
    if (cameraRef.current) {
      cameraRef.current.position.x = Math.sin(t) * 8
      cameraRef.current.position.z = Math.cos(t) * 8
      cameraRef.current.position.y = Math.sin(t * 0.5) * 2 + 2
      cameraRef.current.lookAt(0, 0, 0)
    }

    // Gentle rotation of entire scene
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.1
    }
  })

  return (
    <>
      <PerspectiveCamera ref={cameraRef} makeDefault position={[0, 2, 8]} />
      <OrbitControls enableZoom={true} enablePan={true} maxDistance={15} minDistance={3} />

      {/* Lighting setup */}
      <ambientLight intensity={0.3} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <pointLight position={[-10, -10, -5]} intensity={0.5} color="#4080ff" />
      <spotLight position={[0, 10, 0]} intensity={0.8} angle={0.6} penumbra={1} color="#ffd700" />

      <Environment preset="night" />

      <group ref={groupRef}>
        <StarCube />

        {/* Wave Infinity Pattern - Christmas tree style */}
        <WaveInfinity />

        {/* Coordinate System - Geolocation style */}
        <CoordinateSystem />

        {/* Layered Scenes - Multiple depths */}
        <LayeredScenes />

        {/* Lightning Flash Effects */}
        <LightningFlash />

        {/* Confetti falling from sky */}
        <ConfettiParticles />

        {/* Laser Lights in background */}
        <LaserLights />

        {/* Matrix Code Animation */}
        <MatrixRain />
      </group>

      {/* HTML Overlay Labels */}
      <Html position={[0, 4, 0]} center>
        <div className="pointer-events-none select-none text-center">
          <h1 className="text-4xl font-bold text-yellow-400 drop-shadow-[0_0_10px_rgba(255,215,0,0.8)]">
            H31wW3TH1Hm3H
          </h1>
          <p className="mt-2 text-sm text-blue-200">Heimkehr & Weisheit – Globale Verantwortung</p>
        </div>
      </Html>
    </>
  )
}
