"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  Calendar,
  ExternalLink,
  Film,
  Globe2,
  RefreshCw,
  Shuffle,
  Sparkles,
  X,
} from "lucide-react";
import { fetchApod, fetchEarthObservation } from "@/features/nasa/client";
import type {
  ApodItem,
  EarthObservationResponse,
} from "@/features/nasa/types";

interface ApodCinemaModalProps {
  open: boolean;
  onClose: () => void;
}

type CinemaTab = "apod" | "earth";

export function ApodCinemaModal({ open, onClose }: ApodCinemaModalProps) {
  const [tab, setTab] = useState<CinemaTab>("apod");
  const [selectedDate, setSelectedDate] = useState("");
  const [apodItems, setApodItems] = useState<ApodItem[]>([]);
  const [activeApodIndex, setActiveApodIndex] = useState(0);
  const [apodSource, setApodSource] = useState<string>("nasa-api");
  const [apodLoading, setApodLoading] = useState(true);
  const [apodError, setApodError] = useState<string | null>(null);

  const [earthData, setEarthData] = useState<EarthObservationResponse | null>(
    null
  );
  const [activeEpicIdx, setActiveEpicIdx] = useState(0);
  const [earthLoading, setEarthLoading] = useState(true);
  const [earthError, setEarthError] = useState<string | null>(null);

  const loadApod = async (options?: { date?: string; count?: number }) => {
    setApodLoading(true);
    setApodError(null);
    try {
      const res = await fetchApod(options);
      setApodItems(res.items);
      setActiveApodIndex(0);
      setApodSource(res.source);
      if (res.items[0]?.date && !options?.count) {
        setSelectedDate(res.items[0].date);
      }
    } catch (err) {
      setApodError(
        err instanceof Error ? err.message : "Gagal memuat NASA APOD."
      );
    } finally {
      setApodLoading(false);
    }
  };

  useEffect(() => {
    if (!open || tab !== "apod" || apodItems.length > 0) return;
    const controller = new AbortController();

    fetchApod({ signal: controller.signal })
      .then((res) => {
        setApodItems(res.items);
        setActiveApodIndex(0);
        setApodSource(res.source);
        if (res.items[0]?.date) {
          setSelectedDate(res.items[0].date);
        }
        setApodError(null);
        setApodLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setApodError(
          err instanceof Error ? err.message : "Gagal memuat NASA APOD."
        );
        setApodLoading(false);
      });

    return () => controller.abort();
  }, [open, tab, apodItems.length]);

  useEffect(() => {
    if (!open || tab !== "earth" || earthData) return;
    const controller = new AbortController();

    fetchEarthObservation({ limit: 15, signal: controller.signal })
      .then((res) => {
        setEarthData(res);
        setActiveEpicIdx(0);
        setEarthError(null);
        setEarthLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setEarthError(
          err instanceof Error
            ? err.message
            : "Gagal memuat observasi Bumi NASA."
        );
        setEarthLoading(false);
      });

    return () => controller.abort();
  }, [open, tab, earthData]);

  if (!open) return null;

  const activeApod = apodItems[activeApodIndex] ?? null;
  const activeEpic = earthData?.epicImages[activeEpicIdx] ?? null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="APOD Cinema dan Mata Bumi NASA"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-md sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#030712] shadow-2xl"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab("apod")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                tab === "apod"
                  ? "bg-cyan-500/20 text-cyan-100 ring-1 ring-cyan-400/40"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Film className="h-3.5 w-3.5" />
              APOD Cinema
            </button>
            <button
              type="button"
              onClick={() => setTab("earth")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                tab === "earth"
                  ? "bg-emerald-500/20 text-emerald-100 ring-1 ring-emerald-400/40"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Globe2 className="h-3.5 w-3.5" />
              Mata Bumi (EPIC &amp; EONET)
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup APOD Cinema"
            className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 transition hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === "apod" && (
            <div className="space-y-4">
              {/* Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (selectedDate) void loadApod({ date: selectedDate });
                  }}
                  className="flex flex-wrap items-center gap-2"
                >
                  <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900/90 px-2.5 py-1.5">
                    <Calendar className="h-3.5 w-3.5 text-cyan-400" />
                    <input
                      type="date"
                      value={selectedDate}
                      min="1995-06-16"
                      onChange={(e) => setSelectedDate(e.target.value)}
                      aria-label="Pilih tanggal arsip APOD"
                      className="bg-transparent font-mono text-xs text-white focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-cyan-500/20 px-3 py-1.5 text-xs font-medium text-cyan-100 ring-1 ring-cyan-400/35 hover:bg-cyan-500/30"
                  >
                    Buka Tanggal
                  </button>
                </form>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void loadApod()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                    Hari Ini
                  </button>
                  <button
                    type="button"
                    onClick={() => void loadApod({ count: 6 })}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-400/30 bg-indigo-950/40 px-3 py-1.5 text-xs font-medium text-indigo-200 hover:bg-indigo-900/50"
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                    Galeri 6 Foto
                  </button>
                </div>
              </div>

              {apodLoading && (
                <div className="flex h-72 flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.02]">
                  <RefreshCw className="h-6 w-6 animate-spin text-cyan-400" />
                  <p className="mt-3 font-mono text-xs text-slate-400">
                    Mengunduh Astronomy Picture of the Day...
                  </p>
                </div>
              )}

              {apodError && !apodLoading && (
                <div className="rounded-xl border border-rose-500/25 bg-rose-950/30 p-4 text-center text-xs text-rose-200">
                  {apodError}
                </div>
              )}

              {activeApod && !apodLoading && (
                <>
                  {/* Main Cinema Stage */}
                  <div className="overflow-hidden rounded-2xl border border-white/10 bg-black">
                    {activeApod.mediaType === "video" ? (
                      <div className="aspect-video w-full">
                        <iframe
                          src={activeApod.url}
                          title={activeApod.title}
                          className="h-full w-full"
                          allowFullScreen
                        />
                      </div>
                    ) : activeApod.url ? (
                      <div className="relative aspect-[16/10] w-full bg-black">
                        <Image
                          src={activeApod.url}
                          alt={activeApod.title}
                          fill
                          unoptimized
                          sizes="(max-width: 1024px) 100vw, 860px"
                          className="object-contain"
                        />
                      </div>
                    ) : null}
                  </div>

                  {/* Multi-Item Strip when browsing 6 photos */}
                  {apodItems.length > 1 && (
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                      {apodItems.map((item, idx) => (
                        <button
                          key={`${item.date}-${idx}`}
                          type="button"
                          onClick={() => setActiveApodIndex(idx)}
                          className={`relative h-16 overflow-hidden rounded-xl border transition ${
                            idx === activeApodIndex
                              ? "border-cyan-400 ring-1 ring-cyan-400/50"
                              : "border-white/10 opacity-70 hover:opacity-100"
                          }`}
                        >
                          {(item.thumbnailUrl || item.url) && (
                            <Image
                              src={item.thumbnailUrl || item.url}
                              alt={item.title}
                              fill
                              unoptimized
                              sizes="120px"
                              className="object-cover"
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Details */}
                  <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.025] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-cyan-300">
                        <span>{activeApod.date}</span>
                        {activeApod.copyright && (
                          <span>&middot; &copy; {activeApod.copyright}</span>
                        )}
                        <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-400">
                          {apodSource}
                        </span>
                      </div>

                      {(activeApod.hdurl || activeApod.url) && (
                        <a
                          href={activeApod.hdurl || activeApod.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-cyan-300 hover:underline"
                        >
                          Buka HD
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>

                    <h2 className="text-lg font-bold text-white">
                      {activeApod.title}
                    </h2>

                    <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
                      {activeApod.explanation}
                    </p>
                  </div>
                </>
              )}
            </div>
          )}

          {tab === "earth" && (
            <div className="space-y-5">
              {earthLoading && (
                <div className="flex h-72 flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.02]">
                  <RefreshCw className="h-6 w-6 animate-spin text-emerald-400" />
                  <p className="mt-3 font-mono text-xs text-slate-400">
                    Memuat citra DSCOVR EPIC &amp; pantauan kejadian alam EONET...
                  </p>
                </div>
              )}

              {earthError && !earthLoading && (
                <div className="rounded-xl border border-rose-500/25 bg-rose-950/30 p-4 text-center text-xs text-rose-200">
                  {earthError}
                </div>
              )}

              {earthData && !earthLoading && (
                <div className="grid gap-5 lg:grid-cols-2">
                  {/* DSCOVR EPIC Full-Disc Earth */}
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        Foto Bumi Utuh — Satelit DSCOVR EPIC
                      </h3>
                      <p className="text-xs text-slate-400">
                        Dijepret langsung dari titik Lagrange L1 (~1,5 juta km
                        dari Bumi).
                      </p>
                    </div>

                    {activeEpic && activeEpic.imageUrl ? (
                      <>
                        <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-white/10 bg-black">
                          <Image
                            src={activeEpic.imageUrl}
                            alt={activeEpic.caption}
                            fill
                            unoptimized
                            sizes="(max-width: 1024px) 100vw, 420px"
                            className="object-contain"
                          />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 font-mono text-[11px] text-slate-300">
                          <span>{activeEpic.date} UTC</span>
                          {activeEpic.dscovrDistanceKm && (
                            <span className="text-emerald-300">
                              Jarak:{" "}
                              {activeEpic.dscovrDistanceKm.toLocaleString(
                                "id-ID"
                              )}{" "}
                              km
                            </span>
                          )}
                        </div>

                        {earthData.epicImages.length > 1 && (
                          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                            {earthData.epicImages.map((img, idx) => (
                              <button
                                key={img.identifier}
                                type="button"
                                onClick={() => setActiveEpicIdx(idx)}
                                className={`shrink-0 rounded-lg border px-2.5 py-1 font-mono text-[10px] transition ${
                                  idx === activeEpicIdx
                                    ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-100"
                                    : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
                                }`}
                              >
                                #{idx + 1} · {img.date.slice(11, 16)}
                              </button>
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      <p className="rounded-xl border border-white/10 p-4 text-xs text-slate-400">
                        Citra EPIC terbaru belum tersedia saat ini.
                      </p>
                    )}
                  </div>

                  {/* NASA EONET Active Natural Events */}
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        Kejadian Alam Aktif Global (NASA EONET)
                      </h3>
                      <p className="text-xs text-slate-400">
                        Pantauan satelit NASA terhadap letusan gunung api,
                        badai tropis, &amp; kebakaran hutan aktif.
                      </p>
                    </div>

                    <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
                      {earthData.eonetEvents.map((ev) => (
                        <div
                          key={ev.id}
                          className="rounded-xl border border-white/10 bg-white/[0.03] p-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-slate-100">
                              {ev.title}
                            </p>
                            {ev.categories[0] && (
                              <span className="shrink-0 rounded-full bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] text-amber-200">
                                {ev.categories[0]}
                              </span>
                            )}
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-slate-400">
                            <span>
                              {ev.latestDate ? ev.latestDate.slice(0, 10) : "-"}
                              {ev.coordinates
                                ? ` · ${ev.coordinates.lat}°, ${ev.coordinates.lon}°`
                                : ""}
                            </span>
                            {ev.magnitudeValue !== null && (
                              <span className="text-cyan-300">
                                {ev.magnitudeValue} {ev.magnitudeUnit ?? ""}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
