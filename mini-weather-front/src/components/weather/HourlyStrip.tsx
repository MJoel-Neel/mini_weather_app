import { useI18n } from '@/hooks/useI18n';
import { useWeather } from '@/hooks/useWeather';
import { nextHoursIndices } from '@/lib/time';
import { ScrollRow } from '@/components/ui/scroll-row';
import { HourCard } from './HourCard';
import { SectionCard } from './SectionCard';

export function HourlyStrip({ count = 24 }: { count?: number }) {
  const { t } = useI18n();
  const { forecast, nowLocal } = useWeather();
  const idx = nextHoursIndices(forecast.hourly.time, nowLocal, count);
  if (idx.length === 0) return null;
  return (
    <SectionCard title={t('hourly.title')}>
      <ScrollRow as="ul" label={t('hourly.title')} className="gap-2 py-1">
        {idx.map((i, n) => <HourCard key={forecast.hourly.time[i]} index={i} isNow={n === 0} />)}
      </ScrollRow>
    </SectionCard>
  );
}
