import { describe, expect, it } from 'vitest';
import { messages, translate, weatherLabel } from '@/lib/i18n';

describe('i18n', () => {
  it('fr et en ont exactement les mêmes clés', () => {
    expect(Object.keys(messages.en).sort()).toEqual(Object.keys(messages.fr).sort());
  });
  it('aucune traduction vide', () => {
    for (const lang of ['fr', 'en'] as const) {
      for (const [key, value] of Object.entries(messages[lang])) expect(value.trim(), `${lang}:${key}`).not.toBe('');
    }
  });
  it('les variables {x} sont identiques dans les deux langues', () => {
    const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const key of Object.keys(messages.fr) as (keyof typeof messages.fr)[]) {
      expect(vars(messages.en[key]), key).toEqual(vars(messages.fr[key]));
    }
  });
  it('interpole et laisse les variables absentes visibles', () => {
    expect(translate('fr', 'search.noResult', { q: 'Alger' })).toBe('Aucun lieu trouvé pour « Alger ».');
    expect(translate('en', 'search.noResult')).toContain('{q}');
  });
  it('traduit les codes météo, avec repli pour les codes non standard', () => {
    expect(weatherLabel('fr', 61)).toBe('Pluie légère');
    expect(weatherLabel('en', 95)).toBe('Thunderstorm');
    expect(weatherLabel('fr', 97)).toBe(messages.fr['wmo.96']);
    expect(weatherLabel('fr', 12345)).toBe(messages.fr['wmo.unknown']);
  });
});
