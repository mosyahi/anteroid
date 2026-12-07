"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface AsteroidBeltProps {
  count: number;
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

export function AsteroidBelt({ count }: AsteroidBeltProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  const asteroidData = useMemo(() => {
    const rand = seededRandom(847291);
    const matrices: THREE.Matrix4[] = [];
    const colors: THREE.Color[] = [];
    const dummy = new THREE.Object3D();

    const rockPalette = [
      new THREE.Color("#9ca3af"),
      new THREE.Color("#78716c"),
      new THREE.Color("#a8a29e"),
      new THREE.Color("#6b7280"),
    ];

    for (let i = 0; i < count; i++) {
      // Sabuk Asteroid Utama di antara Mars (29.8) dan Jupiter (47.0)
      const angle = rand() * Math.PI * 2;
      const radius = 34.4 + rand() * 7.6 + (rand() - 0.5) * 1.4;
      const y = (rand() - 0.5) * 2.1;

      dummy.position.set(
        Math.cos(angle) * radius,
        y,
        Math.sin(angle) * radius
      );
      dummy.rotation.set(
        rand() * Math.PI,
        rand() * Math.PI,
        rand() * Math.PI
      );

      const baseScale = 0.045 + Math.pow(rand(), 3) * 0.2;
      dummy.scale.set(
        baseScale * (0.7 + rand() * 0.6),
        baseScale * (0.6 + rand() * 0.6),
        baseScale * (0.7 + rand() * 0.6)
      );
      dummy.updateMatrix();
      matrices.push(dummy.matrix.clone());

      const color = rockPalette[Math.floor(rand() * rockPalette.length)]
        .clone()
        .multiplyScalar(0.75 + rand() * 0.4);
      colors.push(color);
    }

    return { matrices, colors };
  }, [count]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < count; i++) {
      mesh.setMatrixAt(i, asteroidData.matrices[i]);
      mesh.setColorAt(i, asteroidData.colors[i]);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, [asteroidData, count]);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.008;
    }
  });

  return (
    <group ref={groupRef}>
      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, count]}
        frustumCulled={false}
      >
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial roughness={0.92} metalness={0.08} />
      </instancedMesh>
    </group>
  );
}
