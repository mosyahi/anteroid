"use client";

import { create } from "zustand";
import type { CelestialBodyId } from "../data/solar-system";

export type RenderQuality = "high" | "eco";

export const TIME_SCALE_PRESETS = [
  { label: "1× Live", value: 1 },
  { label: "1 Jam/dtk", value: 3_600 },
  { label: "1 Hari/dtk", value: 86_400 },
  { label: "15 Hari/dtk", value: 1_296_000 },
  { label: "1 Bln/dtk", value: 2_592_000 },
] as const;

interface CosmosState {
  selectedBodyId: CelestialBodyId | null;
  hoveredBodyId: CelestialBodyId | null;
  simulationTimeMs: number;
  timeScale: number;
  isPlaying: boolean;
  showOrbits: boolean;
  showLabels: boolean;
  quality: RenderQuality;
  cameraResetTick: number;

  selectBody: (id: CelestialBodyId | null) => void;
  setHoveredBody: (id: CelestialBodyId | null) => void;
  setTimeScale: (scale: number) => void;
  togglePlay: () => void;
  resetToLive: () => void;
  advanceSimulationTime: (deltaSeconds: number) => void;
  toggleOrbits: () => void;
  toggleLabels: () => void;
  setQuality: (quality: RenderQuality) => void;
  resetCameraOverview: () => void;
}

export const useCosmosStore = create<CosmosState>((set) => ({
  selectedBodyId: null,
  hoveredBodyId: null,
  simulationTimeMs: Date.now(),
  timeScale: 1,
  isPlaying: true,
  showOrbits: true,
  showLabels: true,
  quality: "high",
  cameraResetTick: 0,

  selectBody: (id) => set({ selectedBodyId: id }),
  setHoveredBody: (id) => set({ hoveredBodyId: id }),
  setTimeScale: (scale) => set({ timeScale: scale, isPlaying: true }),
  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
  resetToLive: () =>
    set({
      simulationTimeMs: Date.now(),
      timeScale: 1,
      isPlaying: true,
    }),
  advanceSimulationTime: (deltaSeconds) =>
    set((state) => {
      if (!state.isPlaying) return state;
      return {
        simulationTimeMs:
          state.simulationTimeMs + deltaSeconds * 1000 * state.timeScale,
      };
    }),
  toggleOrbits: () => set((state) => ({ showOrbits: !state.showOrbits })),
  toggleLabels: () => set((state) => ({ showLabels: !state.showLabels })),
  setQuality: (quality) => set({ quality }),
  resetCameraOverview: () =>
    set((state) => ({
      selectedBodyId: null,
      cameraResetTick: state.cameraResetTick + 1,
    })),
}));
