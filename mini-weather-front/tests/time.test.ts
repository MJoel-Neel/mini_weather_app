import { describe, expect, it } from 'vitest';
import { currentHourIndex, diffMinutes, formatClock, formatDuration, hoursOfDayIndices, nextHoursIndices, nowInZone, parseLocal } from '@/lib/time';

describe('time', () => {
  it('convertit un instant UTC en heure locale du lieu (fuseaux différents)', () => {
    const instant = new Date('2026-12-15T23:30:00Z');
    expect(nowInZone('Europe/Paris', instant)).toBe('2026-12-16T00:30');
    expect(nowInZone('America/New_York', instant)).toBe('2026-12-15T18:30');
    expect(nowInZone('Asia/Tokyo', instant)).toBe('2026-12-16T08:30');
  });

  it('gère minuit sans « 24 »', () => {
    expect(nowInZone('UTC', new Date('2026-12-16T00:05:00Z'))).toBe('2026-12-16T00:05');
  });

  it('retombe sur l\'heure de l\'appareil si le fuseau est inconnu', () => {
    expect(nowInZone('Pas/UnFuseau', new Date(2026, 11, 15, 9, 7))).toBe('2026-12-15T09:07');
  });

  it('parse et rejette les dates locales', () => {
    expect(parseLocal('2026-12-15T08:45')).toEqual({ y: 2026, m: 12, d: 15, hh: 8, mm: 45 });
    expect(parseLocal('2026-12-15')).toMatchObject({ hh: 0, mm: 0 });
    expect(() => parseLocal('demain')).toThrow();
  });

  it('calcule des écarts en minutes, y compris à travers minuit', () => {
    expect(diffMinutes('2026-12-15T23:50', '2026-12-16T00:10')).toBe(20);
    expect(diffMinutes('2026-12-15T08:41', '2026-12-15T16:56')).toBe(495);
  });

  it('trouve l\'heure courante et les 24 prochaines heures, sans bug de zéro', () => {
    const times = Array.from({ length: 48 }, (_, i) => `2026-12-${i < 24 ? '15' : '16'}T${String(i % 24).padStart(2, '0')}:00`);
    expect(currentHourIndex(times, '2026-12-15T08:20')).toBe(8);
    expect(currentHourIndex(times, '2026-12-15T09:00')).toBe(9);
    expect(currentHourIndex(times, '2026-12-17T00:00')).toBe(-1);
    const next = nextHoursIndices(times, '2026-12-15T08:20', 24);
    expect(next).toHaveLength(24);
    expect(next[0]).toBe(8);
    expect(times[next[23]]).toBe('2026-12-16T07:00');
    expect(nextHoursIndices(times, '2026-12-16T20:00', 24)).toHaveLength(4); // fin des données : pas de plantage
    expect(hoursOfDayIndices(times, '2026-12-16')).toHaveLength(24);
  });

  it('formate l\'heure en 24 h et 12 h', () => {
    expect(formatClock('2026-12-15T08:05', false)).toBe('08:05');
    expect(formatClock('2026-12-15T00:00', true)).toBe('12 AM');
    expect(formatClock('2026-12-15T13:30', true)).toBe('1:30 PM');
    expect(formatClock('2026-12-15T12:00', true)).toBe('12 PM');
  });

  it('formate une durée', () => {
    expect(formatDuration(495)).toBe('8 h 15');
    expect(formatDuration(540)).toBe('9 h 00');
  });
});
