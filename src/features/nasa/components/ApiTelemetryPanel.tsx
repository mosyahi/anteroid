"use client";

import { useCallback, useEffect, useState } from "react";
import {
  fetchApod,
  fetchAsteroids,
  fetchEarthObservation,
  fetchIssPosition,
  fetchNasaMedia,
  fetchSpaceWeather,
} from "@/features/nasa/client";
import type {
  ApodResponse,
  AsteroidsResponse,
  EarthObservationResponse,
  IssPositionResponse,
  NasaMediaResponse,
  SpaceWeatherResponse,
} from "@/features/nasa/types";

type EndpointState<T> = {
  status: "loading" | "online" | "error";
  data: T | null;
  error: string | null;
  latencyMs: number | null;
};

interface TelemetryState {
  apod: EndpointState<ApodResponse>;
  asteroids: EndpointState<AsteroidsResponse>;
  spaceWeather: EndpointState<SpaceWeatherResponse>;
  media: EndpointState<NasaMediaResponse>;
  earth: EndpointState<EarthObservationResponse>;
  iss: EndpointState<IssPositionResponse>;
}

const INITIAL_ENDPOINT = {
  status: "loading" as const,
  data: null,
  error: null,
  latencyMs: null,
};

function createInitialState(): TelemetryState {
  return {
    apod: { ...INITIAL_ENDPOINT },
    asteroids: { ...INITIAL_ENDPOINT },
    spaceWeather: { ...INITIAL_ENDPOINT },
    media: { ...INITIAL_ENDPOINT },
    earth: { ...INITIAL_ENDPOINT },
    iss: { ...INITIAL_ENDPOINT },
  };
}

async function measureRequest<T>(
  runner: () => Promise<T>
): Promise<EndpointState<T>> {
  const startedAt = performance.now();
  try {
    const data = await runner();
    return {
      status: "online",
      data,
      error: null,
      latencyMs: Math.round(performance.now() - startedAt),
    };
  } catch (err) {
    return {
      status: "error",
      data: null,
      error: err instanceof Error ? err.message : "Gagal memuat data",
      latencyMs: Math.round(performance.now() - startedAt),
    };
  }
}

function StatusBadge({
  status,
  latencyMs,
}: {
  status: "loading" | "online" | "error";
  latencyMs: number | null;
}) {
  if (status === "loading") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900/70 px-2.5 py-0.5 font-mono text-[11px] text-slate-300">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" />
        SYNCING
      </span>
    );
  }
  if (status === "error") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-950/60 px-2.5 py-0.5 font-mono text-[11px] text-rose-300">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
        ERROR
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-950/50 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
      ONLINE{latencyMs !== null ? ` · ${latencyMs}ms` : ""}
    </span>
  );
}

export function ApiTelemetryPanel() {
  const [telemetry, setTelemetry] = useState<TelemetryState>(createInitialState);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadAll = useCallback(async (signal?: AbortSignal) => {
    setIsRefreshing(true);
    setTelemetry(createInitialState());

    const [apod, asteroids, spaceWeather, media, earth, iss] =
      await Promise.all([
        measureRequest(() => fetchApod({ signal })),
        measureRequest(() => fetchAsteroids({ signal })),
        measureRequest(() => fetchSpaceWeather({ signal })),
        measureRequest(() =>
          fetchNasaMedia({ query: "james webb", mediaType: "image", signal })
        ),
        measureRequest(() => fetchEarthObservation({ limit: 10, signal })),
        measureRequest(() => fetchIssPosition(signal)),
      ]);

    if (!signal?.aborted) {
      setTelemetry({ apod, asteroids, spaceWeather, media, earth, iss });
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void loadAll(controller.signal);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadAll]);

  const cards = [
    {
      title: "APOD (Foto Harian NASA)",
      endpoint: "/api/nasa/apod",
      cache: "Cache 6 jam",
      state: telemetry.apod,
      summary: telemetry.apod.data?.items[0]
        ? `${telemetry.apod.data.items[0].title} (${telemetry.apod.data.items[0].date})`
        : null,
    },
    {
      title: "NeoWs Radar Asteroid",
      endpoint: "/api/nasa/asteroids",
      cache: "Cache 1 jam",
      state: telemetry.asteroids,
      summary: telemetry.asteroids.data
        ? `${telemetry.asteroids.data.totalCount} asteroid (${telemetry.asteroids.data.hazardousCount} berpotensi berbahaya)${
            telemetry.asteroids.data.closestAsteroid
              ? ` · Terdekat: ${telemetry.asteroids.data.closestAsteroid.name} (${telemetry.asteroids.data.closestAsteroid.missDistanceLunar} LD, ${telemetry.asteroids.data.closestAsteroid.sizeComparison})`
              : ""
          }`
        : null,
    },
    {
      title: "DONKI Cuaca Matahari",
      endpoint: "/api/nasa/space-weather",
      cache: "Cache 30 mnt",
      state: telemetry.spaceWeather,
      summary: telemetry.spaceWeather.data
        ? `Status: ${telemetry.spaceWeather.data.overallStatus.toUpperCase()} · ${telemetry.spaceWeather.data.flares.length} Flare · ${telemetry.spaceWeather.data.geomagneticStorms.length} Badai Geomagnetik · ${telemetry.spaceWeather.data.cmes.length} CME`
        : null,
    },
    {
      title: "Arsip Media NASA",
      endpoint: "/api/nasa/media?q=james+webb",
      cache: "Cache 6 jam",
      state: telemetry.media,
      summary: telemetry.media.data
        ? `${telemetry.media.data.totalHits.toLocaleString("id-ID")} hasil untuk "${telemetry.media.data.query}" (${telemetry.media.data.items.length} dimuat)`
        : null,
    },
    {
      title: "Observasi Bumi (EPIC & EONET)",
      endpoint: "/api/nasa/earth",
      cache: "Cache 1 jam",
      state: telemetry.earth,
      summary: telemetry.earth.data
        ? `${telemetry.earth.data.epicImages.length} citra Bumi DSCOVR EPIC · ${telemetry.earth.data.eonetEvents.length} kejadian alam aktif`
        : null,
    },
    {
      title: "Pelacak ISS Real-Time",
      endpoint: "/api/satellites/iss",
      cache: "Cache 15 dtk",
      state: telemetry.iss,
      summary: telemetry.iss.data
        ? `Lat ${telemetry.iss.data.latitude}°, Lon ${telemetry.iss.data.longitude}° · Alt ${telemetry.iss.data.altitudeKm} km · ${telemetry.iss.data.velocityKmh.toLocaleString("id-ID")} km/jam${
            telemetry.iss.data.overIndonesia ? " · Melintas di atas Indonesia!" : ""
          }`
        : null,
    },
  ];

  const onlineCount = cards.filter((c) => c.state.status === "online").length;

  return (
    <section
      aria-label="Live NASA API Telemetry"
      className="w-full space-y-4 text-left"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold tracking-wider text-slate-200 uppercase">
            NASA &amp; Satellite Proxy Telemetry ({onlineCount}/{cards.length})
          </h2>
          <p className="text-xs text-slate-400">
            Seluruh request diproses melalui server Next.js dengan caching
            terkelola dan API Key tersembunyi.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadAll()}
          disabled={isRefreshing}
          className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/30 bg-cyan-950/40 px-3.5 py-1.5 text-xs font-medium text-cyan-200 transition hover:border-cyan-300/50 hover:bg-cyan-900/50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isRefreshing ? "Menyinkronkan..." : "Refresh Telemetri"}
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {cards.map((card) => (
          <div
            key={card.endpoint}
            className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-sm"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-semibold text-slate-100">
                  {card.title}
                </span>
                <StatusBadge
                  status={card.state.status}
                  latencyMs={card.state.latencyMs}
                />
              </div>

              {card.state.status === "online" && card.summary && (
                <p className="text-xs leading-relaxed text-slate-300">
                  {card.summary}
                </p>
              )}

              {card.state.status === "error" && card.state.error && (
                <p className="text-xs leading-relaxed text-rose-300">
                  {card.state.error}
                </p>
              )}

              {card.state.status === "loading" && (
                <p className="text-xs text-slate-500">
                  Menghubungi proxy server...
                </p>
              )}
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/5 pt-2.5 font-mono text-[11px] text-slate-500">
              <span className="truncate">{card.endpoint}</span>
              <span className="shrink-0 text-cyan-300/80">{card.cache}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
