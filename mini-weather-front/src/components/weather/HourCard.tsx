import { Droplets, Wind } from 'lucide-react';
import { WeatherIcon } from './WeatherIcon';
import { useFormat } from '@/hooks/useFormat';
import { useI18n } from '@/hooks/useI18n';
import { useWeather } from '@/hooks/useWeather';

export function HourCard({ index, isNow }: { index: number; isNow?: boolean }) {
  const { t } = useI18n();
  const { temp, speed, clock } = useFormat();
  const { forecast } = useWeather();
  const h = forecast.hourly;
  return (
    <li className={`flex w-24 shrink-0 flex-col items-center gap-1 rounded-lg p-3 shadow ${isNow ? 'bg-primary text-primary-foreground' : 'bg-card'}`}>
      <span className="text-xs font-medium">{isNow ? t('hourly.now') : clock(h.time[index])}</span>
      <WeatherIcon code={h.weathercode[index]} isDay={h.is_day[index]} className="size-10" />
      <span className="text-lg font-bold">{temp(h.temperature_2m[index])}</span>
      <span className={`flex items-center gap-1 text-xs ${isNow ? '' : 'text-muted-foreground'}`}><Droplets size={11} aria-hidden="true" />{Math.round(h.precipitation_probability[index] ?? 0)} %</span>
      <span className={`flex items-center gap-1 text-xs ${isNow ? '' : 'text-muted-foreground'}`}><Wind size={11} aria-hidden="true" />{speed(h.wind_speed_10m[index])}</span>
    </li>
  );
}
