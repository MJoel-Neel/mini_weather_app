import type { ForecastData } from '@shared/api';
import { dateOf } from './time';

export type AdviceId = 'umbrella' | 'warmCoat' | 'lightLayer' | 'light' | 'sunscreen' | 'windbreaker' | 'niceDay';

/** Conseils simples (vêtements / équipement) déduits des prévisions du jour. */
export function getAdvice(forecast: ForecastData, nowLocal: string): AdviceId[] {
  const today = dateOf(nowLocal);
  const i = forecast.daily.time.indexOf(today);
  const day = i >= 0 ? i : 0;
  const { daily, current } = forecast;
  const out: AdviceId[] = [];

  const rainProb = daily.precipitation_probability_max[day] ?? 0;
  const rainSum = daily.precipitation_sum[day] ?? 0;
  if (rainProb >= 50 || rainSum >= 1) out.push('umbrella');

  const feels = current.apparent_temperature;
  if (feels <= 5) out.push('warmCoat');
  else if (feels <= 14) out.push('lightLayer');
  else if (feels >= 25) out.push('light');

  if ((daily.uv_index_max[day] ?? 0) >= 6) out.push('sunscreen');
  if (current.wind_gusts_10m >= 50) out.push('windbreaker');

  if (out.length === 0) out.push('niceDay');
  return out;
}
