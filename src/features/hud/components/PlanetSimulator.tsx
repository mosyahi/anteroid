"use client";

import { useState } from "react";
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
  if (seconds < 120) return `${formatNumberId(seconds, 0)} detik`;
  const minutes = seconds / 60;
  if (minutes < 90) return `${formatNumberId(minutes, 1)} menit`;
  return `${formatNumberId(minutes / 60, 2)} jam`;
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
      ? 1680
      : CELESTIAL_BODY_MAP[target.id].orbitalPeriodDays;

  const planetAgeYears =
    orbitalDays > 0 ? (earthAgeYears * EARTH_YEAR_DAYS) / orbitalDays : null;

  return (
    <div className="space-y-5">
      {/* Berat Badan */}
      <div className="space-y-2 border-b border-white/[0.08] pb-4">
        <div className="flex items-baseline justify-between text-xs">
          <span className="text-zinc-400">Berat di {target.nameId}</span>
          <span className="font-mono text-[11px] tabular-nums text-zinc-500">
            Acuan Bumi: {earthWeightKg} kg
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
          className="h-1 w-full cursor-pointer accent-zinc-200"
        />

        <div className="flex items-baseline justify-between pt-1">
          <p className="font-mono text-2xl font-medium tabular-nums text-white">
            {formatNumberId(planetWeightKg, 1)}{" "}
            <span className="text-xs text-zinc-500">kg</span>
          </p>
          {target.id !== "sun" && (
            <p className="font-mono text-[11px] tabular-nums text-zinc-400">
              Lompatan:{" "}
              <span className="text-zinc-100">
                {jumpHeightCm >= 100
                  ? `${formatNumberId(jumpHeightCm / 100, 2)} m`
                  : `${formatNumberId(jumpHeightCm, 0)} cm`}
              </span>
            </p>
          )}
        </div>
        <p className="text-[11px] text-zinc-400">
          Rasio gravitasi {formatNumberId(gravityRatio, 2)}× gravitasi Bumi.
        </p>
      </div>

      {/* Usia Planet */}
      <div className="space-y-2 border-b border-white/[0.08] pb-4">
        <div className="flex items-baseline justify-between text-xs">
          <span className="text-zinc-400">Usia di {target.nameId}</span>
          <span className="font-mono text-[11px] tabular-nums text-zinc-500">
            Acuan Bumi: {earthAgeYears} thn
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
          className="h-1 w-full cursor-pointer accent-zinc-200"
        />

        {planetAgeYears !== null ? (
          <div className="pt-1">
            <p className="font-mono text-2xl font-medium tabular-nums text-white">
              {formatNumberId(planetAgeYears, planetAgeYears < 1 ? 2 : 1)}{" "}
              <span className="text-xs text-zinc-500">
                tahun {target.nameId}
              </span>
            </p>
            <p className="mt-1 text-[11px] text-zinc-400">
              1 orbit penuh setara {target.facts.yearLengthText}.
            </p>
          </div>
        ) : (
          <p className="pt-1 text-[11px] text-zinc-400">
            Matahari menyelesaikan satu putaran mengelilingi pusat Bima Sakti
            setiap ~230 juta tahun.
          </p>
        )}
      </div>

      {/* Waktu Tempuh Cahaya */}
      <div className="flex items-baseline justify-between text-xs">
        <span className="text-zinc-400">Waktu Tempuh Cahaya Matahari</span>
        <span className="font-mono text-[11px] tabular-nums text-zinc-100">
          {formatLightTravel(target.facts.distanceFromSunMillionKm)}
        </span>
      </div>
    </div>
  );
}
