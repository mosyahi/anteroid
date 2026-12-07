"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html, Line, useTexture } from "@react-three/drei";
import * as THREE from "three";
import type { CelestialBodyData } from "../data/solar-system";
import {
  computeOrbitRingPoints,
  computeSpinAngleRad,
} from "../lib/astronomy";
import { simulationClock } from "../lib/clock";
import { useCosmosStore } from "../store/useCosmosStore";

/**
 * Rayleigh Atmospheric Scattering berbasis arah Matahari:
 * tepi atmosfer hanya berpendar biru/hangat di belahan siang & senja terminator,
 * lalu padam alami di sisi malam (bukan bola neon seragam).
 */
const ATMOSPHERE_VERTEX_SHADER = `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const ATMOSPHERE_FRAGMENT_SHADER = `
  uniform vec3 uColorDay;
  uniform vec3 uColorTwilight;
  uniform float uIntensity;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(-vWorldPos); // Matahari di (0,0,0)

    float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.4);
    float ndotl = dot(N, L);
    float sunVisibility = smoothstep(-0.22, 0.35, ndotl);
    float twilightBand = exp(-pow((ndotl + 0.04) * 5.2, 2.0));

    vec3 scatterColor = mix(uColorDay, uColorTwilight, twilightBand * 0.55);
    float alpha = fresnel * sunVisibility * uIntensity;
    gl_FragColor = vec4(scatterColor, alpha);
  }
`;

/**
 * Physically-Based Earth Surface Shader:
 * - Resolusi 8K/2K albedo benua & lautan
 * - Pantulan spekular sinar Matahari di permukaan laut (ocean sun-glint)
 * - Bayangan awan lembut di daratan & laut
 * - Lampu kota malam yang hanya menyala di belahan gelap
 */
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
  uniform sampler2D uCloudMap;
  uniform float uCloudOffset;
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(-vWorldPos);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 H = normalize(L + V);

    float ndotl = dot(N, L);
    float dayFactor = smoothstep(-0.14, 0.22, ndotl);
    float diffuse = max(ndotl, 0.0);

    vec3 dayTex = texture2D(uDayMap, vUv).rgb;
    vec3 nightTex = texture2D(uNightMap, vUv).rgb;

    // Masker air laut dari dominasi kanal biru untuk pantulan spekular Matahari
    float blueDominance = dayTex.b - max(dayTex.r, dayTex.g) * 0.92;
    float oceanMask = smoothstep(0.03, 0.14, blueDominance) * smoothstep(0.65, 0.25, dayTex.r);

    // Bayangan lembut lapisan awan pada permukaan Bumi
    vec2 cloudUv = vec2(fract(vUv.x + uCloudOffset + 0.0022), clamp(vUv.y - 0.0014, 0.0, 1.0));
    float cloudShadow = texture2D(uCloudMap, cloudUv).r;
    float shadowAtten = 1.0 - cloudShadow * 0.26 * diffuse;

    // Specular Blinn-Phong realistis pada samudra
    float spec = pow(max(dot(N, H), 0.0), 42.0) * oceanMask * diffuse * (1.0 - cloudShadow * 0.75);
    vec3 sunGlint = vec3(1.0, 0.95, 0.86) * spec * 0.62;

    // Sisi siang realistis dengan kontras tinggi
    vec3 dayColor = dayTex * (0.045 + 1.08 * diffuse) * shadowAtten + sunGlint;

    // Sisi malam gelap ruang angkasa + lampu kota keemasan
    vec3 nightColor = dayTex * 0.014 + nightTex * vec3(1.18, 0.96, 0.72) * 1.15;

    // Pendaran senja tipis tepat di garis terminator
    float twilight = exp(-pow(ndotl * 6.0, 2.0));
    vec3 twilightGlow = vec3(0.45, 0.16, 0.05) * twilight * 0.35;

    vec3 finalColor = mix(nightColor, dayColor, dayFactor) + twilightGlow;
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

/**
 * Saturn Ring Shader dengan bayangan geometris nyata dari bola planet Saturnus
 * terhadap arah sinar Matahari di (0,0,0).
 */
const RING_VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const RING_FRAGMENT_SHADER = `
  uniform sampler2D uRingMap;
  uniform vec3 uPlanetCenter;
  uniform float uPlanetRadius;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vec4 tex = texture2D(uRingMap, vUv);
    if (tex.a < 0.02) discard;

    // Uji apakah sinar dari titik cincin menuju Matahari (0,0,0) terhalang bola planet
    vec3 toSun = normalize(-vWorldPos);
    vec3 oc = vWorldPos - uPlanetCenter;
    float proj = dot(oc, toSun);
    float shadow = 1.0;

    if (proj < 0.0) {
      vec3 closestPoint = oc - toSun * proj;
      float distToAxis = length(closestPoint);
      shadow = smoothstep(uPlanetRadius * 0.96, uPlanetRadius * 1.04, distToAxis);
    }

    vec3 litColor = tex.rgb * mix(0.07, 1.12, shadow);
    gl_FragColor = vec4(litColor, tex.a * uOpacity);
  }
`;

function createRadialRingGeometry(
  innerRadius: number,
  outerRadius: number,
  thetaSegments = 160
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

function TexturedPlanetRing({
  geometry,
  textureUrl,
  opacity,
  planetId,
  planetRadius,
}: {
  geometry: THREE.RingGeometry;
  textureUrl: string;
  opacity: number;
  planetId: CelestialBodyData["id"];
  planetRadius: number;
}) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const { gl } = useThree();
  const rawTex = useTexture(textureUrl);

  const ringTexture = useMemo(() => {
    const tex = rawTex.clone();
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(gl.capabilities.getMaxAnisotropy(), 8);
    tex.needsUpdate = true;
    return tex;
  }, [gl, rawTex]);

  useEffect(() => {
    return () => ringTexture.dispose();
  }, [ringTexture]);

  const uniforms = useMemo(
    () => ({
      uRingMap: { value: ringTexture },
      uPlanetCenter: { value: new THREE.Vector3() },
      uPlanetRadius: { value: planetRadius },
      uOpacity: { value: opacity },
    }),
    [opacity, planetRadius, ringTexture]
  );

  useFrame(() => {
    const center = simulationClock.positions[planetId];
    if (matRef.current && center) {
      matRef.current.uniforms.uPlanetCenter.value.copy(center);
    }
  });

  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]}>
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={RING_VERTEX_SHADER}
        fragmentShader={RING_FRAGMENT_SHADER}
        transparent
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

function PlanetRing({
  innerRadius,
  outerRadius,
  textureUrl,
  color,
  opacity,
  planetId,
  planetRadius,
}: {
  innerRadius: number;
  outerRadius: number;
  textureUrl?: string;
  color?: string;
  opacity: number;
  planetId: CelestialBodyData["id"];
  planetRadius: number;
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
        planetId={planetId}
        planetRadius={planetRadius}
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

function EarthSurfaceAndClouds({
  radius,
  dayUrl,
  cloudsUrl,
  nightUrl,
  onSelect,
  onHover,
}: {
  radius: number;
  dayUrl: string;
  cloudsUrl: string;
  nightUrl: string;
  onSelect: () => void;
  onHover: (hovered: boolean) => void;
}) {
  const { gl } = useThree();
  const [rawDay, rawClouds, rawNight] = useTexture([dayUrl, cloudsUrl, nightUrl]);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const earthMatRef = useRef<THREE.ShaderMaterial>(null);

  const [dayMap, cloudsMap, nightMap] = useMemo(() => {
    const maxAniso = Math.min(gl.capabilities.getMaxAnisotropy(), 16);
    const cloned = [rawDay.clone(), rawClouds.clone(), rawNight.clone()];
    for (const tex of cloned) {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
    }
    cloned[1].wrapS = THREE.RepeatWrapping;
    return cloned;
  }, [gl, rawClouds, rawDay, rawNight]);

  useEffect(() => {
    return () => {
      dayMap.dispose();
      cloudsMap.dispose();
      nightMap.dispose();
    };
  }, [cloudsMap, dayMap, nightMap]);

  const earthUniforms = useMemo(
    () => ({
      uDayMap: { value: dayMap },
      uNightMap: { value: nightMap },
      uCloudMap: { value: cloudsMap },
      uCloudOffset: { value: 0 },
    }),
    [cloudsMap, dayMap, nightMap]
  );

  useFrame((_, delta) => {
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.011;
    }
    if (earthMatRef.current) {
      earthMatRef.current.uniforms.uCloudOffset.value +=
        (delta * 0.011) / (Math.PI * 2);
    }
  });

  return (
    <>
      <mesh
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
        <sphereGeometry args={[radius, 96, 96]} />
        <shaderMaterial
          ref={earthMatRef}
          uniforms={earthUniforms}
          vertexShader={EARTH_VERTEX_SHADER}
          fragmentShader={EARTH_FRAGMENT_SHADER}
        />
      </mesh>

      {/* Lapisan awan lembut */}
      <mesh ref={cloudsRef} scale={1.012}>
        <sphereGeometry args={[radius, 64, 64]} />
        <meshStandardMaterial
          map={cloudsMap}
          alphaMap={cloudsMap}
          transparent
          opacity={0.78}
          roughness={0.96}
          metalness={0}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

function StandardPlanetSurface({
  body,
  onSelect,
  onHover,
}: {
  body: CelestialBodyData;
  onSelect: () => void;
  onHover: (hovered: boolean) => void;
}) {
  const { gl } = useThree();
  const rawTex = useTexture(body.textureUrl);

  const surfaceTexture = useMemo(() => {
    const tex = rawTex.clone();
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(gl.capabilities.getMaxAnisotropy(), 16);
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }, [gl, rawTex]);

  useEffect(() => {
    return () => surfaceTexture.dispose();
  }, [surfaceTexture]);

  const isRocky =
    body.id === "mercury" || body.id === "moon" || body.id === "mars";

  return (
    <mesh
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
      <sphereGeometry args={[body.visualRadius, 72, 72]} />
      <meshStandardMaterial
        map={surfaceTexture}
        bumpMap={isRocky ? surfaceTexture : undefined}
        bumpScale={isRocky ? 0.028 : 0}
        roughness={isRocky ? 0.94 : 0.78}
        metalness={0.02}
      />
    </mesh>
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
  const quality = useCosmosStore((s) => s.quality);

  const orbitPoints = useMemo(
    () =>
      computeOrbitRingPoints(
        body.id,
        new Date(),
        body.id === "moon" ? 96 : 180
      ),
    [body.id]
  );

  const atmosphereUniforms = useMemo(() => {
    if (!body.atmosphereColor) return null;
    return {
      uColorDay: { value: new THREE.Color(body.atmosphereColor) },
      uColorTwilight: {
        value: new THREE.Color(
          body.id === "earth"
            ? "#f59e0b"
            : body.id === "mars"
              ? "#fb923c"
              : body.atmosphereColor
        ),
      },
      uIntensity: {
        value: body.id === "earth" ? 0.92 : body.id === "venus" ? 0.55 : 0.36,
      },
    };
  }, [body.atmosphereColor, body.id]);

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

  // Gunakan Bumi 8K pada mode grafis Tinggi agar zoom maksimal super tajam
  const earthDayUrl =
    body.id === "earth" && quality === "high"
      ? "/textures/earth_day_8k.jpg"
      : body.textureUrl;

  return (
    <>
      {/* Lintasan Orbit 3D Tipis Presisi */}
      {showOrbits && orbitPoints.length > 1 && (
        <group ref={orbitGroupRef}>
          <Line
            points={orbitPoints}
            color={isSelected || isHovered ? "#e4e4e7" : "#3f3f46"}
            lineWidth={isSelected ? 1.4 : isHovered ? 1.1 : 0.65}
            transparent
            opacity={
              isSelected
                ? 0.72
                : isHovered
                  ? 0.55
                  : body.id === "moon"
                    ? 0.25
                    : 0.32
            }
          />
        </group>
      )}

      {/* Grup Posisi Real-Time Planet */}
      <group ref={rootRef}>
        <group rotation={[0, 0, tiltRad]}>
          <group ref={spinRef}>
            {body.id === "earth" &&
            body.cloudsTextureUrl &&
            body.nightTextureUrl ? (
              <EarthSurfaceAndClouds
                radius={body.visualRadius}
                dayUrl={earthDayUrl}
                cloudsUrl={body.cloudsTextureUrl}
                nightUrl={body.nightTextureUrl}
                onSelect={() => selectBody(body.id)}
                onHover={(hovered) => {
                  setHoveredBody(hovered ? body.id : null);
                  document.body.style.cursor = hovered ? "pointer" : "auto";
                }}
              />
            ) : (
              <StandardPlanetSurface
                body={body}
                onSelect={() => selectBody(body.id)}
                onHover={(hovered) => {
                  setHoveredBody(hovered ? body.id : null);
                  document.body.style.cursor = hovered ? "pointer" : "auto";
                }}
              />
            )}
          </group>

          {/* Cincin Planet (dengan bayangan planet asli untuk Saturnus) */}
          {body.ringConfig && (
            <PlanetRing
              innerRadius={body.visualRadius * body.ringConfig.innerMultiplier}
              outerRadius={body.visualRadius * body.ringConfig.outerMultiplier}
              textureUrl={body.ringConfig.textureUrl}
              color={body.ringConfig.color}
              opacity={body.ringConfig.opacity}
              planetId={body.id}
              planetRadius={body.visualRadius}
            />
          )}
        </group>

        {/* Atmosfer Rayleigh Berbasis Arah Matahari */}
        {atmosphereUniforms && (
          <mesh scale={body.id === "earth" ? 1.045 : 1.038}>
            <sphereGeometry args={[body.visualRadius, 48, 48]} />
            <shaderMaterial
              uniforms={atmosphereUniforms}
              vertexShader={ATMOSPHERE_VERTEX_SHADER}
              fragmentShader={ATMOSPHERE_FRAGMENT_SHADER}
              transparent
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Label 3D Minimalis (Gaya NASA Eyes) */}
        {showLabels && (
          <Html
            position={[
              0,
              body.visualRadius + (body.id === "moon" ? 0.5 : 0.95),
              0,
            ]}
            center
            distanceFactor={body.id === "moon" ? 26 : 56}
            zIndexRange={[10, 0]}
          >
            <button
              type="button"
              onClick={() => selectBody(body.id)}
              className={`pointer-events-auto whitespace-nowrap border px-1.5 py-0.5 font-mono text-[9.5px] tracking-[0.12em] uppercase transition ${
                isSelected
                  ? "border-white/75 bg-[#090a0e]/90 text-white"
                  : isHovered
                    ? "border-white/45 bg-[#090a0e]/85 text-white"
                    : "border-white/15 bg-[#090a0e]/65 text-zinc-300 hover:border-white/40 hover:text-white"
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
