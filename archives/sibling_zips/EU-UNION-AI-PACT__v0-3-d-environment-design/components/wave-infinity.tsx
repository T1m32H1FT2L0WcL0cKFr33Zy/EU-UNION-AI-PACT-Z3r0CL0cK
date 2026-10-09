"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"

export function WaveInfinity() {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()

    if (groupRef.current) {
      groupRef.current.children.forEach((child, i) => {
        const offset = i * 0.5
        child.position.y = Math.sin(t * 2 + offset) * 0.3 + i * 0.8 - 2
        child.rotation.z = Math.sin(t + offset) * 0.2

        const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial
        material.opacity = 0.4 + Math.sin(t * 2 + offset) * 0.2
      })
    }
  })

  // Create Christmas tree wave pattern
  const waves = []
  for (let i = 0; i < 8; i++) {
    const radius = 3 - i * 0.3
    const points = []

    for (let j = 0; j <= 100; j++) {
      const angle = (j / 100) * Math.PI * 2
      const x = Math.cos(angle) * radius
      const z = Math.sin(angle) * radius
      const y = Math.sin(angle * 3) * 0.2
      points.push(new THREE.Vector3(x, y, z))
    }

    const curve = new THREE.CatmullRomCurve3(points, true)

    waves.push(
      <mesh key={i}>
        <tubeGeometry args={[curve, 100, 0.02, 8, true]} />
        <meshBasicMaterial color={i % 2 === 0 ? "#fbbf24" : "#60a5fa"} transparent opacity={0.5} />
      </mesh>,
    )
  }

  return <group ref={groupRef}>{waves}</group>
}
