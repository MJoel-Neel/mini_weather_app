export interface RateLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

/** Liaisons et variables du Worker (voir wrangler.jsonc). */
export interface Env {
  /** Origines autorisées, séparées par des virgules. Joker * accepté dans l'hôte. */
  ALLOWED_ORIGINS?: string;
  /** Secret optionnel : clé Open-Meteo payante. */
  OPEN_METEO_API_KEY?: string;
  /** Liaison de limitation de débit (absente en test ou en local sans config). */
  RATE_LIMITER?: RateLimiter;
  /** Surcharges des URL des fournisseurs (tests, proxys). */
  FORECAST_API_URL?: string;
  GEOCODING_API_URL?: string;
  AIR_QUALITY_API_URL?: string;
  REVERSE_API_URL?: string;
}
