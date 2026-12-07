"use client";

import { useEffect, useRef, useState } from "react";
import {
  Activity,
  Check,
  Compass,
  EyeOff,
  Film,
  Moon,
  Rocket,
  Search,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { CosmicScale } from "@/features/cosmos-3d/data/deep-universe";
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

const SCALE_TABS: ReadonlyArray<{ id: CosmicScale; label: string }> = [
  { id: "solar", label: "Tata Surya" },
  { id: "milky-way", label: "Bima Sakti" },
  { id: "universe", label: "Antar-Galaksi" },
];

export function MissionHeader({
  audioEnabled,
  onToggleAudio,
  onOpenSearch,
  onOpenApod,
  onOpenSky,
  onOpenTelemetry,
}: MissionHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const cosmicScale = useCosmosStore((s) => s.cosmicScale);
  const showOrbits = useCosmosStore((s) => s.showOrbits);
  const showLabels = useCosmosStore((s) => s.showLabels);
  const showSpacecraft = useCosmosStore((s) => s.showSpacecraft);
  const hudVisible = useCosmosStore((s) => s.hudVisible);
  const quality = useCosmosStore((s) => s.quality);
  const flightMode = useCosmosStore((s) => s.flightMode);

  const setCosmicScale = useCosmosStore((s) => s.setCosmicScale);
  const toggleOrbits = useCosmosStore((s) => s.toggleOrbits);
  const toggleLabels = useCosmosStore((s) => s.toggleLabels);
  const toggleSpacecraft = useCosmosStore((s) => s.toggleSpacecraft);
  const toggleHudVisible = useCosmosStore((s) => s.toggleHudVisible);
  const setQuality = useCosmosStore((s) => s.setQuality);
  const toggleFlightMode = useCosmosStore((s) => s.toggleFlightMode);
  const resetCameraOverview = useCosmosStore((s) => s.resetCameraOverview);
  const openEarthRadar = useCosmosStore((s) => s.openEarthRadar);

  useEffect(() => {
    if (!menuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", onOutside);
    return () => window.removeEventListener("mousedown", onOutside);
  }, [menuOpen]);

  if (!hudVisible) {
    return (
      <div className="pointer-events-none fixed top-3 right-3 z-30">
        <button
          type="button"
          onClick={toggleHudVisible}
          className="pointer-events-auto border border-white/15 bg-[#07080b]/85 px-3 py-1.5 font-mono text-[11px] text-zinc-200 backdrop-blur-md transition hover:border-white/40 hover:text-white"
        >
          Tampilkan Panel (H)
        </button>
      </div>
    );
  }

  return (
    <header className="pointer-events-auto fixed inset-x-0 top-0 z-30 flex h-12 items-center justify-between border-b border-white/[0.08] bg-[#07080b]/82 px-3 backdrop-blur-md sm:px-5">
      {/* Left: Wordmark + 3-Scale Switcher */}
      <div className="flex h-full items-center gap-4 sm:gap-6">
        <button
          type="button"
          onClick={resetCameraOverview}
          className="text-xs font-semibold tracking-[0.28em] text-zinc-100 uppercase transition hover:text-white"
        >
          Anteroid
        </button>

        <div className="hidden h-4 w-px bg-white/10 sm:block" />

        <nav
          aria-label="Skala Alam Semesta"
          className="flex h-full items-center gap-1 sm:gap-2"
        >
          {SCALE_TABS.map((tab) => {
            const active = cosmicScale === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCosmicScale(tab.id)}
                className={`relative flex h-full items-center px-2 text-xs transition sm:px-2.5 ${
                  active
                    ? "font-medium text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {tab.label}
                {active && (
                  <span className="absolute inset-x-1 bottom-0 h-[1.5px] bg-zinc-100" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Right: Restrained Instrument Actions */}
      <div className="flex items-center gap-1 sm:gap-2">
        <button
          type="button"
          onClick={onOpenSearch}
          className="inline-flex items-center gap-1.5 border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-zinc-300 transition hover:border-white/25 hover:text-white"
          title="Cari planet, wahana, atau galaksi (/)"
        >
          <Search className="h-3.5 w-3.5 text-zinc-400" />
          <span className="hidden sm:inline">Cari</span>
          <span className="hidden font-mono text-[10px] text-zinc-500 md:inline">
            /
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenApod}
          className="hidden items-center gap-1.5 px-2.5 py-1 text-xs text-zinc-400 transition hover:text-white md:inline-flex"
          title="Foto Harian NASA (APOD) & Citra Bumi EPIC"
        >
          <Film className="h-3.5 w-3.5" />
          <span>Arsip APOD</span>
        </button>

        <button
          type="button"
          onClick={onOpenSky}
          className="hidden items-center gap-1.5 px-2.5 py-1 text-xs text-zinc-400 transition hover:text-white lg:inline-flex"
          title="Fase Bulan, Gerhana & Hujan Meteor Indonesia"
        >
          <Moon className="h-3.5 w-3.5" />
          <span>Langit RI</span>
        </button>

        <button
          type="button"
          onClick={openEarthRadar}
          className="hidden items-center gap-1.5 px-2.5 py-1 text-xs text-zinc-400 transition hover:text-white lg:inline-flex"
          title="Satelit Indonesia, ISS & Radar Asteroid Dekat Bumi"
        >
          <span>Radar Bumi</span>
        </button>

        {/* Clean Controls Popover */}
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs transition ${
              menuOpen
                ? "border-white/35 bg-white/10 text-white"
                : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white"
            }`}
            aria-expanded={menuOpen}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Tampilan</span>
          </button>

          {menuOpen && (
            <div className="absolute top-10 right-0 z-50 w-64 border border-white/15 bg-[#090a0e]/96 p-1.5 shadow-2xl backdrop-blur-xl">
              <div className="px-2.5 py-1.5 font-mono text-[10px] tracking-widest text-zinc-500 uppercase">
                Lapisan Visual
              </div>

              <button
                type="button"
                onClick={toggleOrbits}
                className="flex w-full items-center justify-between px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-white/[0.06]"
              >
                <span>Garis Orbit &amp; Filamen</span>
                {showOrbits && <Check className="h-3.5 w-3.5 text-zinc-100" />}
              </button>

              <button
                type="button"
                onClick={toggleLabels}
                className="flex w-full items-center justify-between px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-white/[0.06]"
              >
                <span>Label Objek 3D</span>
                {showLabels && <Check className="h-3.5 w-3.5 text-zinc-100" />}
              </button>

              <button
                type="button"
                onClick={toggleSpacecraft}
                className="flex w-full items-center justify-between px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-white/[0.06]"
              >
                <span>Wahana Antariksa Live</span>
                {showSpacecraft && (
                  <Check className="h-3.5 w-3.5 text-zinc-100" />
                )}
              </button>

              <div className="my-1 border-t border-white/[0.08]" />
              <div className="px-2.5 py-1.5 font-mono text-[10px] tracking-widest text-zinc-500 uppercase">
                Navigasi &amp; Instrumen
              </div>

              <button
                type="button"
                onClick={() => {
                  toggleFlightMode();
                  setMenuOpen(false);
                }}
                className="flex w-full items-center justify-between px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-white/[0.06]"
              >
                <span className="inline-flex items-center gap-2">
                  <Rocket className="h-3.5 w-3.5 text-zinc-400" />
                  Mode Jelajah Bebas (F)
                </span>
                {flightMode === "free-fly" && (
                  <Check className="h-3.5 w-3.5 text-zinc-100" />
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  setQuality(quality === "high" ? "eco" : "high")
                }
                className="flex w-full items-center justify-between px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-white/[0.06]"
              >
                <span>Resolusi Tekstur</span>
                <span className="font-mono text-[10px] text-zinc-400">
                  {quality === "high" ? "8K / Tinggi" : "2K / Hemat"}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleAudio}
                className="flex w-full items-center justify-between px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-white/[0.06]"
              >
                <span className="inline-flex items-center gap-2">
                  {audioEnabled ? (
                    <Volume2 className="h-3.5 w-3.5 text-zinc-300" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5 text-zinc-500" />
                  )}
                  Audio Ambient
                </span>
                <span className="font-mono text-[10px] text-zinc-400">
                  {audioEnabled ? "Aktif" : "Mati"}
                </span>
              </button>

              <div className="my-1 border-t border-white/[0.08]" />

              <button
                type="button"
                onClick={() => {
                  onOpenApod();
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-white/[0.06] md:hidden"
              >
                <Film className="h-3.5 w-3.5 text-zinc-400" />
                Arsip APOD &amp; Mata Bumi
              </button>

              <button
                type="button"
                onClick={() => {
                  onOpenSky();
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-white/[0.06] lg:hidden"
              >
                <Moon className="h-3.5 w-3.5 text-zinc-400" />
                Langit Malam Indonesia
              </button>

              <button
                type="button"
                onClick={() => {
                  openEarthRadar();
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-white/[0.06] lg:hidden"
              >
                <Compass className="h-3.5 w-3.5 text-zinc-400" />
                Radar Bumi &amp; Satelit RI
              </button>

              <button
                type="button"
                onClick={() => {
                  onOpenTelemetry();
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-white/[0.06]"
              >
                <Activity className="h-3.5 w-3.5 text-zinc-400" />
                Status API NASA &amp; Satelit
              </button>

              <button
                type="button"
                onClick={() => {
                  resetCameraOverview();
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-white/[0.06]"
              >
                <Compass className="h-3.5 w-3.5 text-zinc-400" />
                Reset Kamera (Esc)
              </button>

              <button
                type="button"
                onClick={() => {
                  toggleHudVisible();
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 px-2.5 py-1.5 text-xs text-zinc-400 hover:bg-white/[0.06] hover:text-white"
              >
                <EyeOff className="h-3.5 w-3.5" />
                Sembunyikan Panel (H)
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
