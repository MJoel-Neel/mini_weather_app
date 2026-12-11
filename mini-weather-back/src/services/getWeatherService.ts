import { FullWeatherResponse, WeatherFeature, WeatherQuery } from "../types/getWeather.type.js";
import { searchLocation } from "./getCountryService.js";
import { logger } from "../utils/logger.js";
import { GeoFeature } from "../types/getCountry.type.js";

// ==========================================
// 1. CONFIGURATION DU CACHE
// ==========================================
// On stocke les résultats en mémoire (dans la RAM de Render)
const weatherCache = new Map<string, { data: WeatherFeature; timestamp: number }>();

// Durée de vie du cache : 15 minutes (en millisecondes)
const CACHE_TTL = 15 * 60 * 1000; 

/**
 * Fetches weather using Open-Meteo API
 * @param params - Search parameters (q = location name)
 * @returns Weather data for the first matching location
 * @throws Error if no location or weather data is found
 */
export async function fetchWeather(
    params: WeatherQuery
): Promise<WeatherFeature> {

    const { q } = params;
    
    // ==========================================
    // 2. VÉRIFICATION DU CACHE
    // ==========================================
    const cacheKey = q.toLowerCase().trim();
    const cached = weatherCache.get(cacheKey);

    if (cached) {
        const isExpired = Date.now() - cached.timestamp > CACHE_TTL;
        if (!isExpired) {
            logger.info(`♻️ [CACHE HIT] Météo servie depuis le cache pour : "${q}"`);
            return cached.data;
        } else {
            // Optionnel : on supprime l'entrée expirée pour libérer de la mémoire
            weatherCache.delete(cacheKey);
        }
    }

    // Si on arrive ici, c'est que le cache est vide ou expiré (CACHE MISS)
    logger.debug(`🔍 [CACHE MISS] Appel aux APIs externes pour : "${q}"`);

    // ==========================================
    // 3. LOGIQUE EXISTANTE (Appels API)
    // ==========================================
    const allLocationFound = await searchLocation({ q });
    if (!allLocationFound || allLocationFound.length === 0) {
        throw new Error(`No location found for query: "${q}"`);
    }

    const firstLocation : GeoFeature = allLocationFound[0];
    const { lat, lon } = firstLocation;

    const baseUrl = process.env.OPEN_METEO_API_URL || 'https://api.open-meteo.com/v1/forecast';
    const url = new URL(baseUrl)
    url.searchParams.append('latitude', lat);
    url.searchParams.append('longitude', lon);
    url.searchParams.append('timezone', Intl.DateTimeFormat().resolvedOptions().timeZone);
    url.searchParams.append('temperature_unit', 'celsius');
    url.searchParams.append('windspeed_unit', 'kmh');
    url.searchParams.append('forecast_days', '7');
    url.searchParams.append('past_days', '1');
    
    const currentParams = [
        'temperature_2m', 'relative_humidity_2m', 'apparent_temperature', 'is_day',
        'precipitation', 'rain', 'showers', 'snowfall', 'weather_code',
        'cloud_cover', 'pressure_msl', 'surface_pressure', 'wind_speed_10m',
        'wind_direction_10m', 'wind_gusts_10m', 'uv_index', 'visibility', 'dew_point_2m'
    ];
    url.searchParams.append('current', currentParams.join(','));
    
    const hourlyParams = [
        'temperature_2m', 'relative_humidity_2m', 'dew_point_2m', 'apparent_temperature',
        'precipitation_probability', 'precipitation', 'rain', 'showers', 'snowfall',
        'snow_depth', 'weathercode', 'cloud_cover', 'visibility', 'wind_speed_10m',
        'wind_direction_10m', 'wind_gusts_10m', 'uv_index', 'is_day', 'sunshine_duration'
    ];
    url.searchParams.append('hourly', hourlyParams.join(','));
    
    const dailyParams = [
        'weathercode', 'temperature_2m_max', 'temperature_2m_min',
        'apparent_temperature_max', 'apparent_temperature_min',
        'sunrise', 'sunset', 'uv_index_max',
        'precipitation_sum', 'precipitation_probability_max',
        'wind_speed_10m_max', 'wind_direction_10m_dominant'
    ];
    url.searchParams.append('daily', dailyParams.join(','));

    logger.debug({ url: url.toString() }, '🌤️ Calling Open-Meteo API');

    try {
        const response = await fetch(url.toString());

        if (!response.ok) {
            throw new Error(`Open-Meteo API error: ${response.status} - ${response.statusText}`);
        }

        const data = (await response.json()) as FullWeatherResponse;

        if (!data) {
            throw new Error('No weather data found for this location' + url);
        }

        logger.info(`✅ Weather fetched for "${q}" (${lat}, ${lon})`);

        // ==========================================
        // 4. SAUVEGARDE DANS LE CACHE
        // ==========================================
        const result: WeatherFeature = { data, locationInfo: firstLocation };
        
        weatherCache.set(cacheKey, {
            data: result,
            timestamp: Date.now()
        });

        return result;
        
    } catch (error) {
        logger.error({ error, query: q }, '❌ Failed to fetch weather');
        throw new Error(`Failed to get weather: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}