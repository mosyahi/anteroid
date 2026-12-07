"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, Line } from "@react-three/drei";
import * as THREE from "three";
import {
  DEEP_SPACECRAFT,
  type DeepSpacecraftInfo,
} from "../data/deep-universe";
import type { Vec3Tuple } from "../lib/astronomy";
import { simulationClock } from "../lib/clock";
import { useCosmosStore } from "../store/useCosmosStore";
import {
  Juno3DModel,
  Jwst3DModel,
  Parker3DModel,
  Voyager3DModel,
} from "./SpacecraftModels";

function DeepSpacecraftNode({ sc }: { sc: DeepSpacecraftInfo }) {
  const groupRef = useRef<THREE.Group>(null);
  const selectSpacecraft = useCosmosStore((s) => s.selectSpacecraft);
  const selectedSpacecraftId = useCosmosStore((s) => s.selectedSpacecraftId);
  const showLabels = useCosmosStore((s) => s.showLabels);

  const isSelected = selectedSpacecraftId === sc.id;

  // Garis lintasan halus keluar dari Matahari untuk Voyager 1 & 2
  const trajectoryLine = useMemo<Vec3Tuple[] | null>(() => {
    if (sc.id === "voyager-1") {
      return [
        [22, 2, -12],
        [96, 30, -56],
      ];
    }
    if (sc.id === "voyager-2") {
      return [
        [-22, -4, 15],
        [-86, -36, 60],
      ];
    }
    return null;
  }, [sc.id]);

  useFrame((_, delta) => {
    const pos = simulationClock.spacecraftPositions[sc.id];
    if (groupRef.current && pos) {
      groupRef.current.position.copy(pos);
      if (sc.id === "parker" || sc.id === "jwst") {
        // Arahkan perisai panas menghadap Matahari (0,0,0)
        groupRef.current.lookAt(0, 0, 0);
      } else {
        groupRef.current.rotation.y += delta * 0.18;
      }
    }
  });

  return (
    <>
      {trajectoryLine && (
        <Line
          points={trajectoryLine}
          color="#52525b"
          lineWidth={0.75}
          dashed
          dashSize={1.4}
          gapSize={1.1}
          transparent
          opacity={isSelected ? 0.7 : 0.35}
        />
      )}

      <group
        ref={groupRef}
        onClick={(e) => {
          e.stopPropagation();
          selectSpacecraft(sc.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "auto";
        }}
      >
        {sc.modelType === "jwst" && <Jwst3DModel scale={0.95} />}
        {sc.modelType === "parker" && <Parker3DModel scale={1.15} />}
        {sc.modelType === "juno" && <Juno3DModel scale={1.15} />}
        {sc.modelType === "voyager" && <Voyager3DModel scale={1.55} />}

        {/* Cincin retikel fokus halus saat wahana terpilih */}
        {isSelected && (
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.55, 0.59, 48]} />
            <meshBasicMaterial
              color="#e4e4e7"
              transparent
              opacity={0.6}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        {showLabels && (
          <Html
            position={[0, 0.55, 0]}
            center
            distanceFactor={42}
            zIndexRange={[11, 0]}
          >
            <button
              type="button"
              onClick={() => selectSpacecraft(sc.id)}
              className={`pointer-events-auto whitespace-nowrap border px-1.5 py-0.5 font-mono text-[9px] tracking-[0.12em] uppercase transition ${
                isSelected
                  ? "border-amber-200/80 bg-[#090a0e]/95 text-amber-100"
                  : "border-amber-300/30 bg-[#090a0e]/75 text-amber-100/85 hover:border-amber-200/70 hover:text-white"
              }`}
            >
              {sc.shortName}
            </button>
          </Html>
        )}
      </group>
    </>
  );
}

export function DeepSpaceMissions() {
  const showSpacecraft = useCosmosStore((s) => s.showSpacecraft);
  if (!showSpacecraft) return null;

  return (
    <group>
      {DEEP_SPACECRAFT.map((sc) => (
        <DeepSpacecraftNode key={sc.id} sc={sc} />
      ))}
    </group>
  );
}
