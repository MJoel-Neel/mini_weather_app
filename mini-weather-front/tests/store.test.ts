import { describe, expect, it } from 'vitest';
import type { Place } from '@shared/api';
import { MAX_FAVORITES, MAX_RECENTS, migrateState, pushRecent, toggleInList } from '@/store/useAppStore';

const p = (id: string, extra: Partial<Place> = {}): Place => ({ id, name: id, latitude: 1, longitude: 2, ...extra });

describe('store', () => {
  it('migre l\'ancienne ville texte vers legacyCity', () => {
    expect(migrateState({ city: ' Paris, France ', theme: 'dark' }, 1)).toEqual({ theme: 'dark', legacyCity: 'Paris, France' });
    expect(migrateState({ city: 'x', theme: 'bizarre' }, 1)).toEqual({ theme: 'system', legacyCity: null });
    expect(migrateState(null, 1)).toEqual({});
  });
  it('ne touche pas un état déjà migré', () => {
    const state = { lang: 'en' };
    expect(migrateState(state, 2)).toBe(state);
  });
  it('gère les récents : tête, sans doublon, bornés, sans GPS', () => {
    let list: Place[] = [];
    for (let i = 0; i < 10; i++) list = pushRecent(list, p(`a${i}`));
    expect(list).toHaveLength(MAX_RECENTS);
    list = pushRecent(list, p('a7'));
    expect(list[0].id).toBe('a7');
    expect(list.filter((x) => x.id === 'a7')).toHaveLength(1);
    expect(pushRecent(list, p('g', { isGeolocated: true }))).toBe(list);
  });
  it('ajoute/retire un favori et borne la liste', () => {
    let fav = toggleInList([], p('a'));
    expect(fav.map((x) => x.id)).toEqual(['a']);
    fav = toggleInList(fav, p('a'));
    expect(fav).toEqual([]);
    for (let i = 0; i < 20; i++) fav = toggleInList(fav, p(`f${i}`));
    expect(fav).toHaveLength(MAX_FAVORITES);
  });
});
