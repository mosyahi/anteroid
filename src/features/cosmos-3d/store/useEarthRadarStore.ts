"use client";

import { create } from "zustand";
import {
  fetchAsteroids,
  fetchIssPosition,
  fetchSatelliteCatalog,
} from "@/features/nasa/client";
import type { SatelliteCatalogItem } from "@/features/nasa/satellites";
import type {
  AsteroidsResponse,
  IssPositionResponse,
} from "@/features/nasa/types";

interface EarthRadarState {
  satellites: SatelliteCatalogItem[];
  satellitesLoading: boolean;
  satellitesError: string | null;

  issLive: IssPositionResponse | null;
  issError: string | null;

  asteroidsData: AsteroidsResponse | null;
  asteroidsLoading: boolean;
  asteroidsError: string | null;

  selectedAsteroidId: string | null;
  selectedSatelliteId: string | null;

  showEarthSatellites: boolean;
  showAsteroidRadar: boolean;

  setSelectedAsteroidId: (id: string | null) => void;
  setSelectedSatelliteId: (id: string | null) => void;
  toggleEarthSatellites: () => void;
  toggleAsteroidRadar: () => void;

  loadEarthRadarData: (force?: boolean) => Promise<void>;
  refreshIssLive: () => Promise<void>;
}

export const useEarthRadarStore = create<EarthRadarState>((set, get) => ({
  satellites: [],
  satellitesLoading: false,
  satellitesError: null,

  issLive: null,
  issError: null,

  asteroidsData: null,
  asteroidsLoading: false,
  asteroidsError: null,

  selectedAsteroidId: null,
  selectedSatelliteId: null,

  showEarthSatellites: true,
  showAsteroidRadar: true,

  setSelectedAsteroidId: (id) =>
    set({ selectedAsteroidId: id, selectedSatelliteId: null }),
  setSelectedSatelliteId: (id) =>
    set({ selectedSatelliteId: id, selectedAsteroidId: null }),
  toggleEarthSatellites: () =>
    set((s) => ({ showEarthSatellites: !s.showEarthSatellites })),
  toggleAsteroidRadar: () =>
    set((s) => ({ showAsteroidRadar: !s.showAsteroidRadar })),

  loadEarthRadarData: async (force = false) => {
    const state = get();
    const shouldLoadSats =
      force || (!state.satellitesLoading && state.satellites.length === 0);
    const shouldLoadAsteroids =
      force || (!state.asteroidsLoading && !state.asteroidsData);

    const tasks: Promise<void>[] = [];

    if (shouldLoadSats) {
      set({ satellitesLoading: true, satellitesError: null });
      tasks.push(
        fetchSatelliteCatalog()
          .then((res) => {
            set({ satellites: res.satellites, satellitesLoading: false });
          })
          .catch((err) => {
            set({
              satellitesError:
                err instanceof Error ? err.message : "Gagal memuat data satelit",
              satellitesLoading: false,
            });
          })
      );
    }

    if (shouldLoadAsteroids) {
      set({ asteroidsLoading: true, asteroidsError: null });
      tasks.push(
        fetchAsteroids()
          .then((res) => {
            set({ asteroidsData: res, asteroidsLoading: false });
          })
          .catch((err) => {
            set({
              asteroidsError:
                err instanceof Error
                  ? err.message
                  : "Gagal memuat radar asteroid NASA",
              asteroidsLoading: false,
            });
          })
      );
    }

    tasks.push(get().refreshIssLive());
    await Promise.all(tasks);
  },

  refreshIssLive: async () => {
    try {
      const iss = await fetchIssPosition();
      set({ issLive: iss, issError: null });
    } catch (err) {
      set({
        issError:
          err instanceof Error ? err.message : "Gagal memperbarui posisi ISS",
      });
    }
  },
}));
