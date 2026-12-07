"use client";

import dynamic from "next/dynamic";
import { MissionControlHud } from "@/features/hud/components/MissionControlHud";

const CosmosCanvas = dynamic(
  () => import("./CosmosCanvas").then((mod) => mod.CosmosCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#020617] text-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-cyan-400/20 border-t-cyan-400" />
        <p className="mt-4 font-mono text-xs tracking-widest text-cyan-300 uppercase">
          Memuat Mesin Tata Surya 3D...
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Menghitung posisi orbit real-time &amp; tekstur planet NASA
        </p>
      </div>
    ),
  }
);

export function SolarSystemViewport() {
  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#020617] text-slate-100 select-none">
      {/* Canvas 3D Layar Penuh */}
      <div className="absolute inset-0">
        <CosmosCanvas />
      </div>

      {/* Mission Control HUD Overlay */}
      <MissionControlHud />
    </div>
  );
}
