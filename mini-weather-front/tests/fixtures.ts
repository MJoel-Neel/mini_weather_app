import type { ForecastData } from '@shared/api';

/** Prévisions factices pour Europe/Paris, « maintenant » = 2026-12-15T08:20. */
export const NOW = '2026-12-15T08:20';

export function makeForecast(over: Partial<ForecastData> = {}): ForecastData {
  const hours = Array.from({ length: 48 }, (_, i) => {
    const day = i < 24 ? '2026-12-15' : '2026-12-16';
    return `${day}T${String(i % 24).padStart(2, '0')}:00`;
  });
  const fill = (v: number) => hours.map(() => v);
  return {
    latitude: 48.86,
    longitude: 2.35,
    timezone: 'Europe/Paris',
    timezone_abbreviation: 'CET',
    utc_offset_seconds: 3600,
    elevation: 40,
    current_units: {},
    hourly_units: {},
    daily_units: {},
    current: {
      time: NOW, interval: 900, temperature_2m: 8, relative_humidity_2m: 80, apparent_temperature: 6, is_day: 1,
      precipitation: 0, rain: 0, showers: 0, snowfall: 0, weather_code: 3, cloud_cover: 90, pressure_msl: 1015,
      surface_pressure: 1010, wind_speed_10m: 12, wind_direction_10m: 200, wind_gusts_10m: 25, uv_index: 1,
      visibility: 20000, dew_point_2m: 4,
    },
    hourly: {
      time: hours, temperature_2m: fill(8), relative_humidity_2m: fill(80), dew_point_2m: fill(4), apparent_temperature: fill(6),
      precipitation_probability: fill(10), precipitation: fill(0), rain: fill(0), showers: fill(0), snowfall: fill(0),
      snow_depth: fill(0), weathercode: fill(3), cloud_cover: fill(90), visibility: fill(20000), wind_speed_10m: fill(12),
      wind_direction_10m: fill(200), wind_gusts_10m: fill(25), uv_index: fill(1), is_day: hours.map((_, i) => (i % 24 >= 8 && i % 24 < 17 ? 1 : 0)),
      sunshine_duration: fill(0),
    },
    daily: {
      time: ['2026-12-14', '2026-12-15', '2026-12-16'],
      weathercode: [3, 3, 61],
      temperature_2m_max: [9, 10, 11], temperature_2m_min: [3, 4, 5],
      apparent_temperature_max: [8, 9, 10], apparent_temperature_min: [1, 2, 3],
      sunrise: ['2026-12-14T08:40', '2026-12-15T08:41', '2026-12-16T08:42'],
      sunset: ['2026-12-14T16:56', '2026-12-15T16:56', '2026-12-16T16:57'],
      uv_index_max: [1, 1.5, 1], precipitation_sum: [0, 0, 4], precipitation_probability_max: [10, 10, 80],
      wind_speed_10m_max: [15, 15, 20], wind_direction_10m_dominant: [200, 200, 220],
    },
    minutely_15: undefined,
    ...over,
  };
}
