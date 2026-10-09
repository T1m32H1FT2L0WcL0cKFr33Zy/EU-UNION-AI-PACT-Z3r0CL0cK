"use client"

import { Canvas } from "@react-three/fiber"
import { Suspense } from "react"
import { HarmonyScene } from "@/components/harmony-scene"
import { Loader } from "@/components/loader"

export default function Page() {
  return (
    <div className="relative h-screen w-full overflow-hidden bg-gradient-to-b from-slate-950 via-blue-950 to-slate-900">
      <Canvas camera={{ position: [0, 0, 8], fov: 50 }} gl={{ alpha: true, antialias: true }}>
        <Suspense fallback={null}>
          <HarmonyScene />
        </Suspense>
      </Canvas>
      <Loader />
    </div>
  )
}
