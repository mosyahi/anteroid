"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { CELESTIAL_BODIES } from "../data/solar-system";
import { simulationClock } from "../lib/clock";
import { useCosmosStore } from "../store/useCosmosStore";
import { AsteroidBelt } from "./AsteroidBelt";
import { CameraRig } from "./CameraRig";
import { EarthOrbitOverlay } from "./EarthOrbitOverlay";
import { FreeFlyControls } from "./FreeFlyControls";
import { PlanetMesh } from "./PlanetMesh";
import { Starfield } from "./Starfield";
import { SunMesh } from "./SunMesh";

function SimulationTicker() {
  const accumulatorRef = useRef(0);

  // Sinkronisasi langsung saat user loncat tanggal (Time Machine) atau klik LIVE
  useEffect(() => {
    let prevTick = useCosmosStore.getState().timeJumpTick;
    const unsub = useCosmosStore.subscribe((state) => {
      if (state.timeJumpTick !== prevTick) {
        simulationClock.syncPositions(state.simulationTimeMs);
        prevTick = state.timeJumpTick;
      }
    });
    return unsub;
  }, []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1);
    const { isPlaying, timeScale } = useCosmosStore.getState();

    if (isPlaying) {
      const nextMs = simulationClock.currentMs + delta * 1000 * timeScale;
      simulationClock.syncPositions(nextMs);

      accumulatorRef.current += delta;
      if (accumulatorRef.current >= 0.25) {
        accumulatorRef.current = 0;
        useCosmosStore.setState({ simulationTimeMs: nextMs });
      }
    }
  });

  return null;
}

export function SolarSystemScene() {
  const quality = useCosmosStore((s) => s.quality);
  const flightMode = useCosmosStore((s) => s.flightMode);
  const orbitingBodies = CELESTIAL_BODIES.filter((b) => b.id !== "sun");

  return (
    <>
      <color attach="background" args={["#020617"]} />

      {/* Pencahayaan lembut agar sisi gelap planet tetap terbaca detailnya */}
      <ambientLight intensity={0.22} color="#cbd5e1" />
      <hemisphereLight args={["#93c5fd", "#0f172a", 0.18]} />

      <SimulationTicker />
      <Starfield count={quality === "high" ? 4500 : 1800} />

      <SunMesh />

      {orbitingBodies.map((body) => (
        <PlanetMesh key={body.id} body={body} />
      ))}

      <EarthOrbitOverlay />

      <AsteroidBelt count={quality === "high" ? 2000 : 750} />

      {flightMode === "free-fly" ? <FreeFlyControls /> : <CameraRig />}

      {quality === "high" && (
        <EffectComposer multisampling={0}>
          <Bloom
            intensity={0.95}
            luminanceThreshold={0.85}
            luminanceSmoothing={0.35}
            mipmapBlur
          />
        </EffectComposer>
      )}
    </>
  );
}
