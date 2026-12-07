"use client";

import { useCallback, useEffect, useState } from "react";
import { X } from "lucide-react";
import { ALL_FOCUS_TARGETS } from "@/features/cosmos-3d/data/solar-system";
import { useCosmosStore } from "@/features/cosmos-3d/store/useCosmosStore";
import { ApiTelemetryPanel } from "@/features/nasa/components/ApiTelemetryPanel";
import { spaceAmbientEngine } from "../lib/ambientAudio";
import { ApodCinemaModal } from "./ApodCinemaModal";
import { FreeFlyOverlay } from "./FreeFlyOverlay";
import { IndonesiaSkyModal } from "./IndonesiaSkyModal";
import { MissionHeader } from "./MissionHeader";
import { ObjectInspectorDrawer } from "./ObjectInspectorDrawer";
import { QuickSearchModal } from "./QuickSearchModal";
import { TimeControlDock } from "./TimeControlDock";

export function MissionControlHud() {
  const [mounted, setMounted] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [apodOpen, setApodOpen] = useState(false);
  const [skyOpen, setSkyOpen] = useState(false);
  const [telemetryOpen, setTelemetryOpen] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);

  const togglePlay = useCosmosStore((s) => s.togglePlay);
  const toggleHudVisible = useCosmosStore((s) => s.toggleHudVisible);
  const toggleFlightMode = useCosmosStore((s) => s.toggleFlightMode);
  const resetCameraOverview = useCosmosStore((s) => s.resetCameraOverview);
  const selectBody = useCosmosStore((s) => s.selectBody);

  useEffect(() => {
    const timer = window.setTimeout(() => setMounted(true), 0);
    return () => {
      window.clearTimeout(timer);
      spaceAmbientEngine.stop();
    };
  }, []);

  const handleToggleAudio = useCallback(() => {
    if (spaceAmbientEngine.active) {
      spaceAmbientEngine.stop();
      setAudioEnabled(false);
    } else {
      const started = spaceAmbientEngine.start();
      setAudioEnabled(started);
    }
  }, []);

  useEffect(() => {
    const anyModalOpen = searchOpen || apodOpen || skyOpen || telemetryOpen;

    const onKeyDown = (e: KeyboardEvent) => {
      const isInputFocused =
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
        return;
      }

      if (e.key === "Escape") {
        if (searchOpen) {
          setSearchOpen(false);
          return;
        }
        if (apodOpen) {
          setApodOpen(false);
          return;
        }
        if (skyOpen) {
          setSkyOpen(false);
          return;
        }
        if (telemetryOpen) {
          setTelemetryOpen(false);
          return;
        }
        resetCameraOverview();
        return;
      }

      if (isInputFocused || anyModalOpen) return;

      const keyLower = e.key.toLowerCase();
      if (e.key === "/") {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      } else if (keyLower === "h") {
        toggleHudVisible();
      } else if (keyLower === "f") {
        toggleFlightMode();
      } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const state = useCosmosStore.getState();
        if (state.flightMode === "free-fly") return;
        const current = state.selectedBodyId;
        const idx = current
          ? ALL_FOCUS_TARGETS.findIndex((t) => t.id === current)
          : -1;
        const delta = e.key === "ArrowRight" ? 1 : -1;
        const nextIdx =
          idx === -1
            ? delta > 0
              ? 0
              : ALL_FOCUS_TARGETS.length - 1
            : (idx + delta + ALL_FOCUS_TARGETS.length) %
              ALL_FOCUS_TARGETS.length;
        selectBody(ALL_FOCUS_TARGETS[nextIdx].id);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    apodOpen,
    resetCameraOverview,
    searchOpen,
    selectBody,
    skyOpen,
    telemetryOpen,
    toggleFlightMode,
    toggleHudVisible,
    togglePlay,
  ]);

  return (
    <>
      <MissionHeader
        mounted={mounted}
        audioEnabled={audioEnabled}
        onToggleAudio={handleToggleAudio}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenApod={() => setApodOpen(true)}
        onOpenSky={() => setSkyOpen(true)}
        onOpenTelemetry={() => setTelemetryOpen(true)}
      />

      <FreeFlyOverlay />

      <ObjectInspectorDrawer />

      <TimeControlDock mounted={mounted} />

      <QuickSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
      />

      <ApodCinemaModal open={apodOpen} onClose={() => setApodOpen(false)} />

      <IndonesiaSkyModal open={skyOpen} onClose={() => setSkyOpen(false)} />

      {/* Modal Telemetri NASA API (Step 1) */}
      {telemetryOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Telemetri Live NASA API"
          onClick={() => setTelemetryOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[88dvh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/15 bg-[#030712] p-5 shadow-2xl sm:p-6"
          >
            <button
              type="button"
              onClick={() => setTelemetryOpen(false)}
              aria-label="Tutup panel telemetri"
              className="absolute top-4 right-4 rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 transition hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <ApiTelemetryPanel />
          </div>
        </div>
      )}
    </>
  );
}
