import * as THREE from "three";
import { CELESTIAL_BODIES, type CelestialBodyId } from "../data/solar-system";
import { computeBodyScenePosition } from "./astronomy";

function createInitialPositions(): Record<CelestialBodyId, THREE.Vector3> {
  const now = new Date();
  const map = {} as Record<CelestialBodyId, THREE.Vector3>;
  for (const body of CELESTIAL_BODIES) {
    const [x, y, z] = computeBodyScenePosition(body.id, now);
    map[body.id] = new THREE.Vector3(x, y, z);
  }
  return map;
}

/**
 * Clock mutable berfrekuensi tinggi (60 FPS) agar animasi 3D di `useFrame`
 * berjalan mulus tanpa memicu re-render React setiap frame.
 */
export const simulationClock = {
  currentMs: Date.now(),
  positions: createInitialPositions(),
  syncPositions(timestampMs: number) {
    this.currentMs = timestampMs;
    const date = new Date(timestampMs);
    for (const body of CELESTIAL_BODIES) {
      const [x, y, z] = computeBodyScenePosition(body.id, date);
      this.positions[body.id].set(x, y, z);
    }
  },
};
