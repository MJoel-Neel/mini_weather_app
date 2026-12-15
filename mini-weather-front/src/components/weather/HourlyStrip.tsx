import { useI18n } from '@/hooks/useI18n';
import { useWeather } from '@/hooks/useWeather';
import { nextHoursIndices } from '@/lib/time';
import { HourCard } from './HourCard';

export function HourlyStrip({ count = 24 }: { count?: number }) {
  const { t } = useI18n();
  const { forecast, nowLocal } = useWeather();
  const idx = nextHoursIndices(forecast.hourly.time, nowLocal, count);
  if (idx.length === 0) return null;
  return (
    <section aria-label={t('hourly.title')}>
      <h2 className="mb-2 font-semibold">{t('hourly.title')}</h2>
      <ul className="flex gap-2 overflow-x-auto pb-2">
        {idx.map((i, n) => <HourCard key={forecast.hourly.time[i]} index={i} isNow={n === 0} />)}
      </ul>
    </section>
  );
}
