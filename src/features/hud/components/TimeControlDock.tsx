"use client";

import { useState } from "react";
import { Calendar, Pause, Play, X } from "lucide-react";
import {
  DEEP_SPACECRAFT,
  EXTRAGALACTIC_OBJECTS,
  MILKY_WAY_OBJECTS,
} from "@/features/cosmos-3d/data/deep-universe";
import { ALL_FOCUS_TARGETS } from "@/features/cosmos-3d/data/solar-system";
import {
  TIME_SCALE_PRESETS,
  useCosmosStore,
} from "@/features/cosmos-3d/store/useCosmosStore";

const HISTORICAL_PRESETS = [
  { label: "Apollo 11", date: "1969-07-20" },
  { label: "Gerhana RI 2016", date: "2016-03-09" },
  { label: "Peluncuran JWST", date: "2021-12-25" },
  { label: "Oposisi Mars 2027", date: "2027-02-19" },
] as const;

function toDateInputValue(ms: number): string {
  const d = new Date(ms);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatWibCompact(timestampMs: number): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(new Date(timestampMs));
}

export function TimeControlDock({ mounted }: { mounted: boolean }) {
  const [timeMachineOpen, setTimeMachineOpen] = useState(false);
  const [customDate, setCustomDate] = useState("2000-01-01");

  const cosmicScale = useCosmosStore((s) => s.cosmicScale);
  const hudVisible = useCosmosStore((s) => s.hudVisible);
  const selectedBodyId = useCosmosStore((s) => s.selectedBodyId);
  const selectedSpacecraftId = useCosmosStore((s) => s.selectedSpacecraftId);
  const selectedDeepObjectId = useCosmosStore((s) => s.selectedDeepObjectId);
  const simulationTimeMs = useCosmosStore((s) => s.simulationTimeMs);
  const timeScale = useCosmosStore((s) => s.timeScale);
  const isPlaying = useCosmosStore((s) => s.isPlaying);
  const isLiveMode = useCosmosStore((s) => s.isLiveMode);

  const selectBody = useCosmosStore((s) => s.selectBody);
  const selectSpacecraft = useCosmosStore((s) => s.selectSpacecraft);
  const selectDeepObject = useCosmosStore((s) => s.selectDeepObject);
  const setTimeScale = useCosmosStore((s) => s.setTimeScale);
  const togglePlay = useCosmosStore((s) => s.togglePlay);
  const resetToLive = useCosmosStore((s) => s.resetToLive);
  const jumpToDate = useCosmosStore((s) => s.jumpToDate);
  const resetCameraOverview = useCosmosStore((s) => s.resetCameraOverview);

  if (!hudVisible) return null;

  const applyDate = (isoDate: string) => {
    const parsed = Date.parse(`${isoDate}T12:00:00Z`);
    if (!Number.isNaN(parsed)) {
      jumpToDate(parsed);
      setCustomDate(isoDate);
      setTimeMachineOpen(false);
    }
  };

  const isLive = mounted && isLiveMode && isPlaying;
  const activeDeepList =
    cosmicScale === "milky-way" ? MILKY_WAY_OBJECTS : EXTRAGALACTIC_OBJECTS;

  return (
    <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-30">
      {/* Popover Mesin Waktu */}
      {timeMachineOpen && cosmicScale === "solar" && (
        <div className="pointer-events-auto mb-2 ml-3 w-[calc(100vw-1.5rem)] max-w-sm border border-white/15 bg-[#090a0e]/96 p-4 shadow-2xl backdrop-blur-xl sm:ml-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] tracking-widest text-zinc-300 uppercase">
              Loncat Tanggal Ephemeris
            </span>
            <button
              type="button"
              onClick={() => setTimeMachineOpen(false)}
              aria-label="Tutup pemilih tanggal"
              className="p-1 text-zinc-500 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              applyDate(customDate);
            }}
            className="mt-3 flex gap-2"
          >
            <input
              type="date"
              value={customDate}
              min="1900-01-01"
              max="2100-12-31"
              onChange={(e) => setCustomDate(e.target.value)}
              className="flex-1 border border-white/15 bg-[#040507] px-2.5 py-1.5 font-mono text-xs text-white focus:border-white/40 focus:outline-none"
            />
            <button
              type="submit"
              className="border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
            >
              Terapkan
            </button>
          </form>

          <div className="mt-3 grid grid-cols-2 gap-1.5">
            {HISTORICAL_PRESETS.map((preset) => (
              <button
                key={preset.date}
                type="button"
                onClick={() => applyDate(preset.date)}
                className="flex items-center justify-between border border-white/10 bg-white/[0.02] px-2.5 py-1.5 text-left text-[11px] text-zinc-300 hover:border-white/30 hover:text-white"
              >
                <span>{preset.label}</span>
                <span className="font-mono text-[10px] text-zinc-500">
                  {preset.date.slice(0, 4)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Slim Full-Width Instrument Bottom Rail */}
      <div className="pointer-events-auto flex h-12 items-center justify-between gap-3 border-t border-white/[0.08] bg-[#07080b]/86 px-3 backdrop-blur-md sm:px-5">
        {/* Left: Compact Time Controls (Solar Scale) or Scale Caption */}
        {cosmicScale === "solar" ? (
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              className="flex h-7 w-7 items-center justify-center border border-white/15 bg-white/[0.04] text-zinc-200 transition hover:border-white/35 hover:text-white"
              aria-label={isPlaying ? "Jeda" : "Putar"}
              title="Putar / Jeda (Space)"
            >
              {isPlaying ? (
                <Pause className="h-3 w-3" />
              ) : (
                <Play className="h-3 w-3" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setCustomDate(toDateInputValue(simulationTimeMs));
                setTimeMachineOpen((prev) => !prev);
              }}
              className="hidden items-center gap-1.5 font-mono text-[11px] tabular-nums text-zinc-300 transition hover:text-white sm:inline-flex"
              title="Ubah tanggal simulasi"
            >
              <Calendar className="h-3 w-3 text-zinc-500" />
              <span>{mounted ? `${formatWibCompact(simulationTimeMs)} WIB` : "—"}</span>
            </button>

            <select
              value={timeScale}
              onChange={(e) => setTimeScale(Number(e.target.value))}
              aria-label="Kecepatan waktu simulasi"
              className="border border-white/10 bg-[#0b0d12] px-1.5 py-1 font-mono text-[11px] text-zinc-300 focus:border-white/35 focus:outline-none"
            >
              {TIME_SCALE_PRESETS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={resetToLive}
              className={`border px-2 py-1 font-mono text-[10px] tracking-wider uppercase transition ${
                isLive
                  ? "border-white/30 bg-white/10 text-white"
                  : "border-white/10 text-zinc-400 hover:border-white/30 hover:text-white"
              }`}
              title="Sinkronkan ulang ke waktu nyata"
            >
              Live
            </button>
          </div>
        ) : (
          <div className="hidden shrink-0 font-mono text-[10px] tracking-widest text-zinc-500 uppercase md:block">
            {cosmicScale === "milky-way"
              ? "Diameter ~105.700 Tahun Cahaya"
              : "Skala Juta – Miliar Tahun Cahaya"}
          </div>
        )}

        <div className="h-4 w-px shrink-0 bg-white/10" />

        {/* Right: Clean Object Rail for Active Scale */}
        <nav
          aria-label="Daftar Objek"
          className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto py-1"
        >
          <button
            type="button"
            onClick={resetCameraOverview}
            className={`shrink-0 px-2 py-1 text-[11px] transition ${
              !selectedBodyId && !selectedSpacecraftId && !selectedDeepObjectId
                ? "border-b border-white text-white"
                : "text-zinc-500 hover:text-zinc-200"
            }`}
          >
            Ringkasan
          </button>

          {cosmicScale === "solar" ? (
            <>
              {ALL_FOCUS_TARGETS.map((target) => {
                const active = selectedBodyId === target.id;
                return (
                  <button
                    key={target.id}
                    type="button"
                    onClick={() => selectBody(target.id)}
                    className={`shrink-0 px-2 py-1 text-[11px] transition ${
                      active
                        ? "border-b border-white font-medium text-white"
                        : "text-zinc-400 hover:text-zinc-100"
                    }`}
                  >
                    {target.nameId}
                  </button>
                );
              })}

              <span className="mx-1.5 h-3 w-px shrink-0 bg-white/15" />

              {DEEP_SPACECRAFT.map((sc) => {
                const active = selectedSpacecraftId === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => selectSpacecraft(sc.id)}
                    className={`shrink-0 px-2 py-1 font-mono text-[10.5px] transition ${
                      active
                        ? "border-b border-amber-200 font-medium text-amber-100"
                        : "text-amber-200/70 hover:text-amber-100"
                    }`}
                  >
                    {sc.shortName}
                  </button>
                );
              })}
            </>
          ) : (
            activeDeepList.map((obj) => {
              const active = selectedDeepObjectId === obj.id;
              return (
                <button
                  key={obj.id}
                  type="button"
                  onClick={() => selectDeepObject(obj.id)}
                  className={`shrink-0 px-2 py-1 text-[11px] transition ${
                    active
                      ? "border-b border-white font-medium text-white"
                      : "text-zinc-400 hover:text-zinc-100"
                  }`}
                >
                  {obj.nameId}
                </button>
              );
            })
          )}
        </nav>
      </div>
    </footer>
  );
}
