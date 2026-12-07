"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { CELESTIAL_BODY_MAP } from "../data/solar-system";
import { useCosmosStore } from "../store/useCosmosStore";

const SUN_SURFACE_VERTEX = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const SUN_SURFACE_FRAGMENT = `
  uniform sampler2D uSunMap;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    // Pergerakan plasma fotosfer halus berlawanan fasa
    vec2 uv1 = vec2(vUv.x + uTime * 0.004, vUv.y);
    vec2 uv2 = vec2(vUv.x - uTime * 0.0025, vUv.y + sin(vUv.x * 12.0 + uTime * 0.25) * 0.004);
    vec3 tex1 = texture2D(uSunMap, uv1).rgb;
    vec3 tex2 = texture2D(uSunMap, uv2).rgb;
    vec3 plasma = mix(tex1, tex2, 0.38);

    // Limb darkening astrofisika: inti putih-keemasan intens, tepi merah-oranye lebih gelap
    float viewDot = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    float limb = pow(viewDot, 0.55);
    vec3 coreTint = vec3(1.55, 1.38, 1.05);
    vec3 edgeTint = vec3(1.15, 0.42, 0.08);
    vec3 shaded = plasma * mix(edgeTint, coreTint, limb);

    gl_FragColor = vec4(shaded, 1.0);
  }
`;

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
    float fresnel = pow(1.0 - viewDot, 3.0);
    float pulse = 0.94 + 0.06 * sin(uTime * 1.1);
    vec3 color = mix(uColorInner, uColorOuter, fresnel);
    float alpha = fresnel * 0.65 * pulse;
    gl_FragColor = vec4(color * 1.45, alpha);
  }
`;

export function SunMesh() {
  const sunData = CELESTIAL_BODY_MAP.sun;
  const sunRef = useRef<THREE.Mesh>(null);
  const surfaceMatRef = useRef<THREE.ShaderMaterial>(null);
  const coronaMatRef = useRef<THREE.ShaderMaterial>(null);

  const { gl } = useThree();
  const selectBody = useCosmosStore((s) => s.selectBody);
  const setHoveredBody = useCosmosStore((s) => s.setHoveredBody);
  const selectedBodyId = useCosmosStore((s) => s.selectedBodyId);
  const showLabels = useCosmosStore((s) => s.showLabels);

  const rawTexture = useTexture(sunData.textureUrl);

  const sunTexture = useMemo(() => {
    const tex = rawTexture.clone();
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(gl.capabilities.getMaxAnisotropy(), 8);
    tex.needsUpdate = true;
    return tex;
  }, [gl, rawTexture]);

  useEffect(() => {
    return () => sunTexture.dispose();
  }, [sunTexture]);

  const surfaceUniforms = useMemo(
    () => ({
      uSunMap: { value: sunTexture },
      uTime: { value: 0 },
    }),
    [sunTexture]
  );

  const coronaUniforms = useMemo(
    () => ({
      uColorInner: { value: new THREE.Color("#fde68a") },
      uColorOuter: { value: new THREE.Color("#ea580c") },
      uTime: { value: 0 },
    }),
    []
  );

  useFrame((_, delta) => {
    if (sunRef.current) {
      sunRef.current.rotation.y += delta * 0.025;
    }
    if (surfaceMatRef.current) {
      surfaceMatRef.current.uniforms.uTime.value += delta;
    }
    if (coronaMatRef.current) {
      coronaMatRef.current.uniforms.uTime.value += delta;
    }
  });

  const isSelected = selectedBodyId === "sun";

  return (
    <group position={[0, 0, 0]}>
      {/* Sumber cahaya matahari fisik berdaya tinggi */}
      <pointLight
        color="#fff8ea"
        intensity={5.8}
        distance={420}
        decay={0.08}
      />

      {/* Fotosfer Matahari dengan Limb Darkening & Plasma */}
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
        <shaderMaterial
          ref={surfaceMatRef}
          uniforms={surfaceUniforms}
          vertexShader={SUN_SURFACE_VERTEX}
          fragmentShader={SUN_SURFACE_FRAGMENT}
          toneMapped={false}
        />
      </mesh>

      {/* Korona Dalam */}
      <mesh scale={1.15}>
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

      {/* Korona Luar Lembut */}
      <mesh scale={1.45}>
        <sphereGeometry args={[sunData.visualRadius, 32, 32]} />
        <meshBasicMaterial
          color="#f97316"
          transparent
          opacity={0.045}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.BackSide}
        />
      </mesh>

      {showLabels && (
        <Html
          position={[0, sunData.visualRadius + 1.4, 0]}
          center
          distanceFactor={58}
          zIndexRange={[10, 0]}
        >
          <button
            type="button"
            onClick={() => selectBody("sun")}
            className={`pointer-events-auto whitespace-nowrap border px-2 py-0.5 font-mono text-[10px] tracking-[0.14em] uppercase transition ${
              isSelected
                ? "border-white/70 bg-[#090a0e]/90 text-white"
                : "border-white/15 bg-[#090a0e]/70 text-zinc-300 hover:border-white/45 hover:text-white"
            }`}
          >
            Matahari
          </button>
        </Html>
      )}
    </group>
  );
}
