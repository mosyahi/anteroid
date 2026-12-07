"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import {
  Activity,
  Compass,
  Eye,
  EyeOff,
  Orbit,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { ApiTelemetryPanel } from "@/features/nasa/components/ApiTelemetryPanel";
import {
  CELESTIAL_BODIES,
  CELESTIAL_BODY_MAP,
} from "../data/solar-system";
import {
  TIME_SCALE_PRESETS,
  useCosmosStore,
} from "../store/useCosmosStore";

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

export function SolarSystemViewport() {
  const [mounted, setMounted] = useState(false);
  const [showTelemetry, setShowTelemetry] = useState(false);

  const selectedBodyId = useCosmosStore((s) => s.selectedBodyId);
  const simulationTimeMs = useCosmosStore((s) => s.simulationTimeMs);
  const timeScale = useCosmosStore((s) => s.timeScale);
  const isPlaying = useCosmosStore((s) => s.isPlaying);
  const showOrbits = useCosmosStore((s) => s.showOrbits);
  const showLabels = useCosmosStore((s) => s.showLabels);
  const quality = useCosmosStore((s) => s.quality);

  const selectBody = useCosmosStore((s) => s.selectBody);
  const setTimeScale = useCosmosStore((s) => s.setTimeScale);
  const togglePlay = useCosmosStore((s) => s.togglePlay);
  const resetToLive = useCosmosStore((s) => s.resetToLive);
  const toggleOrbits = useCosmosStore((s) => s.toggleOrbits);
  const toggleLabels = useCosmosStore((s) => s.toggleLabels);
  const setQuality = useCosmosStore((s) => s.setQuality);
  const resetCameraOverview = useCosmosStore((s) => s.resetCameraOverview);

  useEffect(() => {
    const timer = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const selectedBody = selectedBodyId
    ? CELESTIAL_BODY_MAP[selectedBodyId]
    : null;

  const isLive = timeScale === 1 && isPlaying;

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#020617] text-slate-100 select-none">
      {/* Canvas 3D Layar Penuh */}
      <div className="absolute inset-0">
        <CosmosCanvas />
      </div>

      {/* Top HUD Bar */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-3 p-4 sm:p-5">
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-2.5 backdrop-blur-md">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
              <h1 className="text-sm font-bold tracking-[0.22em] text-white uppercase">
                ANTEROID
              </h1>
              <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300">
                3D ENGINE
              </span>
            </div>
            <p className="mt-0.5 font-mono text-[11px] text-slate-400">
              {mounted ? `${formatSimDate(simulationTimeMs)} WIB` : "Menyinkronkan ephemeris..."}
              {isLive ? (
                <span className="ml-2 text-emerald-400">&bull; LIVE</span>
              ) : (
                <span className="ml-2 text-amber-300">&bull; SIMULASI</span>
              )}
            </p>
          </div>
        </div>

        {/* Quick Toggles */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleOrbits}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium backdrop-blur-md transition ${
              showOrbits
                ? "border-cyan-400/40 bg-cyan-950/60 text-cyan-200"
                : "border-white/10 bg-slate-950/70 text-slate-400 hover:text-white"
            }`}
          >
            <Orbit className="h-3.5 w-3.5" />
            Orbit
          </button>

          <button
            type="button"
            onClick={toggleLabels}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium backdrop-blur-md transition ${
              showLabels
                ? "border-cyan-400/40 bg-cyan-950/60 text-cyan-200"
                : "border-white/10 bg-slate-950/70 text-slate-400 hover:text-white"
            }`}
          >
            {showLabels ? (
              <Eye className="h-3.5 w-3.5" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" />
            )}
            Label
          </button>

          <button
            type="button"
            onClick={() => setQuality(quality === "high" ? "eco" : "high")}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium backdrop-blur-md transition ${
              quality === "high"
                ? "border-indigo-400/40 bg-indigo-950/60 text-indigo-200"
                : "border-emerald-400/40 bg-emerald-950/60 text-emerald-200"
            }`}
            title="Ganti kualitas grafis untuk perangkat mobile/hemat daya"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {quality === "high" ? "Grafis: Tinggi" : "Grafis: Hemat"}
          </button>

          <button
            type="button"
            onClick={resetCameraOverview}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-xs font-medium text-slate-200 backdrop-blur-md transition hover:border-cyan-400/40 hover:text-white"
          >
            <Compass className="h-3.5 w-3.5" />
            Overview
          </button>

          <button
            type="button"
            onClick={() => setShowTelemetry(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-950/50 px-3 py-2 text-xs font-medium text-emerald-200 backdrop-blur-md transition hover:border-emerald-300/60 hover:bg-emerald-900/60"
          >
            <Activity className="h-3.5 w-3.5" />
            Telemetri NASA
          </button>
        </div>
      </header>

      {/* Compact Selected Body Card (akan diperluas jadi Full Mission HUD di Step 3) */}
      {selectedBody && (
        <aside className="pointer-events-auto absolute top-24 right-4 z-20 w-[calc(100vw-2rem)] max-w-xs rounded-2xl border border-white/15 bg-slate-950/80 p-4 shadow-2xl backdrop-blur-xl sm:right-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span
                className="inline-block rounded-full px-2 py-0.5 font-mono text-[10px] font-medium uppercase"
                style={{
                  backgroundColor: `${selectedBody.accentColor}22`,
                  color: selectedBody.accentColor,
                }}
              >
                {selectedBody.category}
              </span>
              <h2 className="mt-1.5 text-xl font-bold text-white">
                {selectedBody.nameId}
              </h2>
              <p className="text-xs text-slate-400">{selectedBody.tagline}</p>
            </div>

            <button
              type="button"
              onClick={resetCameraOverview}
              aria-label="Tutup panel objek"
              className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 transition hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-slate-300">
            {selectedBody.description}
          </p>

          <dl className="mt-3.5 grid grid-cols-2 gap-2 text-[11px]">
            <div className="rounded-lg border border-white/5 bg-white/[0.03] p-2">
              <dt className="text-slate-500">Diameter</dt>
              <dd className="mt-0.5 font-mono font-medium text-slate-100">
                {selectedBody.facts.diameterKm.toLocaleString("id-ID")} km
              </dd>
            </div>
            <div className="rounded-lg border border-white/5 bg-white/[0.03] p-2">
              <dt className="text-slate-500">Gravitasi</dt>
              <dd className="mt-0.5 font-mono font-medium text-slate-100">
                {selectedBody.facts.surfaceGravityMs2} m/s²
              </dd>
            </div>
            <div className="rounded-lg border border-white/5 bg-white/[0.03] p-2">
              <dt className="text-slate-500">Suhu Rata-rata</dt>
              <dd className="mt-0.5 font-mono font-medium text-slate-100">
                {selectedBody.facts.meanTempC}
              </dd>
            </div>
            <div className="rounded-lg border border-white/5 bg-white/[0.03] p-2">
              <dt className="text-slate-500">1 Tahun / Orbit</dt>
              <dd className="mt-0.5 font-mono font-medium text-slate-100">
                {selectedBody.facts.yearLengthText}
              </dd>
            </div>
          </dl>
        </aside>
      )}

      {/* Bottom Dock: Planet Navigator & Time Warp */}
      <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2.5 p-4 sm:p-5">
        {/* Time Warp Controls */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-white/10 bg-slate-950/75 px-3 py-1.5 backdrop-blur-md">
          <button
            type="button"
            onClick={togglePlay}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-200 transition hover:bg-cyan-500/35"
            aria-label={isPlaying ? "Jeda simulasi" : "Putar simulasi"}
          >
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
          </button>

          <div className="mx-1 h-4 w-px bg-white/10" />

          {TIME_SCALE_PRESETS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              onClick={() => setTimeScale(preset.value)}
              className={`rounded-lg px-2.5 py-1 font-mono text-[11px] transition ${
                timeScale === preset.value
                  ? "bg-cyan-500/25 font-semibold text-cyan-200"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              {preset.label}
            </button>
          ))}

          <div className="mx-1 h-4 w-px bg-white/10" />

          <button
            type="button"
            onClick={resetToLive}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-mono text-[11px] text-emerald-300 transition hover:bg-emerald-500/15"
            title="Sinkronkan ulang ke waktu nyata sekarang"
          >
            <Radio className="h-3 w-3" />
            LIVE
          </button>
        </div>

        {/* Planet Quick Jump Strip */}
        <nav
          aria-label="Navigasi Cepat Objek Tata Surya"
          className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl border border-white/10 bg-slate-950/75 p-1.5 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={resetCameraOverview}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition ${
              selectedBodyId === null
                ? "bg-white/15 text-white"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <RotateCcw className="h-3 w-3" />
            Tata Surya
          </button>

          {CELESTIAL_BODIES.map((body) => {
            const active = selectedBodyId === body.id;
            return (
              <button
                key={body.id}
                type="button"
                onClick={() => selectBody(body.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-cyan-500/20 text-cyan-100 ring-1 ring-cyan-400/50"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: body.accentColor }}
                />
                {body.nameId}
              </button>
            );
          })}
        </nav>
      </footer>

      {/* Modal Telemetri NASA API (Step 1) */}
      {showTelemetry && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Telemetri Live NASA API"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
        >
          <div className="relative max-h-[88dvh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/15 bg-[#030712] p-5 shadow-2xl sm:p-6">
            <button
              type="button"
              onClick={() => setShowTelemetry(false)}
              aria-label="Tutup panel telemetri"
              className="absolute top-4 right-4 rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 transition hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <ApiTelemetryPanel />
          </div>
        </div>
      )}
    </div>
  );
}
