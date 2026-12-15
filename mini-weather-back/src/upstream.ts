import type {
  AirQualityData,
  ForecastData,
  Place,
} from '../../shared/api';
import { HttpError } from './errors';
import type { Env } from './types';

const TIMEOUT_MS = 8000;

const CURRENT = [
  'temperature_2m', 'relative_humidity_2m', 'apparent_temperature', 'is_day',
  'precipitation', 'rain', 'showers', 'snowfall', 'weather_code', 'cloud_cover',
  'pressure_msl', 'surface_pressure', 'wind_speed_10m', 'wind_direction_10m',
  'wind_gusts_10m', 'uv_index', 'visibility', 'dew_point_2m',
];

const HOURLY = [
  'temperature_2m', 'relative_humidity_2m', 'dew_point_2m', 'apparent_temperature',
  'precipitation_probability', 'precipitation', 'rain', 'showers', 'snowfall',
  'snow_depth', 'weathercode', 'cloud_cover', 'visibility', 'wind_speed_10m',
  'wind_direction_10m', 'wind_gusts_10m', 'uv_index', 'is_day', 'sunshine_duration',
];

const DAILY = [
  'weathercode', 'temperature_2m_max', 'temperature_2m_min',
  'apparent_temperature_max', 'apparent_temperature_min', 'sunrise', 'sunset',
  'uv_index_max', 'precipitation_sum', 'precipitation_probability_max',
  'wind_speed_10m_max', 'wind_direction_10m_dominant',
];

const AIR_CURRENT = [
  'european_aqi', 'us_aqi', 'pm10', 'pm2_5', 'nitrogen_dioxide', 'ozone', 'sulphur_dioxide',
];

function baseUrl(env: Env, kind: 'forecast' | 'geocoding' | 'air'): string {
  const hasKey = Boolean(env.OPEN_METEO_API_KEY);
  if (kind === 'forecast') {
    return env.FORECAST_API_URL ??
      (hasKey ? 'https://customer-api.open-meteo.com/v1/forecast' : 'https://api.open-meteo.com/v1/forecast');
  }
  if (kind === 'geocoding') {
    return env.GEOCODING_API_URL ??
      (hasKey
        ? 'https://customer-geocoding-api.open-meteo.com/v1/search'
        : 'https://geocoding-api.open-meteo.com/v1/search');
  }
  return env.AIR_QUALITY_API_URL ??
    (hasKey
      ? 'https://customer-air-quality-api.open-meteo.com/v1/air-quality'
      : 'https://air-quality-api.open-meteo.com/v1/air-quality');
}

function withKey(url: URL, env: Env): URL {
  if (env.OPEN_METEO_API_KEY) url.searchParams.set('apikey', env.OPEN_METEO_API_KEY);
  return url;
}

/** Appelle un fournisseur avec délai maximal et traduit les échecs en HttpError. */
export async function fetchJson(url: URL): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetch(url.toString(), {
      signal: controller.signal,
      headers: { Accept: 'application/json', 'User-Agent': 'MiniWeatherApp/2.0' },
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new HttpError(504, 'upstream_timeout', 'The weather provider did not answer in time');
    }
    throw new HttpError(502, 'upstream_unavailable', 'The weather provider is unreachable');
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 429) {
    let reason = '';
    try {
      reason = String(((await response.json()) as { reason?: string }).reason ?? '');
    } catch {
      /* corps non JSON : on ignore */
    }
    console.warn(JSON.stringify({ level: 'warn', event: 'upstream_429', reason: reason.slice(0, 200) }));
    throw new HttpError(
      429,
      'upstream_rate_limited',
      'The weather provider quota is exhausted, retry later',
      { 'Retry-After': '60' },
    );
  }
  if (!response.ok) {
    console.warn(JSON.stringify({ level: 'warn', event: 'upstream_error', status: response.status }));
    throw new HttpError(502, 'upstream_unavailable', 'The weather provider returned an error');
  }
  try {
    return await response.json();
  } catch {
    throw new HttpError(502, 'upstream_unavailable', 'The weather provider returned invalid data');
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export async function fetchForecast(env: Env, lat: number, lon: number): Promise<ForecastData> {
  const url = new URL(baseUrl(env, 'forecast'));
  url.searchParams.set('latitude', String(lat));
  url.searchParams.set('longitude', String(lon));
  url.searchParams.set('timezone', 'auto');
  url.searchParams.set('forecast_days', '7');
  url.searchParams.set('past_days', '1');
  url.searchParams.set('current', CURRENT.join(','));
  url.searchParams.set('hourly', HOURLY.join(','));
  url.searchParams.set('daily', DAILY.join(','));
  url.searchParams.set('minutely_15', 'precipitation');
  url.searchParams.set('forecast_minutely_15', '24');

  const data = await fetchJson(withKey(url, env));
  if (
    !isRecord(data) ||
    !isRecord(data.current) ||
    !isRecord(data.hourly) || !Array.isArray(data.hourly.time) ||
    !isRecord(data.daily) || !Array.isArray(data.daily.time) ||
    typeof data.timezone !== 'string'
  ) {
    throw new HttpError(502, 'upstream_unavailable', 'The weather provider returned unexpected data');
  }
  return data as unknown as ForecastData;
}

export async function fetchAirQuality(env: Env, lat: number, lon: number): Promise<AirQualityData> {
  const url = new URL(baseUrl(env, 'air'));
  url.searchParams.set('latitude', String(lat));
  url.searchParams.set('longitude', String(lon));
  url.searchParams.set('timezone', 'auto');
  url.searchParams.set('current', AIR_CURRENT.join(','));

  const data = await fetchJson(withKey(url, env));
  if (!isRecord(data) || !isRecord(data.current)) {
    throw new HttpError(502, 'upstream_unavailable', 'The air quality provider returned unexpected data');
  }
  return data as unknown as AirQualityData;
}

interface GeocodingResult {
  id?: number;
  name?: string;
  latitude?: number;
  longitude?: number;
  feature_code?: string;
  country_code?: string;
  country?: string;
  admin1?: string;
  timezone?: string;
}

export async function fetchPlaces(
  env: Env,
  q: string,
  count: number,
  lang: string,
): Promise<Place[]> {
  const url = new URL(baseUrl(env, 'geocoding'));
  url.searchParams.set('name', q);
  url.searchParams.set('count', String(count));
  url.searchParams.set('language', lang);
  url.searchParams.set('format', 'json');

  const data = await fetchJson(withKey(url, env));
  if (!isRecord(data)) {
    throw new HttpError(502, 'upstream_unavailable', 'The geocoding provider returned unexpected data');
  }
  const results = Array.isArray(data.results) ? (data.results as GeocodingResult[]) : [];

  const places: Place[] = [];
  for (const item of results) {
    if (
      typeof item.name !== 'string' ||
      typeof item.latitude !== 'number' ||
      typeof item.longitude !== 'number'
    ) continue;
    places.push({
      id: item.id !== undefined ? String(item.id) : `${item.latitude},${item.longitude}`,
      name: item.name,
      ...(item.admin1 ? { admin1: item.admin1 } : {}),
      ...(item.country ? { country: item.country } : {}),
      ...(item.country_code ? { countryCode: item.country_code } : {}),
      latitude: item.latitude,
      longitude: item.longitude,
      ...(item.timezone ? { timezone: item.timezone } : {}),
      ...(item.feature_code === 'PCLI' ? { isCountry: true } : {}),
    });
  }
  return places;
}
