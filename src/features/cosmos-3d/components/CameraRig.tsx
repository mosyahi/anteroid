"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CameraControls } from "@react-three/drei";
import * as THREE from "three";
import { CELESTIAL_BODY_MAP } from "../data/solar-system";
import { simulationClock } from "../lib/clock";
import { useCosmosStore } from "../store/useCosmosStore";

const OVERVIEW_POS = new THREE.Vector3(0, 52, 98);
const OVERVIEW_TARGET = new THREE.Vector3(0, 0, 0);

export function CameraRig() {
  const controlsRef = useRef<CameraControls | null>(null);
  const selectedBodyId = useCosmosStore((s) => s.selectedBodyId);
  const cameraResetTick = useCosmosStore((s) => s.cameraResetTick);

  const lastTrackedPosRef = useRef<THREE.Vector3 | null>(null);
  const tempPosRef = useRef(new THREE.Vector3());
  const tempTargetRef = useRef(new THREE.Vector3());
  const tempDeltaRef = useRef(new THREE.Vector3());

  // Smooth fly-to saat user memilih objek langit atau mereset kamera ke Overview
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (!selectedBodyId) {
      lastTrackedPosRef.current = null;
      void controls.setLookAt(
        OVERVIEW_POS.x,
        OVERVIEW_POS.y,
        OVERVIEW_POS.z,
        OVERVIEW_TARGET.x,
        OVERVIEW_TARGET.y,
        OVERVIEW_TARGET.z,
        true
      );
      return;
    }

    if (selectedBodyId === "asteroid-belt") {
      lastTrackedPosRef.current = null;
      void controls.setLookAt(37, 14, 24, 34, 0, 0, true);
      return;
    }

    const body = CELESTIAL_BODY_MAP[selectedBodyId];
    const targetPos = simulationClock.positions[selectedBodyId].clone();
    lastTrackedPosRef.current = targetPos.clone();

    const distance = Math.max(
      body.visualRadius * (body.ringConfig ? 4.9 : 3.9),
      body.id === "moon" ? 1.5 : 3.2
    );

    // Posisikan kamera di sisi miring agar sisi siang & atmosfer planet terlihat dramatis
    const dirToSun =
      selectedBodyId === "sun"
        ? new THREE.Vector3(0.75, 0.38, 0.75).normalize()
        : targetPos.clone().negate().normalize();

    const sideAxis = new THREE.Vector3(0, 1, 0).cross(dirToSun).normalize();
    const cameraOffset = dirToSun
      .clone()
      .multiplyScalar(distance * 0.62)
      .addScaledVector(sideAxis, distance * 0.72)
      .add(new THREE.Vector3(0, distance * 0.34, 0));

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
  }, [selectedBodyId, cameraResetTick]);

  // Ikuti pergerakan orbit planet yang sedang dipilih tanpa mengunci kontrol bebas user
  useFrame(() => {
    const controls = controlsRef.current;
    if (
      !controls ||
      !selectedBodyId ||
      selectedBodyId === "sun" ||
      selectedBodyId === "asteroid-belt"
    ) {
      return;
    }

    const currentPos = simulationClock.positions[selectedBodyId];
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
      smoothTime={0.65}
      minDistance={1.1}
      maxDistance={240}
      dollySpeed={0.9}
      azimuthRotateSpeed={0.65}
      polarRotateSpeed={0.65}
    />
  );
}
