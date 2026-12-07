import * as Astronomy from "astronomy-engine";
import {
  CELESTIAL_BODY_MAP,
  type CelestialBodyId,
} from "../data/solar-system";

export type Vec3Tuple = [number, number, number];

const ASTRONOMY_BODY_MAP: Partial<Record<CelestialBodyId, Astronomy.Body>> = {
  mercury: Astronomy.Body.Mercury,
  venus: Astronomy.Body.Venus,
  earth: Astronomy.Body.Earth,
  moon: Astronomy.Body.Moon,
  mars: Astronomy.Body.Mars,
  jupiter: Astronomy.Body.Jupiter,
  saturn: Astronomy.Body.Saturn,
  uranus: Astronomy.Body.Uranus,
  neptune: Astronomy.Body.Neptune,
};

/**
 * Mengonversi vektor astronomi J2000 (x, y bidang ekuatorial/ekliptika, z utara)
 * ke koordinat Three.js (Y-up, X-Z bidang orbit) dan memproyeksikannya pada radius visual.
 */
function projectToSceneOrbit(
  vec: Astronomy.Vector,
  visualOrbitRadius: number,
  verticalScale = 1
): Vec3Tuple {
  const ecliptic = Astronomy.Ecliptic(vec);
  const lonRad = (ecliptic.elon * Math.PI) / 180;
  const latRad = (ecliptic.elat * Math.PI) / 180;

  const cosLat = Math.cos(latRad);
  const x = Math.cos(lonRad) * cosLat * visualOrbitRadius;
  const z = -Math.sin(lonRad) * cosLat * visualOrbitRadius;
  const y = Math.sin(latRad) * visualOrbitRadius * verticalScale;

  return [x, y, z];
}

/**
 * Menghitung posisi 3D real-time objek langit dalam koordinat scene Anteroid
 * berdasarkan posisi astronomi asli dari `astronomy-engine`.
 */
export function computeBodyScenePosition(
  id: CelestialBodyId,
  date: Date
): Vec3Tuple {
  if (id === "sun") {
    return [0, 0, 0];
  }

  const bodyData = CELESTIAL_BODY_MAP[id];
  const astroBody = ASTRONOMY_BODY_MAP[id];

  if (!astroBody) {
    return [bodyData.visualOrbitRadius, 0, 0];
  }

  if (id === "moon") {
    const earthPos = computeBodyScenePosition("earth", date);
    const geoMoon = Astronomy.GeoVector(Astronomy.Body.Moon, date, true);
    const [mx, my, mz] = projectToSceneOrbit(
      geoMoon,
      bodyData.visualOrbitRadius,
      1.35
    );
    return [earthPos[0] + mx, earthPos[1] + my, earthPos[2] + mz];
  }

  const helioVec = Astronomy.HelioVector(astroBody, date);
  return projectToSceneOrbit(helioVec, bodyData.visualOrbitRadius, 1.15);
}

/**
 * Menghasilkan titik-titik lintasan orbit 3D (berbasis sudut & inklinasi asli)
 * sepanjang satu periode revolusi penuh.
 */
export function computeOrbitRingPoints(
  id: CelestialBodyId,
  referenceDate: Date,
  segments = 144
): Vec3Tuple[] {
  if (id === "sun") return [];

  const bodyData = CELESTIAL_BODY_MAP[id];
  const astroBody = ASTRONOMY_BODY_MAP[id];
  if (!astroBody) return [];

  const points: Vec3Tuple[] = [];
  const periodMs = bodyData.orbitalPeriodDays * 24 * 60 * 60 * 1000;
  const baseMs = referenceDate.getTime();

  if (id === "moon") {
    for (let i = 0; i <= segments; i++) {
      const sampleDate = new Date(baseMs + (periodMs * i) / segments);
      const geoMoon = Astronomy.GeoVector(Astronomy.Body.Moon, sampleDate, true);
      points.push(
        projectToSceneOrbit(geoMoon, bodyData.visualOrbitRadius, 1.35)
      );
    }
    return points;
  }

  for (let i = 0; i <= segments; i++) {
    const sampleDate = new Date(baseMs + (periodMs * i) / segments);
    const helioVec = Astronomy.HelioVector(astroBody, sampleDate);
    points.push(
      projectToSceneOrbit(helioVec, bodyData.visualOrbitRadius, 1.15)
    );
  }
  return points;
}

/**
 * Menghitung sudut rotasi sumbu planet (radian) untuk timestamp tertentu.
 */
export function computeSpinAngleRad(
  id: CelestialBodyId,
  timestampMs: number
): number {
  const { rotationPeriodHours } = CELESTIAL_BODY_MAP[id];
  if (!rotationPeriodHours) return 0;

  if (id === "earth") {
    const gmstHours = Astronomy.SiderealTime(new Date(timestampMs));
    return (gmstHours / 24) * Math.PI * 2;
  }

  const periodMs = rotationPeriodHours * 3_600_000;
  const phase = (timestampMs % Math.abs(periodMs)) / Math.abs(periodMs);
  const direction = rotationPeriodHours < 0 ? -1 : 1;
  return direction * phase * Math.PI * 2;
}
