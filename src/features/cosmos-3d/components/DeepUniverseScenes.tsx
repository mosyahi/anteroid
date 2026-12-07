"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, Line } from "@react-three/drei";
import * as THREE from "three";
import {
  EXTRAGALACTIC_OBJECTS,
  MILKY_WAY_OBJECTS,
  type DeepObjectInfo,
} from "../data/deep-universe";
import type { Vec3Tuple } from "../lib/astronomy";
import { useCosmosStore } from "../store/useCosmosStore";

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

const GALAXY_VERTEX_SHADER = `
  attribute float aSize;
  attribute vec3 aColor;
  varying vec3 vColor;
  void main() {
    vColor = aColor;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * (280.0 / -mvPosition.z), 0.9, 6.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const GALAXY_FRAGMENT_SHADER = `
  varying vec3 vColor;
  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float alpha = pow(1.0 - dist * 2.0, 2.4);
    gl_FragColor = vec4(vColor, alpha * 0.85);
  }
`;

/**
 * Galaksi spiral/elips 3D prosedural volumetrik (dipakai untuk Bima Sakti utama
 * maupun Andromeda M31, Triangulum M33, Pusaran M51, Sombrero M104, LMC).
 */
function VolumetricGalaxy({
  count,
  radius,
  arms,
  spin,
  coreColor,
  armColor,
  seed,
  elliptical = false,
  irregular = false,
  rotationSpeed = 0.008,
}: {
  count: number;
  radius: number;
  arms: number;
  spin: number;
  coreColor: string;
  armColor: string;
  seed: number;
  elliptical?: boolean;
  irregular?: boolean;
  rotationSpeed?: number;
}) {
  const pointsRef = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const rand = seededRandom(seed);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const inner = new THREE.Color(coreColor);
    const outer = new THREE.Color(armColor);
    const dust = new THREE.Color("#9a6b4c");
    const c = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const rNorm = Math.pow(rand(), elliptical ? 1.8 : 1.35);
      const r = rNorm * radius;

      let x: number;
      let y: number;
      let z: number;

      if (irregular) {
        const theta = rand() * Math.PI * 2;
        const phi = Math.acos(2 * rand() - 1);
        const clump = 0.65 + rand() * 0.7;
        x = r * clump * Math.sin(phi) * Math.cos(theta);
        y = r * 0.45 * Math.cos(phi);
        z = r * clump * Math.sin(phi) * Math.sin(theta);
      } else if (elliptical) {
        const theta = rand() * Math.PI * 2;
        const spread = (rand() - 0.5) * radius * 0.22 * (1 - rNorm * 0.65);
        x = Math.cos(theta) * r;
        z = Math.sin(theta) * r;
        y = spread;
      } else {
        const armIdx = i % arms;
        const baseAngle = (armIdx / arms) * Math.PI * 2;
        const spiralAngle = baseAngle + rNorm * spin;
        const scatter = (0.14 + rNorm * 0.55) * (rand() - 0.5) * 2.2;
        const angle = spiralAngle + scatter;
        const bulgeThickness = (1 - rNorm) * radius * 0.13 + radius * 0.025;

        x = Math.cos(angle) * r + (rand() - 0.5) * radius * 0.06;
        z = Math.sin(angle) * r + (rand() - 0.5) * radius * 0.06;
        y = (rand() - 0.5) * bulgeThickness;
      }

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      c.copy(inner).lerp(outer, Math.min(1, rNorm * 1.15));
      if (!elliptical && rand() < 0.16 && rNorm > 0.25) {
        c.lerp(dust, 0.45);
      }
      const brightness = (1 - rNorm * 0.45) * (0.55 + rand() * 0.45);
      colors[i * 3] = c.r * brightness;
      colors[i * 3 + 1] = c.g * brightness;
      colors[i * 3 + 2] = c.b * brightness;

      sizes[i] = 1.0 + Math.pow(rand(), 3.2) * 3.0;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    return geo;
  }, [armColor, arms, coreColor, count, elliptical, irregular, radius, seed, spin]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * rotationSpeed;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        vertexShader={GALAXY_VERTEX_SHADER}
        fragmentShader={GALAXY_FRAGMENT_SHADER}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

const ACCRETION_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ACCRETION_FRAGMENT = `
  uniform float uTime;
  uniform vec3 uColorHot;
  uniform vec3 uColorEdge;
  varying vec2 vUv;
  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float r = length(centered);
    if (r < 0.34 || r > 1.0) discard;
    float angle = atan(centered.y, centered.x);
    float swirl = 0.65 + 0.35 * sin(angle * 4.0 - uTime * 2.4 + r * 14.0);
    float radialFade = smoothstep(0.34, 0.44, r) * smoothstep(1.0, 0.45, r);
    // Doppler beaming: sisi mendekati pengamat lebih terang
    float doppler = 0.78 + 0.32 * cos(angle + 0.8);
    vec3 col = mix(uColorHot, uColorEdge, smoothstep(0.36, 0.88, r));
    gl_FragColor = vec4(col * swirl * doppler * 1.65, radialFade * 0.92);
  }
`;

/**
 * Lubang Hitam Supermasif 3D dengan horison peristiwa hitam pekat, cakram akresi Doppler,
 * cincin foton gravitasi, dan jet relativistik (untuk Sagittarius A*, M87*, dan TON 618).
 */
function BlackHole3D({
  scale,
  withJets = false,
}: {
  scale: number;
  withJets?: boolean;
}) {
  const diskMatRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorHot: { value: new THREE.Color("#fff3d6") },
      uColorEdge: { value: new THREE.Color("#ea580c") },
    }),
    []
  );

  useFrame((_, delta) => {
    if (diskMatRef.current) {
      diskMatRef.current.uniforms.uTime.value += delta;
    }
  });

  return (
    <group scale={scale}>
      {/* Horison Peristiwa (hitam absolut) */}
      <mesh>
        <sphereGeometry args={[0.32, 48, 48]} />
        <meshBasicMaterial color="#000000" />
      </mesh>

      {/* Cincin Foton Gravitasi tipis */}
      <mesh>
        <sphereGeometry args={[0.355, 32, 32]} />
        <meshBasicMaterial
          color="#fed7aa"
          transparent
          opacity={0.32}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Cakram Akresi Relativistik Horizontal */}
      <mesh rotation={[-Math.PI / 2 + 0.22, 0, 0]}>
        <planeGeometry args={[2.1, 2.1]} />
        <shaderMaterial
          ref={diskMatRef}
          uniforms={uniforms}
          vertexShader={ACCRETION_VERTEX}
          fragmentShader={ACCRETION_FRAGMENT}
          transparent
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Lensing Halo Tegak Lurus */}
      <mesh rotation={[0.12, 0.35, 0]}>
        <ringGeometry args={[0.36, 0.56, 64]} />
        <meshBasicMaterial
          color="#fb923c"
          transparent
          opacity={0.35}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Jet Plasma Relativistik (M87* & Kuasar TON 618) */}
      {withJets && (
        <>
          <mesh position={[0, 1.45, 0]}>
            <coneGeometry args={[0.14, 2.5, 16, 1, true]} />
            <meshBasicMaterial
              color="#93c5fd"
              transparent
              opacity={0.28}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, -1.45, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.14, 2.5, 16, 1, true]} />
            <meshBasicMaterial
              color="#93c5fd"
              transparent
              opacity={0.28}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </>
      )}
    </group>
  );
}

function DeepObjectMarker({ obj }: { obj: DeepObjectInfo }) {
  const selectDeepObject = useCosmosStore((s) => s.selectDeepObject);
  const selectedDeepObjectId = useCosmosStore((s) => s.selectedDeepObjectId);
  const showLabels = useCosmosStore((s) => s.showLabels);
  const quality = useCosmosStore((s) => s.quality);

  const isSelected = selectedDeepObjectId === obj.id;
  const particleScale = quality === "high" ? 1 : 0.45;

  return (
    <group
      position={obj.position}
      onClick={(e) => {
        e.stopPropagation();
        selectDeepObject(obj.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      {obj.renderKind === "black-hole" && (
        <BlackHole3D
          scale={obj.visualScale * 0.72}
          withJets={obj.id === "uni-m87"}
        />
      )}

      {obj.renderKind === "quasar" && (
        <BlackHole3D scale={obj.visualScale * 0.8} withJets />
      )}

      {obj.renderKind === "spiral-galaxy" && (
        <group
          rotation={[
            obj.id === "uni-andromeda" ? 0.58 : obj.id === "uni-whirlpool" ? 0.25 : 0.35,
            0.4,
            obj.id === "uni-triangulum" ? -0.45 : 0.15,
          ]}
        >
          <VolumetricGalaxy
            count={Math.round(4500 * particleScale)}
            radius={obj.visualScale}
            arms={obj.id === "uni-whirlpool" ? 2 : 4}
            spin={4.8}
            coreColor="#fff4d6"
            armColor={obj.tint}
            seed={obj.id.length * 9137}
            rotationSpeed={0.015}
          />
          <mesh>
            <sphereGeometry args={[obj.visualScale * 0.14, 24, 24]} />
            <meshBasicMaterial
              color="#fff4d6"
              transparent
              opacity={0.75}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {obj.renderKind === "elliptical-galaxy" && (
        <group rotation={[0.14, 0.3, 0.08]}>
          <VolumetricGalaxy
            count={Math.round(4000 * particleScale)}
            radius={obj.visualScale}
            arms={2}
            spin={2.2}
            coreColor="#fef3c7"
            armColor={obj.tint}
            seed={44201}
            elliptical
            rotationSpeed={0.01}
          />
          {/* Pita debu gelap ikonik Sombrero */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry
              args={[obj.visualScale * 0.52, obj.visualScale * 0.88, 64]}
            />
            <meshBasicMaterial
              color="#1c1917"
              transparent
              opacity={0.55}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}

      {obj.renderKind === "irregular-galaxy" && (
        <VolumetricGalaxy
          count={Math.round(2400 * particleScale)}
          radius={obj.visualScale}
          arms={2}
          spin={1.5}
          coreColor="#e0f2fe"
          armColor={obj.tint}
          seed={77123}
          irregular
          rotationSpeed={0.01}
        />
      )}

      {obj.renderKind === "nebula" && (
        <VolumetricGalaxy
          count={Math.round(1400 * particleScale)}
          radius={obj.visualScale}
          arms={3}
          spin={1.2}
          coreColor="#ffffff"
          armColor={obj.tint}
          seed={obj.id.charCodeAt(3) * 199}
          irregular
          rotationSpeed={0.008}
        />
      )}

      {(obj.renderKind === "solar-beacon" || obj.renderKind === "star") && (
        <group>
          <mesh>
            <sphereGeometry args={[obj.visualScale * 0.25, 24, 24]} />
            <meshBasicMaterial color={obj.tint} toneMapped={false} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry
              args={[obj.visualScale * 0.55, obj.visualScale * 0.62, 48]}
            />
            <meshBasicMaterial
              color={obj.tint}
              transparent
              opacity={0.55}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}

      {showLabels && (
        <Html
          position={[0, obj.visualScale * 0.55 + 1.2, 0]}
          center
          distanceFactor={85}
          zIndexRange={[10, 0]}
        >
          <button
            type="button"
            onClick={() => selectDeepObject(obj.id)}
            className={`pointer-events-auto whitespace-nowrap border px-2 py-0.5 font-mono text-[9.5px] tracking-[0.12em] uppercase transition ${
              isSelected
                ? "border-white/80 bg-[#090a0e]/95 text-white"
                : "border-white/20 bg-[#090a0e]/75 text-zinc-200 hover:border-white/55 hover:text-white"
            }`}
          >
            {obj.nameId}
          </button>
        </Html>
      )}
    </group>
  );
}

/** Skala 2: Galaksi Bima Sakti 3D (Volumetric 30.000+ Bintang + Sagittarius A* + Nebula) */
export function MilkyWayScene() {
  const quality = useCosmosStore((s) => s.quality);

  return (
    <group>
      {/* Disk Spiral Utama Galaksi Bima Sakti */}
      <VolumetricGalaxy
        count={quality === "high" ? 30000 : 12000}
        radius={56}
        arms={4}
        spin={5.4}
        coreColor="#fff1d6"
        armColor="#9fb7d9"
        seed={105700}
        rotationSpeed={0.004}
      />

      {/* Inti Bulge Galaksi Hangat */}
      <mesh scale={[1.35, 0.45, 0.9]}>
        <sphereGeometry args={[7.5, 32, 32]} />
        <meshBasicMaterial
          color="#fde68a"
          transparent
          opacity={0.09}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Landmark Bima Sakti yang bisa diklik & diterbangi */}
      {MILKY_WAY_OBJECTS.map((obj) => (
        <DeepObjectMarker key={obj.id} obj={obj} />
      ))}
    </group>
  );
}

/** Skala 3: Antar-Galaksi & Alam Semesta Teramati (Di Luar Bima Sakti) */
export function ExtragalacticScene() {
  const showOrbits = useCosmosStore((s) => s.showOrbits);

  // Filamen Cosmic Web & Garis Jarak Grup Lokal
  const cosmicLinks = useMemo<Array<[Vec3Tuple, Vec3Tuple]>>(
    () => [
      [
        [0, 0, 0],
        [34, 8, -28],
      ],
      [
        [34, 8, -28],
        [44, 2, -16],
      ],
      [
        [0, 0, 0],
        [-11, -7.5, 9],
      ],
      [
        [0, 0, 0],
        [-46, 15, -36],
      ],
      [
        [0, 0, 0],
        [-52, -14, 42],
      ],
      [
        [0, 0, 0],
        [18, -22, 48],
      ],
      [
        [-46, 15, -36],
        [5, 34, -76],
      ],
    ],
    []
  );

  return (
    <group>
      {/* Garis Filamen Jarak Kosmik Antar-Galaksi */}
      {showOrbits &&
        cosmicLinks.map((pair, idx) => (
          <Line
            key={idx}
            points={pair}
            color="#3f3f46"
            lineWidth={0.65}
            dashed
            dashSize={2.2}
            gapSize={2.0}
            transparent
            opacity={0.32}
          />
        ))}

      {/* Seluruh Galaksi, Lubang Hitam M87*, & Kuasar TON 618 */}
      {EXTRAGALACTIC_OBJECTS.map((obj) => (
        <DeepObjectMarker key={obj.id} obj={obj} />
      ))}
    </group>
  );
}
