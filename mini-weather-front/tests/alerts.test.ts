import { describe, expect, it } from 'vitest';
import { computeAlerts } from '@/lib/alerts';
import { makeForecast, NOW } from './fixtures';

// créneaux : 08:15, 08:30, 08:45, 09:00, 09:15
const minutely = (mm: number[]) => ({
  time: ['2026-12-15T08:15', '2026-12-15T08:30', '2026-12-15T08:45', '2026-12-15T09:00', '2026-12-15T09:15'].slice(0, mm.length),
  precipitation: mm,
});

describe('alertes', () => {
  it('ne produit aucune alerte par temps calme', () => {
    expect(computeAlerts(makeForecast(), NOW)).toEqual([]);
  });

  it('annonce une pluie imminente avec le délai avant le premier créneau pluvieux', () => {
    const f = makeForecast({ minutely_15: minutely([0, 0, 0.4, 0.5, 0]) });
    const alerts = computeAlerts(f, NOW);
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toMatchObject({ id: 'rainSoon', severity: 'info', params: { minutes: 25 } });
  });

  it('n\'annonce pas de pluie imminente s\'il pleut déjà', () => {
    const f = makeForecast({ minutely_15: minutely([0.5, 0.5, 0.5, 0.5, 0.5]) });
    f.current.precipitation = 0.6;
    expect(computeAlerts(f, NOW).find((a) => a.id === 'rainSoon')).toBeUndefined();
  });

  it('ignore la pluie au-delà d\'une heure', () => {
    const f = makeForecast({ minutely_15: { time: ['2026-12-15T09:30'], precipitation: [2] } });
    expect(computeAlerts(f, NOW)).toEqual([]);
  });

  it('détecte orage, rafales, chaleur, gel et UV', () => {
    const f = makeForecast();
    f.hourly.weathercode[10] = 95;
    f.hourly.wind_gusts_10m[12] = 95;
    f.hourly.apparent_temperature[14] = 41;
    f.hourly.temperature_2m[20] = -2;
    f.current.uv_index = 8.5;
    const byId = Object.fromEntries(computeAlerts(f, NOW).map((a) => [a.id, a.severity]));
    expect(byId).toEqual({ thunderstorm: 'warning', strongWind: 'danger', heat: 'danger', frost: 'warning', uvHigh: 'warning' });
  });

  it('trie les alertes par gravité', () => {
    const f = makeForecast({ minutely_15: minutely([0.5]) });
    f.hourly.wind_gusts_10m[9] = 100;
    const ids = computeAlerts(f, NOW).map((a) => a.id);
    expect(ids).toEqual(['strongWind', 'rainSoon']);
  });

  it('ignore les données passées (pas d\'orage hier soir)', () => {
    const f = makeForecast();
    f.hourly.weathercode[2] = 99; // 02:00, déjà passé
    expect(computeAlerts(f, NOW)).toEqual([]);
  });
});
