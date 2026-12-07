"use client";

import { useEffect, useState } from "react";
import { useProgress } from "@react-three/drei";

export function SpacecraftBootOverlay() {
  const { active, progress, loaded, total } = useProgress();
  const [dismissed, setDismissed] = useState(false);

  const isReady = !active && (progress >= 100 || total === 0);

  useEffect(() => {
    if (!isReady) return;
    const timer = window.setTimeout(() => setDismissed(true), 450);
    return () => window.clearTimeout(timer);
  }, [isReady]);

  // Safety fallback agar layar boot tidak pernah tertahan terlalu lama
  useEffect(() => {
    const safety = window.setTimeout(() => setDismissed(true), 6_500);
    return () => window.clearTimeout(safety);
  }, []);

  if (dismissed) return null;

  const pct = Math.min(100, Math.round(progress || (isReady ? 100 : 12)));

  const checks = [
    {
      label: "EPHEMERIS ENGINE (ASTRONOMY-ENGINE)",
      done: pct >= 15,
    },
    {
      label: `NASA 2K PLANET TEXTURES (${loaded}/${total || 13})`,
      done: pct >= 75 || isReady,
    },
    {
      label: "SOLAR CORONA & EARTH TERMINATOR SHADER",
      done: pct >= 90 || isReady,
    },
    {
      label: "MISSION CONTROL HUD & TELEMETRY LINK",
      done: isReady,
    },
  ];

  return (
    <div
      aria-live="polite"
      className={`pointer-events-none fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#020617] px-6 transition-opacity duration-500 ${
        isReady ? "opacity-0" : "opacity-100"
      }`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.12),transparent_55%)]"
      />

      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="relative flex h-16 w-16 items-center justify-center">
            <span className="absolute inset-0 animate-spin rounded-full border border-cyan-400/20 border-t-cyan-400" />
            <span className="absolute inset-2 animate-pulse rounded-full border border-indigo-400/30" />
            <span className="h-3 w-3 rounded-full bg-cyan-300 shadow-[0_0_16px_#22d3ee]" />
          </div>

          <p className="mt-4 font-mono text-[11px] tracking-[0.35em] text-cyan-300 uppercase">
            Spacecraft Boot Sequence
          </p>
          <h2 className="mt-1 bg-gradient-to-b from-white to-slate-400 bg-clip-text text-3xl font-bold tracking-[0.22em] text-transparent uppercase">
            ANTEROID
          </h2>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
            <span>INITIALIZING 3D SOLAR SYSTEM</span>
            <span className="text-cyan-300">{pct}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900 ring-1 ring-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Boot Checklist */}
        <ul className="space-y-1.5 rounded-xl border border-white/10 bg-white/[0.02] p-3.5 font-mono text-[10px]">
          {checks.map((item) => (
            <li
              key={item.label}
              className="flex items-center justify-between gap-2"
            >
              <span className="truncate text-slate-400">{item.label}</span>
              <span
                className={
                  item.done ? "text-emerald-400" : "animate-pulse text-amber-300"
                }
              >
                {item.done ? "[OK]" : "[SYNC]"}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
