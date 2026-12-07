"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import {
  ALL_DEEP_OBJECTS,
  DEEP_SPACECRAFT,
  type DeepSpacecraftId,
} from "@/features/cosmos-3d/data/deep-universe";
import {
  ALL_FOCUS_TARGETS,
  type FocusTargetId,
} from "@/features/cosmos-3d/data/solar-system";
import { useCosmosStore } from "@/features/cosmos-3d/store/useCosmosStore";

interface QuickSearchModalProps {
  open: boolean;
  onClose: () => void;
}

type SearchEntry =
  | {
      kind: "solar";
      id: FocusTargetId;
      nameId: string;
      subtitle: string;
      scopeLabel: string;
      searchText: string;
    }
  | {
      kind: "spacecraft";
      id: DeepSpacecraftId;
      nameId: string;
      subtitle: string;
      scopeLabel: string;
      searchText: string;
    }
  | {
      kind: "deep";
      id: string;
      scale: "milky-way" | "universe";
      nameId: string;
      subtitle: string;
      scopeLabel: string;
      searchText: string;
    };

export function QuickSearchModal({ open, onClose }: QuickSearchModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const selectBody = useCosmosStore((s) => s.selectBody);
  const selectSpacecraft = useCosmosStore((s) => s.selectSpacecraft);
  const setCosmicScale = useCosmosStore((s) => s.setCosmicScale);
  const selectDeepObject = useCosmosStore((s) => s.selectDeepObject);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(timer);
  }, [open]);

  const allEntries = useMemo<SearchEntry[]>(() => {
    const solar: SearchEntry[] = ALL_FOCUS_TARGETS.map((item) => ({
      kind: "solar",
      id: item.id,
      nameId: item.nameId,
      subtitle: `${item.category} · ${item.tagline}`,
      scopeLabel: "Tata Surya",
      searchText: `${item.nameId} ${item.nameEn} ${item.category} ${item.tagline}`.toLowerCase(),
    }));

    const craft: SearchEntry[] = DEEP_SPACECRAFT.map((sc) => ({
      kind: "spacecraft",
      id: sc.id,
      nameId: sc.nameId,
      subtitle: `${sc.agency} · ${sc.locationSummary}`,
      scopeLabel: "Wahana Live",
      searchText: `${sc.nameId} ${sc.shortName} ${sc.agency} ${sc.tagline}`.toLowerCase(),
    }));

    const deep: SearchEntry[] = ALL_DEEP_OBJECTS.map((obj) => ({
      kind: "deep",
      id: obj.id,
      scale: obj.scale,
      nameId: obj.nameId,
      subtitle: `${obj.category} · ${obj.distanceLabel}`,
      scopeLabel: obj.scale === "milky-way" ? "Bima Sakti" : "Antar-Galaksi",
      searchText: `${obj.nameId} ${obj.nameEn} ${obj.category} ${obj.tagline}`.toLowerCase(),
    }));

    return [...solar, ...craft, ...deep];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allEntries;
    return allEntries.filter((entry) => entry.searchText.includes(q));
  }, [allEntries, query]);

  if (!open) return null;

  const activate = (entry: SearchEntry) => {
    if (entry.kind === "solar") {
      selectBody(entry.id);
    } else if (entry.kind === "spacecraft") {
      selectSpacecraft(entry.id);
    } else {
      setCosmicScale(entry.scale);
      selectDeepObject(entry.id);
    }
    setQuery("");
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cari Objek Alam Semesta"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-16 backdrop-blur-sm sm:pt-24"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl border border-white/15 bg-[#08090c] shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && filtered[0]) {
                activate(filtered[0]);
              }
            }}
            placeholder="Cari planet, JWST, Voyager, Andromeda, Lubang Hitam M87*..."
            className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pencarian"
            className="p-1 text-zinc-500 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-white/[0.05]">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-xs text-zinc-500">
              Objek tidak ditemukan untuk &ldquo;{query}&rdquo;.
            </p>
          ) : (
            filtered.map((entry) => (
              <button
                key={`${entry.kind}-${entry.id}`}
                type="button"
                onClick={() => activate(entry)}
                className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition hover:bg-white/[0.05]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-xs font-medium text-zinc-100">
                      {entry.nameId}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-zinc-500">
                      {entry.scopeLabel}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-zinc-400">
                    {entry.subtitle}
                  </p>
                </div>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-zinc-600" />
              </button>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/10 bg-[#050608] px-4 py-2 font-mono text-[10px] text-zinc-500">
          <span>Enter untuk menuju objek</span>
          <span>Esc tutup &middot; F jelajah bebas &middot; H sembunyikan panel</span>
        </div>
      </div>
    </div>
  );
}
