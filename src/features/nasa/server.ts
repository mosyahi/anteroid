import { cacheLife, cacheTag } from "next/cache";
import {
  classifyGeomagneticStorm,
  classifySolarFlare,
  computeSpaceWeatherStatus,
  decodeHtmlEntities,
  formatAsteroidComparison,
  isOverIndonesia,
  roundTo,
  sanitizeErrorMessage,
  stripHtml,
  toFiniteNumber,
} from "./helpers";
import type {
  ApodItem,
  ApodResponse,
  AsteroidItem,
  AsteroidsResponse,
  CmeItem,
  EarthObservationResponse,
  EonetEventItem,
  EpicImageItem,
  GeomagneticStormItem,
  IssPositionResponse,
  NasaMediaItem,
  NasaMediaResponse,
  NasaMediaType,
  SolarFlareItem,
  SpaceWeatherResponse,
} from "./types";

const NASA_API_BASE = "https://api.nasa.gov";
const NASA_SCIENCE_WP_BASE = "https://science.nasa.gov/wp-json/wp/v2";
const NASA_IMAGES_BASE = "https://images-api.nasa.gov";
const NASA_EPIC_BASE = "https://epic.gsfc.nasa.gov";
const NASA_EONET_BASE = "https://eonet.gsfc.nasa.gov/api/v3";
const ISS_API_URL = "https://api.wheretheiss.at/v1/satellites/25544";
const ISS_FALLBACK_URL = "http://api.open-notify.org/iss-now.json";

const UPSTREAM_TIMEOUT_MS = 12_000;

function getNasaApiKey(): string {
  const key = process.env.NASA_API_KEY?.trim();
  return key && key.length > 0 ? key : "DEMO_KEY";
}

async function fetchUpstreamJson<T>(url: string, sourceName: string): Promise<T> {
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "Anteroid/0.1 (+https://anteroid.vercel.app)",
    },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });

  if (!response.ok) {
    let detail = "";
    try {
      const body = await response.text();
      detail = body.slice(0, 200);
    } catch {
      detail = "";
    }
    throw new Error(
      sanitizeErrorMessage(
        `${sourceName} upstream error (${response.status}): ${detail || response.statusText}`
      )
    );
  }

  return (await response.json()) as T;
}

// ---------- 1. APOD (Astronomy Picture of the Day) ----------

interface RawApod {
  date?: string;
  title?: string;
  explanation?: string;
  url?: string;
  hdurl?: string;
  media_type?: string;
  thumbnail_url?: string;
  copyright?: string;
}

function normalizeApod(raw: RawApod): ApodItem {
  return {
    date: raw.date ?? "",
    title: raw.title ?? "Astronomy Picture of the Day",
    explanation: raw.explanation ?? "",
    url: raw.url ?? "",
    hdurl: raw.hdurl ?? null,
    mediaType: raw.media_type === "video" ? "video" : "image",
    thumbnailUrl: raw.thumbnail_url ?? null,
    copyright: raw.copyright ? raw.copyright.trim() : null,
  };
}

interface RawScienceApodArticle {
  date?: string;
  title?: { rendered?: string };
  excerpt?: { rendered?: string };
  content?: { rendered?: string };
  _embedded?: {
    "wp:featuredmedia"?: Array<{
      source_url?: string;
    }>;
  };
}

function normalizeScienceApod(raw: RawScienceApodArticle): ApodItem {
  const rawTitle = decodeHtmlEntities(raw.title?.rendered ?? "").trim();
  const cleanedTitle = rawTitle
    .replace(/^APOD:\s*\d{4}\s+[A-Za-z]+\s+\d{1,2}\s*[–—:-]\s*/i, "")
    .trim();

  const contentHtml = raw.content?.rendered ?? "";
  const explanationParagraphMatch = contentHtml.match(
    /<p[^>]*>(?:(?!<\/p>)[\s\S])*?Explanation:(?:(?!<\/p>)[\s\S])*?<\/p>/i
  );
  const explanationRaw =
    explanationParagraphMatch?.[0] ?? raw.excerpt?.rendered ?? "";
  const explanation = stripHtml(explanationRaw)
    .replace(/^Explanation:\s*/i, "")
    .trim();

  const featuredUrl =
    raw._embedded?.["wp:featuredmedia"]?.[0]?.source_url ?? "";

  return {
    date: (raw.date ?? "").slice(0, 10),
    title: cleanedTitle || rawTitle || "Astronomy Picture of the Day",
    explanation,
    url: featuredUrl,
    hdurl: featuredUrl || null,
    mediaType: "image",
    thumbnailUrl: null,
    copyright: "NASA Science APOD",
  };
}

async function fetchScienceApodFallback(
  date: string | null,
  count: number | null
): Promise<ApodItem[]> {
  const params = new URLSearchParams({
    search: "APOD",
    per_page: String(count && count > 1 ? count : 1),
    _embed: "1",
  });

  if (date) {
    params.set("after", `${date}T00:00:00`);
    params.set("before", `${date}T23:59:59`);
  }

  const articles = await fetchUpstreamJson<RawScienceApodArticle[]>(
    `${NASA_SCIENCE_WP_BASE}/image-article?${params.toString()}`,
    "NASA Science APOD"
  );

  if (!Array.isArray(articles) || articles.length === 0) {
    throw new Error("Data NASA Science APOD tidak ditemukan untuk tanggal tersebut.");
  }

  return articles.map(normalizeScienceApod);
}

export async function getApodData(
  date: string | null,
  count: number | null
): Promise<ApodResponse> {
  "use cache";
  cacheLife("nasaApod");
  cacheTag("nasa-apod");

  const params = new URLSearchParams({
    api_key: getNasaApiKey(),
    thumbs: "true",
  });

  if (date) {
    params.set("date", date);
  } else if (count && count > 1) {
    params.set("count", String(count));
  }

  try {
    const raw = await fetchUpstreamJson<RawApod | RawApod[]>(
      `${NASA_API_BASE}/planetary/apod?${params.toString()}`,
      "NASA APOD"
    );

    const items = Array.isArray(raw)
      ? raw.map(normalizeApod)
      : [normalizeApod(raw)];

    return {
      source: "nasa-api",
      items,
      fetchedAt: new Date().toISOString(),
    };
  } catch {
    const fallbackItems = await fetchScienceApodFallback(date, count);
    return {
      source: "nasa-science",
      items: fallbackItems,
      fetchedAt: new Date().toISOString(),
    };
  }
}

// ---------- 2. NeoWs (Near Earth Object Asteroid Radar) ----------

interface RawNeoCloseApproach {
  close_approach_date?: string;
  close_approach_date_full?: string;
  epoch_date_close_approach?: number;
  relative_velocity?: {
    kilometers_per_hour?: string;
    kilometers_per_second?: string;
  };
  miss_distance?: {
    kilometers?: string;
    lunar?: string;
    astronomical?: string;
  };
  orbiting_body?: string;
}

interface RawNeoObject {
  id: string;
  name: string;
  nasa_jpl_url?: string;
  absolute_magnitude_h?: number;
  estimated_diameter?: {
    meters?: {
      estimated_diameter_min?: number;
      estimated_diameter_max?: number;
    };
  };
  is_potentially_hazardous_asteroid?: boolean;
  is_sentry_object?: boolean;
  close_approach_data?: RawNeoCloseApproach[];
}

interface RawNeoFeed {
  element_count?: number;
  near_earth_objects?: Record<string, RawNeoObject[]>;
}

export async function getAsteroidsData(
  startDate: string | null,
  endDate: string | null
): Promise<AsteroidsResponse> {
  "use cache";
  cacheLife("nasaAsteroids");
  cacheTag("nasa-asteroids");

  const params = new URLSearchParams({
    api_key: getNasaApiKey(),
  });

  if (startDate) params.set("start_date", startDate);
  if (endDate) params.set("end_date", endDate);

  const raw = await fetchUpstreamJson<RawNeoFeed>(
    `${NASA_API_BASE}/neo/rest/v1/feed?${params.toString()}`,
    "NASA NeoWs"
  );

  const grouped = raw.near_earth_objects ?? {};
  const dates = Object.keys(grouped).sort();
  const asteroids: AsteroidItem[] = [];

  for (const dateKey of dates) {
    const dayObjects = grouped[dateKey] ?? [];
    for (const neo of dayObjects) {
      const approach = neo.close_approach_data?.[0];
      const minM = toFiniteNumber(
        neo.estimated_diameter?.meters?.estimated_diameter_min,
        0
      );
      const maxM = toFiniteNumber(
        neo.estimated_diameter?.meters?.estimated_diameter_max,
        0
      );
      const avgM = roundTo((minM + maxM) / 2, 1);

      asteroids.push({
        id: neo.id,
        name: neo.name.replace(/[()]/g, "").trim(),
        nasaJplUrl: neo.nasa_jpl_url ?? "",
        absoluteMagnitudeH: toFiniteNumber(neo.absolute_magnitude_h, 0),
        diameterMeters: {
          min: roundTo(minM, 1),
          max: roundTo(maxM, 1),
          avg: avgM,
        },
        sizeComparison: formatAsteroidComparison(avgM),
        isPotentiallyHazardous: Boolean(neo.is_potentially_hazardous_asteroid),
        isSentryObject: Boolean(neo.is_sentry_object),
        closeApproachDate: approach?.close_approach_date ?? dateKey,
        closeApproachDateFull: approach?.close_approach_date_full ?? dateKey,
        epochDateCloseApproach: toFiniteNumber(
          approach?.epoch_date_close_approach,
          0
        ),
        relativeVelocityKmh: roundTo(
          toFiniteNumber(approach?.relative_velocity?.kilometers_per_hour, 0),
          1
        ),
        relativeVelocityKms: roundTo(
          toFiniteNumber(approach?.relative_velocity?.kilometers_per_second, 0),
          2
        ),
        missDistanceKm: roundTo(
          toFiniteNumber(approach?.miss_distance?.kilometers, 0),
          0
        ),
        missDistanceLunar: roundTo(
          toFiniteNumber(approach?.miss_distance?.lunar, 0),
          2
        ),
        missDistanceAu: roundTo(
          toFiniteNumber(approach?.miss_distance?.astronomical, 0),
          5
        ),
        orbitingBody: approach?.orbiting_body ?? "Earth",
      });
    }
  }

  // Urutkan dari yang paling dekat dengan Bumi
  asteroids.sort((a, b) => a.missDistanceKm - b.missDistanceKm);

  const hazardousCount = asteroids.filter((a) => a.isPotentiallyHazardous).length;
  const closestAsteroid = asteroids[0] ?? null;
  const largestAsteroid =
    asteroids.reduce<AsteroidItem | null>(
      (best, cur) =>
        !best || cur.diameterMeters.avg > best.diameterMeters.avg ? cur : best,
      null
    ) ?? null;

  return {
    startDate: startDate ?? dates[0] ?? "",
    endDate: endDate ?? dates[dates.length - 1] ?? "",
    totalCount: asteroids.length,
    hazardousCount,
    closestAsteroid,
    largestAsteroid,
    asteroids,
    fetchedAt: new Date().toISOString(),
  };
}

// ---------- 3. DONKI (Space Weather: Solar Flares, GST, CME) ----------

interface RawDonkiFlare {
  flrID?: string;
  classType?: string;
  beginTime?: string;
  peakTime?: string;
  endTime?: string;
  sourceLocation?: string;
  activeRegionNum?: number;
  link?: string;
}

interface RawDonkiGst {
  gstID?: string;
  startTime?: string;
  allKpIndex?: Array<{ kpIndex?: number }>;
  link?: string;
}

interface RawDonkiCme {
  activityID?: string;
  startTime?: string;
  note?: string;
  cmeAnalyses?: Array<{ speed?: number; isMostAccurate?: boolean }>;
  link?: string;
}

async function fetchDonkiArray<T>(
  endpoint: string,
  params: URLSearchParams
): Promise<T[]> {
  const res = await fetchUpstreamJson<T[] | null>(
    `${NASA_API_BASE}/DONKI/${endpoint}?${params.toString()}`,
    `NASA DONKI ${endpoint}`
  );
  return Array.isArray(res) ? res : [];
}

export async function getSpaceWeatherData(
  startDate: string | null,
  endDate: string | null
): Promise<SpaceWeatherResponse> {
  "use cache";
  cacheLife("nasaSpaceWeather");
  cacheTag("nasa-space-weather");

  const params = new URLSearchParams({
    api_key: getNasaApiKey(),
  });
  if (startDate) params.set("startDate", startDate);
  if (endDate) params.set("endDate", endDate);

  const [flaresRes, gstsRes, cmesRes] = await Promise.allSettled([
    fetchDonkiArray<RawDonkiFlare>("FLR", params),
    fetchDonkiArray<RawDonkiGst>("GST", params),
    fetchDonkiArray<RawDonkiCme>("CME", params),
  ]);

  if (
    flaresRes.status === "rejected" &&
    gstsRes.status === "rejected" &&
    cmesRes.status === "rejected"
  ) {
    throw new Error("Gagal mengambil data cuaca antariksa NASA DONKI.");
  }

  const rawFlares = flaresRes.status === "fulfilled" ? flaresRes.value : [];
  const rawGsts = gstsRes.status === "fulfilled" ? gstsRes.value : [];
  const rawCmes = cmesRes.status === "fulfilled" ? cmesRes.value : [];

  const flares: SolarFlareItem[] = rawFlares
    .slice(-15)
    .reverse()
    .map((f, idx) => {
      const classType = f.classType ?? "Unknown";
      return {
        id: f.flrID ?? `flr-${idx}`,
        classType,
        beginTime: f.beginTime ?? "",
        peakTime: f.peakTime ?? null,
        endTime: f.endTime ?? null,
        sourceLocation: f.sourceLocation || null,
        activeRegionNum:
          typeof f.activeRegionNum === "number" ? f.activeRegionNum : null,
        severity: classifySolarFlare(classType),
        link: f.link ?? null,
      };
    });

  const geomagneticStorms: GeomagneticStormItem[] = rawGsts
    .slice(-10)
    .reverse()
    .map((g, idx) => {
      const kpValues = (g.allKpIndex ?? []).map((entry) =>
        toFiniteNumber(entry.kpIndex, 0)
      );
      const maxKpIndex = kpValues.length > 0 ? Math.max(...kpValues) : 0;
      return {
        id: g.gstID ?? `gst-${idx}`,
        startTime: g.startTime ?? "",
        maxKpIndex: roundTo(maxKpIndex, 2),
        severity: classifyGeomagneticStorm(maxKpIndex),
        link: g.link ?? null,
      };
    });

  const cmes: CmeItem[] = rawCmes
    .slice(-10)
    .reverse()
    .map((c, idx) => {
      const preferred =
        c.cmeAnalyses?.find((a) => a.isMostAccurate) ?? c.cmeAnalyses?.[0];
      return {
        id: c.activityID ?? `cme-${idx}`,
        startTime: c.startTime ?? "",
        speedKms:
          typeof preferred?.speed === "number"
            ? roundTo(preferred.speed, 1)
            : null,
        note: (c.note ?? "").slice(0, 280),
        link: c.link ?? null,
      };
    });

  const { status, summary } = computeSpaceWeatherStatus(
    flares.slice(0, 5).map((f) => f.severity),
    geomagneticStorms.slice(0, 5).map((g) => g.severity)
  );

  return {
    overallStatus: status,
    summary,
    flares,
    geomagneticStorms,
    cmes,
    fetchedAt: new Date().toISOString(),
  };
}

// ---------- 4. NASA Image & Video Library ----------

interface RawMediaCollection {
  collection?: {
    metadata?: {
      total_hits?: number;
    };
    items?: Array<{
      href?: string;
      data?: Array<{
        nasa_id?: string;
        title?: string;
        description?: string;
        date_created?: string;
        center?: string;
        media_type?: string;
        keywords?: string[];
      }>;
      links?: Array<{
        href?: string;
        rel?: string;
        render?: string;
      }>;
    }>;
  };
}

export async function searchNasaMedia(
  query: string,
  mediaType: NasaMediaType,
  page: number
): Promise<NasaMediaResponse> {
  "use cache";
  cacheLife("nasaMedia");
  cacheTag("nasa-media");

  const params = new URLSearchParams({
    q: query,
    media_type: mediaType,
    page: String(page),
    page_size: "18",
  });

  const raw = await fetchUpstreamJson<RawMediaCollection>(
    `${NASA_IMAGES_BASE}/search?${params.toString()}`,
    "NASA Media Library"
  );

  const rawItems = raw.collection?.items ?? [];
  const items: NasaMediaItem[] = rawItems
    .map((entry): NasaMediaItem | null => {
      const meta = entry.data?.[0];
      if (!meta?.nasa_id) return null;
      const previewLink =
        entry.links?.find((l) => l.rel === "preview")?.href ??
        entry.links?.[0]?.href ??
        null;

      return {
        nasaId: meta.nasa_id,
        title: meta.title ?? meta.nasa_id,
        description: (meta.description ?? "").slice(0, 500),
        dateCreated: meta.date_created ?? "",
        center: meta.center ?? null,
        mediaType:
          meta.media_type === "video" || meta.media_type === "audio"
            ? meta.media_type
            : "image",
        keywords: Array.isArray(meta.keywords) ? meta.keywords.slice(0, 8) : [],
        previewUrl: previewLink,
        assetManifestUrl: entry.href ?? "",
      };
    })
    .filter((item): item is NasaMediaItem => item !== null);

  return {
    query,
    mediaType,
    page,
    totalHits: toFiniteNumber(raw.collection?.metadata?.total_hits, items.length),
    items,
    fetchedAt: new Date().toISOString(),
  };
}

// ---------- 5. Earth Observation (NASA EPIC + EONET) ----------

interface RawEpicItem {
  identifier?: string;
  caption?: string;
  image?: string;
  date?: string;
  centroid_coordinates?: {
    lat?: number;
    lon?: number;
  };
  dscovr_j2000_position?: {
    x?: number;
    y?: number;
    z?: number;
  };
}

interface RawEonetResponse {
  events?: Array<{
    id?: string;
    title?: string;
    link?: string;
    categories?: Array<{ title?: string }>;
    geometry?: Array<{
      date?: string;
      type?: string;
      coordinates?: unknown;
      magnitudeValue?: number | null;
      magnitudeUnit?: string | null;
    }>;
  }>;
}

function buildEpicImageUrl(dateStr: string, imageName: string): string {
  const datePart = dateStr.split(" ")[0] ?? "";
  const [year, month, day] = datePart.split("-");
  if (!year || !month || !day || !imageName) return "";
  return `${NASA_EPIC_BASE}/archive/natural/${year}/${month}/${day}/jpg/${imageName}.jpg`;
}

function extractPointCoordinates(
  coords: unknown
): { lat: number; lon: number } | null {
  if (!Array.isArray(coords) || coords.length < 2) return null;
  if (typeof coords[0] === "number" && typeof coords[1] === "number") {
    return { lon: roundTo(coords[0], 4), lat: roundTo(coords[1], 4) };
  }
  return null;
}

export async function getEarthObservationData(
  eventLimit: number
): Promise<EarthObservationResponse> {
  "use cache";
  cacheLife("nasaEarth");
  cacheTag("nasa-earth");

  const [epicResult, eonetResult] = await Promise.allSettled([
    fetchUpstreamJson<RawEpicItem[]>(
      `${NASA_EPIC_BASE}/api/natural`,
      "NASA EPIC"
    ),
    fetchUpstreamJson<RawEonetResponse>(
      `${NASA_EONET_BASE}/events?status=open&limit=${eventLimit}`,
      "NASA EONET"
    ),
  ]);

  if (epicResult.status === "rejected" && eonetResult.status === "rejected") {
    throw new Error(
      `Gagal mengambil data observasi Bumi (EPIC & EONET tidak merespons).`
    );
  }

  const rawEpics =
    epicResult.status === "fulfilled" && Array.isArray(epicResult.value)
      ? epicResult.value
      : [];

  const epicImages: EpicImageItem[] = rawEpics.slice(0, 8).map((item, idx) => {
    const pos = item.dscovr_j2000_position;
    const dscovrDistanceKm =
      pos &&
      typeof pos.x === "number" &&
      typeof pos.y === "number" &&
      typeof pos.z === "number"
        ? roundTo(Math.hypot(pos.x, pos.y, pos.z), 0)
        : null;

    return {
      identifier: item.identifier ?? `epic-${idx}`,
      caption: item.caption ?? "Foto Bumi utuh dari satelit DSCOVR EPIC",
      date: item.date ?? "",
      imageUrl: buildEpicImageUrl(item.date ?? "", item.image ?? ""),
      centroidCoordinates: {
        lat: roundTo(toFiniteNumber(item.centroid_coordinates?.lat, 0), 4),
        lon: roundTo(toFiniteNumber(item.centroid_coordinates?.lon, 0), 4),
      },
      dscovrDistanceKm,
    };
  });

  const rawEvents =
    eonetResult.status === "fulfilled" &&
    Array.isArray(eonetResult.value?.events)
      ? eonetResult.value.events
      : [];

  const eonetEvents: EonetEventItem[] = rawEvents.map((ev, idx) => {
    const latestGeo =
      ev.geometry && ev.geometry.length > 0
        ? ev.geometry[ev.geometry.length - 1]
        : null;

    return {
      id: ev.id ?? `eonet-${idx}`,
      title: ev.title ?? "Kejadian Alam Aktif",
      link: ev.link ?? null,
      categories: (ev.categories ?? [])
        .map((c) => c.title)
        .filter((t): t is string => Boolean(t)),
      latestDate: latestGeo?.date ?? null,
      coordinates: extractPointCoordinates(latestGeo?.coordinates),
      magnitudeValue:
        typeof latestGeo?.magnitudeValue === "number"
          ? latestGeo.magnitudeValue
          : null,
      magnitudeUnit: latestGeo?.magnitudeUnit ?? null,
    };
  });

  return {
    epicImages,
    eonetEvents,
    fetchedAt: new Date().toISOString(),
  };
}

// ---------- 6. Live ISS Position ----------

interface RawIssPosition {
  name?: string;
  id?: number;
  latitude?: number;
  longitude?: number;
  altitude?: number;
  velocity?: number;
  visibility?: string;
  footprint?: number;
  timestamp?: number;
  solar_lat?: number;
  solar_lon?: number;
}

interface RawOpenNotifyIss {
  timestamp?: number;
  iss_position?: {
    latitude?: string;
    longitude?: string;
  };
}

export async function getIssPositionData(): Promise<IssPositionResponse> {
  "use cache";
  cacheLife("satelliteLive");
  cacheTag("satellite-iss");

  try {
    const raw = await fetchUpstreamJson<RawIssPosition>(
      ISS_API_URL,
      "WhereTheISS"
    );

    const latitude = roundTo(toFiniteNumber(raw.latitude, 0), 4);
    const longitude = roundTo(toFiniteNumber(raw.longitude, 0), 4);

    return {
      id: toFiniteNumber(raw.id, 25544),
      name: raw.name ?? "iss",
      latitude,
      longitude,
      altitudeKm: roundTo(toFiniteNumber(raw.altitude, 420), 2),
      velocityKmh: roundTo(toFiniteNumber(raw.velocity, 27600), 1),
      visibility: raw.visibility ?? "unknown",
      footprintKm: roundTo(toFiniteNumber(raw.footprint, 4500), 1),
      timestamp: toFiniteNumber(raw.timestamp, Math.floor(Date.now() / 1000)),
      solarLat: roundTo(toFiniteNumber(raw.solar_lat, 0), 4),
      solarLon: roundTo(toFiniteNumber(raw.solar_lon, 0), 4),
      overIndonesia: isOverIndonesia(latitude, longitude),
      fetchedAt: new Date().toISOString(),
    };
  } catch {
    const fallback = await fetchUpstreamJson<RawOpenNotifyIss>(
      ISS_FALLBACK_URL,
      "OpenNotify ISS"
    );
    const latitude = roundTo(
      toFiniteNumber(fallback.iss_position?.latitude, 0),
      4
    );
    const longitude = roundTo(
      toFiniteNumber(fallback.iss_position?.longitude, 0),
      4
    );

    return {
      id: 25544,
      name: "iss",
      latitude,
      longitude,
      altitudeKm: 420,
      velocityKmh: 27600,
      visibility: "unknown",
      footprintKm: 4500,
      timestamp: toFiniteNumber(
        fallback.timestamp,
        Math.floor(Date.now() / 1000)
      ),
      solarLat: 0,
      solarLon: 0,
      overIndonesia: isOverIndonesia(latitude, longitude),
      fetchedAt: new Date().toISOString(),
    };
  }
}
