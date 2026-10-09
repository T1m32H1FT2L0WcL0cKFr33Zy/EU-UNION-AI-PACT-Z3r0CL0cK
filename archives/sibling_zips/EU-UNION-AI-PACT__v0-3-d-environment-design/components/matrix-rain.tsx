"use client"

import { useRef, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import type * as THREE from "three"

export function MatrixRain() {
  const pointsRef = useRef<THREE.Points>(null)

  const [positions, colors, speeds] = useMemo(() => {
    const count = 1000
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const speeds = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      const i3 = i * 3

      // Distribute in background cylinder
      const angle = Math.random() * Math.PI * 2
      const radius = 5 + Math.random() * 3
      positions[i3] = Math.cos(angle) * radius
      positions[i3 + 1] = Math.random() * 10 - 5
      positions[i3 + 2] = Math.sin(angle) * radius

      // Green matrix color
      colors[i3] = 0.2
      colors[i3 + 1] = 1
      colors[i3 + 2] = 0.3

      speeds[i] = 0.5 + Math.random() * 1.5
    }

    return [positions, colors, speeds]
  }, [])

  useFrame((state, delta) => {
    if (!pointsRef.current) return

    const posArray = pointsRef.current.geometry.attributes.position.array as Float32Array

    for (let i = 0; i < posArray.length / 3; i++) {
      const i3 = i * 3
      posArray[i3 + 1] -= speeds[i] * delta * 2

      // Reset to top when reaching bottom
      if (posArray[i3 + 1] < -5) {
        posArray[i3 + 1] = 5
      }
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={positions.length / 3} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={colors.length / 3} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.05} vertexColors transparent opacity={0.6} sizeAttenuation />
    </points>
  )
}
