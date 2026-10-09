"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { Sphere } from "@react-three/drei"

export function LivingEarth() {
  const meshRef = useRef<THREE.Mesh>(null)
  const glowRef = useRef<THREE.Mesh>(null)

  // Create earth texture with colors representing life, joy, harmony
  const earthTexture = useMemo(() => {
    const canvas = document.createElement("canvas")
    canvas.width = 1024
    canvas.height = 512
    const ctx = canvas.getContext("2d")!

    // Create gradient representing life and harmony
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
    gradient.addColorStop(0, "#1e40af") // Deep blue
    gradient.addColorStop(0.3, "#10b981") // Green - life
    gradient.addColorStop(0.5, "#fbbf24") // Gold - joy
    gradient.addColorStop(0.7, "#ec4899") // Pink - love
    gradient.addColorStop(1, "#8b5cf6") // Purple - hope

    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Add continents pattern
    ctx.fillStyle = "rgba(34, 197, 94, 0.6)"
    for (let i = 0; i < 50; i++) {
      const x = Math.random() * canvas.width
      const y = Math.random() * canvas.height
      const radius = Math.random() * 80 + 20
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, Math.PI * 2)
      ctx.fill()
    }

    return new THREE.CanvasTexture(canvas)
  }, [])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()

    if (meshRef.current) {
      // Gentle rotation
      meshRef.current.rotation.y = t * 0.1

      // Breathing effect - pulsing with life
      const scale = 1 + Math.sin(t * 2) * 0.02
      meshRef.current.scale.setScalar(scale)
    }

    if (glowRef.current) {
      // Glow pulsing
      const glowScale = 1.15 + Math.sin(t * 1.5) * 0.05
      glowRef.current.scale.setScalar(glowScale)

      const material = glowRef.current.material as THREE.MeshBasicMaterial
      material.opacity = 0.3 + Math.sin(t * 2) * 0.1
    }
  })

  return (
    <group>
      {/* Main Earth Sphere */}
      <Sphere ref={meshRef} args={[1.5, 64, 64]}>
        <meshStandardMaterial
          map={earthTexture}
          transparent
          opacity={0.9}
          emissive="#4080ff"
          emissiveIntensity={0.2}
          roughness={0.7}
          metalness={0.3}
        />
      </Sphere>

      {/* Glow effect */}
      <Sphere ref={glowRef} args={[1.5, 32, 32]}>
        <meshBasicMaterial color="#60a5fa" transparent opacity={0.3} side={THREE.BackSide} />
      </Sphere>

      {/* Atmosphere ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.8, 0.05, 16, 100]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.6} />
      </mesh>
    </group>
  )
}

function useMemo<T>(factory: () => T, deps: any[]): T {
  return factory()
}
