import { describe, expect, it } from 'vitest';
import { getAdvice } from '@/lib/advice';
import { makeForecast, NOW } from './fixtures';

describe('conseils', () => {
  it('conseille de profiter de la journée par temps neutre', () => {
    const f = makeForecast();
    f.current.apparent_temperature = 18;
    expect(getAdvice(f, NOW)).toEqual(['niceDay']);
  });
  it('conseille un parapluie si la pluie est probable', () => {
    const f = makeForecast();
    f.current.apparent_temperature = 18;
    f.daily.precipitation_probability_max[1] = 70;
    expect(getAdvice(f, NOW)).toContain('umbrella');
  });
  it('adapte les vêtements au ressenti', () => {
    const f = makeForecast();
    f.current.apparent_temperature = 2;
    expect(getAdvice(f, NOW)).toContain('warmCoat');
    f.current.apparent_temperature = 10;
    expect(getAdvice(f, NOW)).toContain('lightLayer');
    f.current.apparent_temperature = 30;
    expect(getAdvice(f, NOW)).toContain('light');
  });
  it('mentionne crème solaire et coupe-vent', () => {
    const f = makeForecast();
    f.current.apparent_temperature = 18;
    f.daily.uv_index_max[1] = 7;
    f.current.wind_gusts_10m = 60;
    expect(getAdvice(f, NOW)).toEqual(['sunscreen', 'windbreaker']);
  });
});
