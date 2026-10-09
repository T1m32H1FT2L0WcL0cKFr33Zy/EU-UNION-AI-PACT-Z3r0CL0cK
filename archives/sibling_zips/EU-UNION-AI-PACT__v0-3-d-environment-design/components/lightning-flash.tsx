"use client"

import { useRef, useState } from "react"
import { useFrame } from "@react-three/fiber"
import type * as THREE from "three"

export function LightningFlash() {
  const lightRef = useRef<THREE.PointLight>(null)
  const [intensity, setIntensity] = useState(0)

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()

    // Random lightning strikes
    if (Math.random() < 0.01) {
      setIntensity(15)
    } else {
      setIntensity((prev) => Math.max(0, prev * 0.9))
    }

    if (lightRef.current) {
      lightRef.current.intensity = intensity

      // Move lightning position
      lightRef.current.position.x = Math.sin(t * 2) * 3
      lightRef.current.position.z = Math.cos(t * 2) * 3
    }
  })

  return (
    <>
      <pointLight ref={lightRef} position={[0, 5, 0]} color="#ffffff" intensity={intensity} distance={20} />

      {intensity > 5 && (
        <mesh position={[0, 5, 0]}>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      )}
    </>
  )
}
