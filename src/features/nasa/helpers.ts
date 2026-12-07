import type { SpaceWeatherSeverity, SpaceWeatherStatus } from "./types";

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_REGEX.test(value)) {
    return false;
  }
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return false;
  }
  return parsed.toISOString().slice(0, 10) === value;
}

export function daysBetweenIsoDates(start: string, end: string): number {
  const startMs = Date.parse(`${start}T00:00:00Z`);
  const endMs = Date.parse(`${end}T00:00:00Z`);
  return Math.round((endMs - startMs) / (1000 * 60 * 60 * 24));
}

export function toFiniteNumber(value: unknown, fallback = 0): number {
  const num = typeof value === "number" ? value : Number(value);
  return Number.isFinite(num) ? num : fallback;
}

export function roundTo(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/**
 * Mengubah diameter rata-rata asteroid (meter) menjadi perbandingan visual yang akrab di Indonesia.
 */
export function formatAsteroidComparison(avgDiameterMeters: number): string {
  if (avgDiameterMeters < 6) {
    return "≈ 1 mobil keluarga";
  }
  if (avgDiameterMeters < 35) {
    const buses = Math.max(1, Math.round(avgDiameterMeters / 12));
    return `≈ ${buses} bus TransJakarta`;
  }
  if (avgDiameterMeters < 95) {
    const planes = Math.max(1, Math.round((avgDiameterMeters / 39) * 10) / 10);
    return `≈ ${planes} pesawat Boeing 737`;
  }
  if (avgDiameterMeters < 260) {
    const monas = Math.max(1, Math.round((avgDiameterMeters / 132) * 10) / 10);
    return `≈ ${monas}x tinggi Monas`;
  }
  if (avgDiameterMeters < 1000) {
    const fields = Math.max(1, Math.round((avgDiameterMeters / 105) * 10) / 10);
    return `≈ ${fields} lapangan sepak bola`;
  }
  const km = roundTo(avgDiameterMeters / 1000, 2);
  return `≈ diameter ${km} km (skala bukit/gunung)`;
}

export function classifySolarFlare(classType: string): SpaceWeatherSeverity {
  const upper = classType.trim().toUpperCase();
  if (upper.startsWith("X")) return "extreme";
  if (upper.startsWith("M")) return "strong";
  if (upper.startsWith("C")) return "moderate";
  return "low";
}

export function classifyGeomagneticStorm(maxKp: number): SpaceWeatherSeverity {
  if (maxKp >= 8) return "extreme";
  if (maxKp >= 6) return "strong";
  if (maxKp >= 5) return "moderate";
  return "low";
}

export function computeSpaceWeatherStatus(
  flareSeverities: SpaceWeatherSeverity[],
  stormSeverities: SpaceWeatherSeverity[]
): { status: SpaceWeatherStatus; summary: string } {
  const all = [...flareSeverities, ...stormSeverities];

  if (all.includes("extreme")) {
    return {
      status: "badai",
      summary:
        "Aktivitas Matahari sangat tinggi (flare kelas X atau badai geomagnetik ekstrem terdeteksi).",
    };
  }
  if (all.includes("strong")) {
    return {
      status: "waspada",
      summary:
        "Terdeteksi aktivitas Matahari signifikan (flare kelas M atau badai geomagnetik kuat).",
    };
  }
  if (all.includes("moderate")) {
    return {
      status: "aktif",
      summary:
        "Aktivitas Matahari sedang berlangsung pada tingkat menengah tanpa indikasi gangguan besar.",
    };
  }
  return {
    status: "tenang",
    summary:
      "Cuaca antariksa terpantau relatif tenang dan aman untuk operasi satelit.",
  };
}

export function isOverIndonesia(lat: number, lon: number): boolean {
  return lat >= -11.5 && lat <= 6.5 && lon >= 95.0 && lon <= 141.5;
}

export function sanitizeErrorMessage(message: string): string {
  return message.replace(/api_key=[^&\s]+/gi, "api_key=[REDACTED]");
}

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&#8211;/g, "–")
    .replace(/&#8212;/g, "—")
    .replace(/&#8216;|&#8217;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&hellip;/g, "…")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCharCode(Number.parseInt(code, 10))
    );
}

export function stripHtml(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}
