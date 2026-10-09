"use client"

import { useRef, useState, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { Html } from "@react-three/drei"

type TransformState = "star" | "earth" | "tiles"

export function StarCube() {
  const groupRef = useRef<THREE.Group>(null)
  const [transformState, setTransformState] = useState<TransformState>("star")
  const [hovered, setHovered] = useState(false)
  const transitionProgress = useRef(0)

  // HTML content for each face
  const htmlContents = useMemo(
    () => [
      { title: "ÁSSY GRAVITATION", subtitle: "NACHBARS ST. ROMI", time: "08:55" },
      { title: "H31w3W3TH1m3H", subtitle: "Heimkehr & Weisheit", org: "EU・UN・WTO" },
      { title: "Peace Diplomacy", subtitle: "Technology・Innovation", ref: "EX2025D1218310" },
      { title: "TRU2T3DWISHWIT", subtitle: "Global Responsibility", stars: "⭐✨" },
      { title: "Work-Base-Infos", subtitle: "Multi-Level System", status: "Active" },
      { title: "Certificate Edition", subtitle: "Daniel Pohl", duns: "315676980" },
    ],
    [],
  )

  // Create star geometry
  const starGeometry = useMemo(() => {
    const shape = new THREE.Shape()
    const outerRadius = 1.5
    const innerRadius = 0.7
    const points = 5

    for (let i = 0; i < points * 2; i++) {
      const radius = i % 2 === 0 ? outerRadius : innerRadius
      const angle = (i * Math.PI) / points
      const x = Math.cos(angle) * radius
      const y = Math.sin(angle) * radius
      if (i === 0) shape.moveTo(x, y)
      else shape.lineTo(x, y)
    }
    shape.closePath()

    const extrudeSettings = {
      depth: 0.3,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.1,
      bevelSegments: 3,
    }

    return new THREE.ExtrudeGeometry(shape, extrudeSettings)
  }, [])

  // Create earth texture
  const earthTexture = useMemo(() => {
    const canvas = document.createElement("canvas")
    canvas.width = 1024
    canvas.height = 512
    const ctx = canvas.getContext("2d")!

    // Realistic earth colors
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
    gradient.addColorStop(0, "#1e3a8a") // Deep ocean blue
    gradient.addColorStop(0.3, "#0ea5e9") // Ocean
    gradient.addColorStop(0.5, "#22c55e") // Land
    gradient.addColorStop(0.7, "#84cc16") // Vegetation
    gradient.addColorStop(1, "#f59e0b") // Desert

    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Add continents
    ctx.fillStyle = "rgba(34, 197, 94, 0.8)"
    for (let i = 0; i < 60; i++) {
      const x = Math.random() * canvas.width
      const y = Math.random() * canvas.height
      const radius = Math.random() * 100 + 30
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, Math.PI * 2)
      ctx.fill()
    }

    // Add clouds
    ctx.fillStyle = "rgba(255, 255, 255, 0.3)"
    for (let i = 0; i < 40; i++) {
      const x = Math.random() * canvas.width
      const y = Math.random() * canvas.height
      const radius = Math.random() * 60 + 20
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, Math.PI * 2)
      ctx.fill()
    }

    return new THREE.CanvasTexture(canvas)
  }, [])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()

    if (groupRef.current) {
      // Handle transformation states
      if (transformState === "star") {
        transitionProgress.current = Math.max(0, transitionProgress.current - 0.02)
        groupRef.current.rotation.y = t * 0.5
        groupRef.current.rotation.z = Math.sin(t * 0.3) * 0.2

        // Pulsing effect
        const scale = 1 + Math.sin(t * 2) * 0.05
        groupRef.current.scale.setScalar(scale)
      } else if (transformState === "earth") {
        transitionProgress.current = Math.min(1, transitionProgress.current + 0.02)
        groupRef.current.rotation.y = t * 0.2
        groupRef.current.rotation.z = 0

        // Breathing effect
        const scale = 1 + Math.sin(t * 1.5) * 0.03
        groupRef.current.scale.setScalar(scale)
      } else if (transformState === "tiles") {
        transitionProgress.current = Math.min(2, transitionProgress.current + 0.02)
        groupRef.current.rotation.y = t * 0.1
      }
    }
  })

  const handlePointerEnter = () => {
    setHovered(true)
    if (transformState === "star") {
      setTimeout(() => setTransformState("earth"), 100)
    } else if (transformState === "earth") {
      setTimeout(() => setTransformState("tiles"), 100)
    }
  }

  const handlePointerLeave = () => {
    setHovered(false)
  }

  const handleClick = () => {
    if (transformState === "tiles") {
      setTransformState("star")
      transitionProgress.current = 0
    }
  }

  return (
    <group ref={groupRef} onPointerEnter={handlePointerEnter} onPointerLeave={handlePointerLeave} onClick={handleClick}>
      {/* Star State */}
      {transformState === "star" && (
        <group>
          {/* Multiple star layers for 3D effect */}
          {[0, 60, 120, 180, 240, 300].map((rotation, i) => (
            <mesh key={i} geometry={starGeometry} rotation={[0, 0, (rotation * Math.PI) / 180]}>
              <meshStandardMaterial
                color="#ffd700"
                emissive="#ffaa00"
                emissiveIntensity={0.5}
                metalness={0.8}
                roughness={0.2}
                transparent
                opacity={0.9 - i * 0.1}
              />
            </mesh>
          ))}

          {/* Glow effect */}
          <pointLight position={[0, 0, 0]} intensity={2} color="#ffd700" distance={5} />
        </group>
      )}

      {/* Earth State */}
      {transformState === "earth" && (
        <group>
          <mesh>
            <sphereGeometry args={[1.8, 64, 64]} />
            <meshStandardMaterial
              map={earthTexture}
              transparent
              opacity={0.95}
              emissive="#2563eb"
              emissiveIntensity={0.2}
              roughness={0.6}
              metalness={0.4}
            />
          </mesh>

          {/* Atmosphere */}
          <mesh scale={1.1}>
            <sphereGeometry args={[1.8, 32, 32]} />
            <meshBasicMaterial color="#60a5fa" transparent opacity={0.2} side={THREE.BackSide} />
          </mesh>

          {/* Clouds layer */}
          <mesh scale={1.05}>
            <sphereGeometry args={[1.8, 32, 32]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.15} />
          </mesh>
        </group>
      )}

      {/* 4-Tile Grid State */}
      {transformState === "tiles" && (
        <group>
          {/* Top-Left Tile */}
          <group position={[-1.5, 1.5, 0]}>
            <mesh>
              <boxGeometry args={[2.5, 2.5, 0.1]} />
              <meshStandardMaterial color="#0f172a" transparent opacity={0.95} />
            </mesh>
            <Html position={[0, 0, 0.1]} transform occlude style={{ width: "400px", pointerEvents: "auto" }}>
              <div className="bg-gradient-to-br from-slate-900 to-blue-900 p-6 rounded-lg border-2 border-yellow-400 shadow-2xl">
                <h2 className="text-2xl font-bold text-yellow-400 mb-2">{htmlContents[0].title}</h2>
                <p className="text-blue-200 text-sm">{htmlContents[0].subtitle}</p>
                <p className="text-yellow-300 text-lg mt-2">{htmlContents[0].time}</p>
                <div className="mt-4 text-xs text-blue-300">
                  <p>manyFest Drehen</p>
                  <p className="italic">GRAVITATION</p>
                </div>
              </div>
            </Html>
          </group>

          {/* Top-Right Tile */}
          <group position={[1.5, 1.5, 0]}>
            <mesh>
              <boxGeometry args={[2.5, 2.5, 0.1]} />
              <meshStandardMaterial color="#0f172a" transparent opacity={0.95} />
            </mesh>
            <Html position={[0, 0, 0.1]} transform occlude style={{ width: "400px", pointerEvents: "auto" }}>
              <div className="bg-gradient-to-br from-blue-900 to-cyan-900 p-6 rounded-lg border-2 border-cyan-400 shadow-2xl">
                <h2 className="text-2xl font-bold text-cyan-400 mb-2">{htmlContents[1].title}</h2>
                <p className="text-blue-200 text-sm">{htmlContents[1].subtitle}</p>
                <p className="text-yellow-300 text-xs mt-2">{htmlContents[1].org}</p>
                <div className="mt-4 flex gap-2">
                  <span className="text-2xl">🌊</span>
                  <span className="text-2xl">⭐</span>
                  <span className="text-2xl">✨</span>
                </div>
              </div>
            </Html>
          </group>

          {/* Bottom-Left Tile */}
          <group position={[-1.5, -1.5, 0]}>
            <mesh>
              <boxGeometry args={[2.5, 2.5, 0.1]} />
              <meshStandardMaterial color="#0f172a" transparent opacity={0.95} />
            </mesh>
            <Html position={[0, 0, 0.1]} transform occlude style={{ width: "400px", pointerEvents: "auto" }}>
              <div className="bg-gradient-to-br from-emerald-900 to-teal-900 p-6 rounded-lg border-2 border-emerald-400 shadow-2xl">
                <h2 className="text-2xl font-bold text-emerald-400 mb-2">{htmlContents[2].title}</h2>
                <p className="text-blue-200 text-sm">{htmlContents[2].subtitle}</p>
                <p className="text-yellow-300 text-xs mt-2">Ref: {htmlContents[2].ref}</p>
                <div className="mt-4 text-xs text-emerald-300">
                  <p>EU-UNION Expert</p>
                  <p>Daniel Pohl</p>
                </div>
              </div>
            </Html>
          </group>

          {/* Bottom-Right Tile */}
          <group position={[1.5, -1.5, 0]}>
            <mesh>
              <boxGeometry args={[2.5, 2.5, 0.1]} />
              <meshStandardMaterial color="#0f172a" transparent opacity={0.95} />
            </mesh>
            <Html position={[0, 0, 0.1]} transform occlude style={{ width: "400px", pointerEvents: "auto" }}>
              <div className="bg-gradient-to-br from-purple-900 to-pink-900 p-6 rounded-lg border-2 border-purple-400 shadow-2xl">
                <h2 className="text-2xl font-bold text-purple-400 mb-2">{htmlContents[3].title}</h2>
                <p className="text-blue-200 text-sm">{htmlContents[3].subtitle}</p>
                <p className="text-4xl mt-2">{htmlContents[3].stars}</p>
                <div className="mt-4 text-xs text-purple-300">
                  <p>Heimkehr & Weisheit</p>
                  <p>Globale Verantwortung</p>
                </div>
              </div>
            </Html>
          </group>
        </group>
      )}

      {/* Hover indicator */}
      {hovered && transformState !== "tiles" && (
        <Html position={[0, -3, 0]} center>
          <div className="text-yellow-400 text-sm animate-pulse">
            {transformState === "star" ? "Hover to transform to Earth →" : "Hover again for 4-Tile Grid →"}
          </div>
        </Html>
      )}

      {transformState === "tiles" && (
        <Html position={[0, -3.5, 0]} center>
          <div className="text-cyan-400 text-sm animate-pulse">Click to return to Star ↺</div>
        </Html>
      )}
    </group>
  )
}
