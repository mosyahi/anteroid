"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { flightInput } from "../lib/flightInput";
import { useCosmosStore } from "../store/useCosmosStore";

export function FreeFlyControls() {
  const { camera, gl } = useThree();
  const keysRef = useRef<Set<string>>(new Set());
  const draggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const eulerRef = useRef(new THREE.Euler(0, 0, 0, "YXZ"));
  const velocityRef = useRef(new THREE.Vector3());
  const forwardVecRef = useRef(new THREE.Vector3());
  const rightVecRef = useRef(new THREE.Vector3());
  const upVecRef = useRef(new THREE.Vector3(0, 1, 0));

  useEffect(() => {
    eulerRef.current.setFromQuaternion(camera.quaternion, "YXZ");
    const keys = keysRef.current;
    const dom = gl.domElement;

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      keys.add(e.code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.code);
    };

    const onPointerDown = (e: PointerEvent) => {
      draggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };

      const sensitivity = 0.0032;
      eulerRef.current.y -= dx * sensitivity;
      eulerRef.current.x = THREE.MathUtils.clamp(
        eulerRef.current.x - dy * sensitivity,
        -Math.PI / 2 + 0.05,
        Math.PI / 2 - 0.05
      );
      camera.quaternion.setFromEuler(eulerRef.current);
    };

    const onPointerUp = () => {
      draggingRef.current = false;
    };

    const onWheel = (e: WheelEvent) => {
      const current = useCosmosStore.getState().freeFlySpeed;
      const delta = e.deltaY < 0 ? 4 : -4;
      useCosmosStore.getState().setFreeFlySpeed(current + delta);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("wheel", onWheel, { passive: true });

    return () => {
      flightInput.reset();
      keys.clear();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("wheel", onWheel);
    };
  }, [camera, gl]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1);
    const keys = keysRef.current;
    const speed = useCosmosStore.getState().freeFlySpeed;

    let forwardInput = flightInput.touchForward;
    let strafeInput = flightInput.touchStrafe;
    let verticalInput = flightInput.touchVertical;

    if (keys.has("KeyW") || keys.has("ArrowUp")) forwardInput += 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) forwardInput -= 1;
    if (keys.has("KeyD")) strafeInput += 1;
    if (keys.has("KeyA")) strafeInput -= 1;
    if (keys.has("KeyE") || keys.has("ShiftLeft") || keys.has("ShiftRight")) {
      verticalInput += 1;
    }
    if (keys.has("KeyQ") || keys.has("ControlLeft")) {
      verticalInput -= 1;
    }

    const forward = forwardVecRef.current
      .set(0, 0, -1)
      .applyQuaternion(camera.quaternion)
      .normalize();
    const right = rightVecRef.current
      .set(1, 0, 0)
      .applyQuaternion(camera.quaternion)
      .normalize();

    const targetVelocity = new THREE.Vector3()
      .addScaledVector(forward, THREE.MathUtils.clamp(forwardInput, -1, 1) * speed)
      .addScaledVector(right, THREE.MathUtils.clamp(strafeInput, -1, 1) * speed)
      .addScaledVector(
        upVecRef.current,
        THREE.MathUtils.clamp(verticalInput, -1, 1) * speed * 0.8
      );

    // Damping halus ala inersia pesawat ruang angkasa
    velocityRef.current.lerp(targetVelocity, 1 - Math.exp(-6.5 * delta));
    camera.position.addScaledVector(velocityRef.current, delta);

    // Batasi radius jelajah agar tetap dalam jangkauan starfield
    if (camera.position.length() > 260) {
      camera.position.setLength(260);
    }
  });

  return null;
}
