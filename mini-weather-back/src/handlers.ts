import type {
  AirQualityData,
  ForecastData,
  Place,
  ReverseGeocodeData,
} from '../../shared/api';
import { cachedFetch, type CachePolicy, type CacheResult } from './cache';
import { parseCoordinates, parseGeocodeParams, parseLang } from './validate';
import { HttpError } from './errors';
import { fetchAirQuality, fetchForecast, fetchPlaces, fetchReverse } from './upstream';
import type { Env } from './types';

type Ctx = Pick<ExecutionContext, 'waitUntil'> | undefined;

export interface HandlerResult<T> {
  result: CacheResult<T>;
  /** Cache-Control destiné au navigateur. */
  clientMaxAge: number;
}

const WEATHER_POLICY: CachePolicy = { ttl: 10 * 60, staleTtl: 6 * 60 * 60 };
const AIR_POLICY: CachePolicy = { ttl: 30 * 60, staleTtl: 6 * 60 * 60 };
const GEO_POLICY: CachePolicy = { ttl: 24 * 60 * 60, staleTtl: 7 * 24 * 60 * 60 };
const REVERSE_POLICY: CachePolicy = { ttl: 7 * 24 * 60 * 60, staleTtl: 30 * 24 * 60 * 60 };

export async function handleWeather(
  params: URLSearchParams,
  env: Env,
  ctx: Ctx,
): Promise<HandlerResult<ForecastData>> {
  const { lat, lon } = parseCoordinates(params);
  const result = await cachedFetch(`weather:${lat}:${lon}`, WEATHER_POLICY, ctx, () =>
    fetchForecast(env, lat, lon),
  );
  return { result, clientMaxAge: 60 };
}

export async function handleAirQuality(
  params: URLSearchParams,
  env: Env,
  ctx: Ctx,
): Promise<HandlerResult<AirQualityData>> {
  const { lat, lon } = parseCoordinates(params);
  const result = await cachedFetch(`air:${lat}:${lon}`, AIR_POLICY, ctx, () =>
    fetchAirQuality(env, lat, lon),
  );
  return { result, clientMaxAge: 300 };
}

export async function handleGeocode(
  params: URLSearchParams,
  env: Env,
  ctx: Ctx,
): Promise<HandlerResult<Place[]>> {
  const { q, count, lang } = parseGeocodeParams(params);
  const result = await cachedFetch(
    `geo:${lang}:${count}:${q.toLowerCase()}`,
    GEO_POLICY,
    ctx,
    () => fetchPlaces(env, q, count, lang),
  );
  return { result, clientMaxAge: 3600 };
}

export async function handleReverse(
  params: URLSearchParams,
  env: Env,
  ctx: Ctx,
): Promise<HandlerResult<ReverseGeocodeData>> {
  const { lat, lon } = parseCoordinates(params);
  const lang = parseLang(params);
  const result = await cachedFetch(`rev:${lang}:${lat}:${lon}`, REVERSE_POLICY, ctx, async () => {
    const place = await fetchReverse(env, lat, lon, lang);
    // Un échec n'est jamais mis en cache : « aucun lieu connu » non plus.
    if (!place) throw new HttpError(404, 'not_found', 'No place found for these coordinates');
    return place;
  });
  return { result, clientMaxAge: 86400 };
}
