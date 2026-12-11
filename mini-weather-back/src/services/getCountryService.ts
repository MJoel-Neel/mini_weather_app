import { logger } from '../utils/logger.js';
import type { GeoFeature } from '../types/getCountry.type.js';

export interface GeoSearchParams {
  q: string;           // Search query (e.g., "Paris")
  format?: string;     // Default: 'json'
  limit?: number;      // Default: 5 (max 10 recommended)
}

// ==========================================
// 1. CONFIGURATION DU CACHE (Nominatim)
// ==========================================
const geoCache = new Map<string, { data: GeoFeature[]; timestamp: number }>();

// Durée de vie : 24 heures (les villes ne bougent pas de place !)
const CACHE_TTL = 24 * 60 * 60 * 1000; 

/**
 * Fetches location data from Nominatim (OpenStreetMap)
 * @param params - Search parameters
 * @returns Array of GeoFeature results
 * @throws Error if the API call fails
 */
export async function searchLocation(params: GeoSearchParams): Promise<GeoFeature[]> {
  const { q, format = 'json', limit = 5 } = params;

  // ==========================================
  // 2. VÉRIFICATION DU CACHE
  // ==========================================
  // On crée une clé unique (ex: "paris_5_json") pour gérer les différentes limites de recherche
  const cacheKey = `${q.toLowerCase().trim()}_${limit}_${format}`;
  const cached = geoCache.get(cacheKey);

  if (cached) {
    const isExpired = Date.now() - cached.timestamp > CACHE_TTL;
    if (!isExpired) {
      logger.info(`♻️ [GEO CACHE HIT] Résultats servis depuis le cache pour : "${q}"`);
      return cached.data;
    } else {
      geoCache.delete(cacheKey); // On nettoie si c'est expiré
    }
  }

  logger.debug(`🔍 [GEO CACHE MISS] Appel à Nominatim pour : "${q}"`);

  // ==========================================
  // 3. LOGIQUE EXISTANTE (Appel API)
  // ==========================================
  // Build the URL with query parameters
  const baseUrl = process.env.GEOCODING_API_URL || 'https://nominatim.openstreetmap.org/search';
  const url = new URL(baseUrl);
  url.searchParams.append('q', q);
  url.searchParams.append('format', format);
  url.searchParams.append('limit', String(Math.min(limit, 10))); // Cap at 10

  // Log the outgoing request (debug only)
  logger.debug({ url: url.toString() }, '🌐 Calling Nominatim API');

  try {
    const response = await fetch(url.toString(), {
      headers: {
        'User-Agent': 'MyWeatherApp/1.0 (contact@myapp.com)',
      }     
    });

    // Check if the response is OK
    if (!response.ok) {
      throw new Error(`Nominatim API error: ${response.status} - ${response.statusText}`);
    }

    // Parse and return the JSON
    const data = (await response.json()) as GeoFeature[];
    
    logger.info(`✅ Found ${data.length} results for "${q}"`);

    // ==========================================
    // 4. SAUVEGARDE DANS LE CACHE
    // ==========================================
    geoCache.set(cacheKey, {
      data: data,
      timestamp: Date.now()
    });

    return data;
  } catch (error) {
    logger.error({ error, query: q }, '❌ Failed to fetch from Nominatim');
    throw new Error(`Failed to search location: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}