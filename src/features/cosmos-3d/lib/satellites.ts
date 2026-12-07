import * as satellite from "satellite.js";
import type { SatelliteOrbitType } from "@/features/nasa/satellites";
import type { Vec3Tuple } from "./astronomy";

export interface PropagatedSatelliteState {
  latitude: number;
  longitude: number;
  altitudeKm: number;
  velocityKmh: number;
  overIndonesia: boolean;
}

export function isOverIndonesiaBounds(lat: number, lon: number): boolean {
  return lat >= -11.5 && lat <= 6.5 && lon >= 95.0 && lon <= 141.5;
}

/**
 * Menghitung posisi geodetik & kecepatan satelit secara real-time menggunakan `satellite.js` (SGP4).
 */
export function propagateSatelliteState(
  tleLine1: string,
  tleLine2: string,
  date: Date
): PropagatedSatelliteState | null {
  try {
    const satrec = satellite.twoline2satrec(tleLine1, tleLine2);
    const result = satellite.propagate(satrec, date);
    if (!result || !result.position || !result.velocity) {
      return null;
    }

    const gmst = satellite.gstime(date);
    const geodetic = satellite.eciToGeodetic(result.position, gmst);
    const latitude = satellite.degreesLat(geodetic.latitude);
    const longitude = satellite.degreesLong(geodetic.longitude);
    const altitudeKm = geodetic.height;

    const vel = result.velocity;
    const speedKms = Math.hypot(vel.x, vel.y, vel.z);
    const velocityKmh = speedKms * 3600;

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return null;
    }

    return {
      latitude: Math.round(latitude * 100) / 100,
      longitude: Math.round(longitude * 100) / 100,
      altitudeKm: Math.round(altitudeKm * 10) / 10,
      velocityKmh: Math.round(velocityKmh),
      overIndonesia: isOverIndonesiaBounds(latitude, longitude),
    };
  } catch {
    return null;
  }
}

/**
 * Skala radius orbit visual di sekitar Bumi (agar LEO & GEO terlihat jelas di bawah orbit Bulan 2.6).
 */
export function altitudeToEarthVisualRadius(
  altitudeKm: number,
  orbitType: SatelliteOrbitType,
  earthVisualRadius: number
): number {
  if (orbitType === "GEO" || altitudeKm > 20_000) {
    return earthVisualRadius * 1.82;
  }
  // LEO (~400 - 800 km) -> melayang jelas di atas lapisan awan Bumi
  const leoRatio = Math.min(Math.max((altitudeKm - 300) / 1200, 0), 1);
  return earthVisualRadius * (1.18 + leoRatio * 0.12);
}

/**
 * Konversi (lat, lon, radius) ke koordinat 3D lokal permukaan Bumi (sesuai pemetaan UV SphereGeometry Three.js)
 * sehingga satelit GEO Indonesia (108°E - 150.5°E) melayang tepat di atas kepulauan Nusantara.
 */
export function geodeticToEarthLocal3D(
  latitudeDeg: number,
  longitudeDeg: number,
  visualRadius: number
): Vec3Tuple {
  const latRad = (latitudeDeg * Math.PI) / 180;
  const phi = ((longitudeDeg + 180) * Math.PI) / 180;

  const cosLat = Math.cos(latRad);
  const x = -visualRadius * cosLat * Math.cos(phi);
  const y = visualRadius * Math.sin(latRad);
  const z = visualRadius * cosLat * Math.sin(phi);

  return [x, y, z];
}

/**
 * Menghasilkan lintasan orbit 3D (1 periode orbit penuh) di frame lokal Bumi.
 */
export function computeSatelliteTrackPoints(
  tleLine1: string,
  tleLine2: string,
  orbitType: SatelliteOrbitType,
  referenceDate: Date,
  earthVisualRadius: number,
  segments = 96
): Vec3Tuple[] {
  const satrec = satellite.twoline2satrec(tleLine1, tleLine2);
  const points: Vec3Tuple[] = [];

  if (orbitType === "GEO") {
    // Cincin sabuk geostasioner tepat di atas ekuator Bumi
    const r = earthVisualRadius * 1.82;
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      points.push([Math.cos(angle) * r, 0, Math.sin(angle) * r]);
    }
    return points;
  }

  // LEO (~93 menit per revolusi)
  const periodMinutes = 94;
  const baseMs = referenceDate.getTime();
  const refGmst = satellite.gstime(referenceDate);

  for (let i = 0; i <= segments; i++) {
    const t = new Date(baseMs + ((periodMinutes * i) / segments) * 60_000);
    const result = satellite.propagate(satrec, t);
    if (!result || !result.position) continue;

    // Gunakan refGmst agar lintasan orbit LEO membentuk cincin tertutup yang presisi terhadap posisi saat ini
    const geo = satellite.eciToGeodetic(result.position, refGmst);
    const lat = satellite.degreesLat(geo.latitude);
    const lon = satellite.degreesLong(geo.longitude);
    const r = altitudeToEarthVisualRadius(geo.height, "LEO", earthVisualRadius);
    points.push(geodeticToEarthLocal3D(lat, lon, r));
  }

  return points;
}
