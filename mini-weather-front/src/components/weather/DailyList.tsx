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
  if (indices.length === 0) return null;
  const mins = indices.map((i) => forecast.daily.temperature_2m_min[i]);
  const maxs = indices.map((i) => forecast.daily.temperature_2m_max[i]);
  const range = { min: Math.min(...mins), max: Math.max(...maxs) };
  return (
    <section aria-label={t('daily.title')}>
      <h2 className="mb-3 px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t('daily.title')}</h2>
      <ul className="space-y-2">{indices.map((i) => <DayRow key={forecast.daily.time[i]} index={i} detailed={detailed} range={range} />)}</ul>
    </section>
  );
}
