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
import {
  CommSat3DModel,
  Hubble3DModel,
  Iss3DModel,
} from "./SpacecraftModels";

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
    groupRef.current.lookAt(0, 0, 0);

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
      color: "#a1a1aa",
      transparent: true,
      opacity: 0.3,
    });
    return new THREE.Line(geo, mat);
  }, [sat.orbitType]);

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
      {(sat.orbitType === "LEO" || sat.id === "satria-1") &&
        trackPoints.length > 1 && (
          <Line
            points={trackPoints}
            color={
              sat.orbitType === "GEO"
                ? "#3f3f46"
                : isSelected
                  ? "#f4f4f5"
                  : "#71717a"
            }
            lineWidth={isSelected ? 1.5 : sat.id === "iss" ? 1.15 : 0.75}
            transparent
            opacity={
              sat.orbitType === "GEO"
                ? 0.25
                : isSelected
                  ? 0.85
                  : sat.id === "iss"
                    ? 0.62
                    : 0.4
            }
          />
        )}

      {beamObject && <primitive ref={beamRef} object={beamObject} />}

      <group
        ref={groupRef}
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
        {/* Model 3D Wahana Asli */}
        {sat.id === "iss" ? (
          <Iss3DModel scale={0.55} />
        ) : sat.id === "hubble" ? (
          <Hubble3DModel scale={0.52} />
        ) : (
          <CommSat3DModel scale={0.48} />
        )}

        {showLabels && (
          <Html
            position={[0, 0.14, 0]}
            center
            distanceFactor={8.5}
            zIndexRange={[12, 0]}
          >
            <button
              type="button"
              onClick={() => setSelectedSatelliteId(isSelected ? null : sat.id)}
              className={`pointer-events-auto whitespace-nowrap border px-1.5 py-0.5 font-mono text-[8.5px] tracking-wider uppercase transition ${
                isSelected
                  ? "border-white/80 bg-[#090a0e]/95 text-white"
                  : "border-white/20 bg-[#090a0e]/75 text-zinc-200 hover:border-white/50 hover:text-white"
              }`}
            >
              {sat.isIndonesian ? "ID · " : ""}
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
    const ld = Math.max(asteroid.missDistanceLunar, 0.4);
    const radarDist = Math.min(3.15 + Math.log10(ld + 1) * 2.25, 7.9);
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
      0.045 + Math.log10(diam) * 0.026,
      0.052,
      0.13
    );
    return { position: pos, radiusScale: scale };
  }, [asteroid.diameterMeters.avg, asteroid.id, asteroid.missDistanceLunar]);

  const color = isHazardous ? "#e11d48" : "#a1a1aa";

  return (
    <group>
      <Line
        points={[[0, 0, 0], position]}
        color={color}
        lineWidth={isSelected ? 1.3 : 0.65}
        transparent
        opacity={isSelected ? 0.72 : isHazardous ? 0.34 : 0.14}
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
            color={isHazardous ? "#b91c1c" : "#78716c"}
            roughness={0.92}
            metalness={0.08}
          />
        </mesh>

        {(isHazardous || isSelected) && (
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[radiusScale * 1.45, radiusScale * 1.85, 24]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={isSelected ? 0.85 : 0.55}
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
              className={`pointer-events-auto whitespace-nowrap border px-1.5 py-0.5 font-mono text-[8.5px] tracking-wider uppercase transition ${
                isSelected
                  ? "border-white/80 bg-[#090a0e]/95 text-white"
                  : isHazardous
                    ? "border-rose-500/60 bg-[#090a0e]/85 text-rose-200"
                    : "border-white/25 bg-[#090a0e]/80 text-zinc-200"
              }`}
            >
              {isHazardous ? "PHA · " : ""}
              {asteroid.name}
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
  const showSpacecraft = useCosmosStore((s) => s.showSpacecraft);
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
    () =>
      [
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
      {showSpacecraft && showEarthSatellites && (
        <group ref={earthSpinFrameRef}>
          {satellites.map((sat) => (
            <SatelliteNode key={sat.id} sat={sat} />
          ))}
        </group>
      )}

      {showAsteroidRadar && (
        <group ref={radarFrameRef}>
          {radarRings.map((ring) => (
            <Line
              key={ring.label}
              points={ring.points}
              color="#52525b"
              lineWidth={0.6}
              transparent
              opacity={0.22}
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
