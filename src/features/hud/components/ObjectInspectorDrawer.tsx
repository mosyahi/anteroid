"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  EXTRAGALACTIC_OBJECTS,
  getDeepObjectById,
  getDeepSpacecraftById,
  MILKY_WAY_OBJECTS,
} from "@/features/cosmos-3d/data/deep-universe";
import {
  ALL_FOCUS_TARGETS,
  getFocusTargetInfo,
} from "@/features/cosmos-3d/data/solar-system";
import {
  useCosmosStore,
  type InspectorTabId,
} from "@/features/cosmos-3d/store/useCosmosStore";
import { EarthRadarPanel } from "./EarthRadarPanel";
import { NasaBodyGallery } from "./NasaBodyGallery";
import { PlanetSimulator } from "./PlanetSimulator";
import { SolarWeatherPanel } from "./SolarWeatherPanel";

const EARTH_DIAMETER_KM = 12_742;

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.06] py-2 text-xs">
      <dt className="text-zinc-500">{label}</dt>
      <dd className="text-right font-mono text-[11px] tabular-nums text-zinc-100">
        {value}
      </dd>
    </div>
  );
}

export function ObjectInspectorDrawer() {
  const hudVisible = useCosmosStore((s) => s.hudVisible);
  const cosmicScale = useCosmosStore((s) => s.cosmicScale);
  const selectedBodyId = useCosmosStore((s) => s.selectedBodyId);
  const selectedSpacecraftId = useCosmosStore((s) => s.selectedSpacecraftId);
  const selectedDeepObjectId = useCosmosStore((s) => s.selectedDeepObjectId);
  const activeTab = useCosmosStore((s) => s.inspectorTab);

  const setActiveTab = useCosmosStore((s) => s.setInspectorTab);
  const selectBody = useCosmosStore((s) => s.selectBody);
  const selectDeepObject = useCosmosStore((s) => s.selectDeepObject);
  const setCosmicScale = useCosmosStore((s) => s.setCosmicScale);
  const resetCameraOverview = useCosmosStore((s) => s.resetCameraOverview);

  if (!hudVisible) return null;

  // 1. Inspector untuk Wahana Antariksa Live (JWST, Parker, Juno, Voyager 1/2)
  if (cosmicScale === "solar" && selectedSpacecraftId) {
    const sc = getDeepSpacecraftById(selectedSpacecraftId);
    if (!sc) return null;

    const lightHours = ((sc.distanceAuRef * 149_597_870.7) / 299_792.458) / 3600;
    const distanceLightText =
      lightHours >= 1
        ? `${lightHours.toFixed(1)} jam cahaya`
        : `${(lightHours * 60).toFixed(1)} menit cahaya`;

    return (
      <aside className="pointer-events-auto fixed top-12 right-0 bottom-12 z-20 flex w-full max-w-[360px] flex-col border-l border-white/[0.09] bg-[#07080b]/90 backdrop-blur-xl">
        <div className="border-b border-white/[0.08] p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] tracking-[0.16em] text-amber-200/80 uppercase">
                Wahana Antariksa Live &middot; {sc.agency}
              </p>
              <h2 className="mt-1 text-lg font-semibold text-white">
                {sc.nameId}
              </h2>
              <p className="mt-0.5 text-xs text-zinc-400">{sc.tagline}</p>
            </div>
            <button
              type="button"
              onClick={resetCameraOverview}
              aria-label="Tutup panel"
              className="p-1 text-zinc-500 transition hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex gap-4 border-t border-white/[0.06] pt-2.5 text-xs">
            {(
              [
                { id: "facts", label: "Telemetri" },
                { id: "gallery", label: "Arsip NASA" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`pb-1 transition ${
                  activeTab === tab.id || (activeTab !== "gallery" && tab.id === "facts")
                    ? "border-b border-white font-medium text-white"
                    : "text-zinc-500 hover:text-zinc-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === "gallery" ? (
            <NasaBodyGallery
              key={sc.nasaQuery}
              query={sc.nasaQuery}
              bodyName={sc.nameId}
            />
          ) : (
            <div className="space-y-4">
              <p className="text-xs leading-relaxed text-zinc-300">
                {sc.description}
              </p>

              <dl>
                <MetricRow label="Status Misi" value={sc.status} />
                <MetricRow label="Posisi Saat Ini" value={sc.locationSummary} />
                <MetricRow
                  label="Jarak Heliosentris"
                  value={`${sc.distanceAuRef.toLocaleString("id-ID")} AU`}
                />
                <MetricRow label="Waktu Sinyal Radio" value={distanceLightText} />
                <MetricRow
                  label="Kecepatan Orbit"
                  value={`${sc.speedKms.toLocaleString("id-ID")} km/dtk`}
                />
                <MetricRow
                  label="Tahun Peluncuran"
                  value={String(sc.launchYear)}
                />
              </dl>
            </div>
          )}
        </div>
      </aside>
    );
  }

  // 2. Inspector untuk Objek Bima Sakti & Antar-Galaksi
  if (cosmicScale !== "solar" && selectedDeepObjectId) {
    const obj = getDeepObjectById(selectedDeepObjectId);
    if (!obj) return null;

    const scaleList =
      cosmicScale === "milky-way" ? MILKY_WAY_OBJECTS : EXTRAGALACTIC_OBJECTS;
    const idx = scaleList.findIndex((item) => item.id === obj.id);

    const stepDeep = (delta: number) => {
      const next = (idx + delta + scaleList.length) % scaleList.length;
      selectDeepObject(scaleList[next].id);
    };

    return (
      <aside className="pointer-events-auto fixed top-12 right-0 bottom-12 z-20 flex w-full max-w-[360px] flex-col border-l border-white/[0.09] bg-[#07080b]/90 backdrop-blur-xl">
        <div className="border-b border-white/[0.08] p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] tracking-[0.14em] text-zinc-400 uppercase">
                {obj.category}
              </p>
              <h2 className="mt-1 text-lg font-semibold text-white">
                {obj.nameId}
              </h2>
              <p className="font-mono text-[11px] text-zinc-500">{obj.nameEn}</p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => stepDeep(-1)}
                aria-label="Objek sebelumnya"
                className="p-1 text-zinc-500 hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => stepDeep(1)}
                aria-label="Objek berikutnya"
                className="p-1 text-zinc-500 hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={resetCameraOverview}
                aria-label="Tutup panel"
                className="p-1 text-zinc-500 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-3 flex gap-4 border-t border-white/[0.06] pt-2.5 text-xs">
            {(
              [
                { id: "facts", label: "Ringkasan" },
                { id: "gallery", label: "Foto Hubble / JWST" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`pb-1 transition ${
                  activeTab === tab.id || (activeTab !== "gallery" && tab.id === "facts")
                    ? "border-b border-white font-medium text-white"
                    : "text-zinc-500 hover:text-zinc-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === "gallery" ? (
            <NasaBodyGallery
              key={obj.nasaQuery}
              query={obj.nasaQuery}
              bodyName={obj.nameId}
            />
          ) : (
            <div className="space-y-4">
              <p className="text-xs leading-relaxed text-zinc-300">
                {obj.description}
              </p>

              <dl>
                <MetricRow label="Jarak" value={obj.distanceLabel} />
                <MetricRow label="Skala / Diameter" value={obj.diameterLabel} />
                <MetricRow label="Massa / Populasi" value={obj.massOrStarsLabel} />
              </dl>

              {obj.canEnterScale && (
                <button
                  type="button"
                  onClick={() => setCosmicScale(obj.canEnterScale!)}
                  className="inline-flex w-full items-center justify-center gap-2 border border-white/25 bg-white/[0.08] px-3 py-2 text-xs font-medium text-white transition hover:bg-white/[0.15]"
                >
                  <span>
                    {obj.canEnterScale === "solar"
                      ? "Masuk ke Skala Tata Surya 3D"
                      : "Masuk ke Galaksi Bima Sakti 3D"}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </aside>
    );
  }

  // 3. Inspector untuk Planet / Matahari / Bulan / Sabuk Asteroid
  if (!selectedBodyId) return null;

  const target = getFocusTargetInfo(selectedBodyId);
  const isEarth = selectedBodyId === "earth";
  const isSun = selectedBodyId === "sun";
  const currentIdx = ALL_FOCUS_TARGETS.findIndex(
    (item) => item.id === selectedBodyId
  );

  const stepTarget = (delta: number) => {
    const nextIdx =
      (currentIdx + delta + ALL_FOCUS_TARGETS.length) %
      ALL_FOCUS_TARGETS.length;
    selectBody(ALL_FOCUS_TARGETS[nextIdx].id);
  };

  const sizeVsEarth = target.facts.diameterKm / EARTH_DIAMETER_KM;
  const sizeRatioText =
    target.id === "earth"
      ? "1,00× (Acuan Bumi)"
      : `${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(sizeVsEarth)}× Bumi`;

  const tabs: Array<{ id: InspectorTabId; label: string }> = isEarth
    ? [
        { id: "facts", label: "Data" },
        { id: "radar", label: "Orbit & Radar" },
        { id: "simulator", label: "Simulasi" },
        { id: "gallery", label: "NASA" },
      ]
    : isSun
      ? [
          { id: "facts", label: "Data" },
          { id: "weather", label: "Cuaca Surya" },
          { id: "simulator", label: "Simulasi" },
          { id: "gallery", label: "NASA" },
        ]
      : [
          { id: "facts", label: "Data" },
          { id: "simulator", label: "Simulasi" },
          { id: "gallery", label: "Arsip NASA" },
        ];

  return (
    <aside
      aria-label={`Inspeksi ${target.nameId}`}
      className="pointer-events-auto fixed top-12 right-0 bottom-12 z-20 flex w-full max-w-[360px] flex-col border-l border-white/[0.09] bg-[#07080b]/90 backdrop-blur-xl"
    >
      {/* Header */}
      <div className="border-b border-white/[0.08] p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-mono text-[10px] tracking-[0.14em] text-zinc-400 uppercase">
              {target.category}
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <h2 className="truncate text-lg font-semibold text-white">
                {target.nameId}
              </h2>
              <span className="font-mono text-[11px] text-zinc-500">
                {target.nameEn}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-zinc-400">{target.tagline}</p>
          </div>

          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              onClick={() => stepTarget(-1)}
              aria-label="Objek sebelumnya"
              className="p-1 text-zinc-500 transition hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => stepTarget(1)}
              aria-label="Objek berikutnya"
              className="p-1 text-zinc-500 transition hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={resetCameraOverview}
              aria-label="Tutup panel"
              className="p-1 text-zinc-500 transition hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Flat Architectural Tabs */}
        <div className="mt-3 flex items-center gap-4 border-t border-white/[0.06] pt-2.5 text-xs">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`pb-1 transition ${
                  active
                    ? "border-b border-white font-medium text-white"
                    : "text-zinc-500 hover:text-zinc-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === "facts" && (
          <div className="space-y-4">
            <p className="text-xs leading-relaxed text-zinc-300">
              {target.description}
            </p>

            <dl>
              <MetricRow
                label="Diameter"
                value={`${target.facts.diameterKm.toLocaleString("id-ID")} km`}
              />
              <MetricRow label="Skala vs Bumi" value={sizeRatioText} />
              <MetricRow
                label="Jarak ke Matahari"
                value={
                  target.facts.distanceFromSunAu > 0
                    ? `${target.facts.distanceFromSunAu} AU (${target.facts.distanceFromSunMillionKm.toLocaleString("id-ID")} jt km)`
                    : "Pusat Tata Surya"
                }
              />
              <MetricRow
                label="Gravitasi Permukaan"
                value={`${target.facts.surfaceGravityMs2} m/s²`}
              />
              <MetricRow label="Suhu Rata-rata" value={target.facts.meanTempC} />
              <MetricRow
                label="Periode Rotasi"
                value={target.facts.dayLengthText}
              />
              <MetricRow
                label="Periode Orbit"
                value={target.facts.yearLengthText}
              />
              <MetricRow
                label="Satelit Alami"
                value={String(target.facts.moonsCount)}
              />
            </dl>
          </div>
        )}

        {activeTab === "radar" && isEarth && <EarthRadarPanel />}

        {activeTab === "weather" && isSun && <SolarWeatherPanel />}

        {activeTab === "simulator" && <PlanetSimulator target={target} />}

        {activeTab === "gallery" && (
          <NasaBodyGallery
            key={target.nasaQuery}
            query={target.nasaQuery}
            bodyName={target.nameId}
          />
        )}
      </div>
    </aside>
  );
}
