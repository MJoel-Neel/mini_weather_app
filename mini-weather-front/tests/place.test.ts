import { describe, expect, it } from 'vitest';
import { formatCoordinates, formatUtcOffset, mergePlaceSearch, placeFromSearch, placeSubtitle, placeToSearch, placeTitle } from '@/lib/place';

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

  it('affiche le nom trouvé pour une position GPS, sinon « Ma position »', () => {
    const named = { id: 'geo:1,2', name: 'Montreuil', admin1: 'Île-de-France', country: 'France', latitude: 48.8567, longitude: 2.4412, isGeolocated: true };
    expect(placeTitle(named, 'Ma position')).toBe('Montreuil');
    expect(placeSubtitle(named)).toBe('Île-de-France, France · 48.86, 2.44');
    expect(placeSubtitle({ ...named, name: '', admin1: undefined, country: undefined })).toBe('48.86, 2.44');
  });
  it('formate les coordonnées et le décalage horaire', () => {
    expect(formatCoordinates(48.8567, 2.3522)).toBe('48.86° N, 2.35° E');
    expect(formatCoordinates(-33.87, -70.5)).toBe('33.87° S, 70.50° W');
    expect([3600, 19800, -10800, 0, 20700].map(formatUtcOffset)).toEqual(['UTC+1', 'UTC+5:30', 'UTC−3', 'UTC', 'UTC+5:45']);
  });
});
