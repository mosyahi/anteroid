"use client";

import { create } from "zustand";
import type { CosmicScale, DeepSpacecraftId } from "../data/deep-universe";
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
  { label: "1×", value: 1 },
  { label: "1 Jam/d", value: 3_600 },
  { label: "1 Hari/d", value: 86_400 },
  { label: "15 Hari/d", value: 1_296_000 },
  { label: "1 Bln/d", value: 2_592_000 },
] as const;

interface CosmosState {
  cosmicScale: CosmicScale;
  selectedBodyId: FocusTargetId | null;
  selectedSpacecraftId: DeepSpacecraftId | null;
  selectedDeepObjectId: string | null;
  hoveredBodyId: FocusTargetId | null;
  inspectorTab: InspectorTabId;

  simulationTimeMs: number;
  timeScale: number;
  isPlaying: boolean;
  isLiveMode: boolean;
  timeJumpTick: number;

  showOrbits: boolean;
  showLabels: boolean;
  showSpacecraft: boolean;
  hudVisible: boolean;
  quality: RenderQuality;
  flightMode: FlightMode;
  freeFlySpeed: number;
  cameraResetTick: number;

  setCosmicScale: (scale: CosmicScale) => void;
  selectBody: (id: FocusTargetId | null) => void;
  selectSpacecraft: (id: DeepSpacecraftId | null) => void;
  selectDeepObject: (id: string | null) => void;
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
  toggleSpacecraft: () => void;
  toggleHudVisible: () => void;
  setQuality: (quality: RenderQuality) => void;
  setFlightMode: (mode: FlightMode) => void;
  toggleFlightMode: () => void;
  setFreeFlySpeed: (speed: number) => void;
  resetCameraOverview: () => void;
}

export const useCosmosStore = create<CosmosState>((set) => ({
  cosmicScale: "solar",
  selectedBodyId: null,
  selectedSpacecraftId: null,
  selectedDeepObjectId: null,
  hoveredBodyId: null,
  inspectorTab: "facts",

  simulationTimeMs: Date.now(),
  timeScale: 1,
  isPlaying: true,
  isLiveMode: true,
  timeJumpTick: 0,

  showOrbits: true,
  showLabels: true,
  showSpacecraft: true,
  hudVisible: true,
  quality: "high",
  flightMode: "orbit",
  freeFlySpeed: 18,
  cameraResetTick: 0,

  setCosmicScale: (cosmicScale) =>
    set((state) => ({
      cosmicScale,
      selectedBodyId: null,
      selectedSpacecraftId: null,
      selectedDeepObjectId: null,
      inspectorTab: "facts",
      flightMode: "orbit",
      cameraResetTick: state.cameraResetTick + 1,
    })),

  selectBody: (id) =>
    set((state) => ({
      cosmicScale: "solar",
      selectedBodyId: id,
      selectedSpacecraftId: null,
      selectedDeepObjectId: null,
      flightMode: id ? "orbit" : state.flightMode,
      inspectorTab:
        (id !== "earth" && state.inspectorTab === "radar") ||
        (id !== "sun" && state.inspectorTab === "weather")
          ? "facts"
          : state.inspectorTab,
    })),

  selectSpacecraft: (id) =>
    set({
      cosmicScale: "solar",
      selectedBodyId: null,
      selectedSpacecraftId: id,
      selectedDeepObjectId: null,
      flightMode: "orbit",
      inspectorTab: "facts",
      showSpacecraft: true,
    }),

  selectDeepObject: (id) =>
    set({
      selectedBodyId: null,
      selectedSpacecraftId: null,
      selectedDeepObjectId: id,
      flightMode: "orbit",
      inspectorTab: "facts",
    }),

  setInspectorTab: (tab) => set({ inspectorTab: tab }),

  openEarthRadar: () =>
    set({
      cosmicScale: "solar",
      selectedBodyId: "earth",
      selectedSpacecraftId: null,
      selectedDeepObjectId: null,
      flightMode: "orbit",
      inspectorTab: "radar",
      hudVisible: true,
    }),

  openSolarWeather: () =>
    set({
      cosmicScale: "solar",
      selectedBodyId: "sun",
      selectedSpacecraftId: null,
      selectedDeepObjectId: null,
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
  toggleSpacecraft: () =>
    set((state) => ({ showSpacecraft: !state.showSpacecraft })),
  toggleHudVisible: () => set((state) => ({ hudVisible: !state.hudVisible })),
  setQuality: (quality) => set({ quality }),

  setFlightMode: (flightMode) =>
    set((state) => ({
      flightMode,
      selectedBodyId: flightMode === "free-fly" ? null : state.selectedBodyId,
      selectedSpacecraftId:
        flightMode === "free-fly" ? null : state.selectedSpacecraftId,
      selectedDeepObjectId:
        flightMode === "free-fly" ? null : state.selectedDeepObjectId,
    })),

  toggleFlightMode: () =>
    set((state) => {
      const next: FlightMode =
        state.flightMode === "orbit" ? "free-fly" : "orbit";
      return {
        flightMode: next,
        selectedBodyId: next === "free-fly" ? null : state.selectedBodyId,
        selectedSpacecraftId:
          next === "free-fly" ? null : state.selectedSpacecraftId,
        selectedDeepObjectId:
          next === "free-fly" ? null : state.selectedDeepObjectId,
      };
    }),

  setFreeFlySpeed: (freeFlySpeed) =>
    set({ freeFlySpeed: Math.min(80, Math.max(4, freeFlySpeed)) }),

  resetCameraOverview: () =>
    set((state) => ({
      selectedBodyId: null,
      selectedSpacecraftId: null,
      selectedDeepObjectId: null,
      flightMode: "orbit",
      cameraResetTick: state.cameraResetTick + 1,
    })),
}));
