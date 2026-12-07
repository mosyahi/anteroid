"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { MissionControlHud } from "@/features/hud/components/MissionControlHud";
import { useCosmosStore } from "../store/useCosmosStore";
import { SpacecraftBootOverlay } from "./SpacecraftBootOverlay";

const CosmosCanvas = dynamic(
  () => import("./CosmosCanvas").then((mod) => mod.CosmosCanvas),
  {
    ssr: false,
    loading: () => null,
  }
);

export function SolarSystemViewport() {
  const setQuality = useCosmosStore((s) => s.setQuality);

  // Otomatis pilih mode Hemat pada layar HP / perangkat berdaya rendah agar tetap mulus 60 FPS
  useEffect(() => {
    const isNarrow = window.innerWidth < 768;
    const lowCores =
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 4;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (isNarrow || lowCores || prefersReducedMotion) {
      setQuality("eco");
    }
  }, [setQuality]);

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#020617] text-slate-100 select-none">
      {/* Canvas 3D Layar Penuh */}
      <div className="absolute inset-0">
        <CosmosCanvas />
      </div>

      {/* Spacecraft Boot Loading Screen */}
      <SpacecraftBootOverlay />

      {/* Mission Control HUD Overlay */}
      <MissionControlHud />
    </div>
  );
}
