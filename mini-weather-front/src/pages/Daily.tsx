import { WeatherGate } from '@/components/weather/WeatherGate';
import { PlaceHeader } from '@/components/weather/PlaceHeader';
import { DailyList } from '@/components/weather/DailyList';
import { usePageMeta } from '@/components/weather/pageMeta';
import { useI18n } from '@/hooks/useI18n';

export default function Daily() {
  usePageMeta('meta.daily.title');
  const { t } = useI18n();
  return (
    <WeatherGate>
      <PlaceHeader heading={t('daily.title')} />
      <DailyList detailed />
    </WeatherGate>
  );
}
