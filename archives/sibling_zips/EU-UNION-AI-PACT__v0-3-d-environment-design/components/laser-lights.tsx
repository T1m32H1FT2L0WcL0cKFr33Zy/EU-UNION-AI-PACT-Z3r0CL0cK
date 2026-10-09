"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import type * as THREE from "three"

export function LaserLights() {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()

    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.3

      groupRef.current.children.forEach((child, i) => {
        child.rotation.z = t * (1 + i * 0.2)
        const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial
        material.opacity = 0.3 + Math.sin(t * 3 + i) * 0.2
      })
    }
  })

  const lasers = []
  const colors = ["#ff0080", "#00ff80", "#0080ff", "#ffff00", "#ff00ff", "#00ffff"]

  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2
    const x = Math.cos(angle) * 6
    const z = Math.sin(angle) * 6

    lasers.push(
      <mesh key={i} position={[x, 0, z]} rotation={[0, -angle, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 12, 8]} />
        <meshBasicMaterial color={colors[i]} transparent opacity={0.4} />
      </mesh>,
    )
  }

  return <group ref={groupRef}>{lasers}</group>
}
