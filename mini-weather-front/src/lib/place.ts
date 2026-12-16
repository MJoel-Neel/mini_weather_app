import type { Place } from '@shared/api';

const MAX_NAME = 80;

/** Lieux proposés sur la page d'accueil quand aucun lieu n'est sélectionné. */
export const QUICK_PLACES: Place[] = [
  { id: 'quick:paris', name: 'Paris', admin1: 'Île-de-France', country: 'France', countryCode: 'FR', latitude: 48.8534, longitude: 2.3488, timezone: 'Europe/Paris' },
  { id: 'quick:algiers', name: 'Alger', country: 'Algérie', countryCode: 'DZ', latitude: 36.7538, longitude: 3.0588, timezone: 'Africa/Algiers' },
  { id: 'quick:montreal', name: 'Montréal', admin1: 'Québec', country: 'Canada', countryCode: 'CA', latitude: 45.5088, longitude: -73.5878, timezone: 'America/Toronto' },
  { id: 'quick:dakar', name: 'Dakar', country: 'Sénégal', countryCode: 'SN', latitude: 14.6937, longitude: -17.4441, timezone: 'Africa/Dakar' },
  { id: 'quick:london', name: 'London', admin1: 'England', country: 'United Kingdom', countryCode: 'GB', latitude: 51.5085, longitude: -0.1257, timezone: 'Europe/London' },
  { id: 'quick:newyork', name: 'New York', admin1: 'New York', country: 'United States', countryCode: 'US', latitude: 40.7143, longitude: -74.006, timezone: 'America/New_York' },
];

export function placeTitle(place: Place, myPositionLabel: string): string {
  return place.name || myPositionLabel;
}

export function placeSubtitle(place: Place): string {
  const parts = [place.admin1, place.country].filter((x): x is string => Boolean(x) && x !== place.name).join(', ');
  if (place.isGeolocated) {
    const coords = `${place.latitude.toFixed(2)}, ${place.longitude.toFixed(2)}`;
    return parts ? `${parts} · ${coords}` : coords;
  }
  return parts;
}

const inRange = (n: number, min: number, max: number) => Number.isFinite(n) && n >= min && n <= max;

/** Lit `?p=lat,lon&n=nom` ; renvoie null si absent ou invalide. */
export function placeFromSearch(search: string): Place | null {
  const params = new URLSearchParams(search);
  const raw = params.get('p');
  if (!raw) return null;
  const [latStr, lonStr, ...rest] = raw.split(',');
  if (rest.length > 0 || latStr === undefined || lonStr === undefined || latStr.trim() === '' || lonStr.trim() === '') return null;
  const latitude = Number(latStr);
  const longitude = Number(lonStr);
  if (!inRange(latitude, -90, 90) || !inRange(longitude, -180, 180)) return null;
  const name = (params.get('n') ?? '').slice(0, MAX_NAME).trim();
  const admin1 = (params.get('r') ?? '').slice(0, MAX_NAME).trim();
  const country = (params.get('c') ?? '').slice(0, MAX_NAME).trim();
  return {
    id: `url:${latitude.toFixed(2)},${longitude.toFixed(2)}`,
    name,
    admin1: admin1 || undefined,
    country: country || undefined,
    latitude,
    longitude,
  };
}

/**
 * Paramètres d'URL décrivant le lieu. La position GPS n'est jamais écrite dans l'URL
 * (donnée personnelle qu'on ne veut pas voir partagée ou indexée par erreur).
 */
export function placeToSearch(place: Place | null): string {
  if (!place || place.isGeolocated) return '';
  const params = new URLSearchParams();
  params.set('p', `${place.latitude.toFixed(2)},${place.longitude.toFixed(2)}`);
  if (place.name) params.set('n', place.name);
  if (place.admin1) params.set('r', place.admin1);
  if (place.country) params.set('c', place.country);
  return `?${params.toString()}`;
}

const PLACE_PARAMS = ['p', 'n', 'r', 'c'];

/**
 * Remplace uniquement les paramètres du lieu dans une chaîne de requête et conserve les
 * autres (ex. `d` = jour choisi sur la page « Heure par heure »).
 */
export function mergePlaceSearch(currentSearch: string, place: Place | null): string {
  const params = new URLSearchParams(currentSearch);
  PLACE_PARAMS.forEach((k) => params.delete(k));
  const placeParams = new URLSearchParams(placeToSearch(place));
  placeParams.forEach((v, k) => params.set(k, v));
  const out = params.toString();
  return out ? `?${out}` : '';
}

/** "48.86° N, 2.35° E" */
export function formatCoordinates(latitude: number, longitude: number): string {
  const lat = `${Math.abs(latitude).toFixed(2)}° ${latitude >= 0 ? 'N' : 'S'}`;
  const lon = `${Math.abs(longitude).toFixed(2)}° ${longitude >= 0 ? 'E' : 'W'}`;
  return `${lat}, ${lon}`;
}

/** 3600 → "UTC+1", 19800 → "UTC+5:30", -10800 → "UTC−3", 0 → "UTC". */
export function formatUtcOffset(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds === 0) return 'UTC';
  const sign = seconds > 0 ? '+' : '−';
  const abs = Math.abs(seconds);
  const h = Math.floor(abs / 3600);
  const m = Math.round((abs % 3600) / 60);
  return `UTC${sign}${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`;
}
