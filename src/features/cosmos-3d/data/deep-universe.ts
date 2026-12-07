import type { Vec3Tuple } from "../lib/astronomy";

export type CosmicScale = "solar" | "milky-way" | "universe";

export type DeepSpacecraftId =
  | "jwst"
  | "parker"
  | "juno"
  | "voyager-1"
  | "voyager-2";

export interface DeepSpacecraftInfo {
  id: DeepSpacecraftId;
  nameId: string;
  shortName: string;
  agency: string;
  launchYear: number;
  status: string;
  locationSummary: string;
  /** Jarak nyata referensi dari Matahari (AU) pada akhir 2026 */
  distanceAuRef: number;
  /** Kecepatan heliosentris (km/s) */
  speedKms: number;
  tagline: string;
  description: string;
  nasaQuery: string;
  modelType: "jwst" | "parker" | "juno" | "voyager";
}

export const DEEP_SPACECRAFT: readonly DeepSpacecraftInfo[] = [
  {
    id: "jwst",
    nameId: "Teleskop James Webb (JWST)",
    shortName: "JWST",
    agency: "NASA / ESA / CSA",
    launchYear: 2021,
    status: "Aktif di Titik Lagrange L2",
    locationSummary: "1,5 juta km di belakang Bumi (L2)",
    distanceAuRef: 1.01,
    speedKms: 29.8,
    tagline: "Teleskop inframerah terbesar penembus galaksi awal alam semesta",
    description:
      "Mengorbit titik Lagrange Sun–Earth L2 dengan perisai panas 5 lapis seukuran lapangan tenis dan cermin utama berlapis emas berdiameter 6,5 meter untuk mengamati galaksi purba dan atmosfer eksoplanet.",
    nasaQuery: "james webb space telescope",
    modelType: "jwst",
  },
  {
    id: "parker",
    nameId: "Parker Solar Probe",
    shortName: "Parker Probe",
    agency: "NASA / Johns Hopkins APL",
    launchYear: 2018,
    status: "Aktif di Korona Matahari",
    locationSummary: "Orbit perihelion ultra-dekat Matahari",
    distanceAuRef: 0.06,
    speedKms: 192,
    tagline: "Objek buatan manusia tercepat yang menyentuh korona Matahari",
    description:
      "Melaju hingga ~692.000 km/jam dengan perisai komposit karbon setebal 11,4 cm yang menahan suhu 1.400 °C untuk mempelajari asal-usul angin surya dan badai Matahari.",
    nasaQuery: "parker solar probe",
    modelType: "parker",
  },
  {
    id: "juno",
    nameId: "Wahana Juno",
    shortName: "Juno",
    agency: "NASA / JPL",
    launchYear: 2011,
    status: "Aktif di Orbit Polar Jupiter",
    locationSummary: "Mengorbit Jupiter & bulan-bulan Galilean",
    distanceAuRef: 5.2,
    speedKms: 13.1,
    tagline: "Penjelajah atmosfer dalam, aurora, dan bulan-bulan Jupiter",
    description:
      "Menggunakan tiga panel surya raksasa untuk memetakan medan gravitasi, medan magnet, badai kutub Jupiter, serta terbang lintas dekat Europa, Ganymede, dan Io.",
    nasaQuery: "juno spacecraft jupiter",
    modelType: "juno",
  },
  {
    id: "voyager-1",
    nameId: "Voyager 1",
    shortName: "Voyager 1",
    agency: "NASA / JPL",
    launchYear: 1977,
    status: "Aktif di Ruang Antarbintang",
    locationSummary: ">167 AU (25 miliar km dari Bumi)",
    distanceAuRef: 167.4,
    speedKms: 16.9,
    tagline: "Wahana terjauh buatan manusia yang telah menembus heliopause",
    description:
      "Diluncurkan tahun 1977, Voyager 1 membawa Golden Record dan kini meluncur di medium antarbintang di luar pengaruh angin surya. Sinyal radionya butuh lebih dari 23 jam cahaya untuk sampai ke Bumi.",
    nasaQuery: "voyager 1 spacecraft",
    modelType: "voyager",
  },
  {
    id: "voyager-2",
    nameId: "Voyager 2",
    shortName: "Voyager 2",
    agency: "NASA / JPL",
    launchYear: 1977,
    status: "Aktif di Ruang Antarbintang",
    locationSummary: ">140 AU (21 miliar km dari Bumi)",
    distanceAuRef: 140.2,
    speedKms: 15.3,
    tagline: "Satu-satunya wahana yang mengunjungi keempat planet raksasa",
    description:
      "Satu-satunya pesawat antariksa dalam sejarah yang melintasi Jupiter, Saturnus, Uranus, dan Neptunus sebelum menembus batas heliosfer menuju ruang antarbintang.",
    nasaQuery: "voyager 2 neptune uranus",
    modelType: "voyager",
  },
];

export interface DeepObjectInfo {
  id: string;
  scale: "milky-way" | "universe";
  nameId: string;
  nameEn: string;
  category: string;
  position: Vec3Tuple;
  visualScale: number;
  distanceLabel: string;
  diameterLabel: string;
  massOrStarsLabel: string;
  tagline: string;
  description: string;
  nasaQuery: string;
  renderKind: "solar-beacon" | "black-hole" | "nebula" | "star" | "spiral-galaxy" | "elliptical-galaxy" | "irregular-galaxy" | "quasar";
  tint: string;
  canEnterScale?: CosmicScale;
}

export const MILKY_WAY_OBJECTS: readonly DeepObjectInfo[] = [
  {
    id: "mw-solar-system",
    scale: "milky-way",
    nameId: "Tata Surya Kita",
    nameEn: "Solar System (Orion Spur)",
    category: "Sistem Bintang · Lengan Orion",
    position: [0, 0.5, 28],
    visualScale: 2.2,
    distanceLabel: "26.670 tahun cahaya dari inti galaksi",
    diameterLabel: "~2 tahun cahaya (Awan Oort)",
    massOrStarsLabel: "1 bintang, 8 planet",
    tagline: "Rumah umat manusia di tepi dalam Lengan Orion–Cygnus",
    description:
      "Matahari dan seluruh planet mengorbit pusat Galaksi Bima Sakti dengan kecepatan ~828.000 km/jam, membutuhkan 230 juta tahun untuk menyelesaikan satu putaran penuh (1 Tahun Galaksi).",
    nasaQuery: "solar system milky way",
    renderKind: "solar-beacon",
    tint: "#e2e8f0",
    canEnterScale: "solar",
  },
  {
    id: "mw-sgr-a",
    scale: "milky-way",
    nameId: "Sagittarius A*",
    nameEn: "Sagittarius A* Supermassive Black Hole",
    category: "Lubang Hitam Supermasif · Inti Galaksi",
    position: [0, 0, 0],
    visualScale: 4.2,
    distanceLabel: "26.670 tahun cahaya dari Bumi",
    diameterLabel: "24 juta km (horison peristiwa)",
    massOrStarsLabel: "4,3 juta massa Matahari",
    tagline: "Jangkar gravitasi pusat Galaksi Bima Sakti",
    description:
      "Lubang hitam supermasif di jantung Bima Sakti yang pertama kali dicitrakan oleh kolaborasi Event Horizon Telescope (EHT) pada 2022, dikelilingi cincin plasma panas berkecepatan mendekati cahaya.",
    nasaQuery: "sagittarius a black hole milky way center",
    renderKind: "black-hole",
    tint: "#f59e0b",
  },
  {
    id: "mw-proxima",
    scale: "milky-way",
    nameId: "Proxima Centauri",
    nameEn: "Alpha Centauri System",
    category: "Sistem Bintang Terdekat",
    position: [4.2, -0.4, 26.8],
    visualScale: 1.4,
    distanceLabel: "4,24 tahun cahaya dari Matahari",
    diameterLabel: "214.550 km (katai merah)",
    massOrStarsLabel: "3 bintang, eksoplanet Proxima b",
    tagline: "Tetangga bintang terdekat dengan eksoplanet di zona laik huni",
    description:
      "Bintang katai merah dalam sistem tiga bintang Alpha Centauri. Planet Proxima Centauri b mengorbit di zona laik huni hanya dalam 11,2 hari Bumi.",
    nasaQuery: "proxima centauri alpha centauri",
    renderKind: "star",
    tint: "#fb923c",
  },
  {
    id: "mw-orion-nebula",
    scale: "milky-way",
    nameId: "Nebula Orion (M42)",
    nameEn: "Orion Nebula (Messier 42)",
    category: "Nebula Emisi · Pembentukan Bintang",
    position: [-9, -1.2, 34],
    visualScale: 3.1,
    distanceLabel: "1.344 tahun cahaya dari Bumi",
    diameterLabel: "24 tahun cahaya",
    massOrStarsLabel: "~2.000 massa Matahari",
    tagline: "Pabrik bintang terang yang tampak dengan mata telanjang dari Indonesia",
    description:
      "Wilayah pembentukan bintang masif terdekat dari Bumi, terletak di rasi Waluku (Orion). Di dalamnya terdapat ratusan protobintang dan cakram pembentuk planet muda.",
    nasaQuery: "orion nebula m42 webb hubble",
    renderKind: "nebula",
    tint: "#c084fc",
  },
  {
    id: "mw-pillars",
    scale: "milky-way",
    nameId: "Pilar Penciptaan (M16)",
    nameEn: "Pillars of Creation (Eagle Nebula)",
    category: "Nebula Elang · Lengan Sagittarius",
    position: [13, 1.1, 14],
    visualScale: 3.2,
    distanceLabel: "6.500 tahun cahaya dari Bumi",
    diameterLabel: "~5 tahun cahaya (tinggi pilar utama)",
    massOrStarsLabel: "Ribuan bintang muda",
    tagline: "Menara gas hidrogen dan debu raksasa tempat bintang baru lahir",
    description:
      "Bagian dari Nebula Elang (Messier 16) yang dipopulerkan oleh potret ikonik Teleskop Hubble dan diperlihatkan detail inframerahnya oleh James Webb.",
    nasaQuery: "pillars of creation eagle nebula webb",
    renderKind: "nebula",
    tint: "#d97706",
  },
  {
    id: "mw-crab-nebula",
    scale: "milky-way",
    nameId: "Nebula Kepiting (M1)",
    nameEn: "Crab Nebula (Supernova Remnant)",
    category: "Sisa Supernova & Pulsar",
    position: [-19, 0.8, 39],
    visualScale: 2.6,
    distanceLabel: "6.500 tahun cahaya dari Bumi",
    diameterLabel: "11 tahun cahaya",
    massOrStarsLabel: "Pulsar berputar 30× per detik",
    tagline: "Jejak ledakan supernova dahsyat yang tercatat astronom tahun 1054 M",
    description:
      "Awan gas yang terus mengembang dengan kecepatan 1.500 km/detik, ditenagai oleh bintang neutron pulsar di pusatnya yang menyapu radiasi seperti mercusuar kosmik.",
    nasaQuery: "crab nebula m1 webb hubble",
    renderKind: "nebula",
    tint: "#38bdf8",
  },
];

export const EXTRAGALACTIC_OBJECTS: readonly DeepObjectInfo[] = [
  {
    id: "uni-milky-way",
    scale: "universe",
    nameId: "Galaksi Bima Sakti",
    nameEn: "Milky Way Galaxy",
    category: "Galaksi Spiral Berbatang · Grup Lokal",
    position: [0, 0, 0],
    visualScale: 7.5,
    distanceLabel: "0 tahun cahaya (Galaksi Rumah Kita)",
    diameterLabel: "105.700 tahun cahaya",
    massOrStarsLabel: "100 – 400 miliar bintang",
    tagline: "Galaksi spiral besar tempat Tata Surya dan seluruh kehidupan Bumi berada",
    description:
      "Anggota terbesar kedua di Grup Lokal. Bersama Andromeda, Bima Sakti mendominasi gravitasi lingkungan antargalaksi terdekat dan diperkirakan bergabung dengan Andromeda ~4,5 miliar tahun lagi.",
    nasaQuery: "milky way galaxy",
    renderKind: "spiral-galaxy",
    tint: "#cbd5e1",
    canEnterScale: "milky-way",
  },
  {
    id: "uni-lmc",
    scale: "universe",
    nameId: "Awan Magellan Besar (LMC)",
    nameEn: "Large Magellanic Cloud",
    category: "Galaksi Satelit Tak Beraturan",
    position: [-11, -7.5, 9],
    visualScale: 3.4,
    distanceLabel: "163.000 tahun cahaya",
    diameterLabel: "32.200 tahun cahaya",
    massOrStarsLabel: "~30 miliar bintang",
    tagline: "Galaksi satelit terang yang dapat diamati dari langit selatan Indonesia",
    description:
      "Rumah bagi Nebula Tarantula — wilayah pembentukan bintang paling aktif di seluruh Grup Lokal — serta lokasi supernova terdekat era modern SN 1987A.",
    nasaQuery: "large magellanic cloud tarantula nebula",
    renderKind: "irregular-galaxy",
    tint: "#93c5fd",
  },
  {
    id: "uni-andromeda",
    scale: "universe",
    nameId: "Galaksi Andromeda (M31)",
    nameEn: "Andromeda Galaxy (Messier 31)",
    category: "Galaksi Spiral Raksasa · Grup Lokal",
    position: [34, 8, -28],
    visualScale: 11.2,
    distanceLabel: "2,537 juta tahun cahaya",
    diameterLabel: "152.000 – 220.000 tahun cahaya",
    massOrStarsLabel: "~1 triliun bintang",
    tagline: "Objek terjauh yang dapat dilihat mata telanjang manusia dari Bumi",
    description:
      "Galaksi spiral terbesar di Grup Lokal dengan sekitar 1 triliun bintang. Andromeda bergerak mendekati Bima Sakti dengan kecepatan ~110 km/detik.",
    nasaQuery: "andromeda galaxy m31 hubble",
    renderKind: "spiral-galaxy",
    tint: "#e2d5c0",
  },
  {
    id: "uni-triangulum",
    scale: "universe",
    nameId: "Galaksi Triangulum (M33)",
    nameEn: "Triangulum Galaxy (Messier 33)",
    category: "Galaksi Spiral · Grup Lokal",
    position: [44, 2, -16],
    visualScale: 5.2,
    distanceLabel: "2,73 juta tahun cahaya",
    diameterLabel: "61.100 tahun cahaya",
    massOrStarsLabel: "~40 miliar bintang",
    tagline: "Galaksi spiral murni ketiga terbesar di Grup Lokal",
    description:
      "Memiliki laju pembentukan bintang jauh lebih tinggi per satuan luas dibanding Andromeda dan diyakini terikat secara gravitasi dengan M31.",
    nasaQuery: "triangulum galaxy m33",
    renderKind: "spiral-galaxy",
    tint: "#a5b4fc",
  },
  {
    id: "uni-whirlpool",
    scale: "universe",
    nameId: "Galaksi Pusaran (M51)",
    nameEn: "Whirlpool Galaxy (Messier 51)",
    category: "Galaksi Spiral Grand-Design",
    position: [-46, 15, -36],
    visualScale: 7.2,
    distanceLabel: "23,5 juta tahun cahaya",
    diameterLabel: "76.900 tahun cahaya",
    massOrStarsLabel: "~160 miliar bintang",
    tagline: "Galaksi spiral paling simetris yang berinteraksi dengan galaksi pendamping",
    description:
      "Lengan spiralnya yang tajam dan teratur dipicu oleh tarikan pasang surut gravitasi dari galaksi kerdil tetangganya, NGC 5195.",
    nasaQuery: "whirlpool galaxy m51 webb hubble",
    renderKind: "spiral-galaxy",
    tint: "#bae6fd",
  },
  {
    id: "uni-sombrero",
    scale: "universe",
    nameId: "Galaksi Sombrero (M104)",
    nameEn: "Sombrero Galaxy (Messier 104)",
    category: "Galaksi Spiral / Lentikular",
    position: [18, -22, 48],
    visualScale: 7.0,
    distanceLabel: "31,1 juta tahun cahaya",
    diameterLabel: "49.000 tahun cahaya",
    massOrStarsLabel: "~100 miliar bintang",
    tagline: "Terkenal dengan inti sangat terang dan cincin debu gelap simetris",
    description:
      "Dilihat hampir tepat dari sisi tepinya, M104 menampakkan cincin debu dingin kaya hidrogen serta hampir 2.000 gugus bola — 10 kali lebih banyak dari Bima Sakti.",
    nasaQuery: "sombrero galaxy m104 webb hubble",
    renderKind: "elliptical-galaxy",
    tint: "#fde68a",
  },
  {
    id: "uni-m87",
    scale: "universe",
    nameId: "Lubang Hitam M87* (Virgo)",
    nameEn: "Messier 87 Supermassive Black Hole",
    category: "Galaksi Elips Raksasa & Lubang Hitam",
    position: [-52, -14, 42],
    visualScale: 6.4,
    distanceLabel: "53,5 juta tahun cahaya (Gugus Virgo)",
    diameterLabel: "38 miliar km (horison peristiwa)",
    massOrStarsLabel: "6,5 miliar massa Matahari",
    tagline: "Lubang hitam pertama dalam sejarah yang berhasil difoto umat manusia",
    description:
      "Berada di inti galaksi elips superraksasa Messier 87, melontarkan jet plasma relativistik sepanjang 5.000 tahun cahaya dengan kecepatan mendekati cahaya.",
    nasaQuery: "m87 black hole jet event horizon",
    renderKind: "black-hole",
    tint: "#f97316",
  },
  {
    id: "uni-ton618",
    scale: "universe",
    nameId: "Kuasar TON 618",
    nameEn: "TON 618 Hyperluminous Quasar",
    category: "Kuasar & Lubang Hitam Ultramasif",
    position: [5, 34, -76],
    visualScale: 6.8,
    distanceLabel: "10,8 miliar tahun cahaya (z = 2,219)",
    diameterLabel: "~240 miliar km (>40× orbit Neptunus)",
    massOrStarsLabel: "~40 miliar massa Matahari",
    tagline: "Salah satu lubang hitam paling masif dan kuasar paling terang di alam semesta",
    description:
      "Cahaya yang kita terima hari ini dipancarkan saat alam semesta baru berusia 3 miliar tahun. Kecerahannya setara 140 triliun kali Matahari.",
    nasaQuery: "quasar supermassive black hole",
    renderKind: "quasar",
    tint: "#fbbf24",
  },
];

export const ALL_DEEP_OBJECTS: readonly DeepObjectInfo[] = [
  ...MILKY_WAY_OBJECTS,
  ...EXTRAGALACTIC_OBJECTS,
];

export function getDeepObjectById(id: string): DeepObjectInfo | undefined {
  return ALL_DEEP_OBJECTS.find((obj) => obj.id === id);
}

export function getDeepSpacecraftById(
  id: DeepSpacecraftId
): DeepSpacecraftInfo | undefined {
  return DEEP_SPACECRAFT.find((sc) => sc.id === id);
}
