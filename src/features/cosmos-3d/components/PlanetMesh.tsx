"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, Line, useTexture } from "@react-three/drei";
import * as THREE from "three";
import type { CelestialBodyData } from "../data/solar-system";
import {
  computeOrbitRingPoints,
  computeSpinAngleRad,
} from "../lib/astronomy";
import { simulationClock } from "../lib/clock";
import { useCosmosStore } from "../store/useCosmosStore";

const ATMOSPHERE_VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const ATMOSPHERE_FRAGMENT_SHADER = `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float rim = 1.0 - clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    float glow = pow(rim, 3.2) * uIntensity;
    gl_FragColor = vec4(uColor, glow);
  }
`;

/**
 * Membangun RingGeometry dengan koordinat UV radial (u = 0 di tepi dalam, u = 1 di tepi luar)
 * agar tekstur cincin Saturnus (termasuk celah Cassini) terpetakan akurat.
 */
function createRadialRingGeometry(
  innerRadius: number,
  outerRadius: number,
  thetaSegments = 128
): THREE.RingGeometry {
  const geo = new THREE.RingGeometry(innerRadius, outerRadius, thetaSegments, 1);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const v3 = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v3.fromBufferAttribute(pos, i);
    const radius = v3.length();
    const u = (radius - innerRadius) / (outerRadius - innerRadius);
    const angle = Math.atan2(v3.y, v3.x);
    const v = (angle + Math.PI) / (Math.PI * 2);
    uv.setXY(i, THREE.MathUtils.clamp(u, 0, 1), v);
  }
  uv.needsUpdate = true;
  return geo;
}

function PlanetRing({
  innerRadius,
  outerRadius,
  textureUrl,
  color,
  opacity,
}: {
  innerRadius: number;
  outerRadius: number;
  textureUrl?: string;
  color?: string;
  opacity: number;
}) {
  const geometry = useMemo(
    () => createRadialRingGeometry(innerRadius, outerRadius),
    [innerRadius, outerRadius]
  );

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  if (textureUrl) {
    return (
      <TexturedPlanetRing
        geometry={geometry}
        textureUrl={textureUrl}
        opacity={opacity}
      />
    );
  }

  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]}>
      <meshBasicMaterial
        color={color ?? "#cbd5e1"}
        transparent
        opacity={opacity}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

function TexturedPlanetRing({
  geometry,
  textureUrl,
  opacity,
}: {
  geometry: THREE.RingGeometry;
  textureUrl: string;
  opacity: number;
}) {
  const ringTexture = useTexture(textureUrl);
  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]}>
      <meshStandardMaterial
        map={ringTexture}
        transparent
        opacity={opacity}
        side={THREE.DoubleSide}
        roughness={0.85}
        metalness={0.05}
        depthWrite={false}
      />
    </mesh>
  );
}

const EARTH_VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const EARTH_FRAGMENT_SHADER = `
  uniform sampler2D uDayMap;
  uniform sampler2D uNightMap;
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vec3 sunDir = normalize(-vWorldPos);
    float ndotl = dot(normalize(vWorldNormal), sunDir);
    float dayFactor = smoothstep(-0.18, 0.24, ndotl);
    float diffuse = max(ndotl, 0.0);

    vec3 dayColor = texture2D(uDayMap, vUv).rgb * (0.14 + 0.96 * diffuse);
    vec3 nightLights = texture2D(uNightMap, vUv).rgb * 1.18;
    vec3 nightBase = texture2D(uDayMap, vUv).rgb * 0.045;
    vec3 nightColor = nightBase + nightLights;

    // Pendaran senja tipis di garis terminator siang-malam
    float twilight = exp(-pow(ndotl * 5.2, 2.0));
    vec3 twilightTint = vec3(0.32, 0.13, 0.04) * twilight * 0.45;

    vec3 finalColor = mix(nightColor, dayColor, dayFactor) + twilightTint;
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

function EarthSurfaceAndClouds({
  radius,
  dayMap,
  cloudsUrl,
  nightUrl,
  onSelect,
  onHover,
}: {
  radius: number;
  dayMap: THREE.Texture;
  cloudsUrl: string;
  nightUrl: string;
  onSelect: () => void;
  onHover: (hovered: boolean) => void;
}) {
  const [cloudsMap, nightMap] = useTexture([cloudsUrl, nightUrl]);
  const cloudsRef = useRef<THREE.Mesh>(null);

  const earthMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uDayMap: { value: dayMap },
          uNightMap: { value: nightMap },
        },
        vertexShader: EARTH_VERTEX_SHADER,
        fragmentShader: EARTH_FRAGMENT_SHADER,
      }),
    [dayMap, nightMap]
  );

  useEffect(() => {
    return () => earthMaterial.dispose();
  }, [earthMaterial]);

  useFrame((_, delta) => {
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.016;
    }
  });

  return (
    <>
      <mesh
        material={earthMaterial}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(true);
        }}
        onPointerOut={() => onHover(false)}
      >
        <sphereGeometry args={[radius, 64, 64]} />
      </mesh>

      {/* Lapisan awan bergerak dinamis */}
      <mesh ref={cloudsRef} scale={1.015}>
        <sphereGeometry args={[radius, 48, 48]} />
        <meshStandardMaterial
          map={cloudsMap}
          alphaMap={cloudsMap}
          transparent
          opacity={0.72}
          roughness={0.95}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

interface PlanetMeshProps {
  body: CelestialBodyData;
}

export function PlanetMesh({ body }: PlanetMeshProps) {
  const rootRef = useRef<THREE.Group>(null);
  const spinRef = useRef<THREE.Group>(null);
  const orbitGroupRef = useRef<THREE.Group>(null);

  const selectBody = useCosmosStore((s) => s.selectBody);
  const setHoveredBody = useCosmosStore((s) => s.setHoveredBody);
  const selectedBodyId = useCosmosStore((s) => s.selectedBodyId);
  const hoveredBodyId = useCosmosStore((s) => s.hoveredBodyId);
  const showOrbits = useCosmosStore((s) => s.showOrbits);
  const showLabels = useCosmosStore((s) => s.showLabels);

  const surfaceTexture = useTexture(body.textureUrl);

  const orbitPoints = useMemo(
    () => computeOrbitRingPoints(body.id, new Date(), body.id === "moon" ? 96 : 160),
    [body.id]
  );

  const atmosphereMaterial = useMemo(() => {
    if (!body.atmosphereColor) return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(body.atmosphereColor) },
        uIntensity: { value: body.id === "earth" ? 0.95 : 0.45 },
      },
      vertexShader: ATMOSPHERE_VERTEX_SHADER,
      fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
  }, [body.atmosphereColor, body.id]);

  useEffect(() => {
    return () => {
      atmosphereMaterial?.dispose();
    };
  }, [atmosphereMaterial]);

  const tiltRad = THREE.MathUtils.degToRad(body.axialTiltDeg);

  useFrame(() => {
    const pos = simulationClock.positions[body.id];
    if (rootRef.current && pos) {
      rootRef.current.position.copy(pos);
    }
    if (body.parentId && orbitGroupRef.current) {
      const parentPos = simulationClock.positions[body.parentId];
      if (parentPos) {
        orbitGroupRef.current.position.copy(parentPos);
      }
    }
    if (spinRef.current) {
      spinRef.current.rotation.y = computeSpinAngleRad(
        body.id,
        simulationClock.currentMs
      );
    }
  });

  const isSelected = selectedBodyId === body.id;
  const isHovered = hoveredBodyId === body.id;

  return (
    <>
      {/* Lintasan Orbit 3D */}
      {showOrbits && orbitPoints.length > 1 && (
        <group ref={orbitGroupRef}>
          <Line
            points={orbitPoints}
            color={isSelected || isHovered ? body.accentColor : "#334155"}
            lineWidth={isSelected ? 1.8 : isHovered ? 1.3 : 0.75}
            transparent
            opacity={
              isSelected
                ? 0.85
                : isHovered
                  ? 0.65
                  : body.id === "moon"
                    ? 0.35
                    : 0.42
            }
          />
        </group>
      )}

      {/* Grup Posisi Real-Time Planet */}
      <group ref={rootRef}>
        {/* Sumbu Kemiringan (Axial Tilt) */}
        <group rotation={[0, 0, tiltRad]}>
          {/* Grup Rotasi Harian */}
          <group ref={spinRef}>
            {body.cloudsTextureUrl && body.nightTextureUrl ? (
              <EarthSurfaceAndClouds
                radius={body.visualRadius}
                dayMap={surfaceTexture}
                cloudsUrl={body.cloudsTextureUrl}
                nightUrl={body.nightTextureUrl}
                onSelect={() => selectBody(body.id)}
                onHover={(hovered) => {
                  setHoveredBody(hovered ? body.id : null);
                  document.body.style.cursor = hovered ? "pointer" : "auto";
                }}
              />
            ) : (
              <mesh
                onClick={(e) => {
                  e.stopPropagation();
                  selectBody(body.id);
                }}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  setHoveredBody(body.id);
                  document.body.style.cursor = "pointer";
                }}
                onPointerOut={() => {
                  setHoveredBody(null);
                  document.body.style.cursor = "auto";
                }}
              >
                <sphereGeometry args={[body.visualRadius, 56, 56]} />
                <meshStandardMaterial
                  map={surfaceTexture}
                  roughness={0.88}
                  metalness={0.03}
                />
              </mesh>
            )}
          </group>

          {/* Cincin Planet (Saturnus & Uranus) */}
          {body.ringConfig && (
            <PlanetRing
              innerRadius={body.visualRadius * body.ringConfig.innerMultiplier}
              outerRadius={body.visualRadius * body.ringConfig.outerMultiplier}
              textureUrl={body.ringConfig.textureUrl}
              color={body.ringConfig.color}
              opacity={body.ringConfig.opacity}
            />
          )}
        </group>

        {/* Atmosfer Fresnel */}
        {atmosphereMaterial && (
          <mesh material={atmosphereMaterial} scale={1.06}>
            <sphereGeometry args={[body.visualRadius, 40, 40]} />
          </mesh>
        )}

        {/* Label 3D Interaktif */}
        {showLabels && (
          <Html
            position={[0, body.visualRadius + (body.id === "moon" ? 0.55 : 1.0), 0]}
            center
            distanceFactor={body.id === "moon" ? 26 : 52}
            zIndexRange={[10, 0]}
          >
            <button
              type="button"
              onClick={() => selectBody(body.id)}
              className={`pointer-events-auto whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium tracking-wide backdrop-blur-md transition ${
                isSelected
                  ? "border-cyan-300/80 bg-cyan-500/25 text-cyan-50 shadow-[0_0_14px_rgba(34,211,238,0.4)]"
                  : isHovered
                    ? "border-white/50 bg-slate-900/80 text-white"
                    : "border-white/15 bg-slate-950/65 text-slate-200/90 hover:border-cyan-300/50 hover:text-white"
              }`}
            >
              {body.nameId}
            </button>
          </Html>
        )}
      </group>
    </>
  );
}
