import type { SatelliteCatalogResponse } from "./satellites";
import type {
  ApiErrorResponse,
  ApodResponse,
  AsteroidsResponse,
  EarthObservationResponse,
  IssPositionResponse,
  NasaMediaResponse,
  NasaMediaType,
  SpaceWeatherResponse,
} from "./types";

async function fetchLocalApi<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(path, { signal });
  if (!response.ok) {
    let message = `Request gagal (${response.status})`;
    try {
      const errBody = (await response.json()) as Partial<ApiErrorResponse>;
      if (errBody.error) message = errBody.error;
    } catch {
      // Abaikan parse error
    }
    throw new Error(message);
  }
  return (await response.json()) as T;
}

export function fetchApod(options?: {
  date?: string;
  count?: number;
  signal?: AbortSignal;
}): Promise<ApodResponse> {
  const params = new URLSearchParams();
  if (options?.date) params.set("date", options.date);
  if (options?.count) params.set("count", String(options.count));
  const qs = params.toString();
  return fetchLocalApi<ApodResponse>(
    `/api/nasa/apod${qs ? `?${qs}` : ""}`,
    options?.signal
  );
}

export function fetchAsteroids(options?: {
  startDate?: string;
  endDate?: string;
  signal?: AbortSignal;
}): Promise<AsteroidsResponse> {
  const params = new URLSearchParams();
  if (options?.startDate) params.set("start_date", options.startDate);
  if (options?.endDate) params.set("end_date", options.endDate);
  const qs = params.toString();
  return fetchLocalApi<AsteroidsResponse>(
    `/api/nasa/asteroids${qs ? `?${qs}` : ""}`,
    options?.signal
  );
}

export function fetchSpaceWeather(options?: {
  startDate?: string;
  endDate?: string;
  signal?: AbortSignal;
}): Promise<SpaceWeatherResponse> {
  const params = new URLSearchParams();
  if (options?.startDate) params.set("start_date", options.startDate);
  if (options?.endDate) params.set("end_date", options.endDate);
  const qs = params.toString();
  return fetchLocalApi<SpaceWeatherResponse>(
    `/api/nasa/space-weather${qs ? `?${qs}` : ""}`,
    options?.signal
  );
}

export function fetchNasaMedia(options: {
  query: string;
  mediaType?: NasaMediaType;
  page?: number;
  signal?: AbortSignal;
}): Promise<NasaMediaResponse> {
  const params = new URLSearchParams({
    q: options.query,
    media_type: options.mediaType ?? "image",
    page: String(options.page ?? 1),
  });
  return fetchLocalApi<NasaMediaResponse>(
    `/api/nasa/media?${params.toString()}`,
    options.signal
  );
}

export function fetchEarthObservation(options?: {
  limit?: number;
  signal?: AbortSignal;
}): Promise<EarthObservationResponse> {
  const params = new URLSearchParams();
  if (options?.limit) params.set("limit", String(options.limit));
  const qs = params.toString();
  return fetchLocalApi<EarthObservationResponse>(
    `/api/nasa/earth${qs ? `?${qs}` : ""}`,
    options?.signal
  );
}

export function fetchIssPosition(
  signal?: AbortSignal
): Promise<IssPositionResponse> {
  return fetchLocalApi<IssPositionResponse>("/api/satellites/iss", signal);
}

export function fetchSatelliteCatalog(
  signal?: AbortSignal
): Promise<SatelliteCatalogResponse> {
  return fetchLocalApi<SatelliteCatalogResponse>(
    "/api/satellites/catalog",
    signal
  );
}
