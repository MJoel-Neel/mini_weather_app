import { describe, expect, it } from 'vitest';
import { HttpError } from '../src/errors';
import { parseCoordinates, parseGeocodeParams, roundCoordinate } from '../src/validate';

const qs = (s: string) => new URLSearchParams(s);

describe('validation des paramètres', () => {
  it('arrondit les coordonnées à 2 décimales', () => {
    expect(roundCoordinate(48.85661)).toBe(48.86);
    expect(parseCoordinates(qs('lat=48.85661&lon=2.35222'))).toEqual({ lat: 48.86, lon: 2.35 });
  });

  it.each(['', 'lat=abc&lon=1', 'lat=91&lon=1', 'lat=1&lon=181', 'lat=1', 'lat=NaN&lon=1'])(
    'rejette les coordonnées invalides (%s)',
    (query) => {
      expect(() => parseCoordinates(qs(query))).toThrow(HttpError);
    },
  );

  it('valide la recherche de lieu', () => {
    expect(parseGeocodeParams(qs('q=%20Alg%C3%A9rie%20&lang=fr'))).toEqual({
      q: 'Algérie',
      count: 8,
      lang: 'fr',
    });
  });

  it.each(['q=a', 'q=', `q=${'x'.repeat(101)}`, 'q=paris&count=0', 'q=paris&count=11', 'q=paris&count=2.5', 'q=paris&lang=francais'])(
    'rejette la recherche invalide (%s)',
    (query) => {
      expect(() => parseGeocodeParams(qs(query))).toThrow(HttpError);
    },
  );
});
