"use client"

import { useRef, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import type * as THREE from "three"

export function ConfettiParticles() {
  const pointsRef = useRef<THREE.Points>(null)

  const [positions, colors, velocities, rotations] = useMemo(() => {
    const count = 500
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const velocities = new Float32Array(count * 3)
    const rotations = new Float32Array(count)

    const confettiColors = [
      [1, 0.84, 0], // Gold
      [0.38, 0.65, 0.95], // Blue
      [0.93, 0.29, 0.6], // Pink
      [0.6, 0.8, 0.2], // Green
      [0.95, 0.5, 0.2], // Orange
    ]

    for (let i = 0; i < count; i++) {
      const i3 = i * 3

      positions[i3] = (Math.random() - 0.5) * 8
      positions[i3 + 1] = 5 + Math.random() * 3
      positions[i3 + 2] = (Math.random() - 0.5) * 8

      const color = confettiColors[Math.floor(Math.random() * confettiColors.length)]
      colors[i3] = color[0]
      colors[i3 + 1] = color[1]
      colors[i3 + 2] = color[2]

      velocities[i3] = (Math.random() - 0.5) * 0.5
      velocities[i3 + 1] = -0.5 - Math.random() * 0.5
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.5

      rotations[i] = Math.random() * Math.PI * 2
    }

    return [positions, colors, velocities, rotations]
  }, [])

  useFrame((state, delta) => {
    if (!pointsRef.current) return

    const posArray = pointsRef.current.geometry.attributes.position.array as Float32Array

    for (let i = 0; i < posArray.length / 3; i++) {
      const i3 = i * 3

      posArray[i3] += velocities[i3] * delta
      posArray[i3 + 1] += velocities[i3 + 1] * delta
      posArray[i3 + 2] += velocities[i3 + 2] * delta

      rotations[i] += delta * 2

      // Reset when falling below
      if (posArray[i3 + 1] < -5) {
        posArray[i3] = (Math.random() - 0.5) * 8
        posArray[i3 + 1] = 8
        posArray[i3 + 2] = (Math.random() - 0.5) * 8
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
      <pointsMaterial size={0.08} vertexColors transparent opacity={0.9} sizeAttenuation />
    </points>
  )
}
