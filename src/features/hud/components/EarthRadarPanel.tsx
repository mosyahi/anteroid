"use client";

import { useEffect, useState } from "react";
import { ExternalLink, RefreshCw } from "lucide-react";
import { propagateSatelliteState } from "@/features/cosmos-3d/lib/satellites";
import { useCosmosStore } from "@/features/cosmos-3d/store/useCosmosStore";
import { useEarthRadarStore } from "@/features/cosmos-3d/store/useEarthRadarStore";

function formatCoord(value: number, posLabel: string, negLabel: string): string {
  const dir = value >= 0 ? posLabel : negLabel;
  return `${Math.abs(value).toFixed(2)}° ${dir}`;
}

export function EarthRadarPanel() {
  const [asteroidFilter, setAsteroidFilter] = useState<"all" | "hazardous">(
    "all"
  );

  const simulationTimeMs = useCosmosStore((s) => s.simulationTimeMs);

  const satellites = useEarthRadarStore((s) => s.satellites);
  const satellitesLoading = useEarthRadarStore((s) => s.satellitesLoading);
  const issLive = useEarthRadarStore((s) => s.issLive);
  const asteroidsData = useEarthRadarStore((s) => s.asteroidsData);
  const asteroidsLoading = useEarthRadarStore((s) => s.asteroidsLoading);
  const asteroidsError = useEarthRadarStore((s) => s.asteroidsError);

  const selectedSatelliteId = useEarthRadarStore((s) => s.selectedSatelliteId);
  const selectedAsteroidId = useEarthRadarStore((s) => s.selectedAsteroidId);
  const showEarthSatellites = useEarthRadarStore((s) => s.showEarthSatellites);
  const showAsteroidRadar = useEarthRadarStore((s) => s.showAsteroidRadar);

  const setSelectedSatelliteId = useEarthRadarStore(
    (s) => s.setSelectedSatelliteId
  );
  const setSelectedAsteroidId = useEarthRadarStore(
    (s) => s.setSelectedAsteroidId
  );
  const toggleEarthSatellites = useEarthRadarStore(
    (s) => s.toggleEarthSatellites
  );
  const toggleAsteroidRadar = useEarthRadarStore((s) => s.toggleAsteroidRadar);
  const loadEarthRadarData = useEarthRadarStore((s) => s.loadEarthRadarData);
  const refreshIssLive = useEarthRadarStore((s) => s.refreshIssLive);

  useEffect(() => {
    void loadEarthRadarData();
    const interval = window.setInterval(() => {
      void refreshIssLive();
    }, 15_000);
    return () => window.clearInterval(interval);
  }, [loadEarthRadarData, refreshIssLive]);

  const simDate = new Date(simulationTimeMs);
  const allAsteroids = asteroidsData?.asteroids ?? [];
  const filteredAsteroids =
    asteroidFilter === "hazardous"
      ? allAsteroids.filter((a) => a.isPotentiallyHazardous)
      : allAsteroids;

  return (
    <div className="space-y-5">
      {/* Layer Toggles */}
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleEarthSatellites}
            className={`border px-2.5 py-1 font-mono text-[10.5px] transition ${
              showEarthSatellites
                ? "border-white/35 bg-white/10 text-white"
                : "border-white/10 text-zinc-500 hover:text-zinc-200"
            }`}
          >
            Satelit 3D
          </button>
          <button
            type="button"
            onClick={toggleAsteroidRadar}
            className={`border px-2.5 py-1 font-mono text-[10.5px] transition ${
              showAsteroidRadar
                ? "border-white/35 bg-white/10 text-white"
                : "border-white/10 text-zinc-500 hover:text-zinc-200"
            }`}
          >
            Radar NEO 3D
          </button>
        </div>

        <button
          type="button"
          onClick={() => void loadEarthRadarData(true)}
          aria-label="Segarkan data Radar Bumi"
          className="p-1 text-zinc-500 transition hover:text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Live ISS Telemetry */}
      <div className="space-y-1.5 border-b border-white/[0.08] pb-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] tracking-widest text-zinc-400 uppercase">
            ISS Live (NORAD 25544)
          </span>
          {issLive?.overIndonesia && (
            <span className="font-mono text-[10px] text-amber-200">
              Melintas di atas Indonesia
            </span>
          )}
        </div>
        {issLive ? (
          <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px] tabular-nums">
            <div>
              <span className="block text-[10px] text-zinc-500">Posisi</span>
              <span className="text-zinc-100">
                {formatCoord(issLive.latitude, "LU", "LS")},{" "}
                {formatCoord(issLive.longitude, "BT", "BB")}
              </span>
            </div>
            <div className="text-right">
              <span className="block text-[10px] text-zinc-500">
                Alt / Kecepatan
              </span>
              <span className="text-zinc-100">
                {issLive.altitudeKm} km ·{" "}
                {Math.round(issLive.velocityKmh).toLocaleString("id-ID")} km/j
              </span>
            </div>
          </div>
        ) : (
          <p className="text-xs text-zinc-500">Memuat telemetri ISS...</p>
        )}
      </div>

      {/* Satelit Orbit Bumi Live */}
      <div className="space-y-2 border-b border-white/[0.08] pb-4">
        <div className="flex items-center justify-between">
          <h3 className="font-mono text-[10px] tracking-widest text-zinc-400 uppercase">
            Wahana Orbit Bumi &amp; Satelit RI ({satellites.length})
          </h3>
          <span className="font-mono text-[10px] text-zinc-600">SGP4</span>
        </div>

        {satellitesLoading && satellites.length === 0 ? (
          <p className="text-xs text-zinc-500">Memuat data TLE CelesTrak...</p>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {satellites.map((sat) => {
              const live = propagateSatelliteState(
                sat.tleLine1,
                sat.tleLine2,
                simDate
              );
              const selected = selectedSatelliteId === sat.id;

              return (
                <button
                  key={sat.id}
                  type="button"
                  onClick={() =>
                    setSelectedSatelliteId(selected ? null : sat.id)
                  }
                  className={`w-full py-2 text-left transition ${
                    selected ? "bg-white/[0.05] px-2" : "hover:bg-white/[0.03]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-medium text-zinc-100">
                      {sat.isIndonesian ? "ID · " : ""}
                      {sat.shortName}
                    </span>
                    <span className="font-mono text-[10px] text-zinc-500">
                      {sat.orbitType}
                    </span>
                  </div>
                  {live && (
                    <p className="mt-0.5 font-mono text-[10px] tabular-nums text-zinc-500">
                      {formatCoord(live.latitude, "LU", "LS")} ·{" "}
                      {formatCoord(live.longitude, "BT", "BB")} ·{" "}
                      {Math.round(live.altitudeKm).toLocaleString("id-ID")} km
                    </p>
                  )}
                  {selected && (
                    <div className="mt-1.5 border-t border-white/[0.06] pt-1.5 text-[11px] text-zinc-400">
                      <p className="text-zinc-200">{sat.name}</p>
                      <p className="font-mono text-[10px] text-zinc-500">
                        {sat.operator} · NORAD {sat.noradId}
                      </p>
                      <p className="mt-1 leading-relaxed">{sat.role}</p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* NASA NeoWs Asteroid Radar */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="font-mono text-[10px] tracking-widest text-zinc-400 uppercase">
            Asteroid Dekat Bumi (NeoWs)
          </h3>
          <div className="flex gap-2 font-mono text-[10px]">
            <button
              type="button"
              onClick={() => setAsteroidFilter("all")}
              className={
                asteroidFilter === "all"
                  ? "text-white underline underline-offset-4"
                  : "text-zinc-500 hover:text-zinc-300"
              }
            >
              Semua ({allAsteroids.length})
            </button>
            <button
              type="button"
              onClick={() => setAsteroidFilter("hazardous")}
              className={
                asteroidFilter === "hazardous"
                  ? "text-rose-300 underline underline-offset-4"
                  : "text-zinc-500 hover:text-zinc-300"
              }
            >
              PHA ({asteroidsData?.hazardousCount ?? 0})
            </button>
          </div>
        </div>

        {asteroidsLoading && !asteroidsData && (
          <p className="text-xs text-zinc-500">Memuat radar NeoWs NASA...</p>
        )}

        {asteroidsError && (
          <p className="text-xs text-rose-300">{asteroidsError}</p>
        )}

        {asteroidsData && (
          <div className="divide-y divide-white/[0.06]">
            {filteredAsteroids.slice(0, 15).map((ast) => {
              const selected = selectedAsteroidId === ast.id;
              return (
                <div
                  key={ast.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedAsteroidId(selected ? null : ast.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedAsteroidId(selected ? null : ast.id);
                    }
                  }}
                  className={`cursor-pointer py-2.5 transition ${
                    selected ? "bg-white/[0.05] px-2" : "hover:bg-white/[0.03]"
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-100">
                      {ast.name}
                    </span>
                    <span
                      className={`font-mono text-[10px] uppercase ${
                        ast.isPotentiallyHazardous
                          ? "text-rose-400"
                          : "text-zinc-500"
                      }`}
                    >
                      {ast.isPotentiallyHazardous ? "Waspada PHA" : "Aman"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-zinc-400">
                    {ast.closeApproachDate} · {ast.sizeComparison}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] tabular-nums text-zinc-500">
                    {ast.missDistanceLunar} LD (
                    {(ast.missDistanceKm / 1_000_000).toFixed(2)} jt km) ·{" "}
                    {Math.round(ast.relativeVelocityKmh).toLocaleString("id-ID")}{" "}
                    km/j
                  </p>
                  {selected && ast.nasaJplUrl && (
                    <a
                      href={ast.nasaJplUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="mt-1.5 inline-flex items-center gap-1 font-mono text-[10px] text-zinc-200 underline underline-offset-2 hover:text-white"
                    >
                      Buka Basis Data NASA JPL
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
