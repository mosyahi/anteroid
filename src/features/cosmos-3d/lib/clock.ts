import * as THREE from "three";
import type { DeepSpacecraftId } from "../data/deep-universe";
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

function createInitialSpacecraftPositions(): Record<
  DeepSpacecraftId,
  THREE.Vector3
> {
  return {
    jwst: new THREE.Vector3(24.5, 0.3, 0),
    parker: new THREE.Vector3(7.4, 0.4, 1.5),
    juno: new THREE.Vector3(50, 1.2, 0),
    "voyager-1": new THREE.Vector3(92, 26, -54),
    "voyager-2": new THREE.Vector3(-82, -32, 62),
  };
}

function syncSpacecraft(
  positions: Record<CelestialBodyId, THREE.Vector3>,
  scPositions: Record<DeepSpacecraftId, THREE.Vector3>,
  timestampMs: number
) {
  const tDays = timestampMs / 86_400_000;

  // 1. JWST: Titik Lagrange Sun-Earth L2 (~1,5 juta km tepat di balik Bumi menjauhi Matahari)
  const earth = positions.earth;
  const earthDir = earth.clone().normalize();
  const l2HaloAngle = (tDays / 180) * Math.PI * 2;
  scPositions.jwst
    .copy(earth)
    .addScaledVector(earthDir, 3.65)
    .add(
      new THREE.Vector3(
        Math.cos(l2HaloAngle) * 0.25,
        Math.sin(l2HaloAngle) * 0.35,
        Math.sin(l2HaloAngle) * 0.25
      )
    );

  // 2. Parker Solar Probe: Orbit elips sangat dekat korona Matahari (periode ~88 hari)
  const parkerAngle = (tDays / 88) * Math.PI * 2 + 1.1;
  const parkerR = 7.6 + Math.cos(parkerAngle) * 1.4;
  scPositions.parker.set(
    Math.cos(parkerAngle) * parkerR,
    Math.sin(parkerAngle) * 0.65,
    Math.sin(parkerAngle) * parkerR
  );

  // 3. Juno: Orbit polar mengelilingi Jupiter (periode ~38 hari)
  const jup = positions.jupiter;
  const junoAngle = (tDays / 38) * Math.PI * 2;
  const junoR = 4.35;
  scPositions.juno.set(
    jup.x + Math.cos(junoAngle) * 1.1,
    jup.y + Math.sin(junoAngle) * junoR,
    jup.z + Math.cos(junoAngle) * junoR * 0.85
  );

  // 4. Voyager 1 & 2: Ruang antarbintang di luar orbit Neptunus (arah inklinasi nyata utara & selatan ekliptika)
  scPositions["voyager-1"].set(96, 30, -56);
  scPositions["voyager-2"].set(-86, -36, 60);
}

/**
 * Clock mutable berfrekuensi tinggi (60 FPS) agar animasi 3D di `useFrame`
 * berjalan mulus tanpa memicu re-render React setiap frame.
 */
export const simulationClock = {
  currentMs: Date.now(),
  positions: createInitialPositions(),
  spacecraftPositions: createInitialSpacecraftPositions(),
  syncPositions(timestampMs: number) {
    this.currentMs = timestampMs;
    const date = new Date(timestampMs);
    for (const body of CELESTIAL_BODIES) {
      const [x, y, z] = computeBodyScenePosition(body.id, date);
      this.positions[body.id].set(x, y, z);
    }
    syncSpacecraft(this.positions, this.spacecraftPositions, timestampMs);
  },
};

// Inisialisasi posisi wahana pada startup
syncSpacecraft(
  simulationClock.positions,
  simulationClock.spacecraftPositions,
  simulationClock.currentMs
);
