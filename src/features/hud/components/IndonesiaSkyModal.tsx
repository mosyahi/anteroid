"use client";

import * as Astronomy from "astronomy-engine";
import { useMemo } from "react";
import { Calendar, Moon, Sparkles, Star, X } from "lucide-react";
import { useCosmosStore } from "@/features/cosmos-3d/store/useCosmosStore";

interface IndonesiaSkyModalProps {
  open: boolean;
  onClose: () => void;
}

interface MeteorShowerInfo {
  name: string;
  peakMonth: number; // 1-12
  peakDay: number;
  windowLabel: string;
  zhr: number;
  constellation: string;
  indonesiaTip: string;
}

const METEOR_SHOWERS: readonly MeteorShowerInfo[] = [
  {
    name: "Quadrantids",
    peakMonth: 1,
    peakDay: 4,
    windowLabel: "3–4 Januari",
    zhr: 110,
    constellation: "Boötes (Utara–Timur Laut)",
    indonesiaTip: "Terbaik diamati pukul 03.00–05.00 WIB di ufuk timur laut.",
  },
  {
    name: "Lyrids",
    peakMonth: 4,
    peakDay: 22,
    windowLabel: "22–23 April",
    zhr: 18,
    constellation: "Lyra (Timur Laut)",
    indonesiaTip: "Cerah & cepat, mulai tampak setelah tengah malam WIB.",
  },
  {
    name: "Eta Aquariids",
    peakMonth: 5,
    peakDay: 6,
    windowLabel: "5–6 Mei",
    zhr: 50,
    constellation: "Aquarius (Timur)",
    indonesiaTip:
      "Salah satu hujan meteor terbaik di langit khatulistiwa Indonesia! Berasal dari debu Komet Halley.",
  },
  {
    name: "Perseids",
    peakMonth: 8,
    peakDay: 13,
    windowLabel: "12–13 Agustus",
    zhr: 100,
    constellation: "Perseus (Utara–Timur Laut)",
    indonesiaTip:
      "Populer di musim kemarau Indonesia (langit cerah); puncak dini hari.",
  },
  {
    name: "Orionids",
    peakMonth: 10,
    peakDay: 21,
    windowLabel: "21–22 Oktober",
    zhr: 20,
    constellation: "Orion (Timur–Tinggi)",
    indonesiaTip: "Sangat mudah dikenali di dekat rasi Waluku (Orion).",
  },
  {
    name: "Leonids",
    peakMonth: 11,
    peakDay: 17,
    windowLabel: "17–18 November",
    zhr: 15,
    constellation: "Leo (Timur)",
    indonesiaTip: "Meteor melaju super cepat (71 km/dtk) menjelang fajar.",
  },
  {
    name: "Geminids",
    peakMonth: 12,
    peakDay: 14,
    windowLabel: "13–14 Desember",
    zhr: 120,
    constellation: "Gemini (Timur Laut–Zenit)",
    indonesiaTip:
      "Raja hujan meteor tahunan! Sangat jelas terlihat dari seluruh Indonesia mulai pukul 21.00 WIB.",
  },
];

function getMoonPhaseNameId(phaseDeg: number): string {
  if (phaseDeg < 12 || phaseDeg >= 348) return "Bulan Baru (New Moon)";
  if (phaseDeg < 78) return "Sabit Awal (Waxing Crescent)";
  if (phaseDeg < 102) return "Kuartal Pertama (First Quarter)";
  if (phaseDeg < 168) return "Cembung Awal (Waxing Gibbous)";
  if (phaseDeg < 192) return "Bulan Purnama (Full Moon)";
  if (phaseDeg < 258) return "Cembung Akhir (Waning Gibbous)";
  if (phaseDeg < 282) return "Kuartal Akhir (Last Quarter)";
  return "Sabit Akhir (Waning Crescent)";
}

const QUARTER_LABELS: Record<number, string> = {
  0: "Bulan Baru",
  1: "Kuartal Pertama",
  2: "Bulan Purnama",
  3: "Kuartal Akhir",
};

function formatDateWib(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

/**
 * Ilustrasi SVG fase Bulan presisi berdasarkan sudut fase 0..360°.
 */
function MoonPhaseGraphic({ phaseDeg }: { phaseDeg: number }) {
  const rad = (phaseDeg * Math.PI) / 180;
  const r = 42;
  const cx = 50;
  const cy = 50;
  const isWaxing = phaseDeg <= 180;
  const rx = Math.abs(Math.cos(rad)) * r;
  const outerSweep = isWaxing ? 1 : 0;
  const innerSweep =
    phaseDeg < 90 || (phaseDeg >= 180 && phaseDeg < 270) ? 0 : 1;

  const litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${outerSweep} ${cx} ${cy + r} A ${rx} ${r} 0 0 ${innerSweep} ${cx} ${cy - r} Z`;

  return (
    <svg
      viewBox="0 0 100 100"
      className="h-24 w-24 shrink-0 drop-shadow-[0_0_20px_rgba(226,232,240,0.28)]"
      aria-label={`Ilustrasi fase bulan ${Math.round(phaseDeg)} derajat`}
    >
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="#0f172a"
        stroke="#334155"
        strokeWidth="1.5"
      />
      <path d={litPath} fill="#f8fafc" />
    </svg>
  );
}

export function IndonesiaSkyModal({ open, onClose }: IndonesiaSkyModalProps) {
  const simulationTimeMs = useCosmosStore((s) => s.simulationTimeMs);

  const skyData = useMemo(() => {
    const refDate = new Date(simulationTimeMs);
    const phaseDeg = Astronomy.MoonPhase(refDate);
    const illum = Astronomy.Illumination(Astronomy.Body.Moon, refDate);
    const lunarAgeDays = (phaseDeg / 360) * 29.53;

    // 4 fase utama Bulan berikutnya
    const upcomingQuarters: Array<{ label: string; date: Date; quarter: number }> =
      [];
    let q = Astronomy.SearchMoonQuarter(refDate);
    for (let i = 0; i < 4; i++) {
      upcomingQuarters.push({
        label: QUARTER_LABELS[q.quarter] ?? "Fase Bulan",
        date: q.time.date,
        quarter: q.quarter,
      });
      q = Astronomy.NextMoonQuarter(q);
    }

    const nextLunarEclipse = Astronomy.SearchLunarEclipse(refDate);
    const nextSolarEclipse = Astronomy.SearchGlobalSolarEclipse(refDate);

    const currentMonth = refDate.getMonth() + 1;
    const showersSorted = [...METEOR_SHOWERS].sort((a, b) => {
      const da = (a.peakMonth - currentMonth + 12) % 12;
      const db = (b.peakMonth - currentMonth + 12) % 12;
      return da - db;
    });

    return {
      refDate,
      phaseDeg,
      phaseName: getMoonPhaseNameId(phaseDeg),
      illuminationPct: Math.round(illum.phase_fraction * 1000) / 10,
      lunarAgeDays: Math.round(lunarAgeDays * 10) / 10,
      upcomingQuarters,
      nextLunarEclipse,
      nextSolarEclipse,
      currentMonth,
      showersSorted,
    };
  }, [simulationTimeMs]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pemandu Langit Malam Indonesia"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-md sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#030712] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
              <Moon className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-white">
                Pemandu Langit Malam Indonesia
              </h2>
              <p className="font-mono text-[11px] text-slate-400">
                Perhitungan astronomi real-time WIB ({formatDateWib(skyData.refDate)})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Pemandu Langit Malam"
            className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 transition hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Fase Bulan Malam Ini */}
          <section className="rounded-2xl border border-indigo-400/25 bg-gradient-to-br from-indigo-950/35 via-slate-950/80 to-slate-950 p-4">
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <MoonPhaseGraphic phaseDeg={skyData.phaseDeg} />

              <div className="flex-1 space-y-2 text-center sm:text-left">
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/20 px-2.5 py-0.5 font-mono text-[10px] font-medium text-indigo-200 uppercase">
                  Fase Bulan Saat Ini
                </span>
                <h3 className="text-lg font-bold text-white">
                  {skyData.phaseName}
                </h3>
                <div className="flex flex-wrap justify-center gap-3 font-mono text-xs text-slate-300 sm:justify-start">
                  <span>
                    Iluminasi:{" "}
                    <strong className="text-cyan-300">
                      {skyData.illuminationPct}%
                    </strong>
                  </span>
                  <span>
                    Usia Bulan:{" "}
                    <strong className="text-indigo-200">
                      {skyData.lunarAgeDays} hari
                    </strong>
                  </span>
                  <span>
                    Sudut Fase:{" "}
                    <strong className="text-slate-100">
                      {Math.round(skyData.phaseDeg)}°
                    </strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {skyData.upcomingQuarters.map((q) => (
                <div
                  key={`${q.quarter}-${q.date.getTime()}`}
                  className="rounded-xl border border-white/10 bg-slate-950/70 p-2.5"
                >
                  <p className="text-[11px] font-semibold text-slate-100">
                    {q.label}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-cyan-300/90">
                    {formatDateWib(q.date)} WIB
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Gerhana Terdekat */}
          <section className="space-y-2.5">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-amber-200 uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Gerhana Berikutnya (Global)
            </h3>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <p className="text-[11px] text-slate-400">Gerhana Bulan</p>
                <p className="mt-0.5 text-sm font-bold text-white capitalize">
                  Gerhana Bulan {skyData.nextLunarEclipse.kind}
                </p>
                <p className="mt-1 font-mono text-[11px] text-cyan-300">
                  Puncak: {formatDateWib(skyData.nextLunarEclipse.peak.date)} WIB
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <p className="text-[11px] text-slate-400">Gerhana Matahari</p>
                <p className="mt-0.5 text-sm font-bold text-white capitalize">
                  Gerhana Matahari {skyData.nextSolarEclipse.kind}
                </p>
                <p className="mt-1 font-mono text-[11px] text-amber-300">
                  Puncak: {formatDateWib(skyData.nextSolarEclipse.peak.date)} WIB
                </p>
              </div>
            </div>
          </section>

          {/* Kalender Hujan Meteor Indonesia */}
          <section className="space-y-2.5">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-cyan-200 uppercase">
              <Star className="h-3.5 w-3.5" />
              Kalender Hujan Meteor di Langit Indonesia
            </h3>

            <div className="space-y-2">
              {skyData.showersSorted.map((shower) => {
                const isThisMonth = shower.peakMonth === skyData.currentMonth;
                return (
                  <div
                    key={shower.name}
                    className={`rounded-xl border p-3 ${
                      isThisMonth
                        ? "border-cyan-400/45 bg-cyan-950/30"
                        : "border-white/10 bg-white/[0.025]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">
                          Hujan Meteor {shower.name}
                        </span>
                        {isThisMonth && (
                          <span className="rounded-full bg-cyan-500/25 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-200">
                            Aktif Bulan Ini!
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 font-mono text-[10px] text-slate-300">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-cyan-400" />
                          {shower.windowLabel}
                        </span>
                        <span className="rounded bg-white/5 px-1.5 py-0.5 text-amber-200">
                          ~{shower.zhr} meteor/jam
                        </span>
                      </div>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Rasi: {shower.constellation} &middot;{" "}
                      <span className="text-slate-300">
                        {shower.indonesiaTip}
                      </span>
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
