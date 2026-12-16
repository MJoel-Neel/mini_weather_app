import type { ApiErrorBody, ApiSuccessBody } from '../../shared/api';
import { corsHeaders, isOriginAllowed, parseAllowedOrigins } from './cors';
import { HttpError } from './errors';
import { handleAirQuality, handleGeocode, handleReverse, handleWeather, type HandlerResult } from './handlers';
import type { Env } from './types';

const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
};

function json(
  body: unknown,
  status: number,
  extra: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...SECURITY_HEADERS, ...extra },
  });
}

function errorBody(code: ApiErrorBody['error']['code'], message: string): ApiErrorBody {
  return { success: false, error: { code, message } };
}

function successResponse<T>(
  { result, clientMaxAge }: HandlerResult<T>,
  extra: Record<string, string>,
): Response {
  const body: ApiSuccessBody<T> = {
    success: true,
    data: result.value,
    fetchedAt: new Date(result.fetchedAt).toISOString(),
    stale: result.stale,
  };
  return json(body, 200, {
    'Cache-Control': result.stale ? 'public, max-age=30' : `public, max-age=${clientMaxAge}`,
    'X-Cache-Stale': String(result.stale),
    ...extra,
  });
}

export async function handle(
  request: Request,
  env: Env,
  ctx?: Pick<ExecutionContext, 'waitUntil'>,
): Promise<Response> {
  const url = new URL(request.url);
  const origin = request.headers.get('Origin');
  const allowed = parseAllowedOrigins(env.ALLOWED_ORIGINS);
  const cors = corsHeaders(origin, allowed);

  try {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: { ...SECURITY_HEADERS, ...cors } });
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      throw new HttpError(405, 'method_not_allowed', 'Only GET is supported', { Allow: 'GET, OPTIONS' });
    }

    if (url.pathname === '/api/health') {
      return json(
        {
          success: true,
          status: 'ok',
          corsConfigured: allowed.length > 0,
          originAllowed: origin ? isOriginAllowed(origin, allowed) : null,
          apiKeyConfigured: Boolean(env.OPEN_METEO_API_KEY),
        },
        200,
        { 'Cache-Control': 'no-store', ...cors },
      );
    }

    const routes = {
      '/api/weather': handleWeather,
      '/api/air-quality': handleAirQuality,
      '/api/geocode': handleGeocode,
      '/api/reverse': handleReverse,
    } as const;
    const route = routes[url.pathname as keyof typeof routes];
    if (!route) throw new HttpError(404, 'not_found', 'Unknown route');

    if (env.RATE_LIMITER) {
      const ip = request.headers.get('CF-Connecting-IP') ?? 'anonymous';
      const { success } = await env.RATE_LIMITER.limit({ key: ip });
      if (!success) {
        throw new HttpError(429, 'rate_limited', 'Too many requests, slow down', { 'Retry-After': '30' });
      }
    }

    const outcome = await (route as (p: URLSearchParams, e: Env, c: typeof ctx) => Promise<HandlerResult<unknown>>)(
      url.searchParams,
      env,
      ctx,
    );
    console.log(JSON.stringify({ level: 'info', route: url.pathname, status: 200, stale: outcome.result.stale }));
    return successResponse(outcome, cors);
  } catch (error) {
    if (error instanceof HttpError) {
      if (error.status >= 500 || error.code.startsWith('upstream')) {
        console.warn(JSON.stringify({ level: 'warn', route: url.pathname, status: error.status, code: error.code }));
      }
      return json(errorBody(error.code, error.message), error.status, {
        'Cache-Control': 'no-store',
        ...error.headers,
        ...cors,
      });
    }
    console.error(JSON.stringify({ level: 'error', route: url.pathname, message: String(error) }));
    return json(errorBody('internal', 'Internal error'), 500, { 'Cache-Control': 'no-store', ...cors });
  }
}

export default {
  fetch: (request: Request, env: Env, ctx: ExecutionContext) => handle(request, env, ctx),
} satisfies ExportedHandler<Env>;
