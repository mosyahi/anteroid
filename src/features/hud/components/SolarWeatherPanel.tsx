"use client";

import { useEffect, useState } from "react";
import {
  ExternalLink,
  Flame,
  RefreshCw,
  ShieldCheck,
  Wind,
  Zap,
} from "lucide-react";
import { fetchSpaceWeather } from "@/features/nasa/client";
import type {
  SpaceWeatherResponse,
  SpaceWeatherSeverity,
  SpaceWeatherStatus,
} from "@/features/nasa/types";

let cachedSpaceWeather: SpaceWeatherResponse | null = null;

const STATUS_STYLE: Record<
  SpaceWeatherStatus,
  { badge: string; border: string; bg: string }
> = {
  tenang: {
    badge: "bg-emerald-500/20 text-emerald-200",
    border: "border-emerald-400/25",
    bg: "bg-emerald-950/25",
  },
  aktif: {
    badge: "bg-cyan-500/20 text-cyan-200",
    border: "border-cyan-400/25",
    bg: "bg-cyan-950/25",
  },
  waspada: {
    badge: "bg-amber-500/20 text-amber-200",
    border: "border-amber-400/30",
    bg: "bg-amber-950/25",
  },
  badai: {
    badge: "bg-rose-500/25 text-rose-200",
    border: "border-rose-400/35",
    bg: "bg-rose-950/30",
  },
};

const SEVERITY_BADGE: Record<SpaceWeatherSeverity, string> = {
  low: "bg-slate-700/60 text-slate-200",
  moderate: "bg-cyan-500/20 text-cyan-200",
  strong: "bg-amber-500/25 text-amber-200",
  extreme: "bg-rose-500/25 text-rose-200",
};

function formatUtcShort(iso: string | null): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 16);
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(d);
}

export function SolarWeatherPanel() {
  const [data, setData] = useState<SpaceWeatherResponse | null>(
    () => cachedSpaceWeather
  );
  const [loading, setLoading] = useState(() => !cachedSpaceWeather);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (cachedSpaceWeather && reloadTick === 0) return;

    const controller = new AbortController();
    fetchSpaceWeather({ signal: controller.signal })
      .then((res) => {
        cachedSpaceWeather = res;
        setData(res);
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(
          err instanceof Error
            ? err.message
            : "Gagal mengambil data cuaca Matahari NASA DONKI."
        );
        setLoading(false);
      });

    return () => controller.abort();
  }, [reloadTick]);

  const handleRefresh = () => {
    setError(null);
    setLoading(true);
    setReloadTick((t) => t + 1);
  };

  if (loading) {
    return (
      <div className="space-y-2.5">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-16 animate-pulse rounded-xl bg-white/[0.04]"
          />
        ))}
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-rose-500/25 bg-rose-950/30 p-4 text-center">
        <p className="text-xs text-rose-200">
          {error ?? "Data cuaca surya tidak tersedia."}
        </p>
        <button
          type="button"
          onClick={handleRefresh}
          className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-900/40 px-3 py-1.5 text-[11px] font-medium text-rose-100 hover:bg-rose-900/60"
        >
          <RefreshCw className="h-3 w-3" />
          Coba Lagi
        </button>
      </div>
    );
  }

  const style = STATUS_STYLE[data.overallStatus];

  return (
    <div className="space-y-4">
      {/* Status Banner */}
      <div className={`rounded-xl border p-3.5 ${style.border} ${style.bg}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-amber-300" />
            <span className="text-xs font-semibold text-white">
              Cuaca Antariksa (NASA DONKI)
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${style.badge}`}
            >
              {data.overallStatus}
            </span>
            <button
              type="button"
              onClick={handleRefresh}
              aria-label="Segarkan cuaca surya"
              className="rounded-md p-1 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <RefreshCw className="h-3 w-3" />
            </button>
          </div>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-slate-300">
          {data.summary}
        </p>

        <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
          <div className="rounded-lg bg-slate-950/60 p-1.5">
            <p className="text-[10px] text-slate-500">Solar Flare</p>
            <p className="font-mono text-sm font-bold text-amber-200">
              {data.flares.length}
            </p>
          </div>
          <div className="rounded-lg bg-slate-950/60 p-1.5">
            <p className="text-[10px] text-slate-500">Badai Kp</p>
            <p className="font-mono text-sm font-bold text-indigo-200">
              {data.geomagneticStorms.length}
            </p>
          </div>
          <div className="rounded-lg bg-slate-950/60 p-1.5">
            <p className="text-[10px] text-slate-500">CME</p>
            <p className="font-mono text-sm font-bold text-cyan-200">
              {data.cmes.length}
            </p>
          </div>
        </div>
      </div>

      {/* Solar Flares */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-amber-200 uppercase">
          <Flame className="h-3.5 w-3.5" />
          Solar Flare Terbaru (FLR)
        </div>
        {data.flares.length === 0 ? (
          <p className="rounded-xl border border-white/5 bg-white/[0.02] p-3 text-[11px] text-slate-400">
            Tidak ada suar Matahari signifikan tercatat dalam 30 hari terakhir.
          </p>
        ) : (
          <div className="space-y-1.5">
            {data.flares.slice(0, 6).map((flare) => (
              <div
                key={flare.id}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-amber-200">
                    Kelas {flare.classType}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase ${SEVERITY_BADGE[flare.severity]}`}
                  >
                    {flare.severity}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[10px] text-slate-400">
                  Puncak: {formatUtcShort(flare.peakTime ?? flare.beginTime)} WIB
                  {flare.sourceLocation ? ` · Lokasi ${flare.sourceLocation}` : ""}
                </p>
                {flare.link && (
                  <a
                    href={flare.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-[10px] text-cyan-300 hover:underline"
                  >
                    Laporan DONKI
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Geomagnetic Storms */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-indigo-200 uppercase">
          <Zap className="h-3.5 w-3.5" />
          Badai Geomagnetik (GST)
        </div>
        {data.geomagneticStorms.length === 0 ? (
          <p className="rounded-xl border border-white/5 bg-white/[0.02] p-3 text-[11px] text-slate-400">
            Medan magnet Bumi terpantau stabil tanpa badai geomagnetik besar.
          </p>
        ) : (
          <div className="space-y-1.5">
            {data.geomagneticStorms.slice(0, 5).map((gst) => (
              <div
                key={gst.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-2.5"
              >
                <div>
                  <p className="font-mono text-xs font-semibold text-indigo-200">
                    Indeks Kp Maks: {gst.maxKpIndex}
                  </p>
                  <p className="font-mono text-[10px] text-slate-400">
                    {formatUtcShort(gst.startTime)} WIB
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase ${SEVERITY_BADGE[gst.severity]}`}
                >
                  {gst.severity}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Coronal Mass Ejections */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-cyan-200 uppercase">
          <Wind className="h-3.5 w-3.5" />
          Lontaran Massa Korona (CME)
        </div>
        {data.cmes.length === 0 ? (
          <p className="rounded-xl border border-white/5 bg-white/[0.02] p-3 text-[11px] text-slate-400">
            Belum ada data CME terbaru.
          </p>
        ) : (
          <div className="space-y-1.5">
            {data.cmes.slice(0, 5).map((cme) => (
              <div
                key={cme.id}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5"
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="text-slate-200">
                    {formatUtcShort(cme.startTime)} WIB
                  </span>
                  {cme.speedKms !== null && (
                    <span className="text-cyan-300">
                      {cme.speedKms} km/dtk
                    </span>
                  )}
                </div>
                {cme.note && (
                  <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-slate-400">
                    {cme.note}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
