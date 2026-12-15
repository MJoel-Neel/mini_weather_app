import { describe, expect, it } from 'vitest';
import { cToF, formatMm, formatSpeed, formatTemp, kmhToMph, windDirectionKey } from '@/lib/units';

describe('units', () => {
  it('convertit °C ↔ °F', () => {
    expect(cToF(0)).toBe(32);
    expect(cToF(100)).toBe(212);
    expect(cToF(-40)).toBe(-40);
  });
  it('convertit km/h en mph', () => {
    expect(kmhToMph(160.9344)).toBeCloseTo(100, 5);
  });
  it('formate sans « -0° »', () => {
    expect(formatTemp(-0.3, 'c')).toBe('0°');
    expect(formatTemp(21.6, 'c')).toBe('22°');
    expect(formatTemp(20, 'f')).toBe('68°');
    expect(formatTemp(null, 'c')).toBe('–');
  });
  it('formate les vitesses et précipitations', () => {
    expect(formatSpeed(50, 'kmh')).toBe('50 km/h');
    expect(formatSpeed(50, 'mph')).toBe('31 mph');
    expect(formatMm(0.25)).toBe('0.3 mm');
    expect(formatMm(12.4)).toBe('12 mm');
  });
  it('donne le point cardinal', () => {
    expect(windDirectionKey(0)).toBe('n');
    expect(windDirectionKey(359)).toBe('n');
    expect(windDirectionKey(90)).toBe('e');
    expect(windDirectionKey(225)).toBe('sw');
    expect(windDirectionKey(-90)).toBe('w');
  });
});
