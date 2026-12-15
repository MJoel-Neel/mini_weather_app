import { useCallback } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { translate, weatherLabel, type MessageKey } from '@/lib/i18n';

export function useI18n() {
  const lang = useAppStore((s) => s.lang);
  const t = useCallback((key: MessageKey, vars?: Record<string, string | number>) => translate(lang, key, vars), [lang]);
  const wmo = useCallback((code: number) => weatherLabel(lang, code), [lang]);
  return { lang, t, wmo };
}
