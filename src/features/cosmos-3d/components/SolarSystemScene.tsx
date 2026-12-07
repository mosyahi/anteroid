"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { CELESTIAL_BODIES } from "../data/solar-system";
import { simulationClock } from "../lib/clock";
import { useCosmosStore } from "../store/useCosmosStore";
import { AsteroidBelt } from "./AsteroidBelt";
import { CameraRig } from "./CameraRig";
import { DeepSpaceMissions } from "./DeepSpaceMissions";
import {
  ExtragalacticScene,
  MilkyWayScene,
} from "./DeepUniverseScenes";
import { EarthOrbitOverlay } from "./EarthOrbitOverlay";
import { FreeFlyControls } from "./FreeFlyControls";
import { PlanetMesh } from "./PlanetMesh";
import { Starfield } from "./Starfield";
import { SunMesh } from "./SunMesh";

function SimulationTicker() {
  const accumulatorRef = useRef(0);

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
  const cosmicScale = useCosmosStore((s) => s.cosmicScale);
  const quality = useCosmosStore((s) => s.quality);
  const flightMode = useCosmosStore((s) => s.flightMode);
  const orbitingBodies = CELESTIAL_BODIES.filter((b) => b.id !== "sun");

  return (
    <>
      <color attach="background" args={["#030406"]} />

      {/* Pencahayaan ruang angkasa realistis ber-kontras tinggi (sisi gelap mendekati hitam alami) */}
      <ambientLight intensity={0.05} color="#dbe4f0" />

      <SimulationTicker />
      <Starfield
        count={quality === "high" ? 5000 : 1800}
        showMilkyWayPanorama={cosmicScale === "solar"}
      />

      {cosmicScale === "solar" && (
        <>
          <SunMesh />

          {orbitingBodies.map((body) => (
            <PlanetMesh key={body.id} body={body} />
          ))}

          <EarthOrbitOverlay />
          <DeepSpaceMissions />
          <AsteroidBelt count={quality === "high" ? 2000 : 750} />
        </>
      )}

      {cosmicScale === "milky-way" && <MilkyWayScene />}

      {cosmicScale === "universe" && <ExtragalacticScene />}

      {flightMode === "free-fly" ? <FreeFlyControls /> : <CameraRig />}

      {quality === "high" && (
        <EffectComposer multisampling={0}>
          <Bloom
            intensity={0.72}
            luminanceThreshold={0.92}
            luminanceSmoothing={0.35}
            mipmapBlur
          />
        </EffectComposer>
      )}
    </>
  );
}
