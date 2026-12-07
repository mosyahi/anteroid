"use client";

import { useEffect, useState } from "react";
import { useProgress } from "@react-three/drei";

export function SpacecraftBootOverlay() {
  const { active, progress, total } = useProgress();
  const [dismissed, setDismissed] = useState(false);

  const isReady = !active && (progress >= 100 || total === 0);

  useEffect(() => {
    if (!isReady) return;
    const timer = window.setTimeout(() => setDismissed(true), 400);
    return () => window.clearTimeout(timer);
  }, [isReady]);

  useEffect(() => {
    const safety = window.setTimeout(() => setDismissed(true), 7_000);
    return () => window.clearTimeout(safety);
  }, []);

  if (dismissed) return null;

  const pct = Math.min(100, Math.round(progress || (isReady ? 100 : 8)));

  return (
    <div
      aria-live="polite"
      className={`pointer-events-none fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#030406] px-6 transition-opacity duration-500 ${
        isReady ? "opacity-0" : "opacity-100"
      }`}
    >
      <div className="w-full max-w-xs space-y-4">
        <div className="flex items-baseline justify-between">
          <span className="text-xs font-semibold tracking-[0.34em] text-zinc-100 uppercase">
            Anteroid
          </span>
          <span className="font-mono text-[11px] tabular-nums text-zinc-500">
            {pct}%
          </span>
        </div>

        <div className="h-px w-full bg-white/10">
          <div
            className="h-full bg-zinc-200 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        <p className="font-mono text-[10px] tracking-wider text-zinc-500">
          Memuat ephemeris &amp; tekstur observasi NASA
        </p>
      </div>
    </div>
  );
}
