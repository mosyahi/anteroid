"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface StarfieldProps {
  count: number;
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

export function Starfield({ count }: StarfieldProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const rand = seededRandom(20261207);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color("#dbeafe"), // biru-putih terang
      new THREE.Color("#f8fafc"), // putih
      new THREE.Color("#fef3c7"), // kuning hangat
      new THREE.Color("#fed7aa"), // oranye lembut
      new THREE.Color("#93c5fd"), // biru muda
    ];

    for (let i = 0; i < count; i++) {
      const inGalacticBand = rand() < 0.35;
      const radius = 260 + rand() * 340;
      const theta = rand() * Math.PI * 2;

      let phi: number;
      if (inGalacticBand) {
        // Pita Bima Sakti tipis sedikit miring
        const bandSpread = (rand() - 0.5) * 0.34;
        phi = Math.PI / 2 + bandSpread;
      } else {
        phi = Math.acos(2 * rand() - 1);
      }

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.cos(phi);
      const z = radius * Math.sin(phi) * Math.sin(theta);

      // Miringkan sedikit bidang galaksi agar natural
      const tilt = 0.42;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      positions[i * 3] = x;
      positions[i * 3 + 1] = y * cosT - z * sinT;
      positions[i * 3 + 2] = y * sinT + z * cosT;

      const baseColor = palette[Math.floor(rand() * palette.length)];
      const brightness = 0.45 + rand() * 0.55;
      colors[i * 3] = baseColor.r * brightness;
      colors[i * 3 + 1] = baseColor.g * brightness;
      colors[i * 3 + 2] = baseColor.b * brightness;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.0025;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        size={1.25}
        sizeAttenuation
        vertexColors
        transparent
        opacity={0.92}
        depthWrite={false}
      />
    </points>
  );
}
