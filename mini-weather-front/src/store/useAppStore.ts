import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Place } from '@shared/api';
import { DEFAULT_LANG, isLang, type Lang } from '@/lib/i18n';
import type { SpeedUnit, TempUnit } from '@/lib/units';

export type Theme = 'system' | 'light' | 'dark';

export const MAX_FAVORITES = 12;
export const MAX_RECENTS = 6;

export interface AppState {
  place: Place | null;
  favorites: Place[];
  recents: Place[];
  lang: Lang;
  theme: Theme;
  tempUnit: TempUnit;
  speedUnit: SpeedUnit;
  hour12: boolean;
  /** Ancienne valeur « city » (version 1 du stockage) à re-géocoder au premier lancement. */
  legacyCity: string | null;

  setPlace: (place: Place) => void;
  clearLegacyCity: () => void;
  /** Complète la position GPS avec le nom du lieu trouvé (géocodage inverse). */
  enrichGeolocatedPlace: (id: string, info: Pick<Place, 'name' | 'admin1' | 'country' | 'countryCode'>) => void;
  toggleFavorite: (place: Place) => void;
  setLang: (lang: Lang) => void;
  setTheme: (theme: Theme) => void;
  setTempUnit: (unit: TempUnit) => void;
  setSpeedUnit: (unit: SpeedUnit) => void;
  setHour12: (value: boolean) => void;
}

export const placeKey = (p: Place): string => p.id;

/** Place la plus récente en tête, sans doublon, bornée. */
export function pushRecent(list: Place[], place: Place): Place[] {
  if (place.isGeolocated) return list;
  return [place, ...list.filter((p) => p.id !== place.id)].slice(0, MAX_RECENTS);
}

export function toggleInList(list: Place[], place: Place): Place[] {
  return list.some((p) => p.id === place.id)
    ? list.filter((p) => p.id !== place.id)
    : [place, ...list].slice(0, MAX_FAVORITES);
}

interface PersistedV1 {
  city?: unknown;
  theme?: unknown;
}

/** Migration du stockage v1 (`city` en texte) vers v2 (objet `place`). */
export function migrateState(persisted: unknown, version: number): Partial<AppState> {
  if (version >= 2 || typeof persisted !== 'object' || persisted === null) {
    return (persisted ?? {}) as Partial<AppState>;
  }
  const old = persisted as PersistedV1;
  const theme: Theme = old.theme === 'dark' ? 'dark' : old.theme === 'light' ? 'light' : 'system';
  const city = typeof old.city === 'string' && old.city.trim().length >= 2 ? old.city.trim() : null;
  return { theme, legacyCity: city };
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      place: null,
      favorites: [],
      recents: [],
      lang: DEFAULT_LANG,
      theme: 'system',
      tempUnit: 'c',
      speedUnit: 'kmh',
      hour12: false,
      legacyCity: null,

      setPlace: (place) => set((s) => ({ place, recents: pushRecent(s.recents, place), legacyCity: null })),
      clearLegacyCity: () => set({ legacyCity: null }),
      enrichGeolocatedPlace: (id, info) =>
        set((s) => (s.place && s.place.isGeolocated && s.place.id === id ? { place: { ...s.place, ...info } } : {})),
      toggleFavorite: (place) => set((s) => ({ favorites: toggleInList(s.favorites, place) })),
      setLang: (lang) => set({ lang: isLang(lang) ? lang : DEFAULT_LANG }),
      setTheme: (theme) => set({ theme }),
      setTempUnit: (tempUnit) => set({ tempUnit }),
      setSpeedUnit: (speedUnit) => set({ speedUnit }),
      setHour12: (hour12) => set({ hour12 }),
    }),
    {
      name: 'mini-weather-app-storage',
      version: 2,
      migrate: (persisted, version) => migrateState(persisted, version) as AppState,
      partialize: (s) => ({
        place: s.place,
        favorites: s.favorites,
        recents: s.recents,
        lang: s.lang,
        theme: s.theme,
        tempUnit: s.tempUnit,
        speedUnit: s.speedUnit,
        hour12: s.hour12,
        legacyCity: s.legacyCity,
      }),
    },
  ),
);
