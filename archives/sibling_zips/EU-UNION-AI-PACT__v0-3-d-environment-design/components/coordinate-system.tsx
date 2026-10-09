"use client"

import { Html } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import { useRef, useState, useEffect } from "react"
import type * as THREE from "three"

export function CoordinateSystem() {
  const groupRef = useRef<THREE.Group>(null)
  const [coords, setCoords] = useState({ lat: 0, lon: 0 })

  useEffect(() => {
    // Simulate geolocation updates
    const interval = setInterval(() => {
      setCoords({
        lat: Math.random() * 180 - 90,
        lon: Math.random() * 360 - 180,
      })
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.2
    }
  })

  return (
    <group ref={groupRef}>
      {/* Coordinate grid lines */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2, 2.05, 64]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.5} />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, Math.PI / 4]}>
        <ringGeometry args={[2.2, 2.25, 64]} />
        <meshBasicMaterial color="#60a5fa" transparent opacity={0.4} />
      </mesh>

      {/* Coordinate display */}
      <Html position={[0, -3, 0]} center>
        <div className="rounded-lg bg-slate-900/80 px-4 py-2 font-mono text-xs text-green-400 backdrop-blur-sm">
          <div>LAT: {coords.lat.toFixed(4)}°</div>
          <div>LON: {coords.lon.toFixed(4)}°</div>
          <div className="mt-1 text-yellow-400">SYNC: ACTIVE</div>
        </div>
      </Html>

      {/* Cross-process indicators */}
      <Html position={[-3.5, 2, 0]} center>
        <div className="space-y-1 text-xs">
          <div className="rounded bg-blue-500/30 px-2 py-1 text-blue-200">Frontend</div>
          <div className="rounded bg-green-500/30 px-2 py-1 text-green-200">Middleware</div>
          <div className="rounded bg-purple-500/30 px-2 py-1 text-purple-200">Backend</div>
        </div>
      </Html>
    </group>
  )
}
