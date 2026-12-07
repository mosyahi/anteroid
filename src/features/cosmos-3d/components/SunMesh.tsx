"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { CELESTIAL_BODY_MAP } from "../data/solar-system";
import { useCosmosStore } from "../store/useCosmosStore";

const CORONA_VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const CORONA_FRAGMENT_SHADER = `
  uniform vec3 uColorInner;
  uniform vec3 uColorOuter;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float viewDot = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    float fresnel = pow(1.0 - viewDot, 2.4);
    float pulse = 0.92 + 0.08 * sin(uTime * 1.4);
    vec3 color = mix(uColorInner, uColorOuter, fresnel);
    float alpha = fresnel * 0.72 * pulse;
    gl_FragColor = vec4(color * 1.6, alpha);
  }
`;

export function SunMesh() {
  const sunData = CELESTIAL_BODY_MAP.sun;
  const sunRef = useRef<THREE.Mesh>(null);
  const coronaMatRef = useRef<THREE.ShaderMaterial>(null);
  const selectBody = useCosmosStore((s) => s.selectBody);
  const setHoveredBody = useCosmosStore((s) => s.setHoveredBody);
  const selectedBodyId = useCosmosStore((s) => s.selectedBodyId);
  const showLabels = useCosmosStore((s) => s.showLabels);

  const sunTexture = useTexture(sunData.textureUrl);

  const coronaUniforms = useMemo(
    () => ({
      uColorInner: { value: new THREE.Color("#fde047") },
      uColorOuter: { value: new THREE.Color("#f97316") },
      uTime: { value: 0 },
    }),
    []
  );

  useFrame((_, delta) => {
    if (sunRef.current) {
      sunRef.current.rotation.y += delta * 0.04;
    }
    if (coronaMatRef.current) {
      coronaMatRef.current.uniforms.uTime.value += delta;
    }
  });

  const isSelected = selectedBodyId === "sun";

  return (
    <group position={[0, 0, 0]}>
      {/* Sumber cahaya utama Tata Surya */}
      <pointLight
        color="#fff6e0"
        intensity={4.2}
        distance={260}
        decay={0.12}
      />

      {/* Bola fotosfer Matahari */}
      <mesh
        ref={sunRef}
        onClick={(e) => {
          e.stopPropagation();
          selectBody("sun");
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredBody("sun");
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHoveredBody(null);
          document.body.style.cursor = "auto";
        }}
      >
        <sphereGeometry args={[sunData.visualRadius, 64, 64]} />
        <meshBasicMaterial
          map={sunTexture}
          color="#fff4d6"
          toneMapped={false}
        />
      </mesh>

      {/* Korona Fresnel berpendar */}
      <mesh scale={1.18}>
        <sphereGeometry args={[sunData.visualRadius, 48, 48]} />
        <shaderMaterial
          ref={coronaMatRef}
          uniforms={coronaUniforms}
          vertexShader={CORONA_VERTEX_SHADER}
          fragmentShader={CORONA_FRAGMENT_SHADER}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.FrontSide}
        />
      </mesh>

      {/* Halo luar lembut */}
      <mesh scale={1.36}>
        <sphereGeometry args={[sunData.visualRadius, 32, 32]} />
        <meshBasicMaterial
          color="#fb923c"
          transparent
          opacity={0.07}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.BackSide}
        />
      </mesh>

      {showLabels && (
        <Html
          position={[0, sunData.visualRadius + 1.5, 0]}
          center
          distanceFactor={55}
          zIndexRange={[10, 0]}
        >
          <button
            type="button"
            onClick={() => selectBody("sun")}
            className={`pointer-events-auto whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-wide backdrop-blur-md transition ${
              isSelected
                ? "border-amber-300/80 bg-amber-500/25 text-amber-100 shadow-[0_0_16px_rgba(251,191,36,0.35)]"
                : "border-amber-400/25 bg-slate-950/65 text-amber-200/90 hover:border-amber-300/60 hover:text-white"
            }`}
          >
            Matahari
          </button>
        </Html>
      )}
    </group>
  );
}
