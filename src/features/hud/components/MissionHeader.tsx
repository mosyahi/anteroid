"use client";

import {
  Activity,
  Compass,
  Eye,
  EyeOff,
  Film,
  Flame,
  Maximize2,
  Minimize2,
  Moon,
  Orbit,
  Radar,
  Rocket,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useCosmosStore } from "@/features/cosmos-3d/store/useCosmosStore";

interface MissionHeaderProps {
  mounted: boolean;
  audioEnabled: boolean;
  onToggleAudio: () => void;
  onOpenSearch: () => void;
  onOpenApod: () => void;
  onOpenSky: () => void;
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
  audioEnabled,
  onToggleAudio,
  onOpenSearch,
  onOpenApod,
  onOpenSky,
  onOpenTelemetry,
}: MissionHeaderProps) {
  const simulationTimeMs = useCosmosStore((s) => s.simulationTimeMs);
  const isPlaying = useCosmosStore((s) => s.isPlaying);
  const isLiveMode = useCosmosStore((s) => s.isLiveMode);
  const showOrbits = useCosmosStore((s) => s.showOrbits);
  const showLabels = useCosmosStore((s) => s.showLabels);
  const hudVisible = useCosmosStore((s) => s.hudVisible);
  const quality = useCosmosStore((s) => s.quality);
  const flightMode = useCosmosStore((s) => s.flightMode);
  const selectedBodyId = useCosmosStore((s) => s.selectedBodyId);
  const inspectorTab = useCosmosStore((s) => s.inspectorTab);

  const toggleOrbits = useCosmosStore((s) => s.toggleOrbits);
  const toggleLabels = useCosmosStore((s) => s.toggleLabels);
  const toggleHudVisible = useCosmosStore((s) => s.toggleHudVisible);
  const setQuality = useCosmosStore((s) => s.setQuality);
  const toggleFlightMode = useCosmosStore((s) => s.toggleFlightMode);
  const resetCameraOverview = useCosmosStore((s) => s.resetCameraOverview);
  const openEarthRadar = useCosmosStore((s) => s.openEarthRadar);
  const openSolarWeather = useCosmosStore((s) => s.openSolarWeather);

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
    <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-2.5 p-3.5 sm:p-5">
      {/* Brand + Ephemeris Status */}
      <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/75 px-3.5 py-2 shadow-lg backdrop-blur-xl sm:px-4 sm:py-2.5">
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
      <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
        {/* Deep Space Shortcuts */}
        <button
          type="button"
          onClick={openEarthRadar}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-medium backdrop-blur-md transition ${
            selectedBodyId === "earth" && inspectorTab === "radar"
              ? "border-rose-400/50 bg-rose-950/60 text-rose-100"
              : "border-rose-400/30 bg-rose-950/40 text-rose-200 hover:border-rose-300/60 hover:bg-rose-900/50"
          }`}
          title="Fokus ke Bumi: Pelacak ISS, Satelit Indonesia & Radar Asteroid NASA"
        >
          <Radar className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Radar Bumi</span>
        </button>

        <button
          type="button"
          onClick={openSolarWeather}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-medium backdrop-blur-md transition ${
            selectedBodyId === "sun" && inspectorTab === "weather"
              ? "border-amber-400/55 bg-amber-950/60 text-amber-100"
              : "border-amber-400/30 bg-amber-950/35 text-amber-200 hover:border-amber-300/60 hover:bg-amber-900/45"
          }`}
          title="Fokus ke Matahari: Monitor Badai Matahari & Solar Flare (NASA DONKI)"
        >
          <Flame className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">Surya</span>
        </button>

        <button
          type="button"
          onClick={onOpenApod}
          className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-400/30 bg-indigo-950/45 px-2.5 py-2 text-xs font-medium text-indigo-200 backdrop-blur-md transition hover:border-indigo-300/60 hover:bg-indigo-900/55"
          title="APOD Cinema & Foto Bumi Utuh DSCOVR EPIC / EONET"
        >
          <Film className="h-3.5 w-3.5" />
          <span className="hidden md:inline">APOD</span>
        </button>

        <button
          type="button"
          onClick={onOpenSky}
          className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/30 bg-sky-950/45 px-2.5 py-2 text-xs font-medium text-sky-200 backdrop-blur-md transition hover:border-sky-300/60 hover:bg-sky-900/55"
          title="Pemandu Langit Malam Indonesia: Fase Bulan, Gerhana & Hujan Meteor"
        >
          <Moon className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Langit RI</span>
        </button>

        <button
          type="button"
          onClick={toggleFlightMode}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-medium backdrop-blur-md transition ${
            flightMode === "free-fly"
              ? "border-cyan-300/60 bg-cyan-500/25 text-cyan-50 shadow-[0_0_15px_rgba(34,211,238,0.3)]"
              : "border-white/10 bg-slate-950/75 text-slate-200 hover:border-cyan-400/40 hover:text-white"
          }`}
          title="Mode Pesawat Bebas WASD / Touch Joystick (pintasan: F)"
        >
          <Rocket className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Free-Fly</span>
        </button>

        <button
          type="button"
          onClick={onOpenSearch}
          className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-950/50 px-2.5 py-2 text-xs font-medium text-cyan-100 backdrop-blur-md transition hover:border-cyan-300/60 hover:bg-cyan-900/60"
          title="Cari & lompat ke objek langit (pintasan: /)"
          aria-label="Cari Objek"
        >
          <Search className="h-3.5 w-3.5" />
          <kbd className="hidden rounded border border-cyan-300/25 bg-slate-950/70 px-1 py-0.5 font-mono text-[10px] text-cyan-300 sm:inline">
            /
          </kbd>
        </button>

        {/* Compact Utility Icons */}
        <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-slate-950/75 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={toggleOrbits}
            className={`rounded-lg p-1.5 transition ${
              showOrbits
                ? "bg-cyan-500/20 text-cyan-200"
                : "text-slate-400 hover:text-white"
            }`}
            title="Toggle garis orbit"
            aria-label="Toggle garis orbit"
          >
            <Orbit className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={toggleLabels}
            className={`rounded-lg p-1.5 transition ${
              showLabels
                ? "bg-cyan-500/20 text-cyan-200"
                : "text-slate-400 hover:text-white"
            }`}
            title="Toggle label 3D"
            aria-label="Toggle label 3D"
          >
            {showLabels ? (
              <Eye className="h-3.5 w-3.5" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setQuality(quality === "high" ? "eco" : "high")}
            className={`rounded-lg p-1.5 transition ${
              quality === "high"
                ? "bg-indigo-500/20 text-indigo-200"
                : "bg-emerald-500/20 text-emerald-200"
            }`}
            title={`Kualitas Grafis: ${quality === "high" ? "Tinggi (klik untuk Hemat HP)" : "Hemat HP (klik untuk Tinggi)"}`}
            aria-label="Ganti kualitas grafis"
          >
            <Sparkles className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleAudio}
            className={`rounded-lg p-1.5 transition ${
              audioEnabled
                ? "bg-emerald-500/20 text-emerald-200"
                : "text-slate-400 hover:text-white"
            }`}
            title={
              audioEnabled
                ? "Matikan ambient sound antariksa"
                : "Nyalakan ambient sound antariksa"
            }
            aria-label="Toggle suara ambient antariksa"
          >
            {audioEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={resetCameraOverview}
            className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            title="Overview Tata Surya (Esc)"
            aria-label="Overview Tata Surya"
          >
            <Compass className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onOpenTelemetry}
            className="rounded-lg p-1.5 text-emerald-300 transition hover:bg-emerald-500/15"
            title="Diagnostik Telemetri API NASA & ISS"
            aria-label="Telemetri NASA"
          >
            <Activity className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={toggleHudVisible}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            title="Mode Sinematik: sembunyikan HUD (H)"
            aria-label="Sembunyikan HUD"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
