import { vi } from 'vitest';
import type { Env } from '../src/types';

export const ORIGIN = 'https://mjminiweatherapp.vercel.app';

export const baseEnv: Env = { ALLOWED_ORIGINS: `${ORIGIN},http://localhost:5173` };

export function forecastFixture() {
  return {
    latitude: 48.86,
    longitude: 2.35,
    timezone: 'Europe/Paris',
    timezone_abbreviation: 'CET',
    utc_offset_seconds: 3600,
    elevation: 42,
    current_units: {},
    current: { time: '2026-12-15T08:45', temperature_2m: 6.1, weather_code: 3, is_day: 1 },
    hourly_units: {},
    hourly: { time: ['2026-12-15T00:00'], temperature_2m: [5] },
    daily_units: {},
    daily: { time: ['2026-12-15'], temperature_2m_max: [8] },
  };
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/** Installe un faux fetch et renvoie le mock pour inspecter les appels. */
export function stubFetch(impl: (url: URL, init?: RequestInit) => Response | Promise<Response>) {
  const mock = vi.fn(async (input: string | URL | Request, init?: RequestInit) => impl(new URL(String(input)), init));
  vi.stubGlobal('fetch', mock);
  return mock;
}

export function api(path: string, init?: RequestInit): Request {
  return new Request(`https://api.test${path}`, init);
}
