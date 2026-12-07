import { cacheLife, cacheTag } from "next/cache";

export type SatelliteOrbitType = "LEO" | "GEO";

export interface SatelliteCatalogItem {
  id: string;
  noradId: number;
  name: string;
  shortName: string;
  operator: string;
  orbitType: SatelliteOrbitType;
  isIndonesian: boolean;
  accentColor: string;
  role: string;
  tleLine1: string;
  tleLine2: string;
  tleSource: "celestrak" | "fallback";
}

export interface SatelliteCatalogResponse {
  satellites: SatelliteCatalogItem[];
  fetchedAt: string;
}

interface SatelliteSeed {
  id: string;
  noradId: number;
  name: string;
  shortName: string;
  operator: string;
  orbitType: SatelliteOrbitType;
  isIndonesian: boolean;
  accentColor: string;
  role: string;
  fallbackTle1: string;
  fallbackTle2: string;
}

const SATELLITE_SEEDS: readonly SatelliteSeed[] = [
  {
    id: "iss",
    noradId: 25544,
    name: "ISS (Stasiun Luar Angkasa Internasional)",
    shortName: "ISS",
    operator: "NASA / ESA / JAXA / CSA / Roscosmos",
    orbitType: "LEO",
    isIndonesian: false,
    accentColor: "#e4e4e7",
    role: "Laboratorium riset berawak di orbit rendah Bumi (~420 km, 15,5 orbit/hari).",
    fallbackTle1:
      "1 25544U 98067A   26341.00392604  .00009266  00000+0  17149-3 0  9997",
    fallbackTle2:
      "2 25544  51.6301 164.8181 0007336 102.8608 257.3201 15.49760093598546",
  },
  {
    id: "hubble",
    noradId: 20580,
    name: "Teleskop Antariksa Hubble (HST)",
    shortName: "Hubble",
    operator: "NASA / ESA",
    orbitType: "LEO",
    isIndonesian: false,
    accentColor: "#d4d4d8",
    role: "Teleskop optik luar angkasa legendaris (~520 km) yang memotret galaksi jauh sejak 1990.",
    fallbackTle1:
      "1 20580U 90037B   26341.20317326  .00007859  00000+0  23546-3 0  9995",
    fallbackTle2:
      "2 20580  28.4751 336.4862 0001783 266.3241  93.7151 15.32541049815126",
  },
  {
    id: "tiangong",
    noradId: 48274,
    name: "Stasiun Luar Angkasa Tiangong (CSS)",
    shortName: "Tiangong",
    operator: "CMSA (Tiongkok)",
    orbitType: "LEO",
    isIndonesian: false,
    accentColor: "#cbd5e1",
    role: "Stasiun luar angkasa modular berawak di orbit rendah Bumi (~390 km).",
    fallbackTle1:
      "1 48274U 21035A   26341.09707656  .00021241  00000+0  25736-3 0  9997",
    fallbackTle2:
      "2 48274  41.4711 351.1597 0007782 12.4612 347.6418 15.60109022320178",
  },
  {
    id: "satria-1",
    noradId: 57045,
    name: "SATRIA-1 (Nusantara Tiga)",
    shortName: "SATRIA-1",
    operator: "PSN / Komdigi RI",
    orbitType: "GEO",
    isIndonesian: true,
    accentColor: "#f43f5e",
    role: "Satelit internet publik berkapasitas tinggi untuk daerah 3T Indonesia (146° BT).",
    fallbackTle1:
      "1 57045U 23086A   26340.77906373 -.00000219  00000+0  00000+0 0  9998",
    fallbackTle2:
      "2 57045   0.0446   8.2226 0005228 286.8474 206.9659  1.00270261 11494",
  },
  {
    id: "merah-putih",
    noradId: 43587,
    name: "Telkom-4 (Merah Putih)",
    shortName: "Merah Putih",
    operator: "Telkom Indonesia",
    orbitType: "GEO",
    isIndonesian: true,
    accentColor: "#fb7185",
    role: "Satelit telekomunikasi nasional yang menjangkau Indonesia, Asia Tenggara & India (108° BT).",
    fallbackTle1:
      "1 43587U 18064A   26341.27039090 -.00000328  00000+0  00000+0 0  9994",
    fallbackTle2:
      "2 43587   0.0173 336.7409 0001136 305.1339 359.5342  1.00271609 30614",
  },
  {
    id: "merah-putih-2",
    noradId: 58995,
    name: "Merah Putih 2 (HTS 113BT)",
    shortName: "Merah Putih 2",
    operator: "Telkomsat (Telkom Indonesia)",
    orbitType: "GEO",
    isIndonesian: true,
    accentColor: "#f59e0b",
    role: "Satelit High Throughput (HTS) generasi terbaru Telkom di slot orbit 113° BT.",
    fallbackTle1:
      "1 58995U 24035A   26341.27134424 -.00000342  00000+0  00000+0 0  9991",
    fallbackTle2:
      "2 58995   0.0160 325.2088 0001006 287.0685  34.4259  1.00271869 10323",
  },
  {
    id: "lapan-a3",
    noradId: 41603,
    name: "LAPAN-A3 (LAPAN-IPB)",
    shortName: "LAPAN-A3",
    operator: "BRIN / LAPAN & IPB",
    orbitType: "LEO",
    isIndonesian: true,
    accentColor: "#34d399",
    role: "Satelit mikro eksperimental buatan Indonesia untuk pemantauan pangan, maritim AIS & medan magnet.",
    fallbackTle1:
      "1 41603U 16040E   26341.29686863  .00003815  00000+0  11778-3 0  9992",
    fallbackTle2:
      "2 41603  97.1607 332.0030 0011797 110.7582 249.4926 15.34074784581346",
  },
  {
    id: "brisat",
    noradId: 41591,
    name: "BRIsat",
    shortName: "BRIsat",
    operator: "Bank Rakyat Indonesia (BRI)",
    orbitType: "GEO",
    isIndonesian: true,
    accentColor: "#60a5fa",
    role: "Satelit komunikasi perbankan pertama di dunia milik BRI di slot orbit 150,5° BT.",
    fallbackTle1:
      "1 41591U 16039A   26341.31036464 -.00000180  00000+0  00000+0 0  9990",
    fallbackTle2:
      "2 41591   0.0170 316.5295 0001894 296.7827  85.0211  1.00271210 38343",
  },
];

async function fetchCelestrakTle(
  noradId: number
): Promise<{ line1: string; line2: string } | null> {
  try {
    const response = await fetch(
      `https://celestrak.org/NORAD/elements/gp.php?CATNR=${noradId}&FORMAT=TLE`,
      {
        headers: {
          "User-Agent": "Anteroid/0.1 (+https://anteroid.vercel.app)",
        },
        signal: AbortSignal.timeout(8_000),
      }
    );
    if (!response.ok) return null;
    const text = await response.text();
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const line1 = lines.find((l) => l.startsWith("1 "));
    const line2 = lines.find((l) => l.startsWith("2 "));
    if (!line1 || !line2) return null;
    return { line1, line2 };
  } catch {
    return null;
  }
}

export async function getSatelliteCatalogData(): Promise<SatelliteCatalogResponse> {
  "use cache";
  cacheLife("nasaApod"); // 6 jam (TLE cukup di-refresh setiap 6 jam)
  cacheTag("satellite-catalog");

  const results = await Promise.all(
    SATELLITE_SEEDS.map(async (seed): Promise<SatelliteCatalogItem> => {
      const live = await fetchCelestrakTle(seed.noradId);
      return {
        id: seed.id,
        noradId: seed.noradId,
        name: seed.name,
        shortName: seed.shortName,
        operator: seed.operator,
        orbitType: seed.orbitType,
        isIndonesian: seed.isIndonesian,
        accentColor: seed.accentColor,
        role: seed.role,
        tleLine1: live?.line1 ?? seed.fallbackTle1,
        tleLine2: live?.line2 ?? seed.fallbackTle2,
        tleSource: live ? "celestrak" : "fallback",
      };
    })
  );

  return {
    satellites: results,
    fetchedAt: new Date().toISOString(),
  };
}
