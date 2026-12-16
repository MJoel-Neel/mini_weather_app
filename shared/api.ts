/**
 * Contrat d'API partagé entre le Worker (mini-weather-back) et le frontend.
 * Ce fichier ne contient que des types : il n'a aucun effet à l'exécution.
 */

export type ErrorCode =
  | 'bad_request'
  | 'not_found'
  | 'rate_limited' // trop de requêtes vers NOTRE API
  | 'upstream_rate_limited' // quota Open-Meteo atteint
  | 'upstream_unavailable'
  | 'upstream_timeout'
  | 'method_not_allowed'
  | 'internal';

export interface ApiErrorBody {
  success: false;
  error: { code: ErrorCode; message: string };
}

export interface ApiSuccessBody<T> {
  success: true;
  data: T;
  /** Date ISO de la récupération chez le fournisseur. */
  fetchedAt: string;
  /** true si la valeur vient du cache après un échec du fournisseur. */
  stale: boolean;
}

export type ApiResponse<T> = ApiSuccessBody<T> | ApiErrorBody;

/** Lieu géocodé. `id` est stable : il sert de clé pour les favoris. */
export interface Place {
  id: string;
  name: string;
  admin1?: string;
  country?: string;
  countryCode?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  /** true pour une entrée « pays » de GeoNames (code PCLI). */
  isCountry?: boolean;
  /** true pour la position de l'appareil (géolocalisation). */
  isGeolocated?: boolean;
}

export interface CurrentWeather {
  time: string;
  interval: number;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  is_day: number;
  precipitation: number;
  rain: number;
  showers: number;
  snowfall: number;
  weather_code: number;
  cloud_cover: number;
  pressure_msl: number;
  surface_pressure: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
  wind_gusts_10m: number;
  uv_index: number;
  visibility: number;
  dew_point_2m: number;
}

export interface DailyForecast {
  time: string[];
  weathercode: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  apparent_temperature_max: number[];
  apparent_temperature_min: number[];
  sunrise: string[];
  sunset: string[];
  uv_index_max: number[];
  precipitation_sum: number[];
  precipitation_probability_max: number[];
  wind_speed_10m_max: number[];
  wind_direction_10m_dominant: number[];
}

export interface HourlyForecast {
  time: string[];
  temperature_2m: number[];
  relative_humidity_2m: number[];
  dew_point_2m: number[];
  apparent_temperature: number[];
  precipitation_probability: number[];
  precipitation: number[];
  rain: number[];
  showers: number[];
  snowfall: number[];
  snow_depth: number[];
  weathercode: number[];
  cloud_cover: number[];
  visibility: number[];
  wind_speed_10m: number[];
  wind_direction_10m: number[];
  wind_gusts_10m: number[];
  uv_index: number[];
  is_day: number[];
  sunshine_duration: number[];
}

export interface Minutely15Forecast {
  time: string[];
  precipitation: number[];
}

/** Réponse Open-Meteo (fuseau « auto », unités métriques). */
export interface ForecastData {
  latitude: number;
  longitude: number;
  timezone: string;
  timezone_abbreviation: string;
  utc_offset_seconds: number;
  elevation: number;
  current_units: Record<string, string>;
  current: CurrentWeather;
  hourly_units: Record<string, string>;
  hourly: HourlyForecast;
  daily_units: Record<string, string>;
  daily: DailyForecast;
  minutely_15?: Minutely15Forecast;
}

export interface AirQualityData {
  latitude: number;
  longitude: number;
  timezone: string;
  current: {
    time: string;
    european_aqi: number | null;
    us_aqi: number | null;
    pm10: number | null;
    pm2_5: number | null;
    nitrogen_dioxide: number | null;
    ozone: number | null;
    sulphur_dioxide: number | null;
  };
  current_units: Record<string, string>;
}

/** Résultat du géocodage inverse (nom du lieu pour des coordonnées). */
export interface ReverseGeocodeData {
  name: string;
  admin1?: string;
  country?: string;
  countryCode?: string;
}
