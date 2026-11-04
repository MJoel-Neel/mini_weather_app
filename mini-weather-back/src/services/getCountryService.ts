
import { logger } from '../utils/logger.js';
import type { GeoFeature } from '../types/getCountry.type.js';

export interface GeoSearchParams {
  q: string;           // Search query (e.g., "Paris")
  format?: string;     // Default: 'json'
  limit?: number;      // Default: 5 (max 10 recommended)
}

/**
 * Fetches location data from Nominatim (OpenStreetMap)
 * @param params - Search parameters
 * @returns Array of GeoFeature results
 * @throws Error if the API call fails
 */
export async function searchLocation(params: GeoSearchParams): Promise<GeoFeature[]> {
  const { q, format = 'json', limit = 5 } = params;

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
    return data;
  } catch (error) {
    logger.error({ error, query: q }, '❌ Failed to fetch from Nominatim');
    throw new Error(`Failed to search location: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}