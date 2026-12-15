import { WeatherGate } from '@/components/weather/WeatherGate';
import { PlaceHeader } from '@/components/weather/PlaceHeader';
import { CurrentCard } from '@/components/weather/CurrentCard';
import { AlertsCard } from '@/components/weather/AlertsCard';
import { HourlyChart } from '@/components/weather/HourlyChart';
import { DetailsGrid } from '@/components/weather/DetailsGrid';
import { SunCard } from '@/components/weather/SunCard';
import { UvCard } from '@/components/weather/UvCard';
import { AirQualityCard } from '@/components/weather/AirQualityCard';
import { usePageMeta } from '@/components/weather/pageMeta';
import { useI18n } from '@/hooks/useI18n';
import { useWeather } from '@/hooks/useWeather';
import { HourCard } from '@/components/weather/HourCard';
import { dateOf, hoursOfDayIndices } from '@/lib/time';
import { ScrollRow } from '@/components/ui/scroll-row';
import { SectionCard } from '@/components/weather/SectionCard';

function RestOfDay() {
  const { t } = useI18n();
  const { forecast, nowLocal } = useWeather();
  const hourStart = `${nowLocal.slice(0, 13)}:00`;
  const idx = hoursOfDayIndices(forecast.hourly.time, dateOf(nowLocal)).filter((i) => forecast.hourly.time[i] >= hourStart);
  if (idx.length === 0) return null;
  return (
    <SectionCard title={t('today.rest')}>
      <ScrollRow as="ul" label={t('today.rest')} className="gap-2 py-1">
        {idx.map((i, n) => <HourCard key={forecast.hourly.time[i]} index={i} isNow={n === 0} />)}
      </ScrollRow>
    </SectionCard>
  );
}

export default function Today() {
  usePageMeta('meta.today.title');
  return (
    <WeatherGate>
      <PlaceHeader />
      <CurrentCard />
      <AlertsCard />
      <div className="mt-4 space-y-4">
        <RestOfDay />
        <HourlyChart />
        <div className="grid gap-4 md:grid-cols-3">
          <SunCard />
          <UvCard />
          <AirQualityCard />
        </div>
        <DetailsGrid />
      </div>
    </WeatherGate>
  );
}
