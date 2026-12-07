"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Compass, Search, X } from "lucide-react";
import {
  ALL_FOCUS_TARGETS,
  type FocusTargetId,
} from "@/features/cosmos-3d/data/solar-system";
import { useCosmosStore } from "@/features/cosmos-3d/store/useCosmosStore";

interface QuickSearchModalProps {
  open: boolean;
  onClose: () => void;
}

const CATEGORY_FILTERS = [
  { id: "all", label: "Semua" },
  { id: "kebumian", label: "Planet Kebumian" },
  { id: "gas", label: "Raksasa Gas" },
  { id: "es", label: "Raksasa Es" },
  { id: "lainnya", label: "Bintang, Bulan & Sabuk" },
] as const;

type CategoryFilterId = (typeof CATEGORY_FILTERS)[number]["id"];

export function QuickSearchModal({ open, onClose }: QuickSearchModalProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilterId>("all");
  const inputRef = useRef<HTMLInputElement>(null);

  const selectBody = useCosmosStore((s) => s.selectBody);
  const resetCameraOverview = useCosmosStore((s) => s.resetCameraOverview);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);
    return () => window.clearTimeout(timer);
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_FOCUS_TARGETS.filter((item) => {
      const catLower = item.category.toLowerCase();
      if (category === "kebumian" && !catLower.includes("kebumian")) {
        return false;
      }
      if (category === "gas" && !catLower.includes("gas")) {
        return false;
      }
      if (category === "es" && !catLower.includes("es")) {
        return false;
      }
      if (
        category === "lainnya" &&
        (catLower.includes("kebumian") ||
          catLower.includes("gas") ||
          catLower.includes("es"))
      ) {
        return false;
      }

      if (!q) return true;
      return (
        item.nameId.toLowerCase().includes(q) ||
        item.nameEn.toLowerCase().includes(q) ||
        catLower.includes(q) ||
        item.tagline.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  if (!open) return null;

  const handleSelect = (id: FocusTargetId) => {
    selectBody(id);
    setQuery("");
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cari Objek Antariksa"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/75 px-4 pt-16 backdrop-blur-md sm:pt-24"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/15 bg-[#040a1a]/95 shadow-2xl"
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-cyan-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && filtered[0]) {
                handleSelect(filtered[0].id);
              }
            }}
            placeholder="Cari planet, Matahari, Bulan, atau Sabuk Asteroid..."
            className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pencarian"
            className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-white/5 px-4 py-2.5">
          {CATEGORY_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setCategory(f.id)}
              className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                category === f.id
                  ? "bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40"
                  : "bg-white/5 text-slate-400 hover:text-white"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto p-2">
          <button
            type="button"
            onClick={() => {
              resetCameraOverview();
              onClose();
            }}
            className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition hover:bg-white/[0.06]"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-300">
                <Compass className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-semibold text-white">
                  Ringkasan Tata Surya (Overview)
                </p>
                <p className="text-[11px] text-slate-400">
                  Tampilan lebar seluruh orbit planet &amp; Sabuk Asteroid
                </p>
              </div>
            </div>
            <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
          </button>

          {filtered.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              Objek antariksa tidak ditemukan untuk &ldquo;{query}&rdquo;.
            </p>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition hover:bg-white/[0.06]"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full shadow-sm"
                    style={{
                      backgroundColor: item.accentColor,
                      boxShadow: `0 0 10px ${item.accentColor}88`,
                    }}
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white">
                        {item.nameId}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500">
                        {item.nameEn}
                      </span>
                    </div>
                    <p className="line-clamp-1 text-[11px] text-slate-400">
                      {item.category} &middot; {item.tagline}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              </button>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/5 bg-slate-950/60 px-4 py-2 font-mono text-[10px] text-slate-500">
          <span>Enter untuk terbang ke hasil teratas</span>
          <span>Esc tutup &middot; ←/→ ganti objek &middot; H sembunyikan HUD</span>
        </div>
      </div>
    </div>
  );
}
