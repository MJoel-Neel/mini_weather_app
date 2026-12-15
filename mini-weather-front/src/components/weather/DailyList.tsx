import { useI18n } from '@/hooks/useI18n';
import { useWeather } from '@/hooks/useWeather';
import { dateOf } from '@/lib/time';
import { DayRow } from './DayRow';

/** Jours à partir d'aujourd'hui (le jour précédent, demandé via past_days, est masqué). */
export function DailyList({ detailed = false }: { detailed?: boolean }) {
  const { t } = useI18n();
  const { forecast, nowLocal } = useWeather();
  const today = dateOf(nowLocal);
  const indices = forecast.daily.time.map((d, i) => (d >= today ? i : -1)).filter((i) => i >= 0).slice(0, 7);
  return (
    <section aria-label={t('daily.title')}>
      <h2 className="mb-2 font-semibold">{t('daily.title')}</h2>
      <ul className="space-y-2">{indices.map((i) => <DayRow key={forecast.daily.time[i]} index={i} detailed={detailed} />)}</ul>
    </section>
  );
}
