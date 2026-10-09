"use client"

import { useRef, useState } from "react"
import { useFrame, useLoader } from "@react-three/fiber"
import { TextureLoader } from "three"
import type * as THREE from "three"

export function ImageLayers() {
  const [activeLayer, setActiveLayer] = useState(0)

  // Load all image textures
  const texture1 = useLoader(TextureLoader, "/images/assy-gravitation.png")
  const texture2 = useLoader(TextureLoader, "/images/heimkehr-weisheit-blue.png")
  const texture3 = useLoader(TextureLoader, "/images/heimkehr-weisheit-waves.jpg")
  const texture4 = useLoader(TextureLoader, "/images/tru2t3d-wishwit.png")

  const layer1Ref = useRef<THREE.Mesh>(null)
  const layer2Ref = useRef<THREE.Mesh>(null)
  const layer3Ref = useRef<THREE.Mesh>(null)
  const layer4Ref = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()

    // Cycle through layers every 8 seconds
    const cycleTime = (t % 32) / 8
    const newActiveLayer = Math.floor(cycleTime)
    if (newActiveLayer !== activeLayer) {
      setActiveLayer(newActiveLayer)
    }

    // Smooth opacity transitions with cross-fade
    const fadeProgress = cycleTime % 1

    if (layer1Ref.current) {
      const material = layer1Ref.current.material as THREE.MeshBasicMaterial
      material.opacity = activeLayer === 0 ? 1 - fadeProgress : activeLayer === 3 ? fadeProgress : 0
      layer1Ref.current.position.z = -6 + Math.sin(t * 0.3) * 0.3
      layer1Ref.current.rotation.y = Math.sin(t * 0.2) * 0.05
    }

    if (layer2Ref.current) {
      const material = layer2Ref.current.material as THREE.MeshBasicMaterial
      material.opacity = activeLayer === 1 ? 1 - fadeProgress : activeLayer === 0 ? fadeProgress : 0
      layer2Ref.current.position.z = -7 + Math.sin(t * 0.3 + 1) * 0.3
      layer2Ref.current.rotation.y = Math.sin(t * 0.2 + 1) * 0.05
    }

    if (layer3Ref.current) {
      const material = layer3Ref.current.material as THREE.MeshBasicMaterial
      material.opacity = activeLayer === 2 ? 1 - fadeProgress : activeLayer === 1 ? fadeProgress : 0
      layer3Ref.current.position.z = -8 + Math.sin(t * 0.3 + 2) * 0.3
      layer3Ref.current.rotation.y = Math.sin(t * 0.2 + 2) * 0.05
    }

    if (layer4Ref.current) {
      const material = layer4Ref.current.material as THREE.MeshBasicMaterial
      material.opacity = activeLayer === 3 ? 1 - fadeProgress : activeLayer === 2 ? fadeProgress : 0
      layer4Ref.current.position.z = -9 + Math.sin(t * 0.3 + 3) * 0.3
      layer4Ref.current.rotation.y = Math.sin(t * 0.2 + 3) * 0.05
    }
  })

  // Calculate aspect ratio for proper image display (16:9 approximate)
  const width = 6
  const height = width * (9 / 16)

  return (
    <>
      {/* Layer 1 - ÁSSY Gravitation */}
      <mesh ref={layer1Ref} position={[0, 0, -6]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture1} transparent opacity={1} depthWrite={false} />
      </mesh>

      {/* Layer 2 - Heimkehr Blue */}
      <mesh ref={layer2Ref} position={[0, 0, -7]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture2} transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Layer 3 - Heimkehr Waves */}
      <mesh ref={layer3Ref} position={[0, 0, -8]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture3} transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Layer 4 - TRU2T3D WISHWIT */}
      <mesh ref={layer4Ref} position={[0, 0, -9]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture4} transparent opacity={0} depthWrite={false} />
      </mesh>
    </>
  )
}
