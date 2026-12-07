"use client";

import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Images,
  Info,
  Radar,
  Sliders,
  X,
} from "lucide-react";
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

export function ObjectInspectorDrawer() {
  const hudVisible = useCosmosStore((s) => s.hudVisible);
  const selectedBodyId = useCosmosStore((s) => s.selectedBodyId);
  const activeTab = useCosmosStore((s) => s.inspectorTab);
  const setActiveTab = useCosmosStore((s) => s.setInspectorTab);
  const selectBody = useCosmosStore((s) => s.selectBody);
  const resetCameraOverview = useCosmosStore((s) => s.resetCameraOverview);

  if (!hudVisible || !selectedBodyId) return null;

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
      : `${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(sizeVsEarth)}× diameter Bumi`;

  const tabs: Array<{
    id: InspectorTabId;
    label: string;
    icon: typeof Info;
  }> = isEarth
    ? [
        { id: "facts", label: "Fakta", icon: Info },
        { id: "radar", label: "Radar", icon: Radar },
        { id: "simulator", label: "Simulasi", icon: Sliders },
        { id: "gallery", label: "NASA", icon: Images },
      ]
    : isSun
      ? [
          { id: "facts", label: "Fakta", icon: Info },
          { id: "weather", label: "Surya", icon: Flame },
          { id: "simulator", label: "Simulasi", icon: Sliders },
          { id: "gallery", label: "NASA", icon: Images },
        ]
      : [
          { id: "facts", label: "Fakta", icon: Info },
          { id: "simulator", label: "Simulasi", icon: Sliders },
          { id: "gallery", label: "Arsip NASA", icon: Images },
        ];

  return (
    <aside
      aria-label={`Inspeksi ${target.nameId}`}
      className="pointer-events-auto absolute top-20 right-3.5 bottom-36 z-20 flex w-[calc(100vw-1.75rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-950/85 shadow-2xl backdrop-blur-xl sm:top-24 sm:right-5 sm:bottom-36"
    >
      {/* Header */}
      <div className="border-b border-white/10 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span
              className="inline-block rounded-full px-2 py-0.5 font-mono text-[10px] font-medium uppercase"
              style={{
                backgroundColor: `${target.accentColor}24`,
                color: target.accentColor,
              }}
            >
              {target.category}
            </span>
            <div className="mt-1.5 flex items-baseline gap-2">
              <h2 className="truncate text-xl font-bold text-white">
                {target.nameId}
              </h2>
              <span className="font-mono text-xs text-slate-500">
                {target.nameEn}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">{target.tagline}</p>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => stepTarget(-1)}
              aria-label="Objek sebelumnya"
              title="Objek sebelumnya (←)"
              className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 transition hover:text-white"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => stepTarget(1)}
              aria-label="Objek berikutnya"
              title="Objek berikutnya (→)"
              className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 transition hover:text-white"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={resetCameraOverview}
              aria-label="Tutup panel & kembali ke Overview"
              title="Tutup (Esc)"
              className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 transition hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div
          className={`mt-3.5 grid gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1 ${
            isEarth || isSun ? "grid-cols-4" : "grid-cols-3"
          }`}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-cyan-500/20 text-cyan-100 ring-1 ring-cyan-400/40"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Tab Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === "facts" && (
          <div className="space-y-4">
            <p className="text-xs leading-relaxed text-slate-300">
              {target.description}
            </p>

            {/* Size Comparison Bar */}
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Skala vs Bumi</span>
                <span className="font-mono font-medium text-cyan-200">
                  {sizeRatioText}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, Math.max(4, Math.log10(sizeVsEarth * 10 + 1) * 45))}%`,
                    backgroundColor: target.accentColor,
                  }}
                />
              </div>
            </div>

            {/* Scientific Telemetry Grid */}
            <dl className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="rounded-xl border border-white/5 bg-white/[0.03] p-2.5">
                <dt className="text-slate-500">Diameter</dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-100">
                  {target.facts.diameterKm.toLocaleString("id-ID")} km
                </dd>
              </div>
              <div className="rounded-xl border border-white/5 bg-white/[0.03] p-2.5">
                <dt className="text-slate-500">Jarak ke Matahari</dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-100">
                  {target.facts.distanceFromSunAu > 0
                    ? `${target.facts.distanceFromSunAu} AU (${target.facts.distanceFromSunMillionKm.toLocaleString("id-ID")} jt km)`
                    : "Pusat Tata Surya"}
                </dd>
              </div>
              <div className="rounded-xl border border-white/5 bg-white/[0.03] p-2.5">
                <dt className="text-slate-500">Gravitasi</dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-100">
                  {target.facts.surfaceGravityMs2} m/s²
                </dd>
              </div>
              <div className="rounded-xl border border-white/5 bg-white/[0.03] p-2.5">
                <dt className="text-slate-500">Suhu Rata-rata</dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-100">
                  {target.facts.meanTempC}
                </dd>
              </div>
              <div className="rounded-xl border border-white/5 bg-white/[0.03] p-2.5">
                <dt className="text-slate-500">Panjang 1 Hari</dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-100">
                  {target.facts.dayLengthText}
                </dd>
              </div>
              <div className="rounded-xl border border-white/5 bg-white/[0.03] p-2.5">
                <dt className="text-slate-500">Panjang 1 Tahun</dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-100">
                  {target.facts.yearLengthText}
                </dd>
              </div>
              <div className="col-span-2 flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2">
                <dt className="text-slate-500">Satelit Alami Terkonfirmasi</dt>
                <dd className="font-mono font-semibold text-cyan-200">
                  {target.facts.moonsCount}
                </dd>
              </div>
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
