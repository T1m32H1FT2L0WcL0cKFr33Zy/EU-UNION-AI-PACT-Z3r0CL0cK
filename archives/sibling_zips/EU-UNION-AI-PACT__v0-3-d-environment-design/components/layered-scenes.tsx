"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { Html } from "@react-three/drei"
import type * as THREE from "three"

export function LayeredScenes() {
  const layer1Ref = useRef<THREE.Group>(null)
  const layer2Ref = useRef<THREE.Group>(null)
  const layer3Ref = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()

    if (layer1Ref.current) {
      layer1Ref.current.position.z = Math.sin(t * 0.5) * 0.5 - 3
    }
    if (layer2Ref.current) {
      layer2Ref.current.position.z = Math.sin(t * 0.5 + 1) * 0.5 - 4
    }
    if (layer3Ref.current) {
      layer3Ref.current.position.z = Math.sin(t * 0.5 + 2) * 0.5 - 5
    }
  })

  return (
    <>
      {/* Layer 1 - Forgiveness */}
      <group ref={layer1Ref}>
        <mesh position={[-2.5, 1, 0]}>
          <planeGeometry args={[1.8, 1.2]} />
          <meshBasicMaterial color="#60a5fa" transparent opacity={0.3} />
        </mesh>
        <Html position={[-2.5, 1, 0]} center>
          <div className="w-40 rounded-lg bg-blue-500/20 p-3 text-center backdrop-blur-sm">
            <p className="text-xs font-semibold text-blue-200">Vergebung</p>
          </div>
        </Html>
      </group>

      {/* Layer 2 - Freedom & Love */}
      <group ref={layer2Ref}>
        <mesh position={[2.5, 0.5, 0]}>
          <planeGeometry args={[1.8, 1.2]} />
          <meshBasicMaterial color="#ec4899" transparent opacity={0.3} />
        </mesh>
        <Html position={[2.5, 0.5, 0]} center>
          <div className="w-40 rounded-lg bg-pink-500/20 p-3 text-center backdrop-blur-sm">
            <p className="text-xs font-semibold text-pink-200">Freiheit & Nächstenliebe</p>
          </div>
        </Html>
      </group>

      {/* Layer 3 - Hope & Confidence */}
      <group ref={layer3Ref}>
        <mesh position={[0, -1.5, 0]}>
          <planeGeometry args={[1.8, 1.2]} />
          <meshBasicMaterial color="#fbbf24" transparent opacity={0.3} />
        </mesh>
        <Html position={[0, -1.5, 0]} center>
          <div className="w-40 rounded-lg bg-yellow-500/20 p-3 text-center backdrop-blur-sm">
            <p className="text-xs font-semibold text-yellow-200">Hoffnung & Zuversicht</p>
          </div>
        </Html>
      </group>
    </>
  )
}
