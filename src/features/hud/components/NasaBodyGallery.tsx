"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ExternalLink, ImageIcon, RefreshCw, X } from "lucide-react";
import { fetchNasaMedia } from "@/features/nasa/client";
import type { NasaMediaItem } from "@/features/nasa/types";

const galleryCache = new Map<string, NasaMediaItem[]>();

interface NasaBodyGalleryProps {
  query: string;
  bodyName: string;
}

export function NasaBodyGallery({ query, bodyName }: NasaBodyGalleryProps) {
  const [items, setItems] = useState<NasaMediaItem[]>(
    () => galleryCache.get(query) ?? []
  );
  const [loading, setLoading] = useState(() => !galleryCache.has(query));
  const [error, setError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<NasaMediaItem | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (galleryCache.has(query) && reloadTick === 0) {
      return;
    }

    const controller = new AbortController();

    fetchNasaMedia({
      query,
      mediaType: "image",
      page: 1,
      signal: controller.signal,
    })
      .then((res) => {
        const withPreview = res.items
          .filter((item) => Boolean(item.previewUrl))
          .slice(0, 8);
        galleryCache.set(query, withPreview);
        setItems(withPreview);
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(
          err instanceof Error ? err.message : "Gagal memuat galeri arsip NASA."
        );
        setLoading(false);
      });

    return () => controller.abort();
  }, [query, reloadTick]);

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    setReloadTick((t) => t + 1);
  };

  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-2">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-24 animate-pulse rounded-xl border border-white/5 bg-white/[0.04]"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-500/25 bg-rose-950/30 p-4 text-center">
        <p className="text-xs text-rose-200">{error}</p>
        <button
          type="button"
          onClick={handleRetry}
          className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-900/40 px-3 py-1.5 text-[11px] font-medium text-rose-100 transition hover:bg-rose-900/60"
        >
          <RefreshCw className="h-3 w-3" />
          Coba Lagi
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/[0.02] p-6 text-center text-xs text-slate-400">
        <ImageIcon className="mx-auto mb-2 h-5 w-5 text-slate-500" />
        Belum ada foto arsip NASA untuk {bodyName}.
      </div>
    );
  }

  return (
    <>
      <div className="space-y-2.5">
        <p className="text-[11px] text-slate-400">
          Foto misi resmi dari{" "}
          <span className="font-mono text-cyan-300">images-api.nasa.gov</span>{" "}
          untuk {bodyName}. Klik foto untuk detail.
        </p>

        <div className="grid grid-cols-2 gap-2">
          {items.map((item) => (
            <button
              key={item.nasaId}
              type="button"
              onClick={() => setSelectedItem(item)}
              className="group relative h-24 overflow-hidden rounded-xl border border-white/10 bg-slate-900 text-left transition hover:border-cyan-400/50"
            >
              {item.previewUrl && (
                <Image
                  src={item.previewUrl}
                  alt={item.title}
                  fill
                  unoptimized
                  sizes="160px"
                  className="object-cover transition duration-300 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-transparent p-1.5">
                <p className="line-clamp-1 text-[10px] font-medium text-slate-100">
                  {item.title}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.title}
          onClick={() => setSelectedItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#030712] shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              aria-label="Tutup lightbox foto"
              className="absolute top-3 right-3 z-10 rounded-full border border-white/20 bg-slate-950/80 p-1.5 text-slate-200 backdrop-blur transition hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {selectedItem.previewUrl && (
              <div className="relative aspect-video w-full bg-black">
                <Image
                  src={selectedItem.previewUrl}
                  alt={selectedItem.title}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 672px"
                  className="object-contain"
                />
              </div>
            )}

            <div className="space-y-2.5 p-5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-cyan-300">
                <span>ID: {selectedItem.nasaId}</span>
                {selectedItem.center && (
                  <span>&middot; NASA {selectedItem.center}</span>
                )}
                {selectedItem.dateCreated && (
                  <span>&middot; {selectedItem.dateCreated.slice(0, 10)}</span>
                )}
              </div>

              <h3 className="text-base font-bold text-white">
                {selectedItem.title}
              </h3>

              {selectedItem.description && (
                <p className="text-xs leading-relaxed text-slate-300">
                  {selectedItem.description}
                </p>
              )}

              <div className="pt-2">
                <a
                  href={`https://images.nasa.gov/details/${encodeURIComponent(selectedItem.nasaId)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/35 bg-cyan-950/50 px-3 py-1.5 text-xs font-medium text-cyan-200 transition hover:bg-cyan-900/60"
                >
                  Buka Arsip Lengkap NASA
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
