"use client";

import { Component, Suspense, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr, Preload } from "@react-three/drei";
import * as THREE from "three";
import { useCosmosStore } from "../store/useCosmosStore";
import { SolarSystemScene } from "./SolarSystemScene";

class WebGLErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#030406] px-6 text-center text-zinc-300">
          <p className="font-mono text-[11px] tracking-[0.2em] text-zinc-500 uppercase">
            WebGL Tidak Tersedia
          </p>
          <h2 className="mt-2 text-base font-medium text-white">
            Browser atau GPU tidak mendukung akselerasi WebGL 3D
          </h2>
          <p className="mt-1 max-w-md text-xs text-zinc-400">
            Aktifkan akselerasi hardware di pengaturan browser untuk membuka
            tampilan 3D Anteroid.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export function CosmosCanvas() {
  const quality = useCosmosStore((s) => s.quality);

  return (
    <WebGLErrorBoundary>
      <div className="relative h-full w-full bg-[#030406]">
        <Canvas
          camera={{ position: [0, 52, 98], fov: 42, near: 0.01, far: 4000 }}
          dpr={quality === "high" ? [1, 2] : [1, 1.25]}
          gl={{
            antialias: quality === "high",
            logarithmicDepthBuffer: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.0,
          }}
        >
          <AdaptiveDpr pixelated />
          <Suspense fallback={null}>
            <SolarSystemScene />
            <Preload all />
          </Suspense>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
