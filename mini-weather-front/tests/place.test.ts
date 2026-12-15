import { describe, expect, it } from 'vitest';
import { mergePlaceSearch, placeFromSearch, placeSubtitle, placeToSearch, placeTitle } from '@/lib/place';

describe('lieu et URL', () => {
  it('lit un lieu depuis l\'URL', () => {
    const p = placeFromSearch('?p=36.75,3.06&n=Alger&c=Alg%C3%A9rie');
    expect(p).toMatchObject({ id: 'url:36.75,3.06', name: 'Alger', country: 'Algérie', latitude: 36.75, longitude: 3.06 });
  });
  it.each(['', '?p=', '?p=abc,2', '?p=91,2', '?p=1,181', '?p=1', '?p=1,2,3', '?p=,2'])('rejette %s', (s) => {
    expect(placeFromSearch(s)).toBeNull();
  });
  it('borne la longueur des noms', () => {
    expect(placeFromSearch(`?p=1,2&n=${'x'.repeat(500)}`)?.name).toHaveLength(80);
  });
  it('écrit puis relit la même chose', () => {
    const place = { id: 'x', name: 'Saint-Étienne', admin1: 'Auvergne', country: 'France', latitude: 45.4397, longitude: 4.3872 };
    const back = placeFromSearch(placeToSearch(place));
    expect(back).toMatchObject({ name: 'Saint-Étienne', admin1: 'Auvergne', country: 'France', latitude: 45.44, longitude: 4.39 });
  });
  it('n\'écrit jamais la position GPS dans l\'URL', () => {
    expect(placeToSearch({ id: 'geo:1,2', name: '', latitude: 1, longitude: 2, isGeolocated: true })).toBe('');
    expect(placeToSearch(null)).toBe('');
  });
  it('construit titre et sous-titre', () => {
    expect(placeTitle({ id: 'g', name: '', latitude: 1, longitude: 2, isGeolocated: true }, 'Ma position')).toBe('Ma position');
    expect(placeSubtitle({ id: 'a', name: 'Alger', admin1: 'Alger', country: 'Algérie', latitude: 1, longitude: 2 })).toBe('Algérie');
  });

  it('conserve le jour choisi (?d=) quand on resynchronise le lieu', () => {
    const place = { id: 'x', name: 'Alger', latitude: 36.73, longitude: 3.08 };
    const once = mergePlaceSearch('?d=2026-12-18', place);
    expect(new URLSearchParams(once).get('d')).toBe('2026-12-18');
    expect(new URLSearchParams(once).get('p')).toBe('36.73,3.08');
    expect(mergePlaceSearch(once, place)).toBe(once); // idempotent : pas de boucle de navigation
  });
  it('garde ?d= pour un lieu géolocalisé et retire les paramètres du lieu', () => {
    const geo = { id: 'geo:1,2', name: '', latitude: 1, longitude: 2, isGeolocated: true };
    expect(mergePlaceSearch('?p=1,2&n=Test&d=2026-12-18', geo)).toBe('?d=2026-12-18');
    expect(mergePlaceSearch('?p=1,2&n=Test', null)).toBe('');
  });
});
