"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ExternalLink,
  Radar,
  RefreshCw,
  Satellite,
  ShieldCheck,
} from "lucide-react";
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

  // Muat data & segarkan posisi live ISS tiap 15 detik selama tab aktif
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
    <div className="space-y-4">
      {/* 3D Overlay Layer Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleEarthSatellites}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
              showEarthSatellites
                ? "bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40"
                : "bg-white/5 text-slate-400 hover:text-white"
            }`}
          >
            <Satellite className="h-3 w-3" />
            Satelit 3D
          </button>

          <button
            type="button"
            onClick={toggleAsteroidRadar}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
              showAsteroidRadar
                ? "bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/40"
                : "bg-white/5 text-slate-400 hover:text-white"
            }`}
          >
            <Radar className="h-3 w-3" />
            Radar NEO 3D
          </button>
        </div>

        <button
          type="button"
          onClick={() => void loadEarthRadarData(true)}
          className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 transition hover:text-white"
          title="Segarkan data satelit & asteroid"
          aria-label="Segarkan data Radar Bumi"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Live ISS Telemetry Highlight */}
      <div className="rounded-xl border border-cyan-400/25 bg-cyan-950/25 p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-200">
            <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
            ISS Real-Time (NORAD 25544)
          </div>
          {issLive?.overIndonesia && (
            <span className="rounded-full bg-emerald-500/25 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-200">
              🇮🇩 Di atas Indonesia!
            </span>
          )}
        </div>

        {issLive ? (
          <div className="mt-2 grid grid-cols-2 gap-1.5 font-mono text-[11px]">
            <div className="rounded-lg bg-slate-950/60 px-2 py-1.5">
              <span className="text-[10px] text-slate-500">Koordinat</span>
              <p className="text-slate-100">
                {formatCoord(issLive.latitude, "LU", "LS")},{" "}
                {formatCoord(issLive.longitude, "BT", "BB")}
              </p>
            </div>
            <div className="rounded-lg bg-slate-950/60 px-2 py-1.5">
              <span className="text-[10px] text-slate-500">
                Alt / Kecepatan
              </span>
              <p className="text-slate-100">
                {issLive.altitudeKm} km &middot;{" "}
                {Math.round(issLive.velocityKmh).toLocaleString("id-ID")} km/j
              </p>
            </div>
          </div>
        ) : (
          <p className="mt-2 text-[11px] text-slate-400">
            Menyinkronkan telemetri orbit ISS...
          </p>
        )}
      </div>

      {/* Satelit Indonesia & ISS (satellite.js live) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
            Satelit Indonesia &amp; ISS ({satellites.length})
          </h3>
          <span className="font-mono text-[10px] text-slate-500">
            SGP4 Live
          </span>
        </div>

        {satellitesLoading && satellites.length === 0 ? (
          <div className="space-y-1.5">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-12 animate-pulse rounded-xl bg-white/[0.04]"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-1.5">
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
                  className={`w-full rounded-xl border p-2.5 text-left transition ${
                    selected
                      ? "border-cyan-400/50 bg-cyan-950/35"
                      : "border-white/10 bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.05]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: sat.accentColor }}
                      />
                      <span className="truncate text-xs font-semibold text-white">
                        {sat.isIndonesian ? "🇮🇩 " : ""}
                        {sat.shortName}
                      </span>
                    </div>
                    <span className="shrink-0 rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                      {sat.orbitType}
                    </span>
                  </div>

                  {live && (
                    <p className="mt-1 font-mono text-[10px] text-slate-400">
                      {formatCoord(live.latitude, "LU", "LS")} &middot;{" "}
                      {formatCoord(live.longitude, "BT", "BB")} &middot;{" "}
                      {Math.round(live.altitudeKm).toLocaleString("id-ID")} km
                    </p>
                  )}

                  {selected && (
                    <div className="mt-2 border-t border-white/10 pt-2 text-[11px] leading-relaxed text-slate-300">
                      <p className="font-medium text-cyan-200">{sat.name}</p>
                      <p className="text-[10px] text-slate-400">
                        Operator: {sat.operator} &middot; NORAD {sat.noradId}
                      </p>
                      <p className="mt-1">{sat.role}</p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* NASA NeoWs Asteroid Radar */}
      <div className="space-y-2.5 border-t border-white/10 pt-3.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
            Radar Asteroid NASA (NeoWs)
          </h3>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setAsteroidFilter("all")}
              className={`rounded-md px-2 py-0.5 text-[10px] font-medium transition ${
                asteroidFilter === "all"
                  ? "bg-white/15 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Semua ({allAsteroids.length})
            </button>
            <button
              type="button"
              onClick={() => setAsteroidFilter("hazardous")}
              className={`rounded-md px-2 py-0.5 text-[10px] font-medium transition ${
                asteroidFilter === "hazardous"
                  ? "bg-rose-500/25 text-rose-200"
                  : "text-slate-400 hover:text-rose-200"
              }`}
            >
              PHA ({asteroidsData?.hazardousCount ?? 0})
            </button>
          </div>
        </div>

        {asteroidsLoading && !asteroidsData && (
          <div className="space-y-1.5">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-16 animate-pulse rounded-xl bg-white/[0.04]"
              />
            ))}
          </div>
        )}

        {asteroidsError && (
          <p className="rounded-xl border border-rose-500/25 bg-rose-950/30 p-3 text-xs text-rose-200">
            {asteroidsError}
          </p>
        )}

        {asteroidsData && (
          <>
            <div className="grid grid-cols-3 gap-1.5 text-center">
              <div className="rounded-xl border border-white/5 bg-white/[0.03] p-2">
                <p className="text-[10px] text-slate-500">Minggu Ini</p>
                <p className="font-mono text-sm font-bold text-white">
                  {asteroidsData.totalCount}
                </p>
              </div>
              <div className="rounded-xl border border-white/5 bg-white/[0.03] p-2">
                <p className="text-[10px] text-slate-500">Status PHA</p>
                <p className="font-mono text-sm font-bold text-rose-300">
                  {asteroidsData.hazardousCount}
                </p>
              </div>
              <div className="rounded-xl border border-white/5 bg-white/[0.03] p-2">
                <p className="text-[10px] text-slate-500">Terdekat</p>
                <p className="font-mono text-sm font-bold text-cyan-300">
                  {asteroidsData.closestAsteroid
                    ? `${asteroidsData.closestAsteroid.missDistanceLunar} LD`
                    : "-"}
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              {filteredAsteroids.slice(0, 15).map((ast) => {
                const selected = selectedAsteroidId === ast.id;
                return (
                  <div
                    key={ast.id}
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      setSelectedAsteroidId(selected ? null : ast.id)
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedAsteroidId(selected ? null : ast.id);
                      }
                    }}
                    className={`cursor-pointer rounded-xl border p-2.5 transition ${
                      selected
                        ? "border-cyan-400/55 bg-cyan-950/35"
                        : ast.isPotentiallyHazardous
                          ? "border-rose-500/25 bg-rose-950/15 hover:border-rose-400/45"
                          : "border-white/10 bg-white/[0.025] hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-white">
                          {ast.name}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Melintas {ast.closeApproachDate} &middot;{" "}
                          <span className="text-cyan-200">
                            {ast.sizeComparison}
                          </span>
                        </p>
                      </div>

                      {ast.isPotentiallyHazardous ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] font-medium text-rose-200">
                          <AlertTriangle className="h-2.5 w-2.5" />
                          Waspada
                        </span>
                      ) : (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-300">
                          <ShieldCheck className="h-2.5 w-2.5" />
                          Aman
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-slate-400">
                      <span>
                        Jarak: {ast.missDistanceLunar} LD (
                        {(ast.missDistanceKm / 1_000_000).toFixed(2)} jt km)
                      </span>
                      <span>
                        {Math.round(ast.relativeVelocityKmh).toLocaleString(
                          "id-ID"
                        )}{" "}
                        km/j
                      </span>
                    </div>

                    {selected && (
                      <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2 text-[10px]">
                        <span className="font-mono text-slate-300">
                          Diameter: {ast.diameterMeters.min}–
                          {ast.diameterMeters.max} m
                        </span>
                        {ast.nasaJplUrl && (
                          <a
                            href={ast.nasaJplUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 font-medium text-cyan-300 hover:underline"
                          >
                            Data JPL
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
