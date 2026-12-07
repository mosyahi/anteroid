"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, Line } from "@react-three/drei";
import * as THREE from "three";
import type { SatelliteCatalogItem } from "@/features/nasa/satellites";
import type { AsteroidItem } from "@/features/nasa/types";
import { CELESTIAL_BODY_MAP } from "../data/solar-system";
import { computeSpinAngleRad, type Vec3Tuple } from "../lib/astronomy";
import { simulationClock } from "../lib/clock";
import {
  altitudeToEarthVisualRadius,
  computeSatelliteTrackPoints,
  geodeticToEarthLocal3D,
  propagateSatelliteState,
} from "../lib/satellites";
import { useCosmosStore } from "../store/useCosmosStore";
import { useEarthRadarStore } from "../store/useEarthRadarStore";

const EARTH_RADIUS = CELESTIAL_BODY_MAP.earth.visualRadius;
const EARTH_TILT_RAD = THREE.MathUtils.degToRad(
  CELESTIAL_BODY_MAP.earth.axialTiltDeg
);

function hashStringToUnit(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 0xffffffff;
}

function createCirclePoints(radius: number, segments = 96): Vec3Tuple[] {
  const pts: Vec3Tuple[] = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push([Math.cos(a) * radius, 0, Math.sin(a) * radius]);
  }
  return pts;
}

function SatelliteNode({ sat }: { sat: SatelliteCatalogItem }) {
  const groupRef = useRef<THREE.Group>(null);
  const beamRef = useRef<THREE.Line>(null);
  const showLabels = useCosmosStore((s) => s.showLabels);
  const selectedSatelliteId = useEarthRadarStore((s) => s.selectedSatelliteId);
  const setSelectedSatelliteId = useEarthRadarStore(
    (s) => s.setSelectedSatelliteId
  );

  const trackPoints = useMemo(
    () =>
      computeSatelliteTrackPoints(
        sat.tleLine1,
        sat.tleLine2,
        sat.orbitType,
        new Date(simulationClock.currentMs),
        EARTH_RADIUS,
        sat.orbitType === "GEO" ? 96 : 84
      ),
    [sat.tleLine1, sat.tleLine2, sat.orbitType]
  );

  // Hitung posisi awal & perbarui secara real-time di useFrame
  useFrame(() => {
    const state = propagateSatelliteState(
      sat.tleLine1,
      sat.tleLine2,
      new Date(simulationClock.currentMs)
    );
    if (!state || !groupRef.current) return;

    const r = altitudeToEarthVisualRadius(
      state.altitudeKm,
      sat.orbitType,
      EARTH_RADIUS
    );
    const [x, y, z] = geodeticToEarthLocal3D(
      state.latitude,
      state.longitude,
      r
    );
    groupRef.current.position.set(x, y, z);

    // Beam vertikal menuju permukaan Indonesia untuk satelit GEO
    if (beamRef.current && sat.orbitType === "GEO") {
      const [sx, sy, sz] = geodeticToEarthLocal3D(
        state.latitude,
        state.longitude,
        EARTH_RADIUS * 1.02
      );
      const posAttr = beamRef.current.geometry.getAttribute(
        "position"
      ) as THREE.BufferAttribute;
      posAttr.setXYZ(0, x, y, z);
      posAttr.setXYZ(1, sx, sy, sz);
      posAttr.needsUpdate = true;
    }
  });

  const beamObject = useMemo(() => {
    if (sat.orbitType !== "GEO") return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(6), 3)
    );
    const mat = new THREE.LineBasicMaterial({
      color: sat.accentColor,
      transparent: true,
      opacity: 0.4,
    });
    return new THREE.Line(geo, mat);
  }, [sat.accentColor, sat.orbitType]);

  useEffect(() => {
    return () => {
      if (beamObject) {
        beamObject.geometry.dispose();
        (beamObject.material as THREE.Material).dispose();
      }
    };
  }, [beamObject]);

  const isSelected = selectedSatelliteId === sat.id;

  return (
    <>
      {/* Lintasan Orbit Satelit (hanya gambar cincin GEO sekali lewat SATRIA-1 agar tidak tumpang tindih) */}
      {(sat.orbitType === "LEO" || sat.id === "satria-1") &&
        trackPoints.length > 1 && (
          <Line
            points={trackPoints}
            color={sat.orbitType === "GEO" ? "#475569" : sat.accentColor}
            lineWidth={isSelected ? 1.8 : sat.id === "iss" ? 1.4 : 0.9}
            transparent
            opacity={
              sat.orbitType === "GEO"
                ? 0.28
                : isSelected
                  ? 0.9
                  : sat.id === "iss"
                    ? 0.72
                    : 0.48
            }
          />
        )}

      {/* Garis sinyal satelit GEO menuju wilayah Nusantara */}
      {beamObject && <primitive ref={beamRef} object={beamObject} />}

      {/* Marker 3D Satelit */}
      <group ref={groupRef}>
        <mesh
          onClick={(e) => {
            e.stopPropagation();
            setSelectedSatelliteId(isSelected ? null : sat.id);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "auto";
          }}
        >
          <octahedronGeometry args={[sat.id === "iss" ? 0.068 : 0.052, 0]} />
          <meshBasicMaterial color={sat.accentColor} toneMapped={false} />
        </mesh>

        {/* Pendaran kecil di sekitar satelit */}
        <mesh scale={isSelected ? 2.4 : 1.7}>
          <sphereGeometry args={[0.052, 12, 12]} />
          <meshBasicMaterial
            color={sat.accentColor}
            transparent
            opacity={isSelected ? 0.45 : 0.22}
            depthWrite={false}
          />
        </mesh>

        {showLabels && (
          <Html
            position={[0, 0.13, 0]}
            center
            distanceFactor={8}
            zIndexRange={[12, 0]}
          >
            <button
              type="button"
              onClick={() => setSelectedSatelliteId(isSelected ? null : sat.id)}
              className={`pointer-events-auto whitespace-nowrap rounded-full border px-1.5 py-0.5 font-mono text-[9px] font-semibold backdrop-blur-md transition ${
                isSelected
                  ? "border-white/80 bg-slate-900/95 text-white shadow-lg"
                  : "border-white/20 bg-slate-950/75 text-slate-100 hover:border-cyan-300/60"
              }`}
              style={{
                borderColor: isSelected ? sat.accentColor : undefined,
              }}
            >
              {sat.isIndonesian ? "🇮🇩 " : ""}
              {sat.shortName}
            </button>
          </Html>
        )}
      </group>
    </>
  );
}

function NeoAsteroidMarker({ asteroid }: { asteroid: AsteroidItem }) {
  const showLabels = useCosmosStore((s) => s.showLabels);
  const selectedAsteroidId = useEarthRadarStore((s) => s.selectedAsteroidId);
  const setSelectedAsteroidId = useEarthRadarStore(
    (s) => s.setSelectedAsteroidId
  );

  const isSelected = selectedAsteroidId === asteroid.id;
  const isHazardous = asteroid.isPotentiallyHazardous;

  const { position, radiusScale } = useMemo(() => {
    // Petakan jarak bulan (LD) ke skala logaritmik di luar orbit Bulan (2.6)
    const ld = Math.max(asteroid.missDistanceLunar, 0.4);
    const radarDist = Math.min(
      3.15 + Math.log10(ld + 1) * 2.25,
      7.9
    );

    const azimuth = hashStringToUnit(`${asteroid.id}-az`) * Math.PI * 2;
    const elevation =
      (hashStringToUnit(`${asteroid.id}-el`) - 0.5) * (Math.PI * 0.42);

    const cosEl = Math.cos(elevation);
    const pos: Vec3Tuple = [
      Math.cos(azimuth) * cosEl * radarDist,
      Math.sin(elevation) * radarDist,
      Math.sin(azimuth) * cosEl * radarDist,
    ];

    const diam = Math.max(asteroid.diameterMeters.avg, 5);
    const scale = THREE.MathUtils.clamp(
      0.045 + Math.log10(diam) * 0.028,
      0.055,
      0.135
    );

    return { position: pos, radiusScale: scale };
  }, [asteroid.diameterMeters.avg, asteroid.id, asteroid.missDistanceLunar]);

  const color = isHazardous ? "#fb7185" : "#34d399";

  return (
    <group>
      {/* Garis vektor pendekatan asteroid menuju Bumi */}
      <Line
        points={[[0, 0, 0], position]}
        color={color}
        lineWidth={isSelected ? 1.5 : 0.75}
        transparent
        opacity={isSelected ? 0.78 : isHazardous ? 0.34 : 0.16}
      />

      <group position={position}>
        <mesh
          onClick={(e) => {
            e.stopPropagation();
            setSelectedAsteroidId(isSelected ? null : asteroid.id);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "auto";
          }}
        >
          <dodecahedronGeometry args={[radiusScale, 0]} />
          <meshStandardMaterial
            color={isHazardous ? "#f43f5e" : "#94a3b8"}
            emissive={color}
            emissiveIntensity={isSelected ? 1.4 : isHazardous ? 0.85 : 0.35}
            roughness={0.85}
          />
        </mesh>

        {(isHazardous || isSelected) && (
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[radiusScale * 1.45, radiusScale * 1.9, 24]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={isSelected ? 0.9 : 0.55}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        )}

        {showLabels && (isSelected || isHazardous) && (
          <Html
            position={[0, radiusScale + 0.14, 0]}
            center
            distanceFactor={12}
            zIndexRange={[11, 0]}
          >
            <button
              type="button"
              onClick={() =>
                setSelectedAsteroidId(isSelected ? null : asteroid.id)
              }
              className={`pointer-events-auto whitespace-nowrap rounded-md border px-1.5 py-0.5 font-mono text-[9px] font-medium backdrop-blur-md transition ${
                isSelected
                  ? "border-cyan-300 bg-slate-950/95 text-cyan-100 shadow-lg"
                  : isHazardous
                    ? "border-rose-400/50 bg-rose-950/80 text-rose-100"
                    : "border-emerald-400/40 bg-slate-950/80 text-emerald-200"
              }`}
            >
              {isHazardous ? "⚠ " : ""}
              {asteroid.name} ({asteroid.missDistanceLunar} LD)
            </button>
          </Html>
        )}
      </group>
    </group>
  );
}

export function EarthOrbitOverlay() {
  const earthSpinFrameRef = useRef<THREE.Group>(null);
  const radarFrameRef = useRef<THREE.Group>(null);

  const selectedBodyId = useCosmosStore((s) => s.selectedBodyId);
  const satellites = useEarthRadarStore((s) => s.satellites);
  const asteroidsData = useEarthRadarStore((s) => s.asteroidsData);
  const showEarthSatellites = useEarthRadarStore((s) => s.showEarthSatellites);
  const showAsteroidRadar = useEarthRadarStore((s) => s.showAsteroidRadar);
  const loadEarthRadarData = useEarthRadarStore((s) => s.loadEarthRadarData);

  const isEarthFocused = selectedBodyId === "earth";

  useEffect(() => {
    if (isEarthFocused) {
      void loadEarthRadarData();
    }
  }, [isEarthFocused, loadEarthRadarData]);

  const radarRings = useMemo(
    () => [
      { radius: 3.6, label: "5 LD" },
      { radius: 5.5, label: "20 LD" },
      { radius: 7.4, label: "60 LD" },
    ].map((ring) => ({ ...ring, points: createCirclePoints(ring.radius) })),
    []
  );

  useFrame(() => {
    const earthPos = simulationClock.positions.earth;
    if (!earthPos) return;

    if (earthSpinFrameRef.current) {
      earthSpinFrameRef.current.position.copy(earthPos);
      // Ikuti kemiringan sumbu & rotasi harian Bumi agar satelit GEO terkunci di atas Nusantara
      earthSpinFrameRef.current.rotation.set(0, 0, EARTH_TILT_RAD);
      earthSpinFrameRef.current.rotateY(
        computeSpinAngleRad("earth", simulationClock.currentMs)
      );
    }

    if (radarFrameRef.current) {
      radarFrameRef.current.position.copy(earthPos);
    }
  });

  if (!isEarthFocused) return null;

  const displayedAsteroids = (asteroidsData?.asteroids ?? []).slice(0, 22);

  return (
    <>
      {/* Layer 1: Satelit ISS & Satelit Indonesia (Frame Rotasi Bumi) */}
      {showEarthSatellites && (
        <group ref={earthSpinFrameRef}>
          {satellites.map((sat) => (
            <SatelliteNode key={sat.id} sat={sat} />
          ))}
        </group>
      )}

      {/* Layer 2: Radar Asteroid Dekat Bumi NASA NeoWs */}
      {showAsteroidRadar && (
        <group ref={radarFrameRef}>
          {radarRings.map((ring) => (
            <Line
              key={ring.label}
              points={ring.points}
              color="#0ea5e9"
              lineWidth={0.65}
              transparent
              opacity={0.2}
            />
          ))}

          {displayedAsteroids.map((asteroid) => (
            <NeoAsteroidMarker key={asteroid.id} asteroid={asteroid} />
          ))}
        </group>
      )}
    </>
  );
}
