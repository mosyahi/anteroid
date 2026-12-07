export type CelestialBodyId =
  | "sun"
  | "mercury"
  | "venus"
  | "earth"
  | "moon"
  | "mars"
  | "jupiter"
  | "saturn"
  | "uranus"
  | "neptune";

export type FocusTargetId = CelestialBodyId | "asteroid-belt";

export interface FocusTargetInfo {
  id: FocusTargetId;
  nameId: string;
  nameEn: string;
  category: string;
  accentColor: string;
  tagline: string;
  description: string;
  nasaQuery: string;
  facts: {
    diameterKm: number;
    distanceFromSunAu: number;
    distanceFromSunMillionKm: number;
    surfaceGravityMs2: number;
    meanTempC: string;
    moonsCount: number;
    dayLengthText: string;
    yearLengthText: string;
  };
}

export const ASTEROID_BELT_INFO: FocusTargetInfo = {
  id: "asteroid-belt",
  nameId: "Sabuk Asteroid",
  nameEn: "Main Asteroid Belt",
  category: "Zona Puing Tata Surya",
  accentColor: "#94a3b8",
  tagline: "Jutaan batuan purba sisa pembentukan planet antara Mars & Jupiter",
  description:
    "Wilayah berbentuk torus di antara orbit Mars dan Jupiter yang dihuni jutaan batuan & logam purba berusia 4,6 miliar tahun. Objek terbesarnya adalah planet kerdil Ceres (diameter ~940 km). Gravitasi raksasa Jupiter mencegah batuan ini menyatu menjadi planet.",
  nasaQuery: "asteroid belt ceres vesta dawn",
  facts: {
    diameterKm: 939, // Ceres
    distanceFromSunAu: 2.7,
    distanceFromSunMillionKm: 404,
    surfaceGravityMs2: 0.28, // Ceres
    meanTempC: "-73 s/d -108 °C",
    moonsCount: 0,
    dayLengthText: "9 jam 4 menit (Ceres)",
    yearLengthText: "3,5 – 6 tahun Bumi",
  },
};

export interface CelestialBodyData {
  id: CelestialBodyId;
  nameId: string;
  nameEn: string;
  category: string;
  parentId?: CelestialBodyId;
  /** Radius visual dalam unit scene 3D */
  visualRadius: number;
  /** Jarak orbit visual dari induknya (Matahari atau Bumi) dalam unit scene 3D */
  visualOrbitRadius: number;
  /** Kemiringan sumbu rotasi (derajat) */
  axialTiltDeg: number;
  /** Periode rotasi sidereal (jam, negatif = retrograde) */
  rotationPeriodHours: number;
  /** Periode revolusi (hari Bumi) */
  orbitalPeriodDays: number;
  /** Warna aksen orbit & UI */
  accentColor: string;
  /** Warna halo atmosfer opsional */
  atmosphereColor?: string;
  /** Tekstur utama permukaan */
  textureUrl: string;
  cloudsTextureUrl?: string;
  nightTextureUrl?: string;
  ringConfig?: {
    innerMultiplier: number;
    outerMultiplier: number;
    textureUrl?: string;
    color?: string;
    opacity: number;
  };
  /** Fakta ilmiah akurat (untuk HUD & inspeksi) */
  facts: {
    diameterKm: number;
    distanceFromSunAu: number;
    distanceFromSunMillionKm: number;
    surfaceGravityMs2: number;
    meanTempC: string;
    moonsCount: number;
    dayLengthText: string;
    yearLengthText: string;
  };
  tagline: string;
  description: string;
  nasaQuery: string;
}

export const CELESTIAL_BODIES: readonly CelestialBodyData[] = [
  {
    id: "sun",
    nameId: "Matahari",
    nameEn: "Sun",
    category: "Bintang Katai Kuning (G2V)",
    visualRadius: 5.2,
    visualOrbitRadius: 0,
    axialTiltDeg: 7.25,
    rotationPeriodHours: 609.12,
    orbitalPeriodDays: 0,
    accentColor: "#fbbf24",
    atmosphereColor: "#f59e0b",
    textureUrl: "/textures/sun.jpg",
    facts: {
      diameterKm: 1_392_700,
      distanceFromSunAu: 0,
      distanceFromSunMillionKm: 0,
      surfaceGravityMs2: 274,
      meanTempC: "5.500 °C (permukaan)",
      moonsCount: 0,
      dayLengthText: "25,4 hari (ekuator)",
      yearLengthText: "~230 juta tahun (orbit galaksi)",
    },
    tagline: "Jantung gravitasi dan sumber energi Tata Surya",
    description:
      "Bintang tipe G2V yang menyimpan 99,86% total massa Tata Surya. Reaksi fusi hidrogen di intinya memancarkan cahaya, panas, dan angin surya yang membentuk cuaca antariksa.",
    nasaQuery: "sun solar flare",
  },
  {
    id: "mercury",
    nameId: "Merkurius",
    nameEn: "Mercury",
    category: "Planet Kebumian",
    visualRadius: 0.56,
    visualOrbitRadius: 11.5,
    axialTiltDeg: 0.03,
    rotationPeriodHours: 1407.6,
    orbitalPeriodDays: 87.97,
    accentColor: "#a8a29e",
    textureUrl: "/textures/mercury.jpg",
    facts: {
      diameterKm: 4_879,
      distanceFromSunAu: 0.39,
      distanceFromSunMillionKm: 57.9,
      surfaceGravityMs2: 3.7,
      meanTempC: "-180 s/d 430 °C",
      moonsCount: 0,
      dayLengthText: "58,6 hari Bumi",
      yearLengthText: "88 hari Bumi",
    },
    tagline: "Planet terkecil & tercepat mengelilingi Matahari",
    description:
      "Planet terdekat dari Matahari dengan permukaan penuh kawah tumbukan dan variasi suhu paling ekstrem karena hampir tidak memiliki atmosfer penahan panas.",
    nasaQuery: "mercury planet messenger",
  },
  {
    id: "venus",
    nameId: "Venus",
    nameEn: "Venus",
    category: "Planet Kebumian",
    visualRadius: 0.94,
    visualOrbitRadius: 16.4,
    axialTiltDeg: 177.36,
    rotationPeriodHours: -5832.5,
    orbitalPeriodDays: 224.7,
    accentColor: "#f59e0b",
    atmosphereColor: "#fcd34d",
    textureUrl: "/textures/venus.jpg",
    facts: {
      diameterKm: 12_104,
      distanceFromSunAu: 0.72,
      distanceFromSunMillionKm: 108.2,
      surfaceGravityMs2: 8.87,
      meanTempC: "465 °C",
      moonsCount: 0,
      dayLengthText: "243 hari Bumi (retrograde)",
      yearLengthText: "225 hari Bumi",
    },
    tagline: "Planet terpanas dengan rotasi berlawanan arah",
    description:
      "Diselimuti atmosfer karbon dioksida sangat tebal dan awan asam sulfat yang menciptakan efek rumah kaca ekstrem. Venus berotasi searah jarum jam (retrograde).",
    nasaQuery: "venus planet magellan",
  },
  {
    id: "earth",
    nameId: "Bumi",
    nameEn: "Earth",
    category: "Planet Kebumian",
    visualRadius: 1.08,
    visualOrbitRadius: 22.8,
    axialTiltDeg: 23.44,
    rotationPeriodHours: 23.93,
    orbitalPeriodDays: 365.25,
    accentColor: "#38bdf8",
    atmosphereColor: "#38bdf8",
    textureUrl: "/textures/earth_day.jpg",
    cloudsTextureUrl: "/textures/earth_clouds.jpg",
    nightTextureUrl: "/textures/earth_night.jpg",
    facts: {
      diameterKm: 12_742,
      distanceFromSunAu: 1.0,
      distanceFromSunMillionKm: 149.6,
      surfaceGravityMs2: 9.81,
      meanTempC: "15 °C",
      moonsCount: 1,
      dayLengthText: "23 jam 56 menit",
      yearLengthText: "365,25 hari",
    },
    tagline: "Satu-satunya dunia yang diketahui menopang kehidupan",
    description:
      "Rumah umat manusia dengan 71% permukaan tertutup air cair, atmosfer kaya nitrogen-oksigen, serta medan magnet kuat yang melindungi dari badai radiasi Matahari.",
    nasaQuery: "earth from space iss",
  },
  {
    id: "moon",
    nameId: "Bulan",
    nameEn: "Moon",
    category: "Satelit Alami Bumi",
    parentId: "earth",
    visualRadius: 0.29,
    visualOrbitRadius: 2.6,
    axialTiltDeg: 6.68,
    rotationPeriodHours: 655.7,
    orbitalPeriodDays: 27.32,
    accentColor: "#cbd5e1",
    textureUrl: "/textures/moon.jpg",
    facts: {
      diameterKm: 3_474,
      distanceFromSunAu: 1.0,
      distanceFromSunMillionKm: 149.6,
      surfaceGravityMs2: 1.62,
      meanTempC: "-173 s/d 127 °C",
      moonsCount: 0,
      dayLengthText: "27,3 hari (terkunci pasang surut)",
      yearLengthText: "27,3 hari (orbit Bumi)",
    },
    tagline: "Penjaga kestabilan sumbu rotasi & pasang surut Bumi",
    description:
      "Satelit alami Bumi yang berjarak rata-rata 384.400 km. Bulan selalu menghadapkan sisi yang sama ke Bumi akibat fenomena penguncian pasang surut (tidal locking).",
    nasaQuery: "moon apollo lunar surface",
  },
  {
    id: "mars",
    nameId: "Mars",
    nameEn: "Mars",
    category: "Planet Kebumian",
    visualRadius: 0.78,
    visualOrbitRadius: 29.8,
    axialTiltDeg: 25.19,
    rotationPeriodHours: 24.62,
    orbitalPeriodDays: 686.98,
    accentColor: "#f97316",
    atmosphereColor: "#fb923c",
    textureUrl: "/textures/mars.jpg",
    facts: {
      diameterKm: 6_779,
      distanceFromSunAu: 1.52,
      distanceFromSunMillionKm: 227.9,
      surfaceGravityMs2: 3.72,
      meanTempC: "-65 °C",
      moonsCount: 2,
      dayLengthText: "24 jam 37 menit",
      yearLengthText: "687 hari Bumi",
    },
    tagline: "Planet Merah, target utama eksplorasi manusia",
    description:
      "Memiliki gunung berapi terbesar di Tata Surya (Olympus Mons) dan ngarai raksasa Valles Marineris. Saat ini dijelajahi oleh rover NASA Perseverance dan Curiosity.",
    nasaQuery: "mars perseverance rover",
  },
  {
    id: "jupiter",
    nameId: "Jupiter",
    nameEn: "Jupiter",
    category: "Raksasa Gas",
    visualRadius: 2.95,
    visualOrbitRadius: 47.0,
    axialTiltDeg: 3.13,
    rotationPeriodHours: 9.93,
    orbitalPeriodDays: 4_332.59,
    accentColor: "#fdba74",
    atmosphereColor: "#fbbf24",
    textureUrl: "/textures/jupiter.jpg",
    facts: {
      diameterKm: 139_820,
      distanceFromSunAu: 5.2,
      distanceFromSunMillionKm: 778.5,
      surfaceGravityMs2: 24.79,
      meanTempC: "-110 °C",
      moonsCount: 95,
      dayLengthText: "9 jam 55 menit",
      yearLengthText: "11,86 tahun Bumi",
    },
    tagline: "Planet terbesar dengan Bintik Merah Raksasa",
    description:
      "Raksasa gas yang massanya 2,5 kali lebih besar dari gabungan seluruh planet lain. Badai Great Red Spot di atmosfernya lebih luas dari seluruh diameter Bumi.",
    nasaQuery: "jupiter juno great red spot",
  },
  {
    id: "saturn",
    nameId: "Saturnus",
    nameEn: "Saturn",
    category: "Raksasa Gas",
    visualRadius: 2.45,
    visualOrbitRadius: 61.5,
    axialTiltDeg: 26.73,
    rotationPeriodHours: 10.7,
    orbitalPeriodDays: 10_759.22,
    accentColor: "#fde68a",
    atmosphereColor: "#fde68a",
    textureUrl: "/textures/saturn.jpg",
    ringConfig: {
      innerMultiplier: 1.3,
      outerMultiplier: 2.38,
      textureUrl: "/textures/saturn_ring.png",
      opacity: 0.92,
    },
    facts: {
      diameterKm: 116_460,
      distanceFromSunAu: 9.58,
      distanceFromSunMillionKm: 1_434,
      surfaceGravityMs2: 10.44,
      meanTempC: "-140 °C",
      moonsCount: 146,
      dayLengthText: "10 jam 42 menit",
      yearLengthText: "29,45 tahun Bumi",
    },
    tagline: "Permata bercincin es paling megah di Tata Surya",
    description:
      "Terkenal dengan sistem cincin spektakuler dari miliaran pecahan es dan batu. Saturnus juga memiliki bulan Titan yang punya atmosfer tebal dan danau metana cair.",
    nasaQuery: "saturn cassini rings",
  },
  {
    id: "uranus",
    nameId: "Uranus",
    nameEn: "Uranus",
    category: "Raksasa Es",
    visualRadius: 1.65,
    visualOrbitRadius: 75.0,
    axialTiltDeg: 97.77,
    rotationPeriodHours: -17.24,
    orbitalPeriodDays: 30_688.5,
    accentColor: "#67e8f9",
    atmosphereColor: "#67e8f9",
    textureUrl: "/textures/uranus.jpg",
    ringConfig: {
      innerMultiplier: 1.48,
      outerMultiplier: 1.82,
      color: "#a5f3fc",
      opacity: 0.24,
    },
    facts: {
      diameterKm: 50_724,
      distanceFromSunAu: 19.2,
      distanceFromSunMillionKm: 2_871,
      surfaceGravityMs2: 8.69,
      meanTempC: "-195 °C",
      moonsCount: 28,
      dayLengthText: "17 jam 14 menit (miring 98°)",
      yearLengthText: "84 tahun Bumi",
    },
    tagline: "Raksasa es biru pucat yang menggelinding menyamping",
    description:
      "Sumbu rotasinya miring 97,77°, membuat Uranus tampak menggelinding mengelilingi Matahari dengan musim ekstrem sepanjang 21 tahun per kutub.",
    nasaQuery: "uranus planet voyager",
  },
  {
    id: "neptune",
    nameId: "Neptunus",
    nameEn: "Neptune",
    category: "Raksasa Es",
    visualRadius: 1.6,
    visualOrbitRadius: 87.5,
    axialTiltDeg: 28.32,
    rotationPeriodHours: 16.11,
    orbitalPeriodDays: 60_182,
    accentColor: "#60a5fa",
    atmosphereColor: "#3b82f6",
    textureUrl: "/textures/neptune.jpg",
    facts: {
      diameterKm: 49_244,
      distanceFromSunAu: 30.05,
      distanceFromSunMillionKm: 4_495,
      surfaceGravityMs2: 11.15,
      meanTempC: "-200 °C",
      moonsCount: 16,
      dayLengthText: "16 jam 6 menit",
      yearLengthText: "164,8 tahun Bumi",
    },
    tagline: "Planet terluar dengan angin supersonik tercepat",
    description:
      "Dunia gelap dan dingin yang pertama kali ditemukan lewat perhitungan matematika sebelum diamati teleskop. Angin di atmosfernya mampu menembus 2.100 km/jam.",
    nasaQuery: "neptune planet voyager",
  },
] as const;

export const CELESTIAL_BODY_MAP: Record<CelestialBodyId, CelestialBodyData> =
  CELESTIAL_BODIES.reduce(
    (acc, body) => {
      acc[body.id] = body;
      return acc;
    },
    {} as Record<CelestialBodyId, CelestialBodyData>
  );

export const HELIOCENTRIC_PLANETS = CELESTIAL_BODIES.filter(
  (b) => b.id !== "sun" && !b.parentId
);

export const ALL_FOCUS_TARGETS: readonly FocusTargetInfo[] = [
  ...CELESTIAL_BODIES.slice(0, 6), // Sun -> Mars
  ASTEROID_BELT_INFO,
  ...CELESTIAL_BODIES.slice(6), // Jupiter -> Neptune
];

export function getFocusTargetInfo(id: FocusTargetId): FocusTargetInfo {
  if (id === "asteroid-belt") return ASTEROID_BELT_INFO;
  return CELESTIAL_BODY_MAP[id];
}
