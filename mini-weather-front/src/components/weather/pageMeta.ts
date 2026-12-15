import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useI18n } from '@/hooks/useI18n';
import { placeTitle } from '@/lib/place';
import { useAppStore } from '@/store/useAppStore';
import type { MessageKey } from '@/lib/i18n';

/** Titre/description de page : générique sans lieu, « Page à Lieu » avec un lieu. */
export function usePageMeta(titleKey: MessageKey) {
  const { t } = useI18n();
  const place = useAppStore((s) => s.place);
  const base = place && titleKey === 'meta.home.title' ? t('meta.home.short') : t(titleKey);
  const title = place ? t('meta.place', { page: base, place: placeTitle(place, t('place.myPosition')) }) : base;
  useDocumentMeta({ title: place ? `${title} · Mini Weather` : base, description: t('meta.home.description') });
}
