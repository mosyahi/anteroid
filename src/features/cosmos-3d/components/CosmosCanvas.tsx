"use client";

import { Component, Suspense, useEffect, type ReactNode } from "react";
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
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#020617] px-6 text-center text-slate-300">
          <p className="font-mono text-xs tracking-wider text-cyan-400 uppercase">
            WebGL Renderer Fallback
          </p>
          <h2 className="mt-2 text-lg font-semibold text-white">
            Perangkat atau browser tidak mendukung WebGL 3D
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-400">
            Coba aktifkan akselerasi hardware di pengaturan browser atau gunakan
            mode kualitas Hemat.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export function CosmosCanvas() {
  const quality = useCosmosStore((s) => s.quality);
  const resetCameraOverview = useCosmosStore((s) => s.resetCameraOverview);
  const togglePlay = useCosmosStore((s) => s.togglePlay);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === "Escape") {
        resetCameraOverview();
      } else if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [resetCameraOverview, togglePlay]);

  return (
    <WebGLErrorBoundary>
      <div className="relative h-full w-full bg-[#020617]">
        <Canvas
          camera={{ position: [0, 52, 98], fov: 45, near: 0.1, far: 1200 }}
          dpr={quality === "high" ? [1, 2] : [1, 1.25]}
          gl={{
            antialias: quality === "high",
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
          }}
          onPointerMissed={() => {
            // Tetap fokus pada objek terpilih bila user sekadar drag ruang kosong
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
