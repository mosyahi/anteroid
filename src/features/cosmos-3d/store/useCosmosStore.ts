"use client";

import { create } from "zustand";
import type { FocusTargetId } from "../data/solar-system";

export type RenderQuality = "high" | "eco";
export type FlightMode = "orbit" | "free-fly";
export type InspectorTabId =
  | "facts"
  | "radar"
  | "weather"
  | "simulator"
  | "gallery";

export const TIME_SCALE_PRESETS = [
  { label: "1× Live", value: 1 },
  { label: "1 Jam/dtk", value: 3_600 },
  { label: "1 Hari/dtk", value: 86_400 },
  { label: "15 Hari/dtk", value: 1_296_000 },
  { label: "1 Bln/dtk", value: 2_592_000 },
] as const;

interface CosmosState {
  selectedBodyId: FocusTargetId | null;
  hoveredBodyId: FocusTargetId | null;
  inspectorTab: InspectorTabId;
  simulationTimeMs: number;
  timeScale: number;
  isPlaying: boolean;
  isLiveMode: boolean;
  timeJumpTick: number;
  showOrbits: boolean;
  showLabels: boolean;
  hudVisible: boolean;
  quality: RenderQuality;
  flightMode: FlightMode;
  freeFlySpeed: number;
  cameraResetTick: number;

  selectBody: (id: FocusTargetId | null) => void;
  setInspectorTab: (tab: InspectorTabId) => void;
  openEarthRadar: () => void;
  openSolarWeather: () => void;
  setHoveredBody: (id: FocusTargetId | null) => void;
  setTimeScale: (scale: number) => void;
  togglePlay: () => void;
  resetToLive: () => void;
  jumpToDate: (timestampMs: number) => void;
  toggleOrbits: () => void;
  toggleLabels: () => void;
  toggleHudVisible: () => void;
  setQuality: (quality: RenderQuality) => void;
  setFlightMode: (mode: FlightMode) => void;
  toggleFlightMode: () => void;
  setFreeFlySpeed: (speed: number) => void;
  resetCameraOverview: () => void;
}

export const useCosmosStore = create<CosmosState>((set) => ({
  selectedBodyId: null,
  hoveredBodyId: null,
  inspectorTab: "facts",
  simulationTimeMs: Date.now(),
  timeScale: 1,
  isPlaying: true,
  isLiveMode: true,
  timeJumpTick: 0,
  showOrbits: true,
  showLabels: true,
  hudVisible: true,
  quality: "high",
  flightMode: "orbit",
  freeFlySpeed: 18,
  cameraResetTick: 0,

  selectBody: (id) =>
    set((state) => ({
      selectedBodyId: id,
      flightMode: id ? "orbit" : state.flightMode,
      inspectorTab:
        (id !== "earth" && state.inspectorTab === "radar") ||
        (id !== "sun" && state.inspectorTab === "weather")
          ? "facts"
          : state.inspectorTab,
    })),
  setInspectorTab: (tab) => set({ inspectorTab: tab }),
  openEarthRadar: () =>
    set({
      selectedBodyId: "earth",
      flightMode: "orbit",
      inspectorTab: "radar",
      hudVisible: true,
    }),
  openSolarWeather: () =>
    set({
      selectedBodyId: "sun",
      flightMode: "orbit",
      inspectorTab: "weather",
      hudVisible: true,
    }),
  setHoveredBody: (id) => set({ hoveredBodyId: id }),
  setTimeScale: (scale) =>
    set((state) => ({
      timeScale: scale,
      isPlaying: true,
      isLiveMode: scale === 1 ? state.isLiveMode : false,
    })),
  togglePlay: () =>
    set((state) => ({
      isPlaying: !state.isPlaying,
      isLiveMode: !state.isPlaying ? state.isLiveMode : false,
    })),
  resetToLive: () =>
    set((state) => ({
      simulationTimeMs: Date.now(),
      timeScale: 1,
      isPlaying: true,
      isLiveMode: true,
      timeJumpTick: state.timeJumpTick + 1,
    })),
  jumpToDate: (timestampMs) =>
    set((state) => ({
      simulationTimeMs: timestampMs,
      timeScale: 1,
      isPlaying: false,
      isLiveMode: false,
      timeJumpTick: state.timeJumpTick + 1,
    })),
  toggleOrbits: () => set((state) => ({ showOrbits: !state.showOrbits })),
  toggleLabels: () => set((state) => ({ showLabels: !state.showLabels })),
  toggleHudVisible: () => set((state) => ({ hudVisible: !state.hudVisible })),
  setQuality: (quality) => set({ quality }),
  setFlightMode: (flightMode) =>
    set((state) => ({
      flightMode,
      selectedBodyId: flightMode === "free-fly" ? null : state.selectedBodyId,
    })),
  toggleFlightMode: () =>
    set((state) => {
      const next: FlightMode =
        state.flightMode === "orbit" ? "free-fly" : "orbit";
      return {
        flightMode: next,
        selectedBodyId: next === "free-fly" ? null : state.selectedBodyId,
      };
    }),
  setFreeFlySpeed: (freeFlySpeed) =>
    set({ freeFlySpeed: Math.min(80, Math.max(4, freeFlySpeed)) }),
  resetCameraOverview: () =>
    set((state) => ({
      selectedBodyId: null,
      flightMode: "orbit",
      cameraResetTick: state.cameraResetTick + 1,
    })),
}));
