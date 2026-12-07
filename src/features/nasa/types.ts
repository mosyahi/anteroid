export interface ApodItem {
  date: string;
  title: string;
  explanation: string;
  url: string;
  hdurl: string | null;
  mediaType: "image" | "video";
  thumbnailUrl: string | null;
  copyright: string | null;
}

export interface ApodResponse {
  source: "nasa-api" | "nasa-science";
  items: ApodItem[];
  fetchedAt: string;
}

export interface AsteroidItem {
  id: string;
  name: string;
  nasaJplUrl: string;
  absoluteMagnitudeH: number;
  diameterMeters: {
    min: number;
    max: number;
    avg: number;
  };
  sizeComparison: string;
  isPotentiallyHazardous: boolean;
  isSentryObject: boolean;
  closeApproachDate: string;
  closeApproachDateFull: string;
  epochDateCloseApproach: number;
  relativeVelocityKmh: number;
  relativeVelocityKms: number;
  missDistanceKm: number;
  missDistanceLunar: number;
  missDistanceAu: number;
  orbitingBody: string;
}

export interface AsteroidsResponse {
  startDate: string;
  endDate: string;
  totalCount: number;
  hazardousCount: number;
  closestAsteroid: AsteroidItem | null;
  largestAsteroid: AsteroidItem | null;
  asteroids: AsteroidItem[];
  fetchedAt: string;
}

export type SpaceWeatherSeverity = "low" | "moderate" | "strong" | "extreme";
export type SpaceWeatherStatus = "tenang" | "aktif" | "waspada" | "badai";

export interface SolarFlareItem {
  id: string;
  classType: string;
  beginTime: string;
  peakTime: string | null;
  endTime: string | null;
  sourceLocation: string | null;
  activeRegionNum: number | null;
  severity: SpaceWeatherSeverity;
  link: string | null;
}

export interface GeomagneticStormItem {
  id: string;
  startTime: string;
  maxKpIndex: number;
  severity: SpaceWeatherSeverity;
  link: string | null;
}

export interface CmeItem {
  id: string;
  startTime: string;
  speedKms: number | null;
  note: string;
  link: string | null;
}

export interface SpaceWeatherResponse {
  overallStatus: SpaceWeatherStatus;
  summary: string;
  flares: SolarFlareItem[];
  geomagneticStorms: GeomagneticStormItem[];
  cmes: CmeItem[];
  fetchedAt: string;
}

export type NasaMediaType = "image" | "video" | "audio";

export interface NasaMediaItem {
  nasaId: string;
  title: string;
  description: string;
  dateCreated: string;
  center: string | null;
  mediaType: NasaMediaType;
  keywords: string[];
  previewUrl: string | null;
  assetManifestUrl: string;
}

export interface NasaMediaResponse {
  query: string;
  mediaType: NasaMediaType;
  page: number;
  totalHits: number;
  items: NasaMediaItem[];
  fetchedAt: string;
}

export interface EpicImageItem {
  identifier: string;
  caption: string;
  date: string;
  imageUrl: string;
  centroidCoordinates: {
    lat: number;
    lon: number;
  };
  dscovrDistanceKm: number | null;
}

export interface EonetEventItem {
  id: string;
  title: string;
  link: string | null;
  categories: string[];
  latestDate: string | null;
  coordinates: {
    lat: number;
    lon: number;
  } | null;
  magnitudeValue: number | null;
  magnitudeUnit: string | null;
}

export interface EarthObservationResponse {
  epicImages: EpicImageItem[];
  eonetEvents: EonetEventItem[];
  fetchedAt: string;
}

export interface IssPositionResponse {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  altitudeKm: number;
  velocityKmh: number;
  visibility: string;
  footprintKm: number;
  timestamp: number;
  solarLat: number;
  solarLon: number;
  overIndonesia: boolean;
  fetchedAt: string;
}

export interface ApiErrorResponse {
  error: string;
  code: string;
}
