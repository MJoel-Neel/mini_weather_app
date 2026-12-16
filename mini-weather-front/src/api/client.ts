import type { AirQualityData, ApiResponse, ErrorCode, ForecastData, Place, ReverseGeocodeData } from '@shared/api';

export type ClientErrorCode = ErrorCode | 'network' | 'config' | 'unknown';

export class ApiError extends Error {
  readonly code: ClientErrorCode;
  readonly status: number;

  constructor(code: ClientErrorCode, status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

const TIMEOUT_MS = 15_000;

/** Adresse de l'API : VITE_API_URL en production, Worker local en développement. */
export function getApiBase(): string | null {
  const fromEnv = import.meta.env.VITE_API_URL as string | undefined;
  if (fromEnv && fromEnv.trim()) return fromEnv.trim().replace(/\/+$/, '');
  return import.meta.env.DEV ? 'http://localhost:8787' : null;
}

export interface Fetched<T> {
  data: T;
  fetchedAt: string;
  stale: boolean;
}

async function request<T>(path: string, params: Record<string, string | number>, signal?: AbortSignal): Promise<Fetched<T>> {
  const base = getApiBase();
  if (!base) throw new ApiError('config', 0, 'VITE_API_URL manquant');

  const url = new URL(`${base}${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));

  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;

  let res: Response;
  try {
    res = await fetch(url, { signal: combined, headers: { Accept: 'application/json' } });
  } catch (error) {
    if (signal?.aborted) throw error; // annulation volontaire : on laisse React Query gérer
    throw new ApiError('network', 0, error instanceof Error ? error.message : 'network');
  }

  const body = await res.json().then(
    (json: unknown) => json as ApiResponse<T>,
    () => null,
  );

  if (body && body.success === true) {
    return { data: body.data, fetchedAt: body.fetchedAt, stale: body.stale };
  }
  if (body && body.success === false) {
    throw new ApiError(body.error.code, res.status, body.error.message);
  }
  throw new ApiError(res.status >= 500 ? 'upstream_unavailable' : 'unknown', res.status, `HTTP ${res.status}`);
}

export const fetchForecast = (p: { latitude: number; longitude: number }, signal?: AbortSignal) =>
  request<ForecastData>('/api/weather', { lat: p.latitude, lon: p.longitude }, signal);

export const fetchAirQuality = (p: { latitude: number; longitude: number }, signal?: AbortSignal) =>
  request<AirQualityData>('/api/air-quality', { lat: p.latitude, lon: p.longitude }, signal);

export const fetchPlaces = (q: string, lang: string, signal?: AbortSignal) =>
  request<Place[]>('/api/geocode', { q, lang }, signal);

export const fetchReverse = (p: { latitude: number; longitude: number }, lang: string, signal?: AbortSignal) =>
  request<ReverseGeocodeData>('/api/reverse', { lat: p.latitude, lon: p.longitude, lang }, signal);
