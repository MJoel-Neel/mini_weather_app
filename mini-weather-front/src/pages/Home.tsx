import { WeatherGate } from '@/components/weather/WeatherGate';
import { PlaceHeader } from '@/components/weather/PlaceHeader';
import { CurrentCard } from '@/components/weather/CurrentCard';
import { AlertsCard } from '@/components/weather/AlertsCard';
import { AdviceCard } from '@/components/weather/AdviceCard';
import { HourlyChart } from '@/components/weather/HourlyChart';
import { HourlyStrip } from '@/components/weather/HourlyStrip';
import { DailyList } from '@/components/weather/DailyList';
import { AirQualityCard } from '@/components/weather/AirQualityCard';
import { SunCard } from '@/components/weather/SunCard';
import { UvCard } from '@/components/weather/UvCard';
import { DetailsGrid } from '@/components/weather/DetailsGrid';
import { PlaceInfoCard } from '@/components/weather/PlaceInfoCard';
import { usePageMeta } from '@/components/weather/pageMeta';

export default function Home() {
  usePageMeta('meta.home.title');
  return (
    <WeatherGate>
      <PlaceHeader />
      <CurrentCard />
      <AlertsCard />
      <div className="mt-4 space-y-4">
        <AdviceCard />
        <HourlyChart />
        <HourlyStrip />
        <DailyList />
        <div className="grid gap-4 md:grid-cols-3">
          <AirQualityCard />
          <SunCard />
          <UvCard />
        </div>
        <DetailsGrid />
        <PlaceInfoCard />
      </div>
    </WeatherGate>
  );
}
