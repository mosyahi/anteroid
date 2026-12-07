"use client";

import {
  Activity,
  Compass,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Orbit,
  Radar,
  Search,
  Sparkles,
} from "lucide-react";
import { useCosmosStore } from "@/features/cosmos-3d/store/useCosmosStore";

interface MissionHeaderProps {
  mounted: boolean;
  onOpenSearch: () => void;
  onOpenTelemetry: () => void;
}

function formatSimDate(timestampMs: number): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(new Date(timestampMs));
}

export function MissionHeader({
  mounted,
  onOpenSearch,
  onOpenTelemetry,
}: MissionHeaderProps) {
  const simulationTimeMs = useCosmosStore((s) => s.simulationTimeMs);
  const isPlaying = useCosmosStore((s) => s.isPlaying);
  const isLiveMode = useCosmosStore((s) => s.isLiveMode);
  const showOrbits = useCosmosStore((s) => s.showOrbits);
  const showLabels = useCosmosStore((s) => s.showLabels);
  const hudVisible = useCosmosStore((s) => s.hudVisible);
  const quality = useCosmosStore((s) => s.quality);

  const toggleOrbits = useCosmosStore((s) => s.toggleOrbits);
  const toggleLabels = useCosmosStore((s) => s.toggleLabels);
  const toggleHudVisible = useCosmosStore((s) => s.toggleHudVisible);
  const setQuality = useCosmosStore((s) => s.setQuality);
  const resetCameraOverview = useCosmosStore((s) => s.resetCameraOverview);
  const openEarthRadar = useCosmosStore((s) => s.openEarthRadar);
  const selectedBodyId = useCosmosStore((s) => s.selectedBodyId);
  const inspectorTab = useCosmosStore((s) => s.inspectorTab);

  const isLive = mounted && isLiveMode && isPlaying;

  if (!hudVisible) {
    return (
      <div className="pointer-events-none absolute top-4 right-4 z-30">
        <button
          type="button"
          onClick={toggleHudVisible}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-slate-950/75 px-3 py-2 text-xs font-medium text-cyan-200 shadow-lg backdrop-blur-md transition hover:border-cyan-300/60 hover:text-white"
        >
          <Minimize2 className="h-3.5 w-3.5" />
          Tampilkan HUD (H)
        </button>
      </div>
    );
  }

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-3 p-3.5 sm:p-5">
      {/* Brand + Ephemeris Status */}
      <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/75 px-4 py-2.5 shadow-lg backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
            <h1 className="text-sm font-bold tracking-[0.22em] text-white uppercase">
              ANTEROID
            </h1>
            <span className="hidden rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300 sm:inline">
              MISSION HUD
            </span>
          </div>
          <p className="mt-0.5 font-mono text-[11px] text-slate-400">
            {mounted
              ? `${formatSimDate(simulationTimeMs)} WIB`
              : "Menyinkronkan ephemeris..."}
            {mounted &&
              (isLive ? (
                <span className="ml-2 text-emerald-400">&bull; LIVE</span>
              ) : !isPlaying ? (
                <span className="ml-2 text-amber-300">&bull; JEDA</span>
              ) : (
                <span className="ml-2 text-cyan-300">&bull; TIME WARP</span>
              ))}
          </p>
        </div>
      </div>

      {/* Action Controls */}
      <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={openEarthRadar}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium backdrop-blur-md transition ${
            selectedBodyId === "earth" && inspectorTab === "radar"
              ? "border-rose-400/50 bg-rose-950/60 text-rose-100"
              : "border-rose-400/30 bg-rose-950/40 text-rose-200 hover:border-rose-300/60 hover:bg-rose-900/50"
          }`}
          title="Fokus ke Bumi: Pelacak ISS, Satelit Indonesia & Radar Asteroid NASA"
        >
          <Radar className="h-3.5 w-3.5" />
          <span>Radar Bumi</span>
        </button>

        <button
          type="button"
          onClick={onOpenSearch}
          className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-950/50 px-3 py-2 text-xs font-medium text-cyan-100 backdrop-blur-md transition hover:border-cyan-300/60 hover:bg-cyan-900/60"
          title="Cari & lompat ke objek langit (pintasan: /)"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Cari</span>
          <kbd className="hidden rounded border border-cyan-300/25 bg-slate-950/70 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300 sm:inline">
            /
          </kbd>
        </button>

        <button
          type="button"
          onClick={toggleOrbits}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-medium backdrop-blur-md transition sm:px-3 ${
            showOrbits
              ? "border-cyan-400/40 bg-cyan-950/60 text-cyan-200"
              : "border-white/10 bg-slate-950/75 text-slate-400 hover:text-white"
          }`}
          title="Tampilkan/sembunyikan garis orbit"
        >
          <Orbit className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Orbit</span>
        </button>

        <button
          type="button"
          onClick={toggleLabels}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-medium backdrop-blur-md transition sm:px-3 ${
            showLabels
              ? "border-cyan-400/40 bg-cyan-950/60 text-cyan-200"
              : "border-white/10 bg-slate-950/75 text-slate-400 hover:text-white"
          }`}
          title="Tampilkan/sembunyikan label 3D"
        >
          {showLabels ? (
            <Eye className="h-3.5 w-3.5" />
          ) : (
            <EyeOff className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">Label</span>
        </button>

        <button
          type="button"
          onClick={() => setQuality(quality === "high" ? "eco" : "high")}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-medium backdrop-blur-md transition sm:px-3 ${
            quality === "high"
              ? "border-indigo-400/40 bg-indigo-950/60 text-indigo-200"
              : "border-emerald-400/40 bg-emerald-950/60 text-emerald-200"
          }`}
          title="Ganti kualitas grafis (Tinggi / Hemat HP)"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span className="hidden md:inline">
            {quality === "high" ? "Tinggi" : "Hemat HP"}
          </span>
        </button>

        <button
          type="button"
          onClick={resetCameraOverview}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-950/75 px-2.5 py-2 text-xs font-medium text-slate-200 backdrop-blur-md transition hover:border-cyan-400/40 hover:text-white sm:px-3"
          title="Kembali ke tampilan penuh Tata Surya (Esc)"
        >
          <Compass className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Overview</span>
        </button>

        <button
          type="button"
          onClick={onOpenTelemetry}
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-950/50 px-2.5 py-2 text-xs font-medium text-emerald-200 backdrop-blur-md transition hover:border-emerald-300/60 hover:bg-emerald-900/60 sm:px-3"
          title="Cek status live 6 endpoint NASA & ISS"
        >
          <Activity className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Telemetri</span>
        </button>

        <button
          type="button"
          onClick={toggleHudVisible}
          className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-slate-950/75 p-2 text-slate-400 backdrop-blur-md transition hover:border-white/25 hover:text-white"
          title="Mode Sinematik: sembunyikan HUD (H)"
          aria-label="Sembunyikan HUD"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
}
