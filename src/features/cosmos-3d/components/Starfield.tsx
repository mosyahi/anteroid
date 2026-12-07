"use client";

import { useEffect, useMemo, useRef } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

interface StarfieldProps {
  count: number;
  showMilkyWayPanorama?: boolean;
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

function MilkyWayPanorama() {
  const texture = useTexture("/textures/milky_way.jpg");

  const configuredTexture = useMemo(() => {
    const tex = texture.clone();
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }, [texture]);

  useEffect(() => {
    return () => configuredTexture.dispose();
  }, [configuredTexture]);

  return (
    <mesh rotation={[0.42, 0.8, 0.25]} frustumCulled={false}>
      <sphereGeometry args={[1450, 48, 32]} />
      <meshBasicMaterial
        map={configuredTexture}
        side={THREE.BackSide}
        color="#8a96a8"
        transparent
        opacity={0.42}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

const STAR_VERTEX_SHADER = `
  attribute float aSize;
  attribute vec3 aColor;
  varying vec3 vColor;
  void main() {
    vColor = aColor;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * (340.0 / -mvPosition.z), 0.9, 3.8);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const STAR_FRAGMENT_SHADER = `
  varying vec3 vColor;
  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float alpha = pow(1.0 - dist * 2.0, 2.2);
    gl_FragColor = vec4(vColor, alpha);
  }
`;

export function Starfield({
  count,
  showMilkyWayPanorama = true,
}: StarfieldProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const rand = seededRandom(20261207);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    // Spektrum suhu bintang realistis (O/B biru pucat, A/F putih, G kuning pucat, K/M oranye lembut)
    const palette = [
      new THREE.Color("#cad8ff"),
      new THREE.Color("#f8fafc"),
      new THREE.Color("#fff4e0"),
      new THREE.Color("#ffd9b3"),
      new THREE.Color("#dbeafe"),
    ];

    for (let i = 0; i < count; i++) {
      const radius = 520 + rand() * 780;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi);
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      const baseColor = palette[Math.floor(rand() * palette.length)];
      const mag = Math.pow(rand(), 2.2);
      const brightness = 0.32 + mag * 0.68;
      colors[i * 3] = baseColor.r * brightness;
      colors[i * 3 + 1] = baseColor.g * brightness;
      colors[i * 3 + 2] = baseColor.b * brightness;

      sizes[i] = 0.9 + Math.pow(rand(), 4.5) * 3.2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    return geo;
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  return (
    <group>
      {showMilkyWayPanorama && <MilkyWayPanorama />}
      <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          vertexShader={STAR_VERTEX_SHADER}
          fragmentShader={STAR_FRAGMENT_SHADER}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
