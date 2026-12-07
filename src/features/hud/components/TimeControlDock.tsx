"use client";

import { useState } from "react";
import {
  CalendarClock,
  Pause,
  Play,
  Radio,
  RotateCcw,
  X,
} from "lucide-react";
import { ALL_FOCUS_TARGETS } from "@/features/cosmos-3d/data/solar-system";
import {
  TIME_SCALE_PRESETS,
  useCosmosStore,
} from "@/features/cosmos-3d/store/useCosmosStore";

const HISTORICAL_PRESETS = [
  {
    label: "Apollo 11 di Bulan",
    date: "1969-07-20",
    note: "Pendaratan manusia pertama di Bulan",
  },
  {
    label: "Gerhana Total RI",
    date: "2016-03-09",
    note: "Gerhana Matahari Total melintasi Indonesia",
  },
  {
    label: "Peluncuran JWST",
    date: "2021-12-25",
    note: "Teleskop James Webb meluncur ke titik L2",
  },
  {
    label: "Oposisi Mars 2027",
    date: "2027-02-19",
    note: "Mars sejajar dekat dengan Bumi",
  },
] as const;

function toDateInputValue(ms: number): string {
  const d = new Date(ms);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function TimeControlDock() {
  const [timeMachineOpen, setTimeMachineOpen] = useState(false);
  const [customDate, setCustomDate] = useState("2000-01-01");

  const hudVisible = useCosmosStore((s) => s.hudVisible);
  const selectedBodyId = useCosmosStore((s) => s.selectedBodyId);
  const simulationTimeMs = useCosmosStore((s) => s.simulationTimeMs);
  const timeScale = useCosmosStore((s) => s.timeScale);
  const isPlaying = useCosmosStore((s) => s.isPlaying);

  const selectBody = useCosmosStore((s) => s.selectBody);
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

  return (
    <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 p-3.5 sm:gap-2.5 sm:p-5">
      {/* Time Machine Popover */}
      {timeMachineOpen && (
        <div className="pointer-events-auto w-full max-w-md rounded-2xl border border-cyan-400/30 bg-slate-950/90 p-4 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-semibold tracking-wider text-cyan-200 uppercase">
                Mesin Waktu Ephemeris
              </h3>
              <p className="text-[11px] text-slate-400">
                Lihat posisi nyata planet di tanggal lahirmu atau momen sejarah!
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTimeMachineOpen(false)}
              aria-label="Tutup Mesin Waktu"
              className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              applyDate(customDate);
            }}
            className="mt-3 flex items-center gap-2"
          >
            <input
              type="date"
              value={customDate}
              min="1900-01-01"
              max="2100-12-31"
              onChange={(e) => setCustomDate(e.target.value)}
              className="flex-1 rounded-xl border border-white/15 bg-slate-900/90 px-3 py-2 font-mono text-xs text-white focus:border-cyan-400/60 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-cyan-500/25 px-3.5 py-2 text-xs font-semibold text-cyan-100 ring-1 ring-cyan-400/40 transition hover:bg-cyan-500/35"
            >
              Loncat
            </button>
          </form>

          <div className="mt-3 grid grid-cols-2 gap-1.5">
            {HISTORICAL_PRESETS.map((preset) => (
              <button
                key={preset.date}
                type="button"
                onClick={() => applyDate(preset.date)}
                className="rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-2 text-left transition hover:border-cyan-400/40 hover:bg-cyan-950/40"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-medium text-slate-100">
                    {preset.label}
                  </span>
                  <span className="font-mono text-[10px] text-cyan-300/80">
                    {preset.date.slice(0, 4)}
                  </span>
                </div>
                <p className="mt-0.5 line-clamp-1 text-[10px] text-slate-400">
                  {preset.note}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Time Warp & Time Machine Bar */}
      <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1 rounded-2xl border border-white/10 bg-slate-950/75 px-2.5 py-1.5 shadow-lg backdrop-blur-xl sm:gap-1.5 sm:px-3">
        <button
          type="button"
          onClick={togglePlay}
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-200 transition hover:bg-cyan-500/35"
          aria-label={isPlaying ? "Jeda simulasi" : "Putar simulasi"}
          title="Putar / Jeda (Space)"
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5" />
          ) : (
            <Play className="h-3.5 w-3.5" />
          )}
        </button>

        <div className="mx-0.5 h-4 w-px bg-white/10" />

        {TIME_SCALE_PRESETS.map((preset) => (
          <button
            key={preset.value}
            type="button"
            onClick={() => setTimeScale(preset.value)}
            className={`rounded-lg px-2 py-1 font-mono text-[11px] transition sm:px-2.5 ${
              timeScale === preset.value
                ? "bg-cyan-500/25 font-semibold text-cyan-200"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            {preset.label}
          </button>
        ))}

        <div className="mx-0.5 h-4 w-px bg-white/10" />

        <button
          type="button"
          onClick={() => {
            setCustomDate(toDateInputValue(simulationTimeMs));
            setTimeMachineOpen((prev) => !prev);
          }}
          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-mono text-[11px] transition ${
            timeMachineOpen
              ? "bg-indigo-500/30 text-indigo-100"
              : "text-indigo-300 hover:bg-indigo-500/15"
          }`}
          title="Pilih tanggal lahir atau tanggal bersejarah"
        >
          <CalendarClock className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Tanggal</span>
        </button>

        <button
          type="button"
          onClick={resetToLive}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-mono text-[11px] text-emerald-300 transition hover:bg-emerald-500/15 sm:px-2.5"
          title="Kembali ke waktu nyata LIVE"
        >
          <Radio className="h-3 w-3" />
          LIVE
        </button>
      </div>

      {/* Quick Planet & Belt Navigator */}
      <nav
        aria-label="Navigasi Cepat Objek Tata Surya"
        className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl border border-white/10 bg-slate-950/75 p-1.5 shadow-lg backdrop-blur-xl"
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

        {ALL_FOCUS_TARGETS.map((target) => {
          const active = selectedBodyId === target.id;
          return (
            <button
              key={target.id}
              type="button"
              onClick={() => selectBody(target.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                active
                  ? "bg-cyan-500/20 text-cyan-100 ring-1 ring-cyan-400/50"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: target.accentColor }}
              />
              {target.nameId}
            </button>
          );
        })}
      </nav>
    </footer>
  );
}
