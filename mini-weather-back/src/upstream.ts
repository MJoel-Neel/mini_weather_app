import type {
  AirQualityData,
  ForecastData,
  Place,
  ReverseGeocodeData,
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
export async function fetchJson(url: URL, userAgent = 'MiniWeatherApp/2.0'): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetch(url.toString(), {
      signal: controller.signal,
      headers: { Accept: 'application/json', 'User-Agent': userAgent },
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new HttpError(504, 'upstream_timeout', 'The weather provider did not answer in time');
    }
    console.warn(JSON.stringify({
      level: 'warn', event: 'upstream_unreachable', host: url.host,
      error: error instanceof Error ? error.message.slice(0, 200) : 'unknown',
    }));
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
    console.warn(JSON.stringify({ level: 'warn', event: 'upstream_error', host: url.host, status: response.status }));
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

const REVERSE_USER_AGENT = 'MiniWeatherApp/2.0 (+https://github.com/MJoel-Neel/mini_weather_app)';

interface ReverseAddress {
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
  hamlet?: string;
  suburb?: string;
  county?: string;
  state?: string;
  region?: string;
  country?: string;
  country_code?: string;
}

/**
 * Géocodage inverse via Nominatim (OpenStreetMap). Open-Meteo n'en propose pas.
 * La politique d'usage de Nominatim impose un User-Agent identifiant et un cache :
 * les appels passent par le cache du Worker (coordonnées arrondies à 2 décimales).
 * Renvoie null si aucun lieu n'est connu à ces coordonnées (océan, désert…).
 */
export async function fetchReverse(env: Env, lat: number, lon: number, lang: string): Promise<ReverseGeocodeData | null> {
  const url = new URL(env.REVERSE_API_URL ?? 'https://nominatim.openstreetmap.org/reverse');
  url.searchParams.set('format', 'jsonv2');
  url.searchParams.set('lat', String(lat));
  url.searchParams.set('lon', String(lon));
  url.searchParams.set('zoom', '10');
  url.searchParams.set('addressdetails', '1');
  url.searchParams.set('accept-language', lang);

  const data = await fetchJson(url, REVERSE_USER_AGENT);
  if (!isRecord(data)) {
    throw new HttpError(502, 'upstream_unavailable', 'The reverse geocoding provider returned unexpected data');
  }
  if (!isRecord(data.address)) return null; // {"error":"Unable to geocode"}
  const a = data.address as ReverseAddress;
  const name = a.city ?? a.town ?? a.village ?? a.municipality ?? a.hamlet ?? a.suburb ?? a.county;
  if (!name) return null;
  const admin1 = a.state ?? a.region;
  return {
    name,
    ...(admin1 && admin1 !== name ? { admin1 } : {}),
    ...(a.country ? { country: a.country } : {}),
    ...(a.country_code ? { countryCode: a.country_code.toUpperCase() } : {}),
  };
}
