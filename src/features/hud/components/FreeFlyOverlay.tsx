"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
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
      {/* Retikel Tengah Minimalis */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center"
      >
        <div className="relative h-8 w-8">
          <span className="absolute top-0 left-1/2 h-2 w-px -translate-x-1/2 bg-white/40" />
          <span className="absolute bottom-0 left-1/2 h-2 w-px -translate-x-1/2 bg-white/40" />
          <span className="absolute top-1/2 left-0 h-px w-2 -translate-y-1/2 bg-white/40" />
          <span className="absolute top-1/2 right-0 h-px w-2 -translate-y-1/2 bg-white/40" />
        </div>
      </div>

      {/* Status Bar Free-Fly Minimalis */}
      <div className="pointer-events-auto fixed top-16 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 border border-white/15 bg-[#07080b]/88 px-3.5 py-1.5 font-mono text-[11px] backdrop-blur-md">
        <span className="tracking-wider text-zinc-100 uppercase">
          Jelajah Bebas
        </span>
        <span className="hidden text-zinc-500 md:inline">
          WASD gerak &middot; Q/E naik-turun &middot; Drag menoleh
        </span>
        <div className="flex items-center gap-1.5 text-zinc-400">
          <span>Kecepatan</span>
          <input
            type="range"
            min={4}
            max={80}
            step={2}
            value={freeFlySpeed}
            onChange={(e) => setFreeFlySpeed(Number(e.target.value))}
            aria-label="Kecepatan jelajah bebas"
            className="h-1 w-14 accent-zinc-200"
          />
          <span className="w-5 text-right tabular-nums text-zinc-200">
            {freeFlySpeed}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setFlightMode("orbit")}
          className="border border-white/20 px-2 py-0.5 text-[10px] text-zinc-200 hover:border-white/45 hover:text-white"
        >
          Keluar (F)
        </button>
      </div>

      {/* Joystick Sentuh Minimalis */}
      <div className="pointer-events-auto fixed bottom-16 left-4 z-20 flex items-end gap-2.5 sm:left-5">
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
          className="relative flex h-24 w-24 touch-none items-center justify-center rounded-full border border-white/20 bg-[#07080b]/75 backdrop-blur-md"
          aria-label="Joystick navigasi"
        >
          <div
            className="h-8 w-8 rounded-full border border-white/50 bg-white/15"
            style={{
              transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
            }}
          />
        </div>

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
            className="flex h-9 w-9 items-center justify-center border border-white/20 bg-[#07080b]/80 text-zinc-200 active:bg-white/20"
            aria-label="Terbang naik"
          >
            <ArrowUp className="h-3.5 w-3.5" />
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
            className="flex h-9 w-9 items-center justify-center border border-white/20 bg-[#07080b]/80 text-zinc-200 active:bg-white/20"
            aria-label="Terbang turun"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </>
  );
}
