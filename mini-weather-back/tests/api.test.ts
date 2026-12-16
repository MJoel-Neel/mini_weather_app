import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { handle } from '../src/index';
import { clearCaches } from '../src/cache';
import { ORIGIN, api, baseEnv, forecastFixture, jsonResponse, stubFetch } from './helpers';

beforeEach(() => {
  clearCaches();
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('/api/weather', () => {
  it('appelle Open-Meteo avec fuseau auto et coordonnées arrondies', async () => {
    const fetchMock = stubFetch(() => jsonResponse(forecastFixture()));
    const res = await handle(api('/api/weather?lat=48.85661&lon=2.35222', { headers: { Origin: ORIGIN } }), baseEnv);
    const body = await res.json() as { success: boolean; stale: boolean; data: { timezone: string } };

    expect(res.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.stale).toBe(false);
    expect(body.data.timezone).toBe('Europe/Paris');
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN);

    const called = fetchMock.mock.calls[0][0] as string;
    const url = new URL(called);
    expect(url.hostname).toBe('api.open-meteo.com');
    expect(url.searchParams.get('timezone')).toBe('auto');
    expect(url.searchParams.get('latitude')).toBe('48.86');
    expect(url.searchParams.get('longitude')).toBe('2.35');
    expect(url.searchParams.get('minutely_15')).toBe('precipitation');
  });

  it('sert la deuxième requête depuis le cache', async () => {
    const fetchMock = stubFetch(() => jsonResponse(forecastFixture()));
    await handle(api('/api/weather?lat=48.85&lon=2.35'), baseEnv);
    await handle(api('/api/weather?lat=48.851&lon=2.349'), baseEnv);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('regroupe les requêtes simultanées en un seul appel amont', async () => {
    const fetchMock = stubFetch(async () => {
      await new Promise((r) => setTimeout(r, 20));
      return jsonResponse(forecastFixture());
    });
    const results = await Promise.all([
      handle(api('/api/weather?lat=10&lon=10'), baseEnv),
      handle(api('/api/weather?lat=10&lon=10'), baseEnv),
      handle(api('/api/weather?lat=10&lon=10'), baseEnv),
    ]);
    expect(results.map((r) => r.status)).toEqual([200, 200, 200]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('renvoie 429 upstream_rate_limited et ne met pas l\'échec en cache', async () => {
    const fetchMock = stubFetch(() => jsonResponse({ error: true, reason: 'Daily API request limit exceeded' }, 429));
    const first = await handle(api('/api/weather?lat=1&lon=1'), baseEnv);
    const body = await first.json() as { error: { code: string } };
    expect(first.status).toBe(429);
    expect(body.error.code).toBe('upstream_rate_limited');
    expect(first.headers.get('Retry-After')).toBe('60');
    expect(body.error).not.toHaveProperty('reason');

    await handle(api('/api/weather?lat=1&lon=1'), baseEnv);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('retombe sur la dernière valeur connue quand le fournisseur échoue', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-15T08:00:00Z'));
    let fail = false;
    stubFetch(() => (fail ? jsonResponse({}, 429) : jsonResponse(forecastFixture())));

    await handle(api('/api/weather?lat=2&lon=2'), baseEnv);
    fail = true;
    vi.setSystemTime(new Date('2026-12-15T08:30:00Z')); // > 10 min : périmé, < 6 h : utilisable

    const res = await handle(api('/api/weather?lat=2&lon=2'), baseEnv);
    const body = await res.json() as { stale: boolean; fetchedAt: string };
    expect(res.status).toBe(200);
    expect(body.stale).toBe(true);
    expect(body.fetchedAt).toBe('2026-12-15T08:00:00.000Z');
  });

  it('ne sert plus de valeur périmée au-delà de 6 h', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-15T00:00:00Z'));
    let fail = false;
    stubFetch(() => (fail ? jsonResponse({}, 429) : jsonResponse(forecastFixture())));
    await handle(api('/api/weather?lat=3&lon=3'), baseEnv);
    fail = true;
    vi.setSystemTime(new Date('2026-12-15T07:00:00Z'));
    const res = await handle(api('/api/weather?lat=3&lon=3'), baseEnv);
    expect(res.status).toBe(429);
  });

  it('traduit une panne réseau en 502 et un délai dépassé en 504', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('network'); }));
    expect((await handle(api('/api/weather?lat=4&lon=4'), baseEnv)).status).toBe(502);

    vi.stubGlobal('fetch', vi.fn(async () => {
      const e = new Error('aborted'); e.name = 'AbortError'; throw e;
    }));
    expect((await handle(api('/api/weather?lat=5&lon=5'), baseEnv)).status).toBe(504);
  });

  it('rejette une réponse amont inattendue sans la mettre en cache', async () => {
    stubFetch(() => jsonResponse({ hello: 'world' }));
    const res = await handle(api('/api/weather?lat=6&lon=6'), baseEnv);
    expect(res.status).toBe(502);
  });

  it('utilise l\'endpoint payant quand une clé est configurée', async () => {
    const fetchMock = stubFetch(() => jsonResponse(forecastFixture()));
    await handle(api('/api/weather?lat=7&lon=7'), { ...baseEnv, OPEN_METEO_API_KEY: 'secret-key' });
    const url = new URL(fetchMock.mock.calls[0][0] as string);
    expect(url.hostname).toBe('customer-api.open-meteo.com');
    expect(url.searchParams.get('apikey')).toBe('secret-key');
  });

  it('refuse les paramètres invalides avec 400', async () => {
    const fetchMock = stubFetch(() => jsonResponse(forecastFixture()));
    const res = await handle(api('/api/weather?lat=abc&lon=2'), baseEnv);
    expect(res.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('/api/geocode', () => {
  it('transmet la langue et normalise les lieux', async () => {
    const fetchMock = stubFetch(() =>
      jsonResponse({
        results: [
          { id: 2589581, name: 'Algérie', latitude: 28, longitude: 3, feature_code: 'PCLI', country_code: 'DZ', country: 'Algérie', timezone: 'Africa/Algiers' },
          { id: 2507480, name: 'Alger', latitude: 36.73, longitude: 3.08, feature_code: 'PPLC', country_code: 'DZ', country: 'Algérie', admin1: 'Alger' },
          { name: 'sans coordonnées' },
        ],
      }),
    );
    const res = await handle(api('/api/geocode?q=Alg%C3%A9rie&lang=fr'), baseEnv);
    const body = await res.json() as { data: Array<Record<string, unknown>> };

    const url = new URL(fetchMock.mock.calls[0][0] as string);
    expect(url.hostname).toBe('geocoding-api.open-meteo.com');
    expect(url.searchParams.get('language')).toBe('fr');
    expect(url.searchParams.get('name')).toBe('Algérie');

    expect(body.data).toHaveLength(2);
    expect(body.data[0]).toMatchObject({ id: '2589581', name: 'Algérie', isCountry: true, countryCode: 'DZ' });
    expect(body.data[1]).toMatchObject({ name: 'Alger', admin1: 'Alger' });
    expect(body.data[1].isCountry).toBeUndefined();
  });

  it('renvoie une liste vide quand rien ne correspond', async () => {
    stubFetch(() => jsonResponse({ generationtime_ms: 0.4 }));
    const res = await handle(api('/api/geocode?q=zzzzzz'), baseEnv);
    expect((await res.json() as { data: unknown[] }).data).toEqual([]);
  });

  it('refuse une requête trop courte', async () => {
    const res = await handle(api('/api/geocode?q=a'), baseEnv);
    expect(res.status).toBe(400);
  });
});

describe('/api/reverse', () => {
  const nominatim = {
    address: { town: 'Montreuil', county: 'Seine-Saint-Denis', state: 'Île-de-France', country: 'France', country_code: 'fr' },
  };

  it('renvoie la ville, la région et le pays avec un User-Agent identifiant', async () => {
    const fetchMock = stubFetch(() => jsonResponse(nominatim));
    const res = await handle(api('/api/reverse?lat=48.8567&lon=2.4412&lang=fr'), { ...baseEnv, REVERSE_API_URL: 'https://rev.test/reverse' });
    const body = await res.json() as { data: Record<string, string> };
    expect(res.status).toBe(200);
    expect(body.data).toEqual({ name: 'Montreuil', admin1: 'Île-de-France', country: 'France', countryCode: 'FR' });

    const url = new URL(fetchMock.mock.calls[0][0] as string);
    expect(url.searchParams.get('lat')).toBe('48.86');
    expect(url.searchParams.get('accept-language')).toBe('fr');
    const headers = (fetchMock.mock.calls[0][1] as RequestInit).headers as Record<string, string>;
    expect(headers['User-Agent']).toContain('MiniWeatherApp');
    expect(headers['User-Agent']).toContain('github.com');
  });

  it('met la réponse en cache', async () => {
    const fetchMock = stubFetch(() => jsonResponse(nominatim));
    await handle(api('/api/reverse?lat=1&lon=1'), baseEnv);
    await handle(api('/api/reverse?lat=1.001&lon=1.002'), baseEnv);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('renvoie 404 quand aucun lieu n\'est connu (océan) et ne le met pas en cache', async () => {
    const fetchMock = stubFetch(() => jsonResponse({ error: 'Unable to geocode' }));
    const res = await handle(api('/api/reverse?lat=0&lon=-30'), baseEnv);
    expect(res.status).toBe(404);
    await handle(api('/api/reverse?lat=0&lon=-30'), baseEnv);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('valide les paramètres', async () => {
    expect((await handle(api('/api/reverse?lat=abc&lon=1'), baseEnv)).status).toBe(400);
    expect((await handle(api('/api/reverse?lat=1&lon=1&lang=francais'), baseEnv)).status).toBe(400);
  });
});

describe('/api/air-quality', () => {
  it('relaie la qualité de l\'air', async () => {
    stubFetch(() => jsonResponse({ latitude: 1, longitude: 2, timezone: 'UTC', current: { european_aqi: 22 }, current_units: {} }));
    const res = await handle(api('/api/air-quality?lat=1&lon=2'), baseEnv);
    const body = await res.json() as { data: { current: { european_aqi: number } } };
    expect(body.data.current.european_aqi).toBe(22);
  });
});

describe('transport, CORS et limites', () => {
  it('répond au préflight sans appeler le fournisseur', async () => {
    const fetchMock = stubFetch(() => jsonResponse({}));
    const res = await handle(api('/api/weather', { method: 'OPTIONS', headers: { Origin: ORIGIN } }), baseEnv);
    expect(res.status).toBe(204);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('n\'ajoute aucun en-tête CORS pour une origine refusée, sans erreur 500', async () => {
    stubFetch(() => jsonResponse(forecastFixture()));
    const res = await handle(api('/api/weather?lat=8&lon=8', { headers: { Origin: 'https://evil.example' } }), baseEnv);
    expect(res.status).toBe(200);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBeNull();
  });

  it('fonctionne sans ALLOWED_ORIGINS (pas de 500) et le signale sur /api/health', async () => {
    const res = await handle(api('/api/health', { headers: { Origin: ORIGIN } }), {});
    const body = await res.json() as { corsConfigured: boolean; originAllowed: boolean };
    expect(res.status).toBe(200);
    expect(body.corsConfigured).toBe(false);
    expect(body.originAllowed).toBe(false);
  });

  it('applique la limitation de débit', async () => {
    const limit = vi.fn(async () => ({ success: false }));
    const fetchMock = stubFetch(() => jsonResponse(forecastFixture()));
    const res = await handle(api('/api/weather?lat=9&lon=9', { headers: { 'CF-Connecting-IP': '203.0.113.9' } }), {
      ...baseEnv,
      RATE_LIMITER: { limit },
    });
    expect(res.status).toBe(429);
    expect((await res.json() as { error: { code: string } }).error.code).toBe('rate_limited');
    expect(limit).toHaveBeenCalledWith({ key: '203.0.113.9' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('renvoie 404 pour une route inconnue et 405 pour POST', async () => {
    expect((await handle(api('/api/nope'), baseEnv)).status).toBe(404);
    expect((await handle(api('/api/weather', { method: 'POST' }), baseEnv)).status).toBe(405);
  });

  it('écrit dans le Cache API quand il est disponible', async () => {
    const store = new Map<string, Response>();
    const put = vi.fn(async (req: Request, res: Response) => { store.set(req.url, res); });
    vi.stubGlobal('caches', { default: { match: async (req: Request) => store.get(req.url)?.clone(), put } });
    stubFetch(() => jsonResponse(forecastFixture()));
    const ctx = { waitUntil: vi.fn() };
    await handle(api('/api/weather?lat=11&lon=11'), baseEnv, ctx);
    expect(ctx.waitUntil).toHaveBeenCalled();
    expect(put).toHaveBeenCalledTimes(1);
  });
});
