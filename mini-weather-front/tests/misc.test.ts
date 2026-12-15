import { describe, expect, it } from 'vitest';
import { aqiLevel } from '@/lib/aqi';
import { scaleSeries, toPath } from '@/lib/chart';
import { getSunInfo, uvLevel } from '@/lib/sun';
import { getWeatherBackgroundPath, getWeatherIconPath } from '@/lib/weatherAssets';
import { shouldRetry } from '@/api/queryClient';
import { ApiError } from '@/api/client';

describe('qualité de l\'air', () => {
  it.each([[0, 'good'], [20, 'good'], [21, 'fair'], [40, 'fair'], [60, 'moderate'], [80, 'poor'], [100, 'veryPoor'], [101, 'extremelyPoor']] as const)('EAQI %s → %s', (v, l) => {
    expect(aqiLevel(v)).toBe(l);
  });
});

describe('graphique', () => {
  it('place min en bas et max en haut, dans les marges', () => {
    const { points } = scaleSeries([0, 10], 100, 100, { top: 10, right: 0, bottom: 10, left: 0 });
    expect(points[0]).toEqual({ x: 0, y: 90 });
    expect(points[1]).toEqual({ x: 100, y: 10 });
  });
  it('gère série plate, point unique et vide', () => {
    expect(scaleSeries([5, 5, 5], 100, 100).points.every((p) => Number.isFinite(p.y))).toBe(true);
    expect(scaleSeries([5], 100, 100).points).toHaveLength(1);
    expect(scaleSeries([], 100, 100).points).toEqual([]);
    expect(toPath([{ x: 1, y: 2 }, { x: 3, y: 4 }])).toBe('M1.0,2.0 L3.0,4.0');
  });
});

describe('soleil et UV', () => {
  const rise = '2026-12-15T08:41';
  const set = '2026-12-15T16:56';
  it('suit la phase du jour', () => {
    expect(getSunInfo(rise, set, '2026-12-15T07:00')?.phase).toBe('before');
    expect(getSunInfo(rise, set, '2026-12-15T17:30')?.phase).toBe('after');
    const mid = getSunInfo(rise, set, '2026-12-15T12:48');
    expect(mid?.phase).toBe('during');
    expect(mid?.progress).toBeCloseTo(0.5, 1);
    expect(mid?.dayLengthMinutes).toBe(495);
  });
  it('traite les jours futurs et passés (pas de position « maintenant » trompeuse)', () => {
    expect(getSunInfo('2026-12-16T08:42', '2026-12-16T16:57', '2026-12-15T12:00')?.phase).toBe('future');
    expect(getSunInfo('2026-12-14T08:40', '2026-12-14T16:56', '2026-12-15T12:00')?.phase).toBe('past');
  });
  it('renvoie null sans lever/coucher (jour polaire)', () => {
    expect(getSunInfo(undefined, undefined, '2026-12-15T12:00')).toBeNull();
  });
  it('classe l\'UV', () => {
    expect([0, 3, 6, 8, 11].map(uvLevel)).toEqual(['low', 'moderate', 'high', 'veryHigh', 'extreme']);
  });
});

describe('icônes et fonds', () => {
  it('choisit jour/nuit et retombe sur un défaut', () => {
    expect(getWeatherIconPath(0, 1)).toBe('/icons/day/clear-day.svg');
    expect(getWeatherIconPath(0, 0)).toBe('/icons/night/clear-night.svg');
    expect(getWeatherIconPath(999, true)).toBe('/icons/day/clear-day.svg');
    expect(getWeatherBackgroundPath(3, 1)).toBe('/background/day/overcast-day.webp');
    expect(getWeatherBackgroundPath(95, 0)).toBe('/background/night/thunderstorm.avif');
    expect(getWeatherBackgroundPath(66, 1)).toBe('/background/day/snow.svg');
  });
});

describe('politique de nouvelles tentatives', () => {
  it('ne réessaie pas sur un quota ou une erreur définitive', () => {
    expect(shouldRetry(0, new ApiError('upstream_rate_limited', 429, 'x'))).toBe(false);
    expect(shouldRetry(0, new ApiError('bad_request', 400, 'x'))).toBe(false);
    expect(shouldRetry(0, new ApiError('config', 0, 'x'))).toBe(false);
  });
  it('réessaie 2 fois sur une panne réseau', () => {
    expect(shouldRetry(0, new ApiError('network', 0, 'x'))).toBe(true);
    expect(shouldRetry(1, new ApiError('upstream_unavailable', 502, 'x'))).toBe(true);
    expect(shouldRetry(2, new ApiError('network', 0, 'x'))).toBe(false);
  });
});
