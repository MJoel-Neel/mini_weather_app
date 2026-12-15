import type { ForecastData } from '@shared/api';
import { diffMinutes, nextHoursIndices } from './time';

export type AlertSeverity = 'info' | 'warning' | 'danger';
export type AlertId = 'rainSoon' | 'thunderstorm' | 'strongWind' | 'heat' | 'frost' | 'uvHigh';

export interface WeatherAlert {
  id: AlertId;
  severity: AlertSeverity;
  /** Paramètres à insérer dans le texte traduit (valeurs métriques brutes). */
  params: Record<string, number>;
}

const RAIN_THRESHOLD_MM = 0.1; // par créneau de 15 minutes
const LOOKAHEAD_MINUTES = 60;

/**
 * Alertes calculées côté client à partir des prévisions. Ce ne sont pas des alertes
 * officielles de vigilance : elles sont indicatives.
 */
export function computeAlerts(forecast: ForecastData, nowLocal: string): WeatherAlert[] {
  const alerts: WeatherAlert[] = [];
  const idx = nextHoursIndices(forecast.hourly.time, nowLocal, 24);

  // Pluie imminente : premier créneau de 15 min pluvieux dans l'heure à venir.
  const m15 = forecast.minutely_15;
  if (m15 && m15.time.length === m15.precipitation.length) {
    const upcoming = m15.time
      .map((t, i) => ({ t, mm: m15.precipitation[i], delta: diffMinutes(nowLocal, t) }))
      // Le créneau en cours a commencé au plus 14 min avant maintenant.
      .filter((s) => s.delta > -15 && s.delta <= LOOKAHEAD_MINUTES);
    const raining = (forecast.current.precipitation ?? 0) >= RAIN_THRESHOLD_MM;
    const first = upcoming.find((s) => (s.mm ?? 0) >= RAIN_THRESHOLD_MM);
    if (!raining && first) {
      alerts.push({ id: 'rainSoon', severity: 'info', params: { minutes: Math.max(0, first.delta) } });
    }
  }

  if (idx.length > 0) {
    const { hourly } = forecast;
    const codes = idx.slice(0, 12).map((i) => hourly.weathercode[i]);
    if (codes.some((c) => c >= 95)) {
      alerts.push({ id: 'thunderstorm', severity: 'warning', params: {} });
    }

    const maxGust = Math.max(...idx.map((i) => hourly.wind_gusts_10m[i] ?? 0));
    if (maxGust >= 70) {
      alerts.push({ id: 'strongWind', severity: maxGust >= 90 ? 'danger' : 'warning', params: { kmh: maxGust } });
    }

    const maxApparent = Math.max(...idx.map((i) => hourly.apparent_temperature[i] ?? -Infinity));
    if (maxApparent >= 35) {
      alerts.push({ id: 'heat', severity: maxApparent >= 40 ? 'danger' : 'warning', params: { celsius: maxApparent } });
    }

    const minTemp = Math.min(...idx.map((i) => hourly.temperature_2m[i] ?? Infinity));
    if (minTemp <= 0) {
      alerts.push({ id: 'frost', severity: 'warning', params: { celsius: minTemp } });
    }
  }

  if (forecast.current.is_day === 1 && forecast.current.uv_index >= 8) {
    alerts.push({ id: 'uvHigh', severity: forecast.current.uv_index >= 11 ? 'danger' : 'warning', params: { uv: forecast.current.uv_index } });
  }

  const order: Record<AlertSeverity, number> = { danger: 0, warning: 1, info: 2 };
  return alerts.sort((a, b) => order[a.severity] - order[b.severity]);
}
