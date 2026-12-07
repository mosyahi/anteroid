"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CameraControls } from "@react-three/drei";
import * as THREE from "three";
import { getDeepObjectById } from "../data/deep-universe";
import { CELESTIAL_BODY_MAP } from "../data/solar-system";
import { simulationClock } from "../lib/clock";
import { useCosmosStore } from "../store/useCosmosStore";

const SOLAR_OVERVIEW_POS = new THREE.Vector3(0, 52, 98);
const MILKY_WAY_OVERVIEW_POS = new THREE.Vector3(0, 58, 72);
const UNIVERSE_OVERVIEW_POS = new THREE.Vector3(18, 44, 118);
const ORIGIN = new THREE.Vector3(0, 0, 0);

export function CameraRig() {
  const controlsRef = useRef<CameraControls | null>(null);

  const cosmicScale = useCosmosStore((s) => s.cosmicScale);
  const selectedBodyId = useCosmosStore((s) => s.selectedBodyId);
  const selectedSpacecraftId = useCosmosStore((s) => s.selectedSpacecraftId);
  const selectedDeepObjectId = useCosmosStore((s) => s.selectedDeepObjectId);
  const cameraResetTick = useCosmosStore((s) => s.cameraResetTick);

  const lastTrackedPosRef = useRef<THREE.Vector3 | null>(null);
  const tempPosRef = useRef(new THREE.Vector3());
  const tempTargetRef = useRef(new THREE.Vector3());
  const tempDeltaRef = useRef(new THREE.Vector3());

  // Smooth fly-to + dynamic minDistance agar zoom maksimal tidak pernah menembus permukaan planet
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    // 1. Deep-Sky / Extragalactic Scale
    if (cosmicScale !== "solar") {
      lastTrackedPosRef.current = null;
      if (selectedDeepObjectId) {
        const obj = getDeepObjectById(selectedDeepObjectId);
        if (obj) {
          const [tx, ty, tz] = obj.position;
          const dist = Math.max(obj.visualScale * 2.8, 5.5);
          controls.minDistance = Math.max(obj.visualScale * 1.15, 2.2);
          controls.maxDistance = 360;
          void controls.setLookAt(
            tx + dist * 0.72,
            ty + dist * 0.42,
            tz + dist * 0.72,
            tx,
            ty,
            tz,
            true
          );
          return;
        }
      }

      const ov =
        cosmicScale === "milky-way"
          ? MILKY_WAY_OVERVIEW_POS
          : UNIVERSE_OVERVIEW_POS;
      controls.minDistance = 8;
      controls.maxDistance = 380;
      void controls.setLookAt(ov.x, ov.y, ov.z, ORIGIN.x, ORIGIN.y, ORIGIN.z, true);
      return;
    }

    // 2. Solar Scale — Fokus ke Wahana Antariksa Live (JWST, Voyager, Parker, Juno)
    if (selectedSpacecraftId) {
      const scPos =
        simulationClock.spacecraftPositions[selectedSpacecraftId].clone();
      lastTrackedPosRef.current = scPos.clone();
      controls.minDistance = 0.55;
      controls.maxDistance = 260;

      void controls.setLookAt(
        scPos.x + 1.35,
        scPos.y + 0.65,
        scPos.z + 1.35,
        scPos.x,
        scPos.y,
        scPos.z,
        true
      );
      return;
    }

    // 3. Solar Scale — Overview
    if (!selectedBodyId) {
      lastTrackedPosRef.current = null;
      controls.minDistance = 8;
      controls.maxDistance = 340;
      void controls.setLookAt(
        SOLAR_OVERVIEW_POS.x,
        SOLAR_OVERVIEW_POS.y,
        SOLAR_OVERVIEW_POS.z,
        ORIGIN.x,
        ORIGIN.y,
        ORIGIN.z,
        true
      );
      return;
    }

    // 4. Solar Scale — Sabuk Asteroid
    if (selectedBodyId === "asteroid-belt") {
      lastTrackedPosRef.current = null;
      controls.minDistance = 4;
      controls.maxDistance = 300;
      void controls.setLookAt(37, 14, 24, 34, 0, 0, true);
      return;
    }

    // 5. Solar Scale — Planet / Matahari / Bulan
    const body = CELESTIAL_BODY_MAP[selectedBodyId];
    const targetPos = simulationClock.positions[selectedBodyId].clone();
    lastTrackedPosRef.current = targetPos.clone();

    // KUNCI FIX ZOOM MAKSIMAL: jaga kamera selalu di luar lapisan awan & atmosfer
    // sehingga planet tidak pernah terpotong near-plane atau memburam
    controls.minDistance = Math.max(body.visualRadius * 1.36, 0.52);
    controls.maxDistance = 320;

    const distance = Math.max(
      body.visualRadius * (body.ringConfig ? 4.8 : 3.6),
      body.id === "moon" ? 1.4 : 3.1
    );

    const dirToSun =
      selectedBodyId === "sun"
        ? new THREE.Vector3(0.75, 0.36, 0.75).normalize()
        : targetPos.clone().negate().normalize();

    const sideAxis = new THREE.Vector3(0, 1, 0).cross(dirToSun).normalize();
    const cameraOffset = dirToSun
      .clone()
      .multiplyScalar(distance * 0.64)
      .addScaledVector(sideAxis, distance * 0.7)
      .add(new THREE.Vector3(0, distance * 0.3, 0));

    const camPos = targetPos.clone().add(cameraOffset);

    void controls.setLookAt(
      camPos.x,
      camPos.y,
      camPos.z,
      targetPos.x,
      targetPos.y,
      targetPos.z,
      true
    );
  }, [
    cosmicScale,
    selectedBodyId,
    selectedSpacecraftId,
    selectedDeepObjectId,
    cameraResetTick,
  ]);

  // Ikuti pergerakan orbit objek yang sedang difokuskan
  useFrame(() => {
    const controls = controlsRef.current;
    if (!controls || cosmicScale !== "solar") return;

    let currentPos: THREE.Vector3 | undefined;
    if (selectedSpacecraftId) {
      currentPos = simulationClock.spacecraftPositions[selectedSpacecraftId];
    } else if (
      selectedBodyId &&
      selectedBodyId !== "sun" &&
      selectedBodyId !== "asteroid-belt"
    ) {
      currentPos = simulationClock.positions[selectedBodyId];
    }

    if (!currentPos) return;

    if (!lastTrackedPosRef.current) {
      lastTrackedPosRef.current = currentPos.clone();
      return;
    }

    tempDeltaRef.current.subVectors(currentPos, lastTrackedPosRef.current);
    if (tempDeltaRef.current.lengthSq() > 1e-10) {
      controls.getPosition(tempPosRef.current);
      controls.getTarget(tempTargetRef.current);
      tempPosRef.current.add(tempDeltaRef.current);
      tempTargetRef.current.add(tempDeltaRef.current);
      void controls.setLookAt(
        tempPosRef.current.x,
        tempPosRef.current.y,
        tempPosRef.current.z,
        tempTargetRef.current.x,
        tempTargetRef.current.y,
        tempTargetRef.current.z,
        false
      );
      lastTrackedPosRef.current.copy(currentPos);
    }
  });

  return (
    <CameraControls
      ref={controlsRef}
      makeDefault
      smoothTime={0.62}
      minDistance={1.5}
      maxDistance={360}
      dollySpeed={0.85}
      azimuthRotateSpeed={0.62}
      polarRotateSpeed={0.62}
    />
  );
}
