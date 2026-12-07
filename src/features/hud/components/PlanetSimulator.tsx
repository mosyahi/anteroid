"use client";

import { useState } from "react";
import { Cake, Gauge, SunMedium } from "lucide-react";
import {
  CELESTIAL_BODY_MAP,
  type FocusTargetInfo,
} from "@/features/cosmos-3d/data/solar-system";

interface PlanetSimulatorProps {
  target: FocusTargetInfo;
}

const EARTH_GRAVITY = 9.81;
const EARTH_YEAR_DAYS = 365.25;
const EARTH_JUMP_CM = 40;
const SPEED_OF_LIGHT_KM_PER_SEC = 299_792.458;

function formatNumberId(value: number, maxDecimals = 1): string {
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: maxDecimals,
  }).format(value);
}

function formatLightTravel(millionKm: number): string {
  if (millionKm <= 0) return "0 detik (sumber cahaya)";
  const seconds = (millionKm * 1_000_000) / SPEED_OF_LIGHT_KM_PER_SEC;
  if (seconds < 120) {
    return `${formatNumberId(seconds, 0)} detik`;
  }
  const minutes = seconds / 60;
  if (minutes < 90) {
    return `${formatNumberId(minutes, 1)} menit`;
  }
  const hours = minutes / 60;
  return `${formatNumberId(hours, 2)} jam`;
}

export function PlanetSimulator({ target }: PlanetSimulatorProps) {
  const [earthWeightKg, setEarthWeightKg] = useState(65);
  const [earthAgeYears, setEarthAgeYears] = useState(24);

  const gravityRatio = target.facts.surfaceGravityMs2 / EARTH_GRAVITY;
  const planetWeightKg = earthWeightKg * gravityRatio;
  const jumpHeightCm =
    gravityRatio > 0 ? Math.min(EARTH_JUMP_CM / gravityRatio, 5000) : 0;

  const orbitalDays =
    target.id === "asteroid-belt"
      ? 1680 // Ceres ~4.6 tahun Bumi
      : CELESTIAL_BODY_MAP[target.id].orbitalPeriodDays;

  const planetAgeYears =
    orbitalDays > 0 ? (earthAgeYears * EARTH_YEAR_DAYS) / orbitalDays : null;

  const gravityNote =
    target.id === "sun"
      ? "Gravitasi 28× Bumi — mustahil berdiri di fotosfer plasma!"
      : gravityRatio < 0.45
        ? `Super ringan! Kamu bisa melompat sekitar ${formatNumberId(jumpHeightCm / 100, 1)} meter ke udara.`
        : gravityRatio < 0.95
          ? `Sedikit lebih ringan dari Bumi (${formatNumberId(gravityRatio * 100, 0)}% gravitasi Bumi).`
          : gravityRatio <= 1.15
            ? "Hampir identik dengan tarikan gravitasi di Bumi."
            : `Terasa sangat berat (${formatNumberId(gravityRatio, 2)}× gravitasi Bumi) — setiap langkah butuh tenaga ekstra.`;

  return (
    <div className="space-y-4">
      {/* Simulator Berat Badan */}
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-200">
            <Gauge className="h-3.5 w-3.5" />
            <span>Berat Badanmu di {target.nameId}</span>
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            Di Bumi: {earthWeightKg} kg
          </span>
        </div>

        <input
          type="range"
          min={20}
          max={150}
          step={1}
          value={earthWeightKg}
          onChange={(e) => setEarthWeightKg(Number(e.target.value))}
          aria-label="Berat badan di Bumi dalam kilogram"
          className="mt-2.5 h-1.5 w-full cursor-pointer accent-cyan-400"
        />

        <div className="mt-3 flex items-baseline justify-between gap-2">
          <div>
            <p className="font-mono text-2xl font-bold text-white">
              {formatNumberId(planetWeightKg, 1)}{" "}
              <span className="text-xs font-normal text-slate-400">kg</span>
            </p>
            <p className="text-[11px] text-slate-400">
              Rasio gravitasi:{" "}
              <span className="font-mono text-cyan-300">
                {formatNumberId(gravityRatio, 2)}× Bumi
              </span>
            </p>
          </div>
          {target.id !== "sun" && (
            <div className="rounded-lg border border-white/10 bg-slate-900/70 px-2.5 py-1.5 text-right">
              <p className="text-[10px] text-slate-400">Tinggi Lompatan</p>
              <p className="font-mono text-xs font-semibold text-emerald-300">
                {jumpHeightCm >= 100
                  ? `${formatNumberId(jumpHeightCm / 100, 2)} m`
                  : `${formatNumberId(jumpHeightCm, 0)} cm`}
              </p>
            </div>
          )}
        </div>

        <p className="mt-2 text-[11px] leading-relaxed text-slate-300">
          {gravityNote}
        </p>
      </div>

      {/* Simulator Usia Planet */}
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-200">
            <Cake className="h-3.5 w-3.5" />
            <span>Umurmu di {target.nameId}</span>
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            Di Bumi: {earthAgeYears} thn
          </span>
        </div>

        <input
          type="range"
          min={1}
          max={100}
          step={1}
          value={earthAgeYears}
          onChange={(e) => setEarthAgeYears(Number(e.target.value))}
          aria-label="Usia di Bumi dalam tahun"
          className="mt-2.5 h-1.5 w-full cursor-pointer accent-indigo-400"
        />

        {planetAgeYears !== null ? (
          <div className="mt-3 space-y-1">
            <p className="font-mono text-2xl font-bold text-white">
              {formatNumberId(planetAgeYears, planetAgeYears < 1 ? 2 : 1)}{" "}
              <span className="text-xs font-normal text-slate-400">
                tahun {target.nameId}
              </span>
            </p>
            <p className="text-[11px] leading-relaxed text-slate-300">
              {planetAgeYears > earthAgeYears
                ? `Kamu jauh lebih sering merayakan ulang tahun di ${target.nameId} karena orbitnya lebih cepat!`
                : planetAgeYears < 1
                  ? `Di ${target.nameId}, kamu bahkan belum genap berusia 1 tahun karena satu orbitnya sangat panjang!`
                  : target.id === "earth"
                    ? "Ini adalah acuan kalender tahun yang kita gunakan sehari-hari."
                    : `Satu tahun di ${target.nameId} setara ${target.facts.yearLengthText}.`}
            </p>
          </div>
        ) : (
          <p className="mt-3 text-[11px] leading-relaxed text-slate-300">
            Matahari mengorbit pusat Galaksi Bima Sakti sekali setiap ~230 juta
            tahun (1 Tahun Galaksi).
          </p>
        )}
      </div>

      {/* Waktu Tempuh Cahaya */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-400/20 bg-amber-950/20 px-3.5 py-2.5">
        <div className="flex items-center gap-2 text-xs text-amber-200">
          <SunMedium className="h-4 w-4 shrink-0 text-amber-300" />
          <span>Waktu Tempuh Cahaya Matahari</span>
        </div>
        <span className="shrink-0 font-mono text-xs font-semibold text-amber-100">
          {formatLightTravel(target.facts.distanceFromSunMillionKm)}
        </span>
      </div>
    </div>
  );
}
