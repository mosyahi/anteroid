"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, LogOut, Rocket } from "lucide-react";
import { flightInput } from "@/features/cosmos-3d/lib/flightInput";
import { useCosmosStore } from "@/features/cosmos-3d/store/useCosmosStore";

export function FreeFlyOverlay() {
  const flightMode = useCosmosStore((s) => s.flightMode);
  const freeFlySpeed = useCosmosStore((s) => s.freeFlySpeed);
  const setFreeFlySpeed = useCosmosStore((s) => s.setFreeFlySpeed);
  const setFlightMode = useCosmosStore((s) => s.setFlightMode);

  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const padRef = useRef<HTMLDivElement>(null);
  const activePointerIdRef = useRef<number | null>(null);

  if (flightMode !== "free-fly") return null;

  const updateJoystick = (clientX: number, clientY: number) => {
    const pad = padRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width / 2 - 14;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }

    setKnobOffset({ x: dx, y: dy });
    flightInput.touchStrafe = dx / maxR;
    flightInput.touchForward = -dy / maxR;
  };

  const resetJoystick = () => {
    activePointerIdRef.current = null;
    setKnobOffset({ x: 0, y: 0 });
    flightInput.touchForward = 0;
    flightInput.touchStrafe = 0;
  };

  return (
    <>
      {/* Kokpit Center Reticle */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center"
      >
        <div className="relative h-12 w-12">
          <span className="absolute top-0 left-1/2 h-2.5 w-px -translate-x-1/2 bg-cyan-400/55" />
          <span className="absolute bottom-0 left-1/2 h-2.5 w-px -translate-x-1/2 bg-cyan-400/55" />
          <span className="absolute top-1/2 left-0 h-px w-2.5 -translate-y-1/2 bg-cyan-400/55" />
          <span className="absolute top-1/2 right-0 h-px w-2.5 -translate-y-1/2 bg-cyan-400/55" />
          <span className="absolute top-1/2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-300/80" />
        </div>
      </div>

      {/* Free-Fly Status & Speed Banner */}
      <div className="pointer-events-auto absolute top-20 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-cyan-400/35 bg-slate-950/80 px-4 py-2 text-xs shadow-xl backdrop-blur-xl">
        <div className="flex items-center gap-1.5 font-mono text-cyan-200">
          <Rocket className="h-3.5 w-3.5 text-cyan-400" />
          <span className="font-semibold">FREE-FLY</span>
        </div>

        <span className="hidden text-[11px] text-slate-400 md:inline">
          WASD terbang &middot; Q/E naik-turun &middot; Drag menoleh &middot; Scroll kecepatan
        </span>

        <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-300">
          <span>Thruster:</span>
          <input
            type="range"
            min={4}
            max={80}
            step={2}
            value={freeFlySpeed}
            onChange={(e) => setFreeFlySpeed(Number(e.target.value))}
            aria-label="Kecepatan pesawat bebas"
            className="h-1 w-16 accent-cyan-400"
          />
          <span className="w-6 text-right text-cyan-300">{freeFlySpeed}</span>
        </div>

        <button
          type="button"
          onClick={() => setFlightMode("orbit")}
          className="inline-flex items-center gap-1 rounded-lg border border-rose-400/35 bg-rose-950/50 px-2.5 py-1 font-mono text-[11px] font-medium text-rose-200 transition hover:bg-rose-900/60"
        >
          <LogOut className="h-3 w-3" />
          Orbit (F)
        </button>
      </div>

      {/* Virtual Touch Joystick (HP & Tablet + Klik Mouse) */}
      <div className="pointer-events-auto absolute bottom-32 left-4 z-20 flex items-end gap-3 sm:left-6">
        <div
          ref={padRef}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            activePointerIdRef.current = e.pointerId;
            updateJoystick(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (activePointerIdRef.current !== e.pointerId) return;
            updateJoystick(e.clientX, e.clientY);
          }}
          onPointerUp={resetJoystick}
          onPointerCancel={resetJoystick}
          className="relative flex h-24 w-24 touch-none items-center justify-center rounded-full border border-cyan-400/35 bg-slate-950/70 shadow-xl backdrop-blur-md"
          aria-label="Joystick navigasi pesawat bebas"
        >
          <span className="pointer-events-none absolute top-1.5 font-mono text-[9px] text-cyan-400/70">
            W
          </span>
          <span className="pointer-events-none absolute bottom-1.5 font-mono text-[9px] text-cyan-400/70">
            S
          </span>
          <span className="pointer-events-none absolute left-2 font-mono text-[9px] text-cyan-400/70">
            A
          </span>
          <span className="pointer-events-none absolute right-2 font-mono text-[9px] text-cyan-400/70">
            D
          </span>
          <div
            className="h-9 w-9 rounded-full border border-cyan-300/70 bg-cyan-500/35 shadow-[0_0_15px_rgba(34,211,238,0.4)]"
            style={{
              transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
            }}
          />
        </div>

        {/* Tombol Naik / Turun (Q/E) */}
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onPointerDown={() => {
              flightInput.touchVertical = 1;
            }}
            onPointerUp={() => {
              flightInput.touchVertical = 0;
            }}
            onPointerLeave={() => {
              flightInput.touchVertical = 0;
            }}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-slate-950/75 text-cyan-200 backdrop-blur-md active:bg-cyan-500/30"
            aria-label="Terbang naik"
            title="Naik (E / Shift)"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            onPointerDown={() => {
              flightInput.touchVertical = -1;
            }}
            onPointerUp={() => {
              flightInput.touchVertical = 0;
            }}
            onPointerLeave={() => {
              flightInput.touchVertical = 0;
            }}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-slate-950/75 text-cyan-200 backdrop-blur-md active:bg-cyan-500/30"
            aria-label="Terbang turun"
            title="Turun (Q / Ctrl)"
          >
            <ArrowDown className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  );
}
