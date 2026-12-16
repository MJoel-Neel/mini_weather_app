import { HttpError } from './errors';

const LANG = /^[a-z]{2}$/;

function bad(message: string): HttpError {
  return new HttpError(400, 'bad_request', message);
}

function parseNumber(raw: string | null, name: string, min: number, max: number): number {
  if (raw === null || raw.trim() === '') throw bad(`Missing parameter: ${name}`);
  const value = Number(raw);
  if (!Number.isFinite(value) || value < min || value > max) {
    throw bad(`Invalid parameter: ${name} must be between ${min} and ${max}`);
  }
  return value;
}

/** Arrondi à 2 décimales (≈ 1 km) : améliore le taux de réussite du cache. */
export function roundCoordinate(value: number): number {
  return Math.round(value * 100) / 100;
}

export function parseCoordinates(params: URLSearchParams): { lat: number; lon: number } {
  const lat = roundCoordinate(parseNumber(params.get('lat'), 'lat', -90, 90));
  const lon = roundCoordinate(parseNumber(params.get('lon'), 'lon', -180, 180));
  return { lat, lon };
}

export function parseLang(params: URLSearchParams): string {
  const lang = (params.get('lang') ?? 'en').toLowerCase();
  if (!LANG.test(lang)) throw bad('Parameter lang must be a 2-letter language code');
  return lang;
}

export function parseGeocodeParams(params: URLSearchParams): {
  q: string;
  count: number;
  lang: string;
} {
  const q = (params.get('q') ?? '').trim().replace(/\s+/g, ' ');
  if (q.length < 2) throw bad('Parameter q must contain at least 2 characters');
  if (q.length > 100) throw bad('Parameter q must contain at most 100 characters');

  const rawCount = params.get('count');
  let count = 8;
  if (rawCount !== null) {
    const parsed = Number(rawCount);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 10) {
      throw bad('Parameter count must be an integer between 1 and 10');
    }
    count = parsed;
  }

  const lang = (params.get('lang') ?? 'en').toLowerCase();
  if (!LANG.test(lang)) throw bad('Parameter lang must be a 2-letter language code');

  return { q, count, lang };
}
